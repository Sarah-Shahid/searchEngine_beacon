"""
Autocomplete engine for BEACON built on top of the PrefixTrie and lexicon.

How it works:
-------------
1. At startup, `AutocompleteEngine.from_lexicon()` reads `data/index/lexicon.tsv`
   (created by `indexer/lexicon.py`), where each line has:
       word <TAB> word_id <TAB> doc_frequency

2. Every word is inserted into a `PrefixTrie` along with its `doc_frequency`.
   Words that appear in more papers (higher `doc_frequency`) rank higher.

3. When a user types a query:
   - Single-word input like "alg" completes to ["algorithms", "algorithm", "algebra"].
   - Multi-word input like "quantum alg" keeps the earlier words ("quantum")
     and completes the word currently being typed ("alg" -> "quantum algorithms").
   - Accents and uppercase letters are normalized using `common.tokenizer.strip_accents`
     so typing "Schro" or "Schrö" both match "schrodinger".
"""

import os
import sys
import threading
import time

from common.tokenizer import TOKEN_RE, strip_accents
from search.trie import PrefixTrie

DEFAULT_LEXICON_PATH = os.path.join("data", "index", "lexicon.tsv")


class AutocompleteEngine:
    """
    High-level autocomplete service wrapping a frequency-ranked PrefixTrie.
    """

    def __init__(self, trie=None):
        """Initialize the engine with an optional pre-populated PrefixTrie."""
        self.trie = trie if trie is not None else PrefixTrie()
        self._lock = threading.RLock()

    @property
    def vocab_size(self):
        """Return the number of unique words indexed for autocomplete."""
        with self._lock:
            return len(self.trie)

    def update_words(self, word_counts):
        """Insert or update word frequencies live (e.g. after dynamic doc upload)."""
        if not word_counts:
            return
        items = word_counts.items() if isinstance(word_counts, dict) else word_counts
        with self._lock:
            for word, freq in items:
                self.trie.insert(word, freq)

    @classmethod
    def from_reader(cls, reader):
        """Build an AutocompleteEngine from an IndexReader (base + delta words)."""
        return cls.from_word_counts(reader.all_words())

    @classmethod
    def from_word_counts(cls, word_counts):
        """
        Build an AutocompleteEngine from a dictionary or iterable of (word, freq).

        Useful for unit tests or when building suggestions directly in memory.
        """
        trie = PrefixTrie()
        items = word_counts.items() if isinstance(word_counts, dict) else word_counts
        for word, freq in items:
            trie.insert(word, freq)
        return cls(trie)

    @classmethod
    def from_lexicon(cls, lexicon_path=DEFAULT_LEXICON_PATH):
        """
        Build an AutocompleteEngine by reading a `lexicon.tsv` file.

        Expected file format (tab-separated, one word per line):
            word \\t word_id \\t doc_frequency
        """
        if not os.path.exists(lexicon_path):
            raise FileNotFoundError(
                f"Lexicon file not found at '{lexicon_path}'. "
                "Run 'python -m indexer.build_index' first to generate it."
            )

        trie = PrefixTrie()
        with open(lexicon_path, "r", encoding="utf-8") as f:
            for line_num, line in enumerate(f, start=1):
                stripped = line.rstrip("\r\n")
                if not stripped:
                    continue

                parts = stripped.split("\t")
                if len(parts) != 3:
                    raise ValueError(
                        f"Invalid lexicon format at line {line_num}: expected 3 tab-separated columns."
                    )

                word, _word_id, doc_freq = parts
                trie.insert(word, int(doc_freq))

        return cls(trie)

    @staticmethod
    def _parse_query(text):
        """
        Normalize user input and split it into (completed_words, active_prefix).

        Returns:
            (completed_words, active_prefix, normalized_query)

        Examples:
            "Alg"          -> ([], "alg", "alg")
            "Schrö"        -> ([], "schro", "schro")
            "quantum alg"  -> (["quantum"], "alg", "quantum alg")
            "quantum "     -> ([], "", "quantum")   # user finished word, don't suggest yet
            "" or None     -> ([], "", "")
        """
        if not isinstance(text, str) or not text.strip():
            return [], "", ""

        # Match the exact normalization used by common/tokenizer.py.
        # Keep trailing whitespace intact so "quantum " is recognized as a
        # finished word waiting for the next word, rather than mid-word.
        normalized = strip_accents(text.lstrip().lower())

        # If the user just typed a space or trailing punctuation (e.g. "quantum "),
        # they are not in the middle of typing a word yet.
        if not normalized or not ("a" <= normalized[-1] <= "z" or "0" <= normalized[-1] <= "9"):
            return [], "", " ".join(TOKEN_RE.findall(normalized))

        tokens = TOKEN_RE.findall(normalized)
        if not tokens:
            return [], "", ""

        completed_words = tokens[:-1]
        active_prefix = tokens[-1]
        clean_query = " ".join(tokens)
        return completed_words, active_prefix, clean_query

    def suggest_word(self, prefix, limit=6):
        """
        Suggest single-word completions for a single word `prefix`.

        Args:
            prefix: Partial word string (e.g. "alg").
            limit: Maximum number of suggestions to return.

        Returns:
            List of matching words ranked by document frequency.
        """
        if not isinstance(prefix, str) or limit <= 0:
            return []

        normalized = strip_accents(prefix.strip().lower())
        tokens = TOKEN_RE.findall(normalized)
        if len(tokens) != 1:
            return []

        with self._lock:
            return self.trie.suggest(tokens[0], limit=limit)

    def _suggest_from_parsed(self, completed_words, active_prefix, limit):
        """Run trie lookup for `active_prefix` and prepend `completed_words`."""
        if not active_prefix or limit <= 0:
            return []

        with self._lock:
            word_matches = self.trie.suggest(active_prefix, limit=limit)
        if not completed_words:
            return word_matches

        prefix_phrase = " ".join(completed_words)
        return [f"{prefix_phrase} {word}" for word in word_matches]

    def suggest_query(self, query, limit=6):
        """
        Suggest completions for a single-word or multi-word search query.

        For multi-word queries like "data str", earlier words are preserved and
        only the final partial word is completed ("data structures", ...).
        """
        completed_words, active_prefix, _ = self._parse_query(query)
        return self._suggest_from_parsed(completed_words, active_prefix, limit)

    def autocomplete(self, prefix, limit=6):
        """
        Execute autocomplete and return a structured response with timing.

        Matches the BEACON API contract:
            {
                "prefix": "alg",
                "suggestions": ["algorithms", "algorithm", "algebra"],
                "took_ms": 0.42
            }
        """
        start = time.perf_counter()
        completed_words, active_prefix, clean_query = self._parse_query(prefix)
        suggestions = self._suggest_from_parsed(completed_words, active_prefix, limit)
        elapsed_ms = round((time.perf_counter() - start) * 1000, 2)
        return {
            "prefix": clean_query,
            "suggestions": suggestions,
            "took_ms": elapsed_ms,
        }


if __name__ == "__main__":
    # Quick CLI demo:
    #   python -m search.autocomplete alg
    #   python -m search.autocomplete "quantum comp"
    query_arg = " ".join(sys.argv[1:]) if len(sys.argv) > 1 else "alg"
    engine = AutocompleteEngine.from_lexicon(DEFAULT_LEXICON_PATH)
    result = engine.autocomplete(query_arg, limit=6)
    print(f"Loaded {engine.vocab_size} words from {DEFAULT_LEXICON_PATH}")
    print("Result:", result)
