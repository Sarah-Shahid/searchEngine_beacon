#The author of this program is Muhammad Talal Tahir.
#The purpose of this program is to create the semantic search. This is done so that the
#words having similar meaning can also be found using GloVe word vectors.
#Each word is given a list of 50 numbers. Similar words have similar numbers.

import os
import numpy as np

GLOVE_PATH = os.path.join("data", "glove", "glove.6B.50d.txt")
TOP_K = 3           #similar words added per query word
MIN_SIM = 0.6       #ignore neighbours that have similarity less than this.
MAX_DF_RATIO = 0.2  #words in more than 20% of papers (like "and") are not expanded

class SemanticExpander:
    def __init__(self, reader, glove_path=GLOVE_PATH):
        df_map = dict(reader.all_words())              # word -> doc_freq
        max_df = MAX_DF_RATIO * reader.num_docs()

        # read GloVe line by line, keep ONLY words that are in our lexicon (saves RAM)
        words, vecs = [], []
        with open(glove_path, encoding="utf-8") as f:
            for line in f:
                word, rest = line.split(" ", 1)
                if word in df_map:
                    words.append(word)
                    vecs.append(np.array(rest.split(), dtype=np.float32))

        if not vecs:
            self.matrix = np.empty((0, 0), dtype=np.float32)
            self.words = []
            self.index = {}
            self.allowed = np.empty((0,), dtype=bool)
            return

        matrix = np.vstack(vecs)
        norms = np.linalg.norm(matrix, axis=1, keepdims=True)
        norms[norms == 0] = 1
        self.matrix = matrix / norms        # every vector now has length 1
        self.words = words
        self.index = {w: i for i, w in enumerate(words)}
        # which words are allowed to be expanded or suggested
        self.allowed = np.array([df_map[w] <= max_df for w in words])

    def similar(self, word, top_k=TOP_K, min_sim=MIN_SIM):
        # returns [(similar_word, similarity), ...], best first
        if not self.words or top_k <= 0:
            return []
        i = self.index.get(word)
        if i is None or not self.allowed[i]:
            return []
        # cosine similarity of 'word' with ALL words at once (unit vectors:
        # the dot product IS the cosine)
        sims = self.matrix @ self.matrix[i]
        sims[~self.allowed] = -1.0          # skip very common words
        sims[i] = -1.0                      # skip the word itself
        k = min(top_k, len(self.words))
        best = np.argpartition(-sims, k - 1)[:k]
        best = best[np.argsort(-sims[best])]
        return [(self.words[j], float(sims[j])) for j in best if sims[j] >= min_sim]


def load_semantic(reader, glove_path=GLOVE_PATH):
    # None if the GloVe file is missing, so search still works without it
    if not os.path.exists(glove_path):
        print(f"GloVe file not found at {glove_path}: semantic search is OFF")
        return None
    return SemanticExpander(reader, glove_path)