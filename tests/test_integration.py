"""
End-to-end integration and regression tests for BEACON.

Covers:
  - Fixed bugs (multi-word unknown term AND logic, negative/zero page,
    ranking edge cases, semantic edge cases, IndexReader bounds checking)
  - File-based dynamic content addition (manual, JSON/JSONL, plain text .txt)
  - Persistence of dynamic additions across IndexReader restarts
  - Non-blocking concurrent searches while delta updates run
  - Integrated HTTP API (/api/health, /api/stats, /api/search,
    /api/autocomplete, /api/documents/<id>, /api/documents, /api/documents/upload)
"""

import io
import json
import os
import tempfile
import threading
import unittest
import zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from api.server import (
    _normalize_dataset_url,
    create_server,
    download_and_extract_dataset,
    ensure_glove_downloaded,
    ensure_index_built,
    load_backend,
)
from indexer.barrels import build_barrels
from indexer.forward import build_forward_index
from indexer.index_reader import IndexReader
from indexer.inverted import build_inverted_index, write_inverted_index
from indexer.lexicon import collect_doc_freq, write_lexicon
from indexer.parser import build_doc_store
from search.autocomplete import AutocompleteEngine
from search.engine import SearchEngine, build_snippet
from search.ranking import doc_bonus, idf, word_score

SAMPLE_PATH = os.path.join("data", "sample", "sample_200.jsonl")


def build_temp_index(sample_path, out_dir):
    docs = os.path.join(out_dir, "docs.jsonl")
    lex = os.path.join(out_dir, "lexicon.tsv")
    fwd = os.path.join(out_dir, "forward.jsonl")
    inv = os.path.join(out_dir, "inverted.txt")
    build_doc_store(sample_path, out_dir)
    df = collect_doc_freq(docs)
    write_lexicon(df, lex)
    build_forward_index(docs, lex, fwd)
    postings = build_inverted_index(fwd)
    write_inverted_index(postings, inv)
    build_barrels(inv, out_dir=out_dir)


