"""
Prefix Trie data structure for fast autocomplete suggestions.

Why a Trie?
-----------
In a search engine, when a user types "alg", we want to find words like
"algorithm", "algorithms", and "algebra" in milliseconds.

If we scanned every word in a 100,000-word lexicon on every keystroke, it
would take O(N) time. A Trie stores characters along a tree path so walking
to the prefix node takes only O(len(prefix)) steps, regardless of how many
total words exist in the dictionary.

To make even short 1-letter prefixes ("a", "s") instant, each Trie node
also keeps a small cache of the top-K highest-frequency words underneath it.
"""


class TrieNode:
    """A single node in the PrefixTrie representing one character step."""

    # __slots__ tells Python not to create a per-object __dict__, which cuts
    # memory usage roughly in half when storing tens of thousands of words.
    __slots__ = ("children", "is_end", "freq", "top_words")

    def __init__(self):
        # Maps a single character (e.g. 'a') -> child TrieNode
        self.children = {}
        # True when a complete word ends at this node
        self.is_end = False
        # Document frequency of the word ending here (0 if not a word end)
        self.freq = 0
        # Cached list of (freq, word) tuples for the top words in this subtree,
        # kept sorted by highest frequency first, then alphabetically.
        self.top_words = []


class PrefixTrie:
    """
    A character-by-character Prefix Trie ranked by word frequency.

    Example:
        >>> trie = PrefixTrie()
        >>> trie.insert("algorithm", freq=45)
        >>> trie.insert("algorithms", freq=80)
        >>> trie.insert("algebra", freq=30)
        >>> trie.suggest("alg", limit=2)
        ['algorithms', 'algorithm']
    """

    # Number of top suggestions cached directly on each node for O(1) lookup.
    MAX_CACHED_PER_NODE = 10

    def __init__(self):
        self.root = TrieNode()
        self._word_count = 0

    def __len__(self):
        """Return the number of unique words stored in the Trie."""
        return self._word_count

    def insert(self, word, freq=1):
        """
        Insert a word into the Trie with its frequency (e.g. document frequency).

        If the word already exists, its frequency is updated and the cached
        top-word lists along its path are refreshed.
        """
        if not word:
            return

        clean_word = word.strip().lower()
        if not clean_word:
            return

        freq = max(0, int(freq))

        # Walk down the Trie, creating missing nodes along the path.
        node = self.root
        path = [(node, "")]
        prefix_so_far = ""
        for ch in clean_word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
            prefix_so_far += ch
            path.append((node, prefix_so_far))

        # Track whether this is a brand-new word or an update to an existing one.
        was_present = node.is_end
        old_freq = node.freq
        if not was_present:
            node.is_end = True
            self._word_count += 1

        node.freq = freq

        # Refresh the top-K cache on every node from root down to the word end.
        for ancestor, anc_prefix in path:
            if was_present and freq < old_freq and any(w == clean_word for _, w in ancestor.top_words):
                # If a word's frequency decreased, a previously evicted word
                # might now belong in the top-K cache, so refresh from subtree.
                all_words = self._collect_subtree_words(ancestor, anc_prefix)
                all_words.sort(key=lambda item: (-item[0], item[1]))
                ancestor.top_words = all_words[: self.MAX_CACHED_PER_NODE]
            else:
                self._update_top_words(ancestor, clean_word, freq)

    def _update_top_words(self, node, word, freq):
        """Keep at most MAX_CACHED_PER_NODE best (freq, word) entries on `node`."""
        # Remove any older entry for the same word so updates don't duplicate it.
        updated = [(f, w) for f, w in node.top_words if w != word]
        updated.append((freq, word))

        # Sort by highest frequency first (-f), then alphabetically (w) on ties.
        updated.sort(key=lambda item: (-item[0], item[1]))
        node.top_words = updated[: self.MAX_CACHED_PER_NODE]

    def _find_node(self, prefix):
        """Walk to the node matching `prefix`, or return None if not present."""
        node = self.root
        for ch in prefix:
            node = node.children.get(ch)
            if node is None:
                return None
        return node

    def contains(self, word):
        """Return True if the exact word exists in the Trie."""
        if not word:
            return False
        node = self._find_node(word.strip().lower())
        return node is not None and node.is_end

    def get_frequency(self, word):
        """Return the stored frequency for an exact word, or 0 if not found."""
        if not word:
            return 0
        node = self._find_node(word.strip().lower())
        if node is not None and node.is_end:
            return node.freq
        return 0

    def suggest(self, prefix, limit=10):
        """
        Return up to `limit` words starting with `prefix`, ranked by frequency.

        Args:
            prefix: Starting characters to match (case-insensitive).
            limit: Maximum number of suggestions to return.

        Returns:
            List of matching words sorted by highest frequency first.
        """
        if not prefix or limit <= 0:
            return []

        clean_prefix = prefix.strip().lower()
        if not clean_prefix:
            return []

        node = self._find_node(clean_prefix)
        if node is None:
            return []

        # Fast path: if the caller wants <= MAX_CACHED_PER_NODE results,
        # the node already has the exact top suggestions pre-sorted!
        if limit <= self.MAX_CACHED_PER_NODE:
            return [word for _, word in node.top_words[:limit]]

        # Fallback path: if the caller requests more than the cache size,
        # gather every word in this subtree and sort them all.
        all_words = self._collect_subtree_words(node, clean_prefix)
        all_words.sort(key=lambda item: (-item[0], item[1]))
        return [word for _, word in all_words[:limit]]

    def _collect_subtree_words(self, start_node, start_prefix):
        """Iteratively collect all (freq, word) pairs under `start_node`."""
        # Using an explicit stack instead of recursion avoids hitting Python's
        # recursion limit if a dataset contains very long tokens.
        results = []
        stack = [(start_node, start_prefix)]

        while stack:
            node, current_word = stack.pop()
            if node.is_end:
                results.append((node.freq, current_word))
            for ch, child in node.children.items():
                stack.append((child, current_word + ch))

        return results


if __name__ == "__main__":
    demo = PrefixTrie()
    sample_words = [
        ("algorithm", 120),
        ("algorithms", 210),
        ("algebra", 85),
        ("alignment", 40),
        ("quantum", 150),
    ]
    for w, df in sample_words:
        demo.insert(w, df)

    print("Trie size:", len(demo))
    print("Suggestions for 'alg':", demo.suggest("alg", limit=3))
