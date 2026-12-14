"""
Lightweight HTTP API server exposing BEACON's search, autocomplete, and
document retrieval endpoints.
"""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
import sys
import time
from urllib.parse import parse_qs, unquote, urlparse

from common.tokenizer import tokenize
from indexer.index_reader import INDEX_DIR, IndexReader
from indexer.parser import read_dataset
from search.autocomplete import DEFAULT_LEXICON_PATH, AutocompleteEngine
from search.engine import SearchEngine

DEFAULT_SAMPLE_PATH = os.path.join("data", "sample", "sample_200.jsonl")
DEFAULT_HOST = "127.0.0.1"
DEFAULT_PORT = 8000
DEFAULT_LIMIT = 6
MAX_LIMIT = 50
MAX_PAGE_SIZE = 100


def load_engine(lexicon_path=DEFAULT_LEXICON_PATH, sample_path=DEFAULT_SAMPLE_PATH):
    """Load AutocompleteEngine from `lexicon_path`, or fall back to `sample_path`."""
    if os.path.exists(lexicon_path):
        return AutocompleteEngine.from_lexicon(lexicon_path)

    if os.path.exists(sample_path):
        doc_freq = {}
        for paper in read_dataset(sample_path):
            words = set(tokenize(paper.get("title") or "")) | set(
                tokenize(paper.get("abstract") or "")
            )
            for word in words:
                doc_freq[word] = doc_freq.get(word, 0) + 1
        return AutocompleteEngine.from_word_counts(doc_freq)

    raise FileNotFoundError(
        f"Neither '{lexicon_path}' nor '{sample_path}' exists. "
        "Run 'python -m indexer.build_index' first."
    )


def load_backend(index_dir=INDEX_DIR, sample_path=DEFAULT_SAMPLE_PATH, use_semantic=True):
    """Load IndexReader, SearchEngine, and AutocompleteEngine together."""
    reader = IndexReader(index_dir)
    search_engine = SearchEngine(reader=reader, use_semantic=use_semantic)
    words = reader.all_words()
    if words:
        autocomplete_engine = AutocompleteEngine.from_word_counts(words)
    else:
        lex_path = os.path.join(index_dir, "lexicon.tsv")
        if os.path.exists(lex_path) or os.path.exists(sample_path):
            autocomplete_engine = load_engine(lex_path, sample_path)
        else:
            autocomplete_engine = AutocompleteEngine()
    return reader, search_engine, autocomplete_engine


