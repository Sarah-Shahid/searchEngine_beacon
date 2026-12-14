#The author of this program is Muhammad Talal Tahir.
#The purpose of this program is to wrap the lexicon, read_postings()
#and the documents which are stored. This is done so that the search code 
#does not directly interact with the files. Instead it will contact this file.

#importing the file reading logic that is already created.
import json
import os
from indexer.lexicon import load_lexicon
from indexer.barrels import load_barrel_dir, read_postings
from indexer.parser import get_doc
from indexer.delta import DeltaStore

#Setting the constant for storing the initial path where index files are present.
INDEX_DIR = "data/index"

class IndexReader:

    #it works automatically when the class runs. index_dir is the folder to read data from.
    def __init__(self, index_dir = INDEX_DIR):
        self.index_dir = index_dir
        lex_path = os.path.join(index_dir, "lexicon.tsv")
        dir_path = os.path.join(index_dir, "barrel_dir.tsv")
        off_path = os.path.join(index_dir, "doc_offsets.bin")

        if os.path.exists(lex_path) and os.path.exists(dir_path) and os.path.exists(off_path):
            self.lexicon = load_lexicon(lex_path)     #Builds the path, then reads it and then returns a dictionary in the form: (wordID, doc_freq)
            self.directory = load_barrel_dir(index_dir)     #reads barrel.tsv into dictionary like: wordID -> (barrel, offset, length)
            self.df = {wid: df for wid, df in self.lexicon.values()}    #lexicon.values() gives the wordID and doc_freq pairs. for each pair an entry is created wordID: doc_freq. This way doc_freq gets a wordID and prevents the whole lexicon search each time
            self._num_docs = os.path.getsize(off_path) // 8       #getsize returns the size of the file in bytes. It is floored by 8 so that we get thhe number of documents since parser creates a document of size 8.
        else:
            self.lexicon = {}
            self.directory = {}
            self.df = {}
            self._num_docs = 0

        self.delta = DeltaStore(index_dir, self._num_docs, self.lexicon)
        self._ext_id_cache = None


    #Method to lookup the word in lexicon. if the word exists it returns wordID, else it returns none.
    def lookup_word(self, word):
        entry = self.lexicon.get(word)  #looks up the word in lexicon.
        if entry: 
            return entry[0]     #returns the wordID of that word.
        return self.delta.snapshot.word_to_id.get(word)

    #doc_freq method looks up the wordID in df. It returns 0 for the unkown IDs.
    def doc_freq(self, word_id):    
        return self.df.get(word_id, 0) + self.delta.snapshot.id_to_df.get(word_id, 0)

    #get_postings method passes the wordID, directory dictionay and the folder to the read_postings() method in barrels.
    def get_postings(self,word_id):
        base = read_postings(word_id, self.directory, self.index_dir)
        extra = self.delta.snapshot.postings.get(word_id)
        if not extra:
            return base
        if not base:
            return list(extra)
        return base + extra

    #get_doc method passes the docID and the folder to the get_doc function in parser. This returns the whole paper as a dictionary.
    def get_doc(self, doc_id):
        if not isinstance(doc_id, int) or doc_id < 0:
            raise IndexError(f"Invalid doc_id {doc_id}: must be a non-negative integer")
        snap = self.delta.snapshot
        total = self._num_docs + snap.num_docs
        if doc_id >= total:
            raise IndexError(f"doc_id {doc_id} out of range (total docs: {total})")
        if doc_id < self._num_docs:
            return get_doc(doc_id, self.index_dir)
        return get_doc(doc_id - self._num_docs, self.delta.delta_dir)

    def find_doc(self, identifier):
        """Fetch a paper by integer doc_id or external arXiv/custom ID string."""
        str_id = str(identifier).strip()
        if str_id.isdigit():
            idx = int(str_id)
            if 0 <= idx < self.num_docs():
                return self.get_doc(idx)

        snap = self.delta.snapshot
        if str_id in snap.ext_id_to_doc_id:
            return self.get_doc(snap.ext_id_to_doc_id[str_id])

        docs_path = os.path.join(self.index_dir, "docs.jsonl")
        if os.path.exists(docs_path):
            if self._ext_id_cache is None:
                cache = {}
                with open(docs_path, "r", encoding="utf-8") as f:
                    for line in f:
                        line = line.strip()
                        if line:
                            d = json.loads(line)
                            cache[str(d["id"])] = int(d["doc_id"])
                self._ext_id_cache = cache
            if str_id in self._ext_id_cache:
                return self.get_doc(self._ext_id_cache[str_id])

        raise KeyError(f"Document '{identifier}' not found")

    #num_docs returns the documents count needed for ranking.
    def num_docs(self):
        return self._num_docs + self.delta.snapshot.num_docs

    def base_num_docs(self):
        return self._num_docs

    def delta_num_docs(self):
        return self.delta.snapshot.num_docs

    #all_word method returns the word and doc_freq. The items() method returns the word along with wordID and doc_freq. It is used for autocomplete and in ranking.
    def all_words(self):
        snap = self.delta.snapshot
        words = [(w, df + snap.id_to_df.get(wid, 0)) for w, (wid, df) in self.lexicon.items()]
        for w, wid in snap.word_to_id.items():
            words.append((w, snap.id_to_df.get(wid, 0)))
        return words

    def add_document(self, doc_data):
        """Dynamically index one structured document dict without blocking searches."""
        added_ids, updated_words = self.delta.add_documents([doc_data])
        return added_ids[0], updated_words

    def add_documents(self, docs):
        """Dynamically index multiple document dicts without blocking searches."""
        return self.delta.add_documents(docs)

    def add_json_file(self, file_path):
        """Dynamically index documents from a .json or .jsonl file."""
        return self.delta.add_json_file(file_path)

    def add_text_file(self, file_path, metadata=None):
        """Dynamically index a plain .txt document."""
        return self.delta.add_text_file(file_path, metadata=metadata)

    