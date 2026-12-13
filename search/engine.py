#The author of this code is Muhammad Talal Tahir.
#The purpose of this program is to take the query, clean it and then look up each word in the query.
#It returns those papers which have those words. it then gets the scores for those papers from ranking.py. Sorting is then done and fetches 10 pages. and the result.

import time
from common.tokenizer import tokenize
from indexer.index_reader import IndexReader
from search.ranking import WEIGHTS, idf, word_score, doc_bonus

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
        for w in tokenize(query):   #cleaning the query by looping over each word.
            if w in seen:   #condition to check the repeated words.
                continue
            seen.add(w)

            wid = self.reader.lookup_word(w)    #looks up the wordID. If present in the index  it is saved alongside its wordID. Unknown words are dropped.
            if wid is not None:
                terms.append((w, wid))
        return terms    #Returns the word alongside its Id.

    #It gives the word itself (weight 1) plus its similar words (lower weight) so that semantic search can use them.
    def _variants(self, word, wid):
        variants = [(wid, 1.0)]     #the exact word always counts fully.
        similar_words = []
        if self.semantic is not None:
            for sw, sim in self.semantic.similar(word):     #GloVe neighbours of the word with their similarity.
                swid = self.reader.lookup_word(sw)
                if swid is not None:
                    variants.append((swid, WEIGHTS["semantic"] * sim))  #a similar word counts less than the exact word.
                    similar_words.append(sw)
        return variants, similar_words

    #search is the main method. It is set by default to the first page.
    def search(self, query, page=1, page_size=10):
        
        start = time.perf_counter()     #starts the clock to record the start time.
        terms = self._terms(query)      #gets the word pairs (i.e. word, wordID)
        n_docs = self.reader.num_docs() #gets the total number of papers (i.e. 55000)
        qwords = [w for w, _ in terms]      #gives just the list of query words. It is needed by doc_bonus for category check.
        expanded = list(qwords)     #the words which are searched. Similar words get added to it below.

        #creating the empty dictionaries. Both are indexed by doc_id
        score = {}      #sum of word scores for a doc
        matched = {}    #how many query words the doc contains

        #loop to check the score.
        for word, wid in terms:     #checks one query word at each time.
            variants, similar_words = self._variants(word, wid)     #the word itself and its similar words.
            expanded += [w for w in similar_words if w not in expanded]
            counted = set()     #papers which are already counted for this query word.

            for vid, weight in variants:
                idf_value = idf(n_docs, self.reader.doc_freq(vid))  #computes the rarity of word.
                
                for doc_id, tf_t, tf_a, pos in self.reader.get_postings(vid):  #fethes the words postings from the barrels loops over each of them.
                    score[doc_id] = score.get(doc_id, 0.0) + weight * word_score(tf_t, tf_a, pos, idf_value)  #adds the word's score to the running total.
                    if doc_id not in counted:   #a word and its similar words count as ONE matched word.
                        counted.add(doc_id)
                        matched[doc_id] = matched.get(doc_id, 0) + 1    #counts the one more query words matched for that paper.

        # first pass: more query words matched first, then text score. paper with more query words comes first. In that category, paper with more score is ranked first.
        # keep only papers that contain ALL the query words (AND), best score first
        needed = len(terms)
        ranked = sorted((d for d in score if matched[d] == needed), key=lambda d: score[d], reverse=True)  #it sorts the docIDs since the dictionary loops over its keys.

        # second pass: only the top candidates get the paper-level bonuses
        lo = (page - 1) * page_size     #where the page starts in the list. Page 1 will be 0, page 2 will be 10 and so on.
        top = ranked[:max(CANDIDATES, lo + page_size)]  #takes the first 200 papers and accounts for the deep pages aswell.
        docs = {d: self.reader.get_doc(d) for d in top}    #Reads thos papers from disk into dictionary.
        final = {d: score[d] + doc_bonus(docs[d], qwords) for d in top}     #calculates the final score by adding the text score and the paper level bonus.

        #Sorting the top papers again but this time with bonuses. Order is words matched first, then final score, then the update date. ties go to the newest paper
        top.sort(key=lambda d: (matched[d], final[d], docs[d]["update_date"]),
                 reverse=True)

        #Building the answer. It takes only 10 papers of each page.
        results = []
        for doc_id in top[lo:lo + page_size]:
            doc = docs[doc_id]
            results.append({    #For each paper one result entry is created.
                "doc_id": doc_id,
                "id": doc["id"],
                "title": doc["title"],
                "snippet": doc["abstract"][:200] + "...",   #takes just the preview.
                "categories": doc["categories"],
                "authors": doc["authors"],
                "update_date": doc["update_date"],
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