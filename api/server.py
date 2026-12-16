"""
Lightweight HTTP API server integrating BEACON's search, autocomplete, and
dynamic document ingestion modules.

Why standard library `http.server`?
----------------------------------
Using Python's built-in `ThreadingHTTPServer` requires zero external packages,
so anyone who clones this repository can start the API server immediately:

    python -m api.server

Endpoints:
----------
- GET  /api/health
- GET  /api/stats
- GET  /api/search?q=<query>&page=1&page_size=10&sort=relevance
- GET  /api/autocomplete?prefix=<text>&limit=6
- GET  /api/documents/<doc_id>
- POST /api/documents
- POST /api/documents/upload
"""

import gc
from html.parser import HTMLParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import http.cookiejar
import json
import os
import re
import shutil
import sys
import time
from urllib.parse import parse_qs, unquote, urlencode, urlparse
import urllib.request
import zipfile

from common.tokenizer import tokenize
from indexer.barrels import build_barrels
from indexer.delta import parse_json_documents, parse_plain_text_document
from indexer.forward import build_forward_index
from indexer.index_reader import INDEX_DIR, IndexReader
from indexer.inverted import build_inverted_index, write_inverted_index
from indexer.lexicon import collect_doc_freq, write_lexicon
from indexer.parser import build_doc_store, read_dataset
from search.autocomplete import DEFAULT_LEXICON_PATH, AutocompleteEngine
from search.engine import SearchEngine, resolve_paper_urls
from search.semantic import GLOVE_PATH

DEFAULT_SAMPLE_PATH = os.path.join("data", "sample", "sample_200.jsonl")
DEFAULT_RAW_DATASET_PATH = os.path.join("data", "raw", "arxiv_subset.json")
DEFAULT_DATASET_URL = (
    "https://drive.usercontent.google.com/download"
    "?id=1eIRGuXpJYCUTNzDfLSNB59zfk9XiyXuR&export=download&confirm=t"
)
DEFAULT_GLOVE_PATH = GLOVE_PATH
DEFAULT_GLOVE_URL = "https://huggingface.co/JeremiahZ/glove/resolve/main/glove.6B.50d.txt"
DEFAULT_HOST = os.environ.get("BEACON_HOST", "0.0.0.0" if os.environ.get("PORT") else "127.0.0.1")
DEFAULT_PORT = int(os.environ.get("PORT", "8000"))
CORS_ALLOW_ORIGIN = os.environ.get("BEACON_CORS_ORIGINS", "*")
DEFAULT_LIMIT = 6
MAX_LIMIT = 50
MAX_PAGE_SIZE = 100
MAX_UPLOAD_BYTES = 20 * 1024 * 1024  # 20 MB cap to prevent unbounded memory reads


def _normalize_dataset_url(url):
    """Convert Google Drive view/share links into direct download URLs."""
    text = (url or "").strip()
    match = re.search(r"drive\.google\.com/file/d/([^/?#]+)", text)
    if match:
        file_id = match.group(1)
        return (
            "https://drive.usercontent.google.com/download"
            f"?id={file_id}&export=download&confirm=t"
        )
    return text


class _ConfirmFormParser(HTMLParser):
    """Extract the download confirmation form action and hidden inputs from HTML."""

    def __init__(self):
        super().__init__()
        self.action = None
        self.inputs = {}

    def handle_starttag(self, tag, attrs):
        attr_map = dict(attrs)
        if tag == "form" and self.action is None and attr_map.get("action"):
            self.action = attr_map["action"]
        elif tag == "input" and attr_map.get("name"):
            self.inputs[attr_map["name"]] = attr_map.get("value", "")


