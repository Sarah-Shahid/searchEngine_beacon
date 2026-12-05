#The author of this code is Muhammad Talal Tahir.
#The purpose of this program is to test if the barrels.py is working properly.

from indexer.barrels import load_barrel_dir, read_postings
from indexer.inverted import parse_postings_line

directory = load_barrel_dir()
last_barrel = 0
checked = 0

with open("data/index/inverted.txt", encoding="utf-8") as f:
    for line in f:
        wid, plist = parse_postings_line(line)
        assert read_postings(wid, directory) == plist, f"mismatch word {wid}"
        assert directory[wid][0] >= last_barrel, "barrels out of order"
        last_barrel = directory[wid][0]
        checked += 1

print("all", checked, "words OK")