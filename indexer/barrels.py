#The author of this code is Muhammad Talal Tahir.
#The purpose of this code is to create and implement barrels. 
#The inverted index is split into barrels. It has contiguous wordID ranges.
#The output of this would be barrel_dir.tsv.

import os
from indexer.inverted import parse_postings_line


NUM_BARRELS = 32
INDEX_DIR = "data/index"

def build_barrels(inverted_path, out_dir = INDEX_DIR, num_barrels = NUM_BARRELS):
    barrels_dir = os.path.join(out_dir,"barrels")
    os.makedirs(barrels_dir,exist_ok = True)

    total = os.path.getsize(inverted_path)
    target = total // num_barrels + 1

    files = [open(os.path.join(barrels_dir, f"barrel_{i:02d}.txt"), "wb")
             for i in range(num_barrels)]
    offsets = [0] * num_barrels
    b = 0
    count = 0

    try:
        with open(inverted_path, "rb") as src, \
            open(os.path.join(out_dir, "barrel_dir.tsv"), "wb") as d:
            for raw  in src:
                line = raw.rstrip(b"\r\n")
                if not line:
                    continue
                word_id = int(line.split(b"\t", 1)[0])
                data = line + b"\n"

                if offsets[b] >= target and b < num_barrels - 1:
                    b += 1

                files[b].write(data)
                d.write(f"{word_id}\t{b}\t{offsets[b]}\t{len(data)}\n".encode())
                offsets[b] += len(data)
                count +=1
    finally:
        for f in files:
            f.close()
    return count

def load_barrel_dir(out_dir = INDEX_DIR):

    directory = {}
    with open(os.path.join(out_dir, "barrel_dir.tsv"), encoding = "utf-8") as f:
        for line in f:
            w, b, off, ln = map(int, line.split("\t"))
            directory[w] = (b, off, ln)

    return directory

def read_postings(word_id, directory, out_dir = INDEX_DIR):

    if word_id not in directory:
        return []
    b, off, ln = directory[word_id]
    path = os.path.join(out_dir, "barrels", f"barrel_{b:02d}.txt")
    with open(path, "rb") as f:
        f.seek(off)
        data = f.read(ln)
    return parse_postings_line(data.decode("utf-8"))[1]

if __name__ == "__main__":
    n = build_barrels(f"{INDEX_DIR}/inverted.txt")
    print("words written to barrels: ", n)
