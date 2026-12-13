#The author of this code is Muhammad Talal Tahir.
#The purpose of this program is to test the index_reader.py file. It checks the code for both sample and the full dataset.

import time
from indexer.index_reader import IndexReader

t = time.time()
r = IndexReader()
print(f"startup: {time.time() - t:.2f}s")

print("docs:", r.num_docs())
print("words:", len(r.all_words()))

wid = r.lookup_word("quantum")
print("quantum id:", wid, "doc_freq:", r.doc_freq(wid))

post = r.get_postings(wid)
print("postings:", len(post), post[:3])
assert len(post) == r.doc_freq(wid), "postings count != doc_freq"

print("first doc title:", r.get_doc(post[0][0])["title"])

assert r.lookup_word("zzzzqqq") is None
assert r.get_postings(-1) == []
assert r.doc_freq(-1) == 0
print("all OK")