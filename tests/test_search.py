#the author of this code is Muhammad Talal Tahir.
#The purpose of this program is to check whether the search.py is working properly or not.

from search.engine import SearchEngine

e = SearchEngine()
for q in ["quantum", "data structures and algorithms", "cs", "zzzzqqq", ""]:
    r = e.search(q)
    print(f'"{q}" -> {r["total"]} results, {r["took_ms"]} ms')
    for x in r["results"][:3]:
        print("   ", x["score"], x["categories"], "|", x["title"])