#FORWARD INDEX
#stores all documents with all the words they contain, along with some other info of where and how each word is present
#FORMAT: [wordID, freq_title, freq_abstract, first_pos] for each word present in each paper 
# first_pos is -1 if word is not in abstract, only in title
#for 55k docs having 90 words each(estimate), theres gonna be 55000 x 90 = 5 million word entries
#same for inverted index --> 5 million entries but grped by word, not by doc

#implemented in python because it uses tokenizer.py
from collections import Counter
from common.tokenizer import tokenize
from indexer.lexicon import load_lexicon
import json

#builds the line for one paper (all words of that paper are in one line in file.)
def make_forward_entry(doc, lexicon):
    #convert the title and abstract text into list of words
    title_tokens = tokenize(doc["title"])
    abstract_tokens = tokenize(doc["abstract"])

    #Counter automatically loops through the list and groups identical words together,
    #counting how many times each unique word appears.
    tf_title = Counter(title_tokens)          # frequency in title
    tf_abstract = Counter(abstract_tokens)    # frequency in abstract

    #last entry in forward index, position of its 1st appearance in abstract
    first_pos = {}                            # word -> first position in abstract
    for pos, word in enumerate(abstract_tokens):
        if word not in first_pos:
            first_pos[word] = pos

    entries = []
    #sorted function visits all words in the list alphabetically
    for word in sorted(set(title_tokens) | set(abstract_tokens)):  #set->removes duplicates
        word_id = lexicon[word][0] #looks up wordID from lexicon. lexicon[word][0] takes the first entry of the wordID, docFreq pair from lexicon
        entries.append([word_id, tf_title[word], tf_abstract[word], first_pos.get(word, -1)])
    return {"d": doc["doc_id"], "w": entries}
    #returns the word info, loop gives for all words present in that doc.

#makes the entry for each paper
def build_forward_index(docs_path, lexicon_path, out_path):
    #load lexicon outside the loop once, because its size is small
    lexicon = load_lexicon(lexicon_path)
    count = 0
    with open(docs_path, "r", encoding="utf-8") as docs, \
         open(out_path, "w", encoding="utf-8") as out: #this with line opens input and output together
        
        #loop to read one paper at a time
        for line in docs:     
            doc = json.loads(line) #the json function converts the line into a dictionary
            entry = make_forward_entry(doc, lexicon) #makes the forward entry of the current paper, doc
            out.write(json.dumps(entry, separators=(",", ":")) + "\n")
            count += 1
    return count


if __name__ == "__main__":
    n = build_forward_index("data/index/docs.jsonl",  #docIds are coming from here
                            "data/index/lexicon.tsv",  
                            "data/index/forward.jsonl")
    print("Papers written to forward index:", n)