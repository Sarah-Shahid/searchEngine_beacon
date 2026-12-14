#The author of this code is Muhammad Talal Tahir.
#The purpose of this program is to take the query, clean it and then look up each word in the query.
#It returns those papers which have those words. it then gets the scores for those papers from ranking.py. Sorting is then done and fetches 10 pages. and the result.

import re
import time
from common.tokenizer import tokenize
from indexer.index_reader import IndexReader
from search.ranking import WEIGHTS, idf, word_score, doc_bonus

_ARXIV_ID_RE = re.compile(
    r"^(?:\d{4}\.\d{4,5}(?:v\d+)?|[a-z-]+(?:\.[a-z-]+)?/\d{7}(?:v\d+)?)$",
    re.IGNORECASE,
)


def resolve_paper_urls(doc):
    """Return (source_url, pdf_url) from a document record using real dataset IDs."""
    explicit_url = (doc.get("url") or "").strip()
    ext_id = str(doc.get("id") or "").strip()
    if explicit_url:
        return explicit_url, (f"https://arxiv.org/pdf/{ext_id}" if _ARXIV_ID_RE.match(ext_id) else "")
    if _ARXIV_ID_RE.match(ext_id):
        return f"https://arxiv.org/abs/{ext_id}", f"https://arxiv.org/pdf/{ext_id}"
    return "", ""


