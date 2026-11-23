#FORWARD INDEX
#stores all documents with all the words they contain, along with some other info of where and how each word is present
#FORMAT: [wordID, freq_title, freq_abstract, first_pos] for each word in each paper 
# first_pos is -1 if word is not in abstract, only in title
#for 55k entries having 90 words each(estimate), theres gonna be 55000 x 90 = 5 million entries
#same for inverted index

#implemented in python because it uses tokenizer.py
from collections import Counter
from common.tokenizer import tokenize
from indexer.lexicon import load_lexicon
import json

def make_forward_entry(doc, lexicon):
    title_tokens = tokenize(doc["title"])
    abstract_tokens = tokenize(doc["abstract"])

    tf_title = Counter(title_tokens)          # word -> times in title
    tf_abstract = Counter(abstract_tokens)    # word -> times in abstract

    first_pos = {}                            # word -> first position in abstract
    for pos, word in enumerate(abstract_tokens):
        if word not in first_pos:
            first_pos[word] = pos

    entries = []
    for word in sorted(set(title_tokens) | set(abstract_tokens)):
        word_id = lexicon[word][0]
        entries.append([word_id, tf_title[word], tf_abstract[word], first_pos.get(word, -1)])
    return {"d": doc["doc_id"], "w": entries}

def build_forward_index(docs_path, lexicon_path, out_path):
    lexicon = load_lexicon(lexicon_path)
    count = 0
    with open(docs_path, "r", encoding="utf-8") as docs, \
         open(out_path, "w", encoding="utf-8") as out:
        for line in docs:
            
            doc = json.loads(line)
            entry = make_forward_entry(doc, lexicon)
            out.write(json.dumps(entry) + "\n")
            count += 1
    return count


if __name__ == "__main__":
    n = build_forward_index("data/index/docs.jsonl",
                            "data/index/lexicon.tsv",
                            "data/index/forward.jsonl")
    print("forward entries written:", n)