def make_handler(engine, search_engine=None, reader=None, quiet=False):
    """Create a request handler class bound to backend engines."""
    active_reader = reader if reader is not None else (search_engine.reader if search_engine is not None else None)

    class BeaconAPIHandler(BaseHTTPRequestHandler):
        def log_message(self, format_str, *args):
            if not quiet:
                super().log_message(format_str, *args)

        def _send_cors_headers(self):
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")

        def _send_json(self, status_code, payload):
            body = json.dumps(payload).encode("utf-8")
            self.send_response(status_code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self._send_cors_headers()
            self.end_headers()
            self.wfile.write(body)

        def do_OPTIONS(self):
            self.send_response(204)
            self._send_cors_headers()
            self.end_headers()

        def do_GET(self):
            parsed = urlparse(self.path)
            route = parsed.path
            params = parse_qs(parsed.query, keep_blank_values=True)

            if route == "/api/health":
                payload = {"status": "ok", "vocab_size": engine.vocab_size}
                if active_reader is not None:
                    payload["total_papers"] = active_reader.num_docs()
                    payload["delta_papers"] = active_reader.delta_num_docs()
                if search_engine is not None:
                    payload["semantic_enabled"] = search_engine.semantic is not None
                self._send_json(200, payload)
                return

            if route == "/api/stats":
                start = time.perf_counter()
                total_papers = active_reader.num_docs() if active_reader is not None else 0
                base_papers = active_reader.base_num_docs() if active_reader is not None else 0
                delta_papers = active_reader.delta_num_docs() if active_reader is not None else 0
                self._send_json(
                    200,
                    {
                        "total_papers": total_papers,
                        "base_papers": base_papers,
                        "delta_papers": delta_papers,
                        "vocab_size": engine.vocab_size,
                        "semantic_enabled": bool(search_engine and search_engine.semantic is not None),
                        "status": "Indexed & Ready" if total_papers > 0 else "Empty Index",
                        "took_ms": round((time.perf_counter() - start) * 1000, 2),
                    },
                )
                return

            if route == "/api/autocomplete":
                prefix = params.get("prefix", [""])[0]
                raw_limit = params.get("limit", [str(DEFAULT_LIMIT)])[0]
                try:
                    limit = int(raw_limit)
                except ValueError:
                    self._send_json(400, {"error": "Parameter 'limit' must be an integer."})
                    return

                if limit < 1 or limit > MAX_LIMIT:
                    self._send_json(
                        400,
                        {"error": f"Parameter 'limit' must be between 1 and {MAX_LIMIT}."},
                    )
                    return

                result = engine.autocomplete(prefix, limit=limit)
                self._send_json(200, result)
                return

            if route == "/api/search":
                if search_engine is None:
                    self._send_json(503, {"error": "Search engine is not initialized."})
                    return

                query = params.get("q", [""])[0]
                raw_page = params.get("page", ["1"])[0]
                raw_size = params.get("page_size", ["10"])[0]
                sort_mode = params.get("sort", ["relevance"])[0].lower()

                try:
                    page = int(raw_page)
                    page_size = int(raw_size)
                except ValueError:
                    self._send_json(400, {"error": "Parameters 'page' and 'page_size' must be integers."})
                    return

                if page < 1:
                    self._send_json(400, {"error": "Parameter 'page' must be >= 1."})
                    return
                if page_size < 1 or page_size > MAX_PAGE_SIZE:
                    self._send_json(
                        400,
                        {"error": f"Parameter 'page_size' must be between 1 and {MAX_PAGE_SIZE}."},
                    )
                    return

                result = search_engine.search(query, page=page, page_size=page_size, sort=sort_mode)
                self._send_json(200, result)
                return

            if route.startswith("/api/documents/"):
                if active_reader is None:
                    self._send_json(503, {"error": "Document store is not initialized."})
                    return
                raw_id = unquote(route[len("/api/documents/"):]).strip()
                if not raw_id:
                    self._send_json(400, {"error": "Document ID is required."})
                    return
                try:
                    doc = active_reader.find_doc(raw_id)
                except KeyError:
                    self._send_json(404, {"error": f"Document '{raw_id}' not found."})
                    return
                self._send_json(200, doc)
                return

            self._send_json(404, {"error": f"Unknown endpoint '{route}'."})

    return BeaconAPIHandler


def create_server(
    host=DEFAULT_HOST,
    port=DEFAULT_PORT,
    engine=None,
    search_engine=None,
    reader=None,
    quiet=False,
):
    """Create and return a configured ThreadingHTTPServer without starting its loop."""
    if engine is None and search_engine is None and reader is None:
        reader, search_engine, engine = load_backend()
    elif engine is None:
        if reader is not None and reader.all_words():
            engine = AutocompleteEngine.from_word_counts(reader.all_words())
        else:
            engine = load_engine()

    handler_cls = make_handler(engine, search_engine=search_engine, reader=reader, quiet=quiet)
    return ThreadingHTTPServer((host, port), handler_cls)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_PORT
    loaded_reader, loaded_search, loaded_autocomplete = load_backend()
    server = create_server(
        DEFAULT_HOST,
        port,
        engine=loaded_autocomplete,
        search_engine=loaded_search,
        reader=loaded_reader,
    )
    print(
        f"BEACON API running at http://{DEFAULT_HOST}:{port} "
        f"({loaded_reader.num_docs()} docs, {loaded_autocomplete.vocab_size} words)"
    )
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down BEACON API server.")
        server.server_close()