def _download_to_temp(url, tmp_path, timeout=180):
    """Stream `url` to `tmp_path`, following Google Drive HTML confirm forms if returned."""
    normalized_url = _normalize_dataset_url(url)
    if not normalized_url:
        raise ValueError("Download URL is empty.")

    jar = http.cookiejar.CookieJar()
    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
    opener.addheaders = [("User-Agent", "Mozilla/5.0 (BEACON-Fetcher)")]

    resp = opener.open(normalized_url, timeout=timeout)
    content_type = resp.headers.get("Content-Type", "")
    if "text/html" in content_type.lower():
        body = resp.read().decode("utf-8", errors="replace")
        parser = _ConfirmFormParser()
        parser.feed(body)
        if not parser.action:
            raise ValueError("URL returned HTML instead of downloadable data.")
        next_url = parser.action
        if parser.inputs:
            sep = "&" if "?" in next_url else "?"
            next_url = f"{next_url}{sep}{urlencode(parser.inputs)}"
        resp = opener.open(next_url, timeout=timeout)
        content_type = resp.headers.get("Content-Type", "")
        if "text/html" in content_type.lower():
            raise ValueError("Download still returned HTML after confirmation.")

    with open(tmp_path, "wb") as out_file:
        while True:
            chunk = resp.read(512 * 1024)
            if not chunk:
                break
            out_file.write(chunk)

    if os.path.getsize(tmp_path) == 0:
        raise ValueError("Downloaded file is empty.")


def download_and_extract_dataset(url, dest_path=DEFAULT_RAW_DATASET_PATH, timeout=180):
    """
    Download a compressed (.zip) or raw (.json/.jsonl) dataset from `url` into `dest_path`.

    Handles Google Drive large-file confirmation pages without extra third-party packages.
    """
    dest_dir = os.path.dirname(dest_path) or "."
    os.makedirs(dest_dir, exist_ok=True)
    tmp_path = dest_path + ".download.tmp"

    try:
        _download_to_temp(url, tmp_path, timeout=timeout)

        if zipfile.is_zipfile(tmp_path):
            dest_real = os.path.realpath(dest_dir)
            extracted_json = None
            with zipfile.ZipFile(tmp_path, "r") as zf:
                for info in zf.infolist():
                    if info.is_dir():
                        continue
                    target_path = os.path.realpath(os.path.join(dest_dir, info.filename))
                    if os.path.commonpath([dest_real, target_path]) != dest_real:
                        raise ValueError(f"Unsafe zip member path: {info.filename}")
                zf.extractall(dest_dir)
                for info in zf.infolist():
                    if info.is_dir():
                        continue
                    if info.filename.lower().endswith((".json", ".jsonl")):
                        extracted_json = os.path.join(dest_dir, info.filename)
                        break

            if not os.path.exists(dest_path) and extracted_json and os.path.exists(extracted_json):
                shutil.move(extracted_json, dest_path)
            if not os.path.exists(dest_path):
                raise ValueError("Archive extracted cleanly, but no JSON dataset file was found.")
        else:
            with open(tmp_path, "rb") as check_file:
                head = check_file.read(256).lstrip()
            if not head.startswith((b"{", b"[")):
                raise ValueError("Downloaded file is neither a valid zip archive nor JSON.")
            os.replace(tmp_path, dest_path)

        return dest_path
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


def ensure_index_built(
    index_dir=INDEX_DIR,
    dataset_path=None,
    raw_dataset_path=DEFAULT_RAW_DATASET_PATH,
    dataset_url=None,
):
    """Build index files into `index_dir` if missing and a dataset exists (downloading if configured)."""
    lex_path = os.path.join(index_dir, "lexicon.tsv")
    force_rebuild = os.environ.get("BEACON_FORCE_REBUILD", "0").lower() in ("1", "true", "yes")
    if os.path.exists(lex_path) and not force_rebuild:
        return False

    source = dataset_path or os.environ.get("BEACON_DATASET_PATH")
    if not source:
        if not os.path.exists(raw_dataset_path):
            auto_dl = os.environ.get("BEACON_AUTO_DOWNLOAD", "1").lower() not in (
                "0",
                "false",
                "no",
            )
            url = (
                dataset_url
                if dataset_url is not None
                else os.environ.get("BEACON_DATASET_URL", DEFAULT_DATASET_URL)
            )
            if auto_dl and url:
                print(
                    f"[BEACON] Dataset not found at '{raw_dataset_path}'. Downloading...",
                    flush=True,
                )
                try:
                    download_and_extract_dataset(url, raw_dataset_path)
                    print(f"[BEACON] Dataset ready at '{raw_dataset_path}'.", flush=True)
                except Exception as exc:
                    print(
                        f"[BEACON] Warning: dataset download failed ({exc}); "
                        f"falling back to '{DEFAULT_SAMPLE_PATH}'.",
                        flush=True,
                    )
        source = raw_dataset_path if os.path.exists(raw_dataset_path) else DEFAULT_SAMPLE_PATH

    if not os.path.exists(source):
        return False

    print(f"[BEACON] Building index in '{index_dir}' from '{source}'...", flush=True)
    os.makedirs(index_dir, exist_ok=True)
    docs = os.path.join(index_dir, "docs.jsonl")
    fwd = os.path.join(index_dir, "forward.jsonl")
    inv = os.path.join(index_dir, "inverted.txt")
    build_doc_store(source, index_dir)
    df = collect_doc_freq(docs)
    write_lexicon(df, lex_path)
    del df
    gc.collect()

    build_forward_index(docs, lex_path, fwd)
    gc.collect()

    inverted_map = build_inverted_index(fwd)
    write_inverted_index(inverted_map, inv)
    del inverted_map
    gc.collect()

    build_barrels(inv, out_dir=index_dir)
    gc.collect()
    print("[BEACON] Index build complete.", flush=True)
    return True


