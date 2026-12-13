#The author of this program is Muhammad Talal Tahir.
#The purpose of this program is to rank the pages according to their score.
#The score is based on the word_score, doc_bonus and the weights selected.


import math
from common.tokenizer import tokenize

CURRENT_YEAR = 2026

#Setting the weights for each thing.
WEIGHTS = {
    "title": 1.0,      # W_TITLE
    "pos": 1.0,        # W_POS
    "date": 1.0,       # W_DATE
    "versions": 0.5,   # W_VER
    "category": 1.0,   # W_CAT
    "semantic": 0.3,   # weight of similar word compared with exact word
}

#idf function is inverse document frequency. It tells how rare or special a word is.
def idf(num_docs, df):  #it takes the document numbers (i.e. 55000) and the document frequency. it returns the score for each word. high score means higher value.
    return math.log(num_docs / df)

#word_score function calculates the score for each word. It takes frequency of word in title and in abstract and the first position where of it in abstract. It also takes the idf of that word.
def word_score(tf_title, tf_abs, first_pos, idf_value):
    #score of 1 word in 1 paper (title counts 3x in the frequency part)
    s = 1 + math.log(tf_abs + 3 * tf_title)    

    if tf_title > 0:    #check if the word is in the title then add the weight set for title.
        s += WEIGHTS["title"]   
        
    if first_pos >= 0:  #checks and adds the early position bonus for the word. If the word is in earlier position it gets more bonus rather than word present at later position.
        s += WEIGHTS["pos"] / (1 + first_pos / 50)
    return idf_value * s    #multiplies the score with idf so that a rare word has more score.

#doc_bonus function checks if the worth of the paper. It takes the full paper and the list of query words.
def doc_bonus(doc, query_words):
    #paper-level bonuses: newer, more revisions, matching category
    try:
        year = int(doc["update_date"][:4])  #takes the year in which the paper was updated.
    except (ValueError, TypeError):
        year = CURRENT_YEAR     #if the date is missing, use the current year.

    age = max(0, CURRENT_YEAR - year)   #calculates the age of paper.
    bonus = WEIGHTS["date"] / (1 + age / 5)     #if the paper is older, it carries less weight and if it is newer it carries more weight.
    bonus += WEIGHTS["versions"] * math.log(1 + doc["num_versions"])    #if the paper has more number  of versions then it carries more weight as it is more established.

    if set(tokenize(doc["categories"])) & set(query_words):     #checks and splits the categories and then checks if the category matches with the query word. 
        bonus += WEIGHTS["category"]    #if the category matches then the category bonus is added.
    
    
    return bonus 