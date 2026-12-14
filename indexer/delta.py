"""
File-based, non-blocking Delta Index for dynamic content addition.

Stores newly added documents inside `<index_dir>/delta/` using files only
(no databases), matching BEACON's existing binary offset and postings formats:
  - docs.jsonl        : one normalized paper JSON per line
  - doc_offsets.bin   : 8-byte little-endian byte offsets for O(1) lookup
  - delta_lexicon.tsv : word <TAB> word_id <TAB> delta_doc_freq
  - delta_inverted.txt: word_id <TAB> doc_id:tf_title:tf_abs:first_pos,...

Concurrency model (non-blocking reads):
  - Parsing, tokenization, and disk staging happen outside reader paths.
  - All search/read queries read an immutable `DeltaSnapshot` reference atomically,
    so index updates never block search operations.
  - A write lock serializes concurrent writers only and swaps the snapshot
    in one atomic reference assignment after atomic file replacement.
"""

from collections import Counter
from datetime import date
import json
import os
import struct
import threading
import time

from common.tokenizer import clean_text, tokenize
from indexer.inverted import parse_postings_line

DELTA_DIR_NAME = "delta"


class DeltaSnapshot:
    """Immutable in-memory snapshot of dynamically indexed documents."""

    __slots__ = ("word_to_id", "id_to_df", "postings", "num_docs", "ext_id_to_doc_id")

    def __init__(
        self,
        word_to_id=None,
        id_to_df=None,
        postings=None,
        num_docs=0,
        ext_id_to_doc_id=None,
    ):
        self.word_to_id = word_to_id or {}
        self.id_to_df = id_to_df or {}
        self.postings = postings or {}
        self.num_docs = num_docs
        self.ext_id_to_doc_id = ext_id_to_doc_id or {}


def normalize_document(raw_doc, doc_id):
    """Normalize a manual or JSON paper dictionary into BEACON's stored format."""
    if not isinstance(raw_doc, dict):
        raise ValueError("Document payload must be a JSON object.")

    title = clean_text(str(raw_doc.get("title") or ""))
    abstract = clean_text(str(raw_doc.get("abstract") or raw_doc.get("text") or raw_doc.get("body") or ""))
    if not title and not abstract:
        raise ValueError("Document must contain a non-empty title or abstract/text.")
    if not title:
        title = abstract[:80]

    versions = raw_doc.get("versions")
    if isinstance(versions, list):
        num_versions = max(1, len(versions))
    else:
        try:
            num_versions = max(1, int(raw_doc.get("num_versions") or 1))
        except (TypeError, ValueError):
            num_versions = 1

    today = date.today().isoformat()
    doc = {
        "doc_id": doc_id,
        "id": str(raw_doc.get("id") or f"custom-{doc_id}"),
        "title": title,
        "abstract": abstract,
        "categories": clean_text(str(raw_doc.get("categories") or "cs.OTHER")),
        "update_date": clean_text(str(raw_doc.get("update_date") or today)) or today,
        "authors": clean_text(str(raw_doc.get("authors") or "Unknown Author")),
        "num_versions": num_versions,
    }
    ext_url = str(raw_doc.get("url") or raw_doc.get("source_url") or "").strip()
    if ext_url:
        doc["url"] = ext_url
    return doc


def parse_json_documents(raw_text):
    """
    Parse documents from a JSON object, JSON array, or JSONL string.

    Returns a list of raw document dictionaries.
    """
    if not isinstance(raw_text, str) or not raw_text.strip():
        raise ValueError("JSON content is empty.")

    stripped = raw_text.lstrip("\ufeff").strip()
    try:
        parsed = json.loads(stripped)
        if isinstance(parsed, dict):
            return [parsed]
        if isinstance(parsed, list):
            if not parsed:
                raise ValueError("JSON array contains no documents.")
            return parsed
        raise ValueError("JSON root must be an object or an array of objects.")
    except json.JSONDecodeError:
        docs = []
        for line_num, line in enumerate(stripped.splitlines(), start=1):
            item = line.strip()
            if not item:
                continue
            try:
                obj = json.loads(item)
            except json.JSONDecodeError as exc:
                raise ValueError(f"Malformed JSON on line {line_num}: {exc}") from exc
            if not isinstance(obj, dict):
                raise ValueError(f"Line {line_num} is not a JSON object.")
            docs.append(obj)
        if not docs:
            raise ValueError("No valid JSON objects found in input.")
        return docs