def ensure_glove_downloaded(glove_path=DEFAULT_GLOVE_PATH, glove_url=None, timeout=180):
    """Download GloVe 50d embeddings if missing so semantic search runs automatically."""
    if os.path.exists(glove_path):
        return False

    auto_dl = os.environ.get("BEACON_AUTO_DOWNLOAD", "1").lower() not in (
        "0",
        "false",
        "no",
    )
    url = (
        glove_url
        if glove_url is not None
        else os.environ.get("BEACON_GLOVE_URL", DEFAULT_GLOVE_URL)
    ).strip()
    if not auto_dl or not url:
        return False

    dest_dir = os.path.dirname(glove_path) or "."
    os.makedirs(dest_dir, exist_ok=True)
    tmp_path = glove_path + ".download.tmp"

    print(f"[BEACON] GloVe vectors not found at '{glove_path}'. Downloading...", flush=True)
    try:
        _download_to_temp(url, tmp_path, timeout=timeout)

        if zipfile.is_zipfile(tmp_path):
            dest_real = os.path.realpath(dest_dir)
            target_basename = os.path.basename(glove_path).lower()
            extracted_txt = None
            with zipfile.ZipFile(tmp_path, "r") as zf:
                for info in zf.infolist():
                    if info.is_dir():
                        continue
                    member_name = os.path.basename(info.filename).lower()
                    if member_name == target_basename or (
                        extracted_txt is None and member_name.endswith(".txt")
                    ):
                        target_path = os.path.realpath(os.path.join(dest_dir, info.filename))
                        if os.path.commonpath([dest_real, target_path]) != dest_real:
                            raise ValueError(f"Unsafe zip member path: {info.filename}")
                        zf.extract(info, dest_dir)
                        extracted_txt = os.path.join(dest_dir, info.filename)
                        if member_name == target_basename:
                            break
            if not os.path.exists(glove_path) and extracted_txt and os.path.exists(extracted_txt):
                shutil.move(extracted_txt, glove_path)
            if not os.path.exists(glove_path):
                raise ValueError("Zip archive did not contain a GloVe .txt file.")
        else:
            with open(tmp_path, "rb") as check_file:
                head = check_file.read(256).lstrip()
            if head.startswith(b"<"):
                raise ValueError("Downloaded GloVe file appears to be HTML.")
            os.replace(tmp_path, glove_path)

        print(f"[BEACON] GloVe vectors ready at '{glove_path}'.", flush=True)
        return True
    except Exception as exc:
        print(
            f"[BEACON] Warning: GloVe download failed ({exc}); semantic search will stay OFF.",
            flush=True,
        )
        return False
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


