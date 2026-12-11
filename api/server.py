"""
Lightweight HTTP API server exposing BEACON's autocomplete endpoint.

Why standard library `http.server`?
----------------------------------
Using Python's built-in `ThreadingHTTPServer` requires zero external packages,
so anyone who clones this repository can start the API server immediately:

    python -m api.server

Endpoints:
----------
- GET /api/autocomplete?prefix=<text>&limit=<n>
    Returns: {"prefix": "alg", "suggestions": [...], "took_ms": 0.05}
- GET /api/health
    Returns: {"status": "ok", "vocab_size": 4637}
"""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
import sys
from urllib.parse import parse_qs, urlparse

from common.tokenizer import tokenize
from indexer.parser import read_dataset
from search.autocomplete import DEFAULT_LEXICON_PATH, AutocompleteEngine

DEFAULT_SAMPLE_PATH = os.path.join("data", "sample", "sample_200.jsonl")
DEFAULT_HOST = "127.0.0.1"
DEFAULT_PORT = 8000
DEFAULT_LIMIT = 6
MAX_LIMIT = 50


def load_engine(lexicon_path=DEFAULT_LEXICON_PATH, sample_path=DEFAULT_SAMPLE_PATH):
    """
    Load AutocompleteEngine from `lexicon_path`, or fall back to `sample_path`.

    If the full/sample index hasn't been built yet, we build an in-memory trie
    from `sample_200.jsonl` so the API still works right after cloning.
    """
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


def make_handler(engine, quiet=False):
    """Create a request handler class bound to `engine`."""

    class BeaconAPIHandler(BaseHTTPRequestHandler):
        def log_message(self, format_str, *args):
            # Allow tests to silence console request logs while keeping server logs on by default.
            if not quiet:
                super().log_message(format_str, *args)

        def _send_cors_headers(self):
            """Allow the React frontend (localhost:5173) to call this API."""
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
            """Respond to browser CORS preflight requests."""
            self.send_response(204)
            self._send_cors_headers()
            self.end_headers()

        def do_GET(self):
            parsed = urlparse(self.path)
            route = parsed.path
            params = parse_qs(parsed.query, keep_blank_values=True)

            if route == "/api/health":
                self._send_json(200, {"status": "ok", "vocab_size": engine.vocab_size})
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

            self._send_json(404, {"error": f"Unknown endpoint '{route}'."})

    return BeaconAPIHandler


def create_server(host=DEFAULT_HOST, port=DEFAULT_PORT, engine=None, quiet=False):
    """Create and return a configured ThreadingHTTPServer without starting its loop."""
    active_engine = engine if engine is not None else load_engine()
    handler_cls = make_handler(active_engine, quiet=quiet)
    return ThreadingHTTPServer((host, port), handler_cls)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_PORT
    loaded_engine = load_engine()
    server = create_server(DEFAULT_HOST, port, engine=loaded_engine)
    print(
        f"BEACON Autocomplete API running at http://{DEFAULT_HOST}:{port} "
        f"({loaded_engine.vocab_size} words loaded)"
    )
    print("Try: http://127.0.0.1:{}/api/autocomplete?prefix=alg".format(port))
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down BEACON API server.")
        server.server_close()