def parse_plain_text_document(raw_text, filename=None, metadata=None):
    """
    Convert plain text (.txt) content into a BEACON document dictionary.

    Uses the first non-empty line as the title (falling back to filename), and
    the remaining text as the abstract (or full text if single-line).
    """
    if not isinstance(raw_text, str) or not raw_text.strip():
        raise ValueError("Plain text content is empty.")

    meta = metadata or {}
    lines = [ln.strip() for ln in raw_text.lstrip("\ufeff").splitlines() if ln.strip()]
    fallback_title = os.path.splitext(os.path.basename(filename or ""))[0].replace("_", " ").replace("-", " ").strip()

    if meta.get("title"):
        title = str(meta["title"]).strip()
        abstract = " ".join(lines)
    elif len(lines) == 1:
        title = fallback_title or lines[0][:80]
        abstract = lines[0]
    else:
        title = lines[0]
        abstract = " ".join(lines[1:])

    return {
        "id": meta.get("id"),
        "title": title,
        "abstract": abstract,
        "categories": meta.get("categories") or "cs.OTHER",
        "authors": meta.get("authors") or "Uploaded Text Document",
        "update_date": meta.get("update_date") or date.today().isoformat(),
        "num_versions": meta.get("num_versions") or 1,
    }


def _atomic_write_text(path, content):
    """Write text to a temporary file and replace `path` atomically."""
    tmp_path = f"{path}.tmp.{os.getpid()}.{threading.get_ident()}"
    with open(tmp_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(content)
    os.replace(tmp_path, path)


class DeltaStore:
    """
    Manages persistent, non-blocking incremental document indexing on disk.
    """

    def __init__(self, index_dir, base_num_docs, base_lexicon):
        self.index_dir = index_dir
        self.delta_dir = os.path.join(index_dir, DELTA_DIR_NAME)
        self.base_num_docs = base_num_docs
        self.base_lexicon = base_lexicon  # word -> (word_id, base_df)
        self.base_vocab_size = (
            max((wid for wid, _ in base_lexicon.values()), default=-1) + 1
        )
        self._write_lock = threading.Lock()
        self.snapshot = self._load_snapshot()

    def _load_snapshot(self):
        docs_path = os.path.join(self.delta_dir, "docs.jsonl")
        offsets_path = os.path.join(self.delta_dir, "doc_offsets.bin")
        lex_path = os.path.join(self.delta_dir, "delta_lexicon.tsv")
        inv_path = os.path.join(self.delta_dir, "delta_inverted.txt")

        if not os.path.exists(offsets_path) or not os.path.exists(docs_path):
            return DeltaSnapshot()

        num_docs = os.path.getsize(offsets_path) // 8
        word_to_id = {}
        id_to_df = {}
        if os.path.exists(lex_path):
            with open(lex_path, "r", encoding="utf-8") as f:
                for line in f:
                    stripped = line.rstrip("\r\n")
                    if not stripped:
                        continue
                    word, wid, df = stripped.split("\t")
                    wid_int = int(wid)
                    if word not in self.base_lexicon:
                        word_to_id[word] = wid_int
                    id_to_df[wid_int] = int(df)

        postings = {}
        if os.path.exists(inv_path):
            with open(inv_path, "r", encoding="utf-8") as f:
                for line in f:
                    wid, plist = parse_postings_line(line)
                    if wid is not None:
                        postings[wid] = plist

        ext_id_to_doc_id = {}
        with open(docs_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue
                doc = json.loads(line)
                ext_id_to_doc_id[str(doc["id"])] = int(doc["doc_id"])

        return DeltaSnapshot(
            word_to_id=word_to_id,
            id_to_df=id_to_df,
            postings=postings,
            num_docs=num_docs,
            ext_id_to_doc_id=ext_id_to_doc_id,
        )

    def add_documents(self, raw_docs):
        """
        Index one or more document dicts without blocking active search reads.

        Returns:
            (added_doc_ids, updated_word_total_dfs)
        """
        if not raw_docs:
            return [], {}

        # Step 1 (outside lock): validate & pre-tokenize every incoming document.
        prepared = []
        for item in raw_docs:
            norm = normalize_document(item, doc_id=-1)
            t_tokens = tokenize(norm["title"])
            a_tokens = tokenize(norm["abstract"])
            tf_title = Counter(t_tokens)
            tf_abs = Counter(a_tokens)
            first_pos = {}
            for pos, w in enumerate(a_tokens):
                if w not in first_pos:
                    first_pos[w] = pos
            all_words = sorted(set(t_tokens) | set(a_tokens))
            prepared.append((norm, tf_title, tf_abs, first_pos, all_words))

        # Step 2 (writer lock only — searches remain lock-free against old snapshot):
        with self._write_lock:
            os.makedirs(self.delta_dir, exist_ok=True)
            docs_path = os.path.join(self.delta_dir, "docs.jsonl")
            offsets_path = os.path.join(self.delta_dir, "doc_offsets.bin")
            lex_path = os.path.join(self.delta_dir, "delta_lexicon.tsv")
            inv_path = os.path.join(self.delta_dir, "delta_inverted.txt")

            cur = self.snapshot
            new_word_to_id = dict(cur.word_to_id)
            new_id_to_df = dict(cur.id_to_df)
            new_postings = {wid: list(plist) for wid, plist in cur.postings.items()}
            new_ext_map = dict(cur.ext_id_to_doc_id)

            next_new_wid = (
                max(new_word_to_id.values(), default=self.base_vocab_size - 1) + 1
            )
            next_delta_idx = cur.num_docs
            added_ids = []
            touched_words = set()

            # Append documents and binary offsets cleanly.
            with open(docs_path, "ab") as out_f, open(offsets_path, "ab") as off_f:
                for norm, tf_title, tf_abs, first_pos, all_words in prepared:
                    doc_id = self.base_num_docs + next_delta_idx
                    norm["doc_id"] = doc_id
                    if norm["id"] == "custom--1":
                        norm["id"] = f"custom-{doc_id}"

                    encoded = (json.dumps(norm) + "\n").encode("utf-8")
                    off_f.write(struct.pack("<Q", out_f.tell()))
                    out_f.write(encoded)

                    new_ext_map[str(norm["id"])] = doc_id
                    added_ids.append(doc_id)
                    next_delta_idx += 1

                    for w in all_words:
                        touched_words.add(w)
                        if w in self.base_lexicon:
                            wid = self.base_lexicon[w][0]
                        elif w in new_word_to_id:
                            wid = new_word_to_id[w]
                        else:
                            wid = next_new_wid
                            next_new_wid += 1
                            new_word_to_id[w] = wid

                        new_id_to_df[wid] = new_id_to_df.get(wid, 0) + 1
                        new_postings.setdefault(wid, []).append(
                            (doc_id, tf_title[w], tf_abs[w], first_pos.get(w, -1))
                        )

            # Persist updated delta lexicon & delta inverted index atomically.
            lex_rows = []
            # Include both base-lexicon words that appear in delta and delta-only words.
            all_delta_words = {}
            for w, (wid, _) in self.base_lexicon.items():
                if wid in new_id_to_df:
                    all_delta_words[w] = (wid, new_id_to_df[wid])
            for w, wid in new_word_to_id.items():
                all_delta_words[w] = (wid, new_id_to_df[wid])

            for w in sorted(all_delta_words):
                wid, df = all_delta_words[w]
                lex_rows.append(f"{w}\t{wid}\t{df}\n")
            _atomic_write_text(lex_path, "".join(lex_rows))

            inv_rows = []
            for wid in sorted(new_postings):
                parts = [f"{d}:{tt}:{ta}:{p}" for d, tt, ta, p in new_postings[wid]]
                inv_rows.append(f"{wid}\t{','.join(parts)}\n")
            _atomic_write_text(inv_path, "".join(inv_rows))

            # Atomic snapshot swap — live readers never see a half-written state!
            self.snapshot = DeltaSnapshot(
                word_to_id=new_word_to_id,
                id_to_df=new_id_to_df,
                postings=new_postings,
                num_docs=next_delta_idx,
                ext_id_to_doc_id=new_ext_map,
            )

            updated_totals = {}
            for w in touched_words:
                if w in self.base_lexicon:
                    wid, base_df = self.base_lexicon[w]
                    updated_totals[w] = base_df + new_id_to_df.get(wid, 0)
                else:
                    wid = new_word_to_id[w]
                    updated_totals[w] = new_id_to_df.get(wid, 0)

            return added_ids, updated_totals

    def add_json_file(self, file_path):
        """Read a .json or .jsonl file and index all papers inside."""
        with open(file_path, "r", encoding="utf-8-sig") as f:
            raw_text = f.read()
        docs = parse_json_documents(raw_text)
        return self.add_documents(docs)

    def add_text_file(self, file_path, metadata=None):
        """Read a plain .txt file and index it as a document."""
        with open(file_path, "r", encoding="utf-8-sig") as f:
            raw_text = f.read()
        doc = parse_plain_text_document(raw_text, filename=file_path, metadata=metadata)
        return self.add_documents([doc])

    def list_documents(self, limit=50):
        """Return the most recently added dynamic documents (newest first)."""
        docs_path = os.path.join(self.delta_dir, "docs.jsonl")
        if not os.path.exists(docs_path) or limit <= 0:
            return []
        docs = []
        with open(docs_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line:
                    docs.append(json.loads(line))
        docs.reverse()
        return docs[:limit]