def load_engine(lexicon_path=DEFAULT_LEXICON_PATH, sample_path=DEFAULT_SAMPLE_PATH):
    """
    Load AutocompleteEngine from `lexicon_path`, or fall back to `sample_path`.

    If the full/sample index hasn't been built yet, we build an in-memory trie
    from `sample_200.jsonl` so autocomplete still works right after cloning.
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


def load_backend(index_dir=INDEX_DIR, sample_path=DEFAULT_SAMPLE_PATH, use_semantic=True):
    """
    Load the full integrated backend: IndexReader (with DeltaStore),
    SearchEngine, and AutocompleteEngine.
    """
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


def parse_multipart_upload(content_type, body):
    """
    Extract (filename, text_content) from a multipart/form-data request body.
    """
    match = re.search(r'boundary=(?:"([^"]+)"|([^;\s]+))', content_type, re.IGNORECASE)
    if not match:
        raise ValueError("Missing multipart boundary in Content-Type header.")

    boundary = (match.group(1) or match.group(2)).encode("latin-1")
    delimiter = b"--" + boundary
    parts = body.split(delimiter)

    for part in parts[1:]:
        if part.startswith(b"--"):
            break
        part = part.lstrip(b"\r\n")
        if b"\r\n\r\n" in part:
            header_bytes, payload = part.split(b"\r\n\r\n", 1)
        elif b"\n\n" in part:
            header_bytes, payload = part.split(b"\n\n", 1)
        else:
            continue

        if payload.endswith(b"\r\n"):
            payload = payload[:-2]
        elif payload.endswith(b"\n"):
            payload = payload[:-1]

        headers_text = header_bytes.decode("utf-8", errors="replace")
        fn_match = re.search(r'filename=(?:"([^"]*)"|([^;\r\n]+))', headers_text, re.IGNORECASE)
        if fn_match:
            filename = (fn_match.group(1) if fn_match.group(1) is not None else fn_match.group(2)).strip()
            return filename, payload.decode("utf-8-sig")

    raise ValueError("No uploaded file field found in multipart payload.")


def make_handler(engine, search_engine=None, reader=None, quiet=False):
    """Create a request handler class bound to backend engines."""
    active_reader = reader if reader is not None else (search_engine.reader if search_engine is not None else None)

    class BeaconAPIHandler(BaseHTTPRequestHandler):
        def log_message(self, format_str, *args):
            if not quiet:
                super().log_message(format_str, *args)

        def _send_cors_headers(self):
            """Allow the React frontend (localhost:5173 or deployed origin) to call this API."""
            self.send_header("Access-Control-Allow-Origin", CORS_ALLOW_ORIGIN)
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Filename")

        def _send_json(self, status_code, payload):
            body = json.dumps(payload).encode("utf-8")
            self.send_response(status_code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self._send_cors_headers()
            self.end_headers()
            self.wfile.write(body)

        def _read_body(self):
            raw_len = self.headers.get("Content-Length")
            if not raw_len:
                return b""
            try:
                length = int(raw_len)
            except ValueError as exc:
                raise ValueError("Invalid Content-Length header.") from exc
            if length < 0 or length > MAX_UPLOAD_BYTES:
                raise ValueError(f"Request body exceeds {MAX_UPLOAD_BYTES} bytes limit.")
            return self.rfile.read(length)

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

            if route == "/api/documents":
                if active_reader is None:
                    self._send_json(503, {"error": "Document store is not initialized."})
                    return
                raw_limit = params.get("limit", ["25"])[0]
                try:
                    limit = max(1, min(100, int(raw_limit)))
                except ValueError:
                    self._send_json(400, {"error": "Parameter 'limit' must be an integer."})
                    return
                delta_docs = active_reader.delta.list_documents(limit=limit)
                enriched = []
                for doc in delta_docs:
                    src_url, pdf_url = resolve_paper_urls(doc)
                    item = dict(doc)
                    item["url"] = src_url
                    item["pdf_url"] = pdf_url
                    enriched.append(item)
                self._send_json(
                    200,
                    {
                        "total": active_reader.num_docs(),
                        "delta_count": active_reader.delta_num_docs(),
                        "documents": enriched,
                    },
                )
                return

            if route.startswith("/api/documents/"):
                if active_reader is None:
                    self._send_json(503, {"error": "Document store is not initialized."})
                    return
                tail = unquote(route[len("/api/documents/"):]).strip()
                is_source = tail.endswith("/source")
                raw_id = tail[:-len("/source")].strip() if is_source else tail
                if not raw_id:
                    self._send_json(400, {"error": "Document ID is required."})
                    return
                try:
                    doc = active_reader.find_doc(raw_id)
                except KeyError:
                    self._send_json(404, {"error": f"Document '{raw_id}' not found."})
                    return

                src_url, pdf_url = resolve_paper_urls(doc)
                if is_source:
                    if src_url:
                        self.send_response(302)
                        self.send_header("Location", src_url)
                        self._send_cors_headers()
                        self.end_headers()
                        return
                    text_body = (
                        f"{doc.get('title', '')}\n"
                        f"ID: {doc.get('id', '')} | Authors: {doc.get('authors', '')} | "
                        f"Categories: {doc.get('categories', '')} | Updated: {doc.get('update_date', '')}\n"
                        f"{'-' * 72}\n\n"
                        f"{doc.get('abstract', '')}\n"
                    ).encode("utf-8")
                    self.send_response(200)
                    self.send_header("Content-Type", "text/plain; charset=utf-8")
                    self.send_header("Content-Length", str(len(text_body)))
                    self._send_cors_headers()
                    self.end_headers()
                    self.wfile.write(text_body)
                    return

                enriched_doc = dict(doc)
                enriched_doc["url"] = src_url
                enriched_doc["pdf_url"] = pdf_url
                self._send_json(200, enriched_doc)
                return

            self._send_json(404, {"error": f"Unknown endpoint '{route}'."})

        def do_POST(self):
            parsed = urlparse(self.path)
            route = parsed.path

            if active_reader is None:
                self._send_json(503, {"error": "Dynamic indexing is not initialized."})
                return

            if route == "/api/documents":
                start = time.perf_counter()
                try:
                    body = self._read_body()
                    payload = json.loads(body.decode("utf-8-sig"))
                    doc_id, updated_words = active_reader.add_document(payload)
                    engine.update_words(updated_words)
                    doc = active_reader.get_doc(doc_id)
                except (ValueError, UnicodeDecodeError) as exc:
                    self._send_json(400, {"error": str(exc)})
                    return

                self._send_json(
                    201,
                    {
                        "doc_id": doc_id,
                        "id": doc["id"],
                        "took_ms": round((time.perf_counter() - start) * 1000, 2),
                    },
                )
                return

            if route == "/api/documents/upload":
                start = time.perf_counter()
                content_type = self.headers.get("Content-Type", "")
                try:
                    body = self._read_body()
                    if "multipart/form-data" in content_type.lower():
                        filename, text_content = parse_multipart_upload(content_type, body)
                    else:
                        filename = self.headers.get("X-Filename", "")
                        text_content = body.decode("utf-8-sig")
                        if not filename:
                            filename = "upload.txt" if "text/plain" in content_type.lower() else "upload.json"

                    ext = os.path.splitext(filename)[1].lower()
                    if ext in (".json", ".jsonl"):
                        docs = parse_json_documents(text_content)
                    elif ext == ".txt":
                        docs = [parse_plain_text_document(text_content, filename=filename)]
                    else:
                        raise ValueError(
                            f"Unsupported file format '{ext or 'unknown'}'. Use .json, .jsonl, or .txt."
                        )

                    added_ids, updated_words = active_reader.add_documents(docs)
                    engine.update_words(updated_words)
                except (ValueError, UnicodeDecodeError) as exc:
                    self._send_json(400, {"error": str(exc)})
                    return

                self._send_json(
                    201,
                    {
                        "added": added_ids,
                        "count": len(added_ids),
                        "took_ms": round((time.perf_counter() - start) * 1000, 2),
                    },
                )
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
    index_dir = os.environ.get("BEACON_INDEX_DIR", INDEX_DIR)
    ensure_index_built(index_dir=index_dir)
    ensure_glove_downloaded()
    port = int(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_PORT
    loaded_reader, loaded_search, loaded_autocomplete = load_backend(index_dir=index_dir)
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
    print(f"Try: http://127.0.0.1:{port}/api/search?q=quantum")
    print(f"Try: http://127.0.0.1:{port}/api/autocomplete?prefix=alg")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down BEACON API server.")
        server.server_close()
