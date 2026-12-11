#purpose of this file is to build the whole index in 1 command, 
#runs the parser, lexicon, forward and then inverted code, and then barrels in sequence to build 
#and write the whole index which can be used for querying.

import sys  #allows command line arguments
import time
from indexer.parser import build_doc_store
from indexer.lexicon import collect_doc_freq, write_lexicon
from indexer.forward import build_forward_index
from indexer.inverted import build_inverted_index, write_inverted_index
from indexer.barrels import build_barrels

INDEX_DIR = "data/index"

def timed(label, func, *args):
    # runs func(*args), prints how long it took, returns its result
    #to check execution time
    start = time.time()
    result = func(*args)
    print(f"{label}: {time.time() - start:.1f}s")  #current time-execution time
    return result

#parameter: original dataset location
def main(dataset_path):
    #define all 4 output files
    docs = f"{INDEX_DIR}/docs.jsonl"
    lexicon = f"{INDEX_DIR}/lexicon.tsv"
    forward = f"{INDEX_DIR}/forward.jsonl"
    inverted = f"{INDEX_DIR}/inverted.txt"

    #build the index from start to finish in sequence
    total_start = time.time()
    n = timed("1/5 document store", build_doc_store, dataset_path, INDEX_DIR)
    print("    documents:", n)

    doc_freq = timed("2/5 lexicon, counting words", collect_doc_freq, docs)
    timed("    lexicon, writing file", write_lexicon, doc_freq, lexicon)

    timed("3/5 forward index", build_forward_index, docs, lexicon, forward)

    postings = timed("4/5 inverted index, building", build_inverted_index, forward)
    timed("    inverted index, writing file", write_inverted_index, postings, inverted)
    #calls the build barrels function
    timed("5/5 barrels", build_barrels, inverted)

    print(f"done in {time.time() - total_start:.1f}s")

if __name__ == "__main__":
    #determines which dataset to process
    #sys.argv stores arg from command line
    dataset = sys.argv[1] if len(sys.argv) > 1 else "data/sample/sample_200.jsonl"
    main(dataset)