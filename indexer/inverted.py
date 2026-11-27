#the forward index is flipped t make inverted
#foward: one paper held in memory to write each line
#inverted: for each line, each of the 55k papers has to be read and this requires huge memory


import json
from collections import defaultdict
from indexer.lexicon import load_lexicon

def build_inverted_index(forward_path):
    # word_id -> list of (doc_id, tf_title, tf_abstract, first_pos)
    postings = defaultdict(list)
    with open(forward_path, "r", encoding="utf-8") as f:
        for line in f:
            entry = json.loads(line)
            doc_id = entry["d"]
            for word_id, tf_t, tf_a, pos in entry["w"]:
                postings[word_id].append((doc_id, tf_t, tf_a, pos))
    return postings

def write_inverted_index(postings, out_path):
    with open(out_path, "w", encoding="utf-8") as f:
        for word_id in sorted(postings):
            parts = [f"{d}:{tt}:{ta}:{p}" for d, tt, ta, p in postings[word_id]]
            f.write(f"{word_id}\t{','.join(parts)}\n")

def parse_postings_line(line):
    word_id, rest = line.rstrip("\n").split("\t")
    postings = []
    for item in rest.split(","):
        d, tt, ta, p = item.split(":")
        postings.append((int(d), int(tt), int(ta), int(p)))
    return int(word_id), postings

if __name__ == "__main__":
    inv = build_inverted_index("data/index/forward.jsonl")
    write_inverted_index(inv, "data/index/inverted.txt")

    lexicon = load_lexicon("data/index/lexicon.tsv")
    word_id, df = lexicon["quantum"]
    with open("data/index/inverted.txt", "r", encoding="utf-8") as f:
        for line in f:
            wid, plist = parse_postings_line(line)
            if wid == word_id:
                print("quantum row read back:", len(plist), "postings")
                print("round trip matches:", plist == inv[word_id])
                break