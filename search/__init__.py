"""
Search and autocomplete package for BEACON.

Exports PrefixTrie and AutocompleteEngine lazily so running submodules
with `python -m search.trie` or `python -m search.autocomplete` avoids
Python's double-import RuntimeWarning.
"""

__all__ = ["PrefixTrie", "TrieNode", "AutocompleteEngine"]


def __getattr__(name):
    if name in ("PrefixTrie", "TrieNode"):
        from search.trie import PrefixTrie, TrieNode

        return {"PrefixTrie": PrefixTrie, "TrieNode": TrieNode}[name]
    if name == "AutocompleteEngine":
        from search.autocomplete import AutocompleteEngine

        return AutocompleteEngine
    raise AttributeError(f"module 'search' has no attribute {name!r}")
