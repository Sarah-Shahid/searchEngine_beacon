import itertools, os
os.makedirs("data/sample", exist_ok=True)
with open("data/raw/arxiv_subset.json", encoding="utf-8") as src, \
     open("data/sample/sample_200.jsonl", "w", encoding="utf-8") as out:
    for line in itertools.islice(src, 200):
        out.write(line)