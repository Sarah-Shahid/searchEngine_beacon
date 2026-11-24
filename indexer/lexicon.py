#lexicon: gives each word present an ID
        #stores all words alphabetically which will help in autocomplete
        #saves the dictionary created in lexicon.tsv, where each word has three fields: word/word ID/doc_frequency
        #doc_freq matters for ranking.

import json  #to read .jsonl file
from common.tokenizer import tokenize  #uses the tokenization function

#REQUIREMENT: "Data structures and Algorithms" must return pages containing all four words, including "and". 
def collect_doc_freq(docs_path):
    # doc_freq[word] = number of papers that contain this word
    doc_freq = {}
    with open(docs_path, "r", encoding="utf-8") as f:
        for line in f:         #loads one paper(1 line) at a time
            doc = json.loads(line)

            #set() removes duplicates inside one paper, so a word used 10 times in one abstract still counts as 1 paper.
            words = set(tokenize(doc["title"])) | set(tokenize(doc["abstract"]))
            for w in words: 
                doc_freq[w] = doc_freq.get(w, 0) + 1  #this line counts the frequency of each word, 
                #the current count, or 0 if we've never seen this word, plus one
    return doc_freq

#function to assign word IDs and save the file
def write_lexicon(doc_freq, out_path):
    words = sorted(doc_freq)                      # alphabetical order
    #loop through sorted words and assign IDs
    with open(out_path, "w", encoding="utf-8") as f:
        for word_id, word in enumerate(words):    # first word gets 0, next 1...
            f.write(f"{word}\t{word_id}\t{doc_freq[word]}\n") #format of the text in .tsv file
    return len(words)

#reads lexicon.tsv into a word --> wordID, doc_frequency dictionary
#this is used to make forward index
def load_lexicon(path):
    lexicon = {}                                  # word -> (word_id, doc_freq)
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            word, word_id, df = line.rstrip("\n").split("\t") #assigns the 3 fields to 3 variables
            lexicon[word] = (int(word_id), int(df))
    return lexicon


#test block
if __name__ == "__main__":
    df = collect_doc_freq("data/index/docs.jsonl")  #count words
    n = write_lexicon(df, "data/index/lexicon.tsv")  #write all into a file
    print("words written:", n)  

    lex = load_lexicon("data/index/lexicon.tsv") #read the file and to lookup words.
    print("quantum ->", lex.get("quantum"))
    print("the ->", lex.get("the"))
    print ("curve", lex.get("curve"))