class TestBugFixesAndCoreSearch(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls._tmp = tempfile.TemporaryDirectory()
        cls.index_dir = cls._tmp.name
        build_temp_index(SAMPLE_PATH, cls.index_dir)
        cls.reader = IndexReader(cls.index_dir)
        cls.engine = SearchEngine(cls.reader, use_semantic=False)

    @classmethod
    def tearDownClass(cls):
        cls._tmp.cleanup()

    def test_unknown_word_in_multi_word_and_query_returns_zero(self):
        # Previously silently dropped "zzzzqqq" and returned all "quantum" matches.
        res_single = self.engine.search("quantum")
        self.assertGreater(res_single["total"], 0)

        res_multi = self.engine.search("quantum zzzzqqq")
        self.assertEqual(res_multi["total"], 0)
        self.assertEqual(res_multi["results"], [])

    def test_pagination_clamps_zero_and_negative_pages(self):
        page1 = self.engine.search("the", page=1, page_size=5)
        page0 = self.engine.search("the", page=0, page_size=5)
        neg_page = self.engine.search("the", page=-3, page_size=5)
        self.assertEqual(page0["page"], 1)
        self.assertEqual(neg_page["page"], 1)
        self.assertEqual(
            [r["doc_id"] for r in page0["results"]],
            [r["doc_id"] for r in page1["results"]],
        )
        self.assertEqual(
            [r["doc_id"] for r in neg_page["results"]],
            [r["doc_id"] for r in page1["results"]],
        )

    def test_ranking_edge_cases_do_not_crash(self):
        self.assertEqual(idf(0, 0), 0.0)
        self.assertEqual(idf(100, 0), 0.0)
        self.assertEqual(word_score(0, 0, -1, 1.0), 0.0)
        self.assertGreater(doc_bonus({}, []), 0.0)

    def test_index_reader_bounds_checking(self):
        with self.assertRaises(IndexError):
            self.reader.get_doc(-1)
        with self.assertRaises(IndexError):
            self.reader.get_doc(self.reader.num_docs())

    def test_semantic_edge_cases(self):
        try:
            from search.semantic import SemanticExpander
        except ImportError:
            self.skipTest("numpy not installed")

        with tempfile.TemporaryDirectory() as gtmp:
            empty_glove = os.path.join(gtmp, "empty.txt")
            with open(empty_glove, "w", encoding="utf-8") as f:
                f.write("notinthelexiconword " + " ".join(["1.0"] * 50) + "\n")
            se_empty = SemanticExpander(self.reader, empty_glove)
            self.assertEqual(se_empty.similar("quantum"), [])

            tiny_glove = os.path.join(gtmp, "tiny.txt")
            with open(tiny_glove, "w", encoding="utf-8") as f:
                f.write("quantum " + " ".join(["1.0"] + ["0.0"] * 49) + "\n")
                f.write("fourier " + " ".join(["0.95", "0.05"] + ["0.0"] * 48) + "\n")
            se_tiny = SemanticExpander(self.reader, tiny_glove)
            sims = se_tiny.similar("quantum", top_k=3)
            self.assertEqual(len(sims), 1)
            self.assertEqual(sims[0][0], "fourier")

    def test_semantic_oov_query_word_expands_into_lexicon(self):
        try:
            from search.semantic import SemanticExpander
        except ImportError:
            self.skipTest("numpy not installed")

        # Fake semantic helper returning an in-index word for an OOV query term
        class StubSemantic:
            def similar(self, word):
                return [("fourier", 0.9)] if word == "harmonic" else []

        eng = SearchEngine(self.reader, use_semantic=False)
        eng.semantic = StubSemantic()
        res = eng.search("harmonic")
        self.assertGreater(res["total"], 0)
        self.assertIn("fourier", res["expanded_terms"])

    def test_build_snippet_preserves_complete_latex_math_spans(self):
        text = (
            "Let $A$ be a Poisson algebra and $\\Q(A)$ its quasi-Poisson enveloping algebra. "
            "In this paper, the Yoneda-Ext algebra $\\Ext^*_{\\Q(A)}(A, A)$, which we call "
            "the quasi-Poisson cohomology algebra of $A$, is computed."
        )
        snip = build_snippet(text, max_len=145)
        self.assertTrue(snip.endswith("..."))
        self.assertEqual(snip.count("$") % 2, 0)
        self.assertIn("$\\Ext^*_{\\Q(A)}(A, A)$", snip)


class TestDynamicAdditionAndIntegration(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.index_dir = self._tmp.name
        build_temp_index(SAMPLE_PATH, self.index_dir)
        self.reader, self.search_engine, self.autocomplete = load_backend(
            index_dir=self.index_dir,
            use_semantic=False,
        )

    def tearDown(self):
        self._tmp.cleanup()

    def test_manual_json_and_txt_dynamic_ingestion_and_persistence(self):
        base_count = self.reader.num_docs()

        # 1. Manual structured document
        doc_id_1, words_1 = self.reader.add_document(
            {
                "title": "Xylophonics Quantum Sorting",
                "abstract": "Unique term xylophonics combined with quantum algorithms.",
                "categories": "cs.DS",
                "authors": "Ada Lovelace",
                "update_date": "2026-12-01",
            }
        )
        self.autocomplete.update_words(words_1)
        self.assertEqual(doc_id_1, base_count)

        # Immediately searchable & autocompletable
        res1 = self.search_engine.search("xylophonics quantum")
        self.assertEqual(res1["total"], 1)
        self.assertEqual(res1["results"][0]["doc_id"], doc_id_1)
        self.assertIn("xylophonics", self.autocomplete.autocomplete("xylo")["suggestions"])

        # 2. JSON / JSONL file upload
        json_path = os.path.join(self.index_dir, "batch.jsonl")
        with open(json_path, "w", encoding="utf-8") as f:
            f.write(json.dumps({"id": "2612.0001", "title": "Zirconium Graph Networks", "abstract": "Zirconium routing."}) + "\n")
            f.write(json.dumps({"id": "2612.0002", "title": "Zirconium Trees", "abstract": "Balanced trees."}) + "\n")
        added_json, words_2 = self.reader.add_json_file(json_path)
        self.autocomplete.update_words(words_2)
        self.assertEqual(len(added_json), 2)
        self.assertEqual(self.search_engine.search("zirconium")["total"], 2)

        # 3. Plain text (.txt) file upload
        txt_path = os.path.join(self.index_dir, "notes.txt")
        with open(txt_path, "w", encoding="utf-8") as f:
            f.write("Hyperbolic Trie Compression\nWe study nebularium compression for tries.\n")
        added_txt, words_3 = self.reader.add_text_file(txt_path)
        self.autocomplete.update_words(words_3)
        self.assertEqual(len(added_txt), 1)
        self.assertEqual(self.search_engine.search("nebularium")["total"], 1)

        # 4. Restart persistence check: fresh IndexReader & SearchEngine see all 4 new docs
        restarted_reader = IndexReader(self.index_dir)
        restarted_engine = SearchEngine(restarted_reader, use_semantic=False)
        self.assertEqual(restarted_reader.num_docs(), base_count + 4)
        self.assertEqual(restarted_engine.search("xylophonics")["total"], 1)
        self.assertEqual(restarted_engine.search("zirconium")["total"], 2)
        self.assertEqual(restarted_engine.search("nebularium")["total"], 1)
        self.assertEqual(restarted_reader.find_doc("2612.0001")["title"], "Zirconium Graph Networks")

    def test_non_blocking_concurrent_search_during_updates(self):
        errors = []
        stop_flag = threading.Event()

        def reader_worker():
            while not stop_flag.is_set():
                try:
                    res = self.search_engine.search("quantum")
                    if res["total"] < 24:
                        errors.append(f"Unexpected low total: {res['total']}")
                except Exception as exc:
                    errors.append(f"Reader error: {exc}")

        threads = [threading.Thread(target=reader_worker) for _ in range(3)]
        for t in threads:
            t.start()

        for i in range(10):
            _, words = self.reader.add_document(
                {
                    "title": f"Concurrent Quantum Paper {i}",
                    "abstract": f"Concurrent indexing test token concword{i} with quantum analysis.",
                }
            )
            self.autocomplete.update_words(words)

        stop_flag.set()
        for t in threads:
            t.join(timeout=5)

        self.assertEqual(errors, [])
        self.assertEqual(self.search_engine.search("concword9")["total"], 1)

    def test_full_http_api_workflow(self):
        server = create_server(
            "127.0.0.1",
            0,
            engine=self.autocomplete,
            search_engine=self.search_engine,
            reader=self.reader,
            quiet=True,
        )
        port = server.server_address[1]
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()

        try:
            def call_json(path, method="GET", body=None, headers=None):
                req = Request(
                    f"http://127.0.0.1:{port}{path}",
                    data=body,
                    method=method,
                    headers=headers or {},
                )
                with urlopen(req, timeout=5) as resp:
                    return resp.status, json.loads(resp.read().decode("utf-8"))

            st, stats = call_json("/api/stats")
            self.assertEqual(st, 200)
            self.assertEqual(stats["total_papers"], 200)

            st, sres = call_json("/api/search?q=fourier%20transform&page=1&page_size=5")
            self.assertEqual(st, 200)
            self.assertEqual(sres["total"], 1)
            self.assertEqual(sres["results"][0]["url"], "https://arxiv.org/abs/1104.1447")
            self.assertEqual(sres["results"][0]["pdf_url"], "https://arxiv.org/pdf/1104.1447")

            st, doc = call_json("/api/documents/1104.1446")
            self.assertEqual(st, 200)
            self.assertEqual(doc["doc_id"], 0)
            self.assertEqual(doc["url"], "https://arxiv.org/abs/1104.1446")

            # Manual POST /api/documents
            payload = json.dumps(
                {
                    "title": "ApiDynamicPaper Search",
                    "abstract": "Testing live apidynamictoken indexing over HTTP.",
                    "categories": "cs.IR",
                    "authors": "BEACON Team",
                }
            ).encode("utf-8")
            st, created = call_json(
                "/api/documents",
                method="POST",
                body=payload,
                headers={"Content-Type": "application/json"},
            )
            self.assertEqual(st, 201)
            self.assertEqual(created["doc_id"], 200)

            # Multipart file upload (.txt)
            boundary = "----BeaconBoundary123"
            mp_body = (
                f"--{boundary}\r\n"
                f'Content-Disposition: form-data; name="file"; filename="demo.txt"\r\n'
                f"Content-Type: text/plain\r\n\r\n"
                f"Multipart Upload Title\nContains unique multiparttokenxyz inside abstract.\r\n"
                f"--{boundary}--\r\n"
            ).encode("utf-8")
            st, uploaded = call_json(
                "/api/documents/upload",
                method="POST",
                body=mp_body,
                headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
            )
            self.assertEqual(st, 201)
            self.assertEqual(uploaded["count"], 1)

            # Verify both dynamic documents appear in search, /api/documents, /source, and autocomplete
            _, s1 = call_json("/api/search?q=apidynamictoken")
            self.assertEqual(s1["total"], 1)
            _, s2 = call_json("/api/search?q=multiparttokenxyz")
            self.assertEqual(s2["total"], 1)
            _, ac = call_json("/api/autocomplete?prefix=apidynamic")
            self.assertIn("apidynamictoken", ac["suggestions"])

            st_list, dlist = call_json("/api/documents?limit=10")
            self.assertEqual(st_list, 200)
            self.assertEqual(dlist["delta_count"], 2)
            self.assertEqual(len(dlist["documents"]), 2)

            # Custom document /source returns 200 plain text source
            with urlopen(f"http://127.0.0.1:{port}/api/documents/200/source", timeout=5) as src_resp:
                self.assertEqual(src_resp.status, 200)
                src_text = src_resp.read().decode("utf-8")
                self.assertIn("ApiDynamicPaper Search", src_text)

            # Verify 404 on unknown document and 400 on invalid page
            with self.assertRaises(HTTPError) as ctx404:
                call_json("/api/documents/nonexistent-id-999")
            self.assertEqual(ctx404.exception.code, 404)
            ctx404.exception.close()

            with self.assertRaises(HTTPError) as ctx400:
                call_json("/api/search?q=quantum&page=0")
            self.assertEqual(ctx400.exception.code, 400)
            ctx400.exception.close()
        finally:
            server.shutdown()
            server.server_close()


class TestDatasetAutoDownload(unittest.TestCase):
    def test_google_drive_url_normalization(self):
        view_url = "https://drive.google.com/file/d/1eIRGuXpJYCUTNzDfLSNB59zfk9XiyXuR/view?usp=drive_link"
        expected = (
            "https://drive.usercontent.google.com/download"
            "?id=1eIRGuXpJYCUTNzDfLSNB59zfk9XiyXuR&export=download&confirm=t"
        )
        self.assertEqual(_normalize_dataset_url(view_url), expected)

    def test_download_zip_with_html_confirm_and_build_index(self):
        sample_doc = {
            "id": "2612.9999",
            "title": "AutoDownloaded Quantum Index",
            "abstract": "Testing automatic dataset zip download and index build.",
            "categories": "quant-ph",
            "update_date": "2026-12-14",
            "authors": "BEACON",
            "versions": ["v1"],
        }
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            zf.writestr("arxiv_subset.json", json.dumps(sample_doc) + "\n")
        zip_bytes = buf.getvalue()

        class MockDriveHandler(BaseHTTPRequestHandler):
            def log_message(self, format_str, *args):
                pass

            def do_GET(self):
                if self.path.startswith("/confirm"):
                    port = self.server.server_address[1]
                    html_page = (
                        f'<html><form action="http://127.0.0.1:{port}/download" method="get">'
                        '<input type="hidden" value="tok123" name="confirm">'
                        "</form></html>"
                    ).encode("utf-8")
                    self.send_response(200)
                    self.send_header("Content-Type", "text/html; charset=utf-8")
                    self.send_header("Content-Length", str(len(html_page)))
                    self.end_headers()
                    self.wfile.write(html_page)
                    return

                if self.path.startswith("/download"):
                    self.send_response(200)
                    self.send_header("Content-Type", "application/octet-stream")
                    self.send_header("Content-Length", str(len(zip_bytes)))
                    self.end_headers()
                    self.wfile.write(zip_bytes)
                    return

                self.send_response(404)
                self.end_headers()

        srv = ThreadingHTTPServer(("127.0.0.1", 0), MockDriveHandler)
        port = srv.server_address[1]
        thread = threading.Thread(target=srv.serve_forever, daemon=True)
        thread.start()

        try:
            with tempfile.TemporaryDirectory() as tmp:
                raw_dest = os.path.join(tmp, "raw", "arxiv_subset.json")
                idx_dir = os.path.join(tmp, "index")

                downloaded = download_and_extract_dataset(
                    f"http://127.0.0.1:{port}/confirm",
                    dest_path=raw_dest,
                )
                self.assertEqual(downloaded, raw_dest)
                self.assertTrue(os.path.exists(raw_dest))

                # Also verify ensure_index_built auto-downloads when raw_dest is missing
                os.remove(raw_dest)
                built = ensure_index_built(
                    index_dir=idx_dir,
                    raw_dataset_path=raw_dest,
                    dataset_url=f"http://127.0.0.1:{port}/confirm",
                )
                self.assertTrue(built)

                reader = IndexReader(idx_dir)
                self.assertEqual(reader.num_docs(), 1)
                self.assertEqual(reader.get_doc(0)["title"], "AutoDownloaded Quantum Index")

                # Also verify ensure_glove_downloaded skips when present and downloads when missing
                glove_dest = os.path.join(tmp, "glove", "glove.6B.50d.txt")
                downloaded_glove = ensure_glove_downloaded(
                    glove_path=glove_dest,
                    glove_url=f"http://127.0.0.1:{port}/download",
                )
                # /download returns arxiv_subset.json inside zip (no .txt), so should gracefully fail False
                self.assertFalse(downloaded_glove)
                self.assertFalse(os.path.exists(glove_dest))
        finally:
            srv.shutdown()
            srv.server_close()

    def test_glove_auto_download_direct_txt(self):
        vec_line = "quantum " + " ".join(["0.1"] * 50) + "\n"

        class MockGloveHandler(BaseHTTPRequestHandler):
            def log_message(self, format_str, *args):
                pass

            def do_GET(self):
                payload = vec_line.encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "text/plain; charset=utf-8")
                self.send_header("Content-Length", str(len(payload)))
                self.end_headers()
                self.wfile.write(payload)

        srv = ThreadingHTTPServer(("127.0.0.1", 0), MockGloveHandler)
        port = srv.server_address[1]
        thread = threading.Thread(target=srv.serve_forever, daemon=True)
        thread.start()
        try:
            with tempfile.TemporaryDirectory() as tmp:
                glove_dest = os.path.join(tmp, "glove", "glove.6B.50d.txt")
                ok = ensure_glove_downloaded(
                    glove_path=glove_dest,
                    glove_url=f"http://127.0.0.1:{port}/glove.6B.50d.txt",
                )
                self.assertTrue(ok)
                self.assertTrue(os.path.exists(glove_dest))
                # Calling again returns False (already exists)
                self.assertFalse(
                    ensure_glove_downloaded(
                        glove_path=glove_dest,
                        glove_url=f"http://127.0.0.1:{port}/glove.6B.50d.txt",
                    )
                )
        finally:
            srv.shutdown()
            srv.server_close()


if __name__ == "__main__":
    unittest.main()
