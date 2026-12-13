#The author of this program is Muhammad Talal Tahir.
#The purpose of this program is to wrap the lexicon, read_postings()
#and the documents which are stored. This is done so that the search code 
#does not directly interact with the files. Instead it will contact this file.

#importing the file reading logic that is already created.
import os
from indexer.lexicon import load_lexicon
from indexer.barrels import load_barrel_dir, read_postings
from indexer.parser import get_doc

#Setting the constant for storing the initial path where index files are present.
INDEX_DIR = "data/index"

class IndexReader:

    #it works automatically when the class runs. index_dir is the folder to read data from.
    def __init__(self, index_dir = INDEX_DIR):
        self.index_dir = index_dir
        self.lexicon = load_lexicon(f"{index_dir}/lexicon.tsv")     #Builds the path, then reads it and then returns a dictionary in the form: (wordID, doc_freq)
        self.directory = load_barrel_dir(index_dir)     #reads barrel.tsv into dictionary like: wordID -> (barrel, offset, length)
        self.df = {wid: df for wid, df in self.lexicon.values()}    #lexicon.values() gives the wordID and doc_freq pairs. for each pair an entry is created wordID: doc_freq. This way doc_freq gets a wordID and prevents the whole lexicon search each time
        self._num_docs = os.path.getsize(f"{index_dir}/doc_offsets.bin") // 8       #getsize returns the size of the file in bytes. It is floored by 8 so that we get thhe number of documents since parser creates a document of size 8.


    #Method to lookup the word in lexicon. if the word exists it returns wordID, else it returns none.
    def lookup_word(self, word):
        entry = self.lexicon.get(word)  #looks up the word in lexicon.
        if entry: 
            return entry[0]     #returns the wordID of that word.
        else: 
            return None

    #doc_freq method looks up the wordID in df. It returns 0 for the unkown IDs.
    def doc_freq(self, word_id):    
        return self.df.get(word_id, 0)

    #get_postings method passes the wordID, directory dictionay and the folder to the read_postings() method in barrels.
    def get_postings(self,word_id):
        return read_postings(word_id, self.directory, self.index_dir)

    #get_doc method passes the docID and the folder to the get_doc function in parser. This returns the whole paper as a dictionary.
    def get_doc(self, doc_id):
        return get_doc(doc_id, self.index_dir)

    #num_docs returns the documents count needed for ranking.
    def num_docs(self):
        return self._num_docs

    #all_word method returns the word and doc_freq. The items() method returns the word along with wordID and doc_freq. It is used for autocomplete and in ranking.
    def all_words(self):
        return [(w, df) for w, (wid, df) in self.lexicon.items()]   #loop keeps only the wordID and doc_freq.

    