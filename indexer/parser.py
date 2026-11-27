#Every paper in docs.jsonl keeps its original arXiv ID ("1104.1651"). 
#The link to the paper is built from it: which is shown in results
#https://arxiv.org/abs/1104.1651

from common.tokenizer import clean_text  #importing a function from another folder
import os
import struct
import json
import sys #this allows for command line arguments 

def read_dataset(path):
    # yields one paper (a dict) at a time, so we never hold the whole file in RAM
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line:
                yield json.loads(line)
                #With yield, we read one paper, process it, write the result, and forget it for efficient memeory use.


#builds the document file with docIDS and also the offset file for searching 
def build_doc_store(dataset_path, out_dir):
    os.makedirs(out_dir, exist_ok=True)                      #make the folder if missing
    docs_path = os.path.join(out_dir, "docs.jsonl")         
    offsets_path = os.path.join(out_dir, "doc_offsets.bin")  #we make the offset file so we can reach each document nstantly

    count = 0
    with open(docs_path, "wb") as out, open(offsets_path, "wb") as off:   # "wb" = binary
        for doc_id, paper in enumerate(read_dataset(dataset_path)):
            doc = {
                "doc_id": doc_id,
                "id": paper["id"],
                "title": clean_text(paper["title"]),
                "abstract": clean_text(paper["abstract"]),
                "categories": paper["categories"],
                "update_date": paper["update_date"],
                "authors": paper["authors"],
                "num_versions": len(paper["versions"]),
            }
            line = (json.dumps(doc) + "\n").encode("utf-8")       #text -> bytes
            off.write(struct.pack("<Q", out.tell()))              # save start position, out.tell how many bytes have been written 
            out.write(line)
            count += 1
    return count

def get_doc(doc_id, out_dir="data/index"):
    offsets_path = os.path.join(out_dir, "doc_offsets.bin")
    docs_path = os.path.join(out_dir, "docs.jsonl")

    with open(offsets_path, "rb") as off:
        off.seek(doc_id * 8)                      # jump to this doc's note
        (start,) = struct.unpack("<Q", off.read(8))   # 8 bytes -> number

    with open(docs_path, "rb") as f:
        f.seek(start)                             # jump to the paper itself
        return json.loads(f.readline())

    
if __name__ == "__main__":
    # use the path given on the command line, or the sample if none is given
    #when we use the whole dataset, we'd need input from command line
    dataset = sys.argv[1] if len(sys.argv) > 1 else "data/sample/sample_200.jsonl"
    n = build_doc_store(dataset, "data/index")
    print("documents written:", n)

    last = get_doc(n - 1)
    print("last doc:", last["doc_id"], last["title"])