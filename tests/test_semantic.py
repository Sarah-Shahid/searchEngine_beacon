#The author of this code is Muhammad Talal Tahir.
#The purpose of this code is to check whether the semantic.py is working fine or not.

import time
from indexer.index_reader import IndexReader
from search.engine import SearchEngine

r = IndexReader()
t = time.time()
smart = SearchEngine(r)                       # loads GloVe
print(f"engine + GloVe load: {time.time() - t:.2f}s")

sem = smart.semantic
if sem is None:
    raise SystemExit("GloVe not loaded. Check data/glove/glove.6B.50d.txt and numpy")
print("words with vectors:", len(sem.words))

for w in ["algorithm", "network", "protein", "quantum", "fast", "the"]:
    print(w, "->", [(s, round(x, 2)) for s, x in sem.similar(w)])

plain = SearchEngine(r, use_semantic=False)
for q in ["fast algorithm", "neural network", "quantum computing"]:
    a, b = plain.search(q), smart.search(q)
    print(f'"{q}": plain {a["total"]} results {a["took_ms"]} ms'
          f' | semantic {b["total"]} results {b["took_ms"]} ms')
    print("   searched words:", b["expanded_terms"])