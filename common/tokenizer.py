import re
import unicodedata #library used to remve accents.

MATH_RE = re.compile(r"\$[^$]*\$")
TOKEN_RE = re.compile(r"[a-z0-9]+")

#make the function to strip accents first before making tokens
#this ensures tokenize("Schrödinger") doesnt gives ['schr', 'dinger']
def strip_accents(text):
    # split "ö" into "o" + a combining mark, then drop the marks
    decomposed = unicodedata.normalize("NFKD", text)  #nfkd is the name of the splitting style
    return "".join(c for c in decomposed if not unicodedata.combining(c))

#takes string, return list of words
def tokenize(text):
    text = MATH_RE.sub(" ", text)
    text = strip_accents(text.lower())
    tokens = TOKEN_RE.findall(text) #returns all words as a list
    return [t for t in tokens if len(t) <= 40] #discard words longer than 40

#this function fixes extra spaces and \n
#used in parsing aswell.
def clean_text(text):
    return " ".join(text.split()) #splits whitespaces, then joins by single space.

if __name__ == "__main__":
    print(tokenize("Fast, Sorting!  Schrödinger's algorithms for $O(n \\log n)$ data."))
    print(clean_text("Fast\n  sorting   algorithms"))