def build_snippet(abstract, max_len=200):
    """Truncate an abstract without splitting inside LaTeX `$ ... $` or `$$ ... $$` formulas."""
    text = re.sub(r"\s+", " ", (abstract or "")).strip()
    if len(text) <= max_len:
        return text

    # Track unescaped $ / $$ math spans so truncation never leaves an unclosed delimiter.
    i = 0
    open_pos = None
    delim = None
    cut = max_len
    scan_limit = min(len(text), max_len + 80)
    while i < scan_limit:
        if text[i] == "\\" and i + 1 < scan_limit and text[i + 1] == "$":
            i += 2
            continue
        if text[i] == "$":
            tok = "$$" if (i + 1 < scan_limit and text[i + 1] == "$") else "$"
            if open_pos is None:
                if i >= max_len:
                    break
                open_pos = i
                delim = tok
            elif tok == delim:
                end_pos = i + len(tok)
                open_pos = None
                delim = None
                if end_pos > max_len:
                    cut = end_pos
                    break
            i += len(tok)
            continue
        if open_pos is None and i >= max_len:
            break
        i += 1

    # If a formula started before max_len and did not close within scan_limit, cut before it.
    if open_pos is not None:
        cut = open_pos if open_pos > max_len // 3 else max_len
    elif cut == max_len:
        space_pos = text.rfind(" ", max_len // 2, max_len + 1)
        if space_pos != -1:
            cut = space_pos

    return text[:cut].rstrip() + "..."

try:
    from search.semantic import load_semantic
except ImportError:     #Checking if numpy is installed or not.
    load_semantic = None

CANDIDATES = 200   #the number of papers which are checked for the bonuses.


class SearchEngine:
    def __init__(self, reader=None, use_semantic=True):
        self.reader = reader or IndexReader()
        self.semantic = None    #stays None (semantic search off) if numpy or the GloVe file is missing.
        if use_semantic and load_semantic is not None:
            self.semantic = load_semantic(self.reader)

    #It turns the text in the query into word and wordID
    def _terms(self, query):
        
        terms, seen = [], set()     #terms is the output list and seen keeps the check of those record of those words already handled.
        for w in tokenize(query or ""):   #cleaning the query by looping over each word.
            if w in seen:   #condition to check the repeated words.
                continue
            seen.add(w)

            wid = self.reader.lookup_word(w)    #looks up the wordID (None if missing from index).
            terms.append((w, wid))
        return terms    #Returns every unique query word alongside its Id (or None).

    #It gives the word itself (weight 1) plus its similar words (lower weight) so that semantic search can use them.
    def _variants(self, word, wid):
        variants = []
        if wid is not None:
            variants.append((wid, 1.0))     #the exact word always counts fully.
        similar_words = []
        if self.semantic is not None:
            for sw, sim in self.semantic.similar(word):     #GloVe neighbours of the word with their similarity.
                swid = self.reader.lookup_word(sw)
                if swid is not None and swid != wid:
                    variants.append((swid, WEIGHTS["semantic"] * sim))  #a similar word counts less than the exact word.
                    similar_words.append(sw)
        return variants, similar_words

    #search is the main method. It is set by default to the first page.
    def search(self, query, page=1, page_size=10, sort="relevance"):
        
        start = time.perf_counter()     #starts the clock to record the start time.
        page = max(1, int(page))
        page_size = max(1, int(page_size))
        terms = self._terms(query)      #gets the word pairs (i.e. word, wordID or None)
        n_docs = self.reader.num_docs() #gets the total number of papers (i.e. 55000)
        qwords = [w for w, _ in terms]      #gives just the list of query words. It is needed by doc_bonus for category check.
        expanded = [w for w, wid in terms if wid is not None]     #words searched, starting with known query terms.

        if not terms:
            return {
                "query": query,
                "total": 0,
                "page": page,
                "page_size": page_size,
                "took_ms": round((time.perf_counter() - start) * 1000),
                "expanded_terms": [],
                "results": [],
            }

        #creating the empty dictionaries. Both are indexed by doc_id
        score = {}          #sum of word scores for a doc
        matched = {}        #how many query words the doc contains (exact or semantic)
        exact_matched = {}  #how many exact query words the doc contains

        #loop to check the score.
        for word, wid in terms:     #checks one query word at each time.
            variants, similar_words = self._variants(word, wid)     #the word itself and its similar words.
            if not variants:
                # Required AND query term has neither an exact match nor semantic matches.
                return {
                    "query": query,
                    "total": 0,
                    "page": page,
                    "page_size": page_size,
                    "took_ms": round((time.perf_counter() - start) * 1000),
                    "expanded_terms": expanded,
                    "results": [],
                }
            expanded += [w for w in similar_words if w not in expanded]
            counted = set()     #papers which are already counted for this query word.
            exact_counted = set()

            for vid, weight in variants:
                idf_value = idf(n_docs, self.reader.doc_freq(vid))  #computes the rarity of word.
                is_exact = (vid == wid)
                
                for doc_id, tf_t, tf_a, pos in self.reader.get_postings(vid):  #fethes the words postings from the barrels loops over each of them.
                    score[doc_id] = score.get(doc_id, 0.0) + weight * word_score(tf_t, tf_a, pos, idf_value)  #adds the word's score to the running total.
                    if is_exact and doc_id not in exact_counted:
                        exact_counted.add(doc_id)
                        exact_matched[doc_id] = exact_matched.get(doc_id, 0) + 1
                    if doc_id not in counted:   #a word and its similar words count as ONE matched word.
                        counted.add(doc_id)
                        matched[doc_id] = matched.get(doc_id, 0) + 1    #counts the one more query words matched for that paper.

        # first pass: exact query matches first, then text score.
        # keep only papers that contain ALL the query words (AND), best score first
        needed = len(terms)
        ranked = sorted(
            (d for d in score if matched[d] == needed),
            key=lambda d: (exact_matched.get(d, 0), score[d]),
            reverse=True,
        )

        # second pass: only the top candidates get the paper-level bonuses
        lo = (page - 1) * page_size     #where the page starts in the list. Page 1 will be 0, page 2 will be 10 and so on.
        top = ranked[:max(CANDIDATES, lo + page_size)]  #takes the first 200 papers and accounts for the deep pages aswell.
        docs = {d: self.reader.get_doc(d) for d in top}    #Reads thos papers from disk into dictionary.
        final = {d: score[d] + doc_bonus(docs[d], qwords) for d in top}     #calculates the final score by adding the text score and the paper level bonus.

        #Sorting the top papers according to requested sort order.
        if sort == "newest":
            top.sort(
                key=lambda d: (docs[d].get("update_date") or "", exact_matched.get(d, 0), final[d]),
                reverse=True,
            )
        elif sort == "oldest":
            top.sort(
                key=lambda d: (docs[d].get("update_date") or "9999-99-99", -exact_matched.get(d, 0), -final[d]),
            )
        else:
            top.sort(
                key=lambda d: (exact_matched.get(d, 0), final[d], docs[d].get("update_date") or ""),
                reverse=True,
            )

        #Building the answer. It takes only 10 papers of each page.
        results = []
        for doc_id in top[lo:lo + page_size]:
            doc = docs[doc_id]
            snippet = build_snippet(doc.get("abstract") or "")
            source_url, pdf_url = resolve_paper_urls(doc)
            results.append({    #For each paper one result entry is created.
                "doc_id": doc_id,
                "id": doc.get("id", f"doc-{doc_id}"),
                "title": doc.get("title", ""),
                "snippet": snippet,   #takes just the preview.
                "categories": doc.get("categories", ""),
                "authors": doc.get("authors", ""),
                "update_date": doc.get("update_date", ""),
                "url": source_url,
                "pdf_url": pdf_url,
                "score": round(final[doc_id], 2),
            })

        return {
            "query": query,
            "total": len(ranked),   #how many papers matched.
            "page": page,
            "page_size": page_size,
            "took_ms": round((time.perf_counter() - start) * 1000),     #calculates the duration for search.
            "expanded_terms": expanded,   #words which were searched, including the similar words.
            "results": results,
        }