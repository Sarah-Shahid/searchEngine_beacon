"""
Regression tests covering search, ranking, semantic, and IndexReader bug fixes.
"""

import os
import tempfile
import unittest

from indexer.barrels import build_barrels
from indexer.forward import build_forward_index
from indexer.index_reader import IndexReader
from indexer.inverted import build_inverted_index, write_inverted_index
from indexer.lexicon import collect_doc_freq, write_lexicon
from indexer.parser import build_doc_store
from search.engine import SearchEngine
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

        class StubSemantic:
            def similar(self, word):
                return [("fourier", 0.9)] if word == "harmonic" else []

        eng = SearchEngine(self.reader, use_semantic=False)
        eng.semantic = StubSemantic()
        res = eng.search("harmonic")
        self.assertGreater(res["total"], 0)
        self.assertIn("fourier", res["expanded_terms"])


if __name__ == "__main__":
    unittest.main()
