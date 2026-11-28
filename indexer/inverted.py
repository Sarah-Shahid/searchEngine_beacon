#the forward index is flipped to make inverted
#foward: one paper held in memory to write each line
#takes more memory 
#no on entries is 5 million, same as forward

import json #to read the forward.jsonl file
from collections import defaultdict
from indexer.lexicon import load_lexicon

#input= path of farward index file
def build_inverted_index(forward_path):
    # word_id -> list of (doc_id, tf_title, tf_abstract, first_pos)
    #create a dict to store all listings of wordID
    postings = defaultdict(list)
    with open(forward_path, "r", encoding="utf-8") as f:   #'with' makes the file close automatically after its read.
        for line in f:
            entry = json.loads(line)  #reading json into a dictionary
            doc_id = entry["d"]
            for word_id, tf_t, tf_a, pos in entry["w"]:  #loops through each word of current docID
                #now convert that words info and add it to the list for that wordID
                #actual conversion happens here
                postings[word_id].append((doc_id, tf_t, tf_a, pos))
    return postings

#parameters= the completed dictionaryof inverted index, location to write it.
def write_inverted_index(postings, out_path):
    with open(out_path, "w", encoding="utf-8") as f: #w is the write mode.
        for word_id in sorted(postings):   #ASCENDING order
            #converts the entry to a string
            parts = [f"{d}:{tt}:{ta}:{p}" for d, tt, ta, p in postings[word_id]]
            f.write(f"{word_id}\t{','.join(parts)}\n")  #joins all strings for that word, separated by commas


#this reads the txt file of inverted index into memery so it can used by search engine.
#read file, search engine cant lookup using text strings
def parse_postings_line(line):
    word_id, rest = line.rstrip("\n").split("\t")  #split the line at tab, remove newline
    postings = []
    #each entry of inverted index is split fully. the values converted to int
    for item in rest.split(","):
        d, tt, ta, p = item.split(":")
        postings.append((int(d), int(tt), int(ta), int(p)))
    return int(word_id), postings  #output is structured python data

if __name__ == "__main__":
    #build inverted using forward
    inv = build_inverted_index("data/index/forward.jsonl")
    write_inverted_index(inv, "data/index/inverted.txt")

    lexicon = load_lexicon("data/index/lexicon.tsv")
    word_id, df = lexicon["quantum"]
    with open("data/index/inverted.txt", "r", encoding="utf-8") as f:
        for line in f:
            wid, plist = parse_postings_line(line)
            if wid == word_id:  #check if wordId taken from lexicon matches that from II
                print("quantum row read back:", len(plist), "postings")
                print("round trip matches:", plist == inv[word_id]) #plist= instances of that word, just a check
                break