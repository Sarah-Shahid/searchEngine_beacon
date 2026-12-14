"""
File-based, non-blocking Delta Index for dynamic content addition.

Provides document normalization and input parsers for manual, JSON/JSONL,
and plain-text (.txt) submissions.
"""

from datetime import date
import json
import os

from common.tokenizer import clean_text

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
    return {
        "doc_id": doc_id,
        "id": str(raw_doc.get("id") or f"custom-{doc_id}"),
        "title": title,
        "abstract": abstract,
        "categories": clean_text(str(raw_doc.get("categories") or "cs.OTHER")),
        "update_date": clean_text(str(raw_doc.get("update_date") or today)) or today,
        "authors": clean_text(str(raw_doc.get("authors") or "Unknown Author")),
        "num_versions": num_versions,
    }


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
