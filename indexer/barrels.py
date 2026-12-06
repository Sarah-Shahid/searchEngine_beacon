#The author of this code is Muhammad Talal Tahir.
#The purpose of this code is to create and implement barrels. 
#The inverted index is split into barrels. It has contiguous wordID ranges.
#The output of this would be barrel_dir.tsv.

#importing os library which helps in creating the paths, folders and getting file sizes.
import os

#importing the function from inverted index file.
from indexer.inverted import parse_postings_line

#Setting the number of barrels and the path of indices.
NUM_BARRELS = 32
INDEX_DIR = "data/index"

#Main fxn which builds barrels. first parameter is input, second parameter is output folder
#The third parameter is the num of barrels.
def build_barrels(inverted_path, out_dir = INDEX_DIR, num_barrels = NUM_BARRELS):

    barrels_dir = os.path.join(out_dir,"barrels")  #builds the path of barrels. data/index/barrels
    os.makedirs(barrels_dir,exist_ok = True)    #Creates the folder. exist_ok = true means that if the folder already exists don't crash.

    total = os.path.getsize(inverted_path)  #it is the total size of inverted index in bytes.
    target = total // num_barrels + 1   #it tells how many bytes each barrel should hold. It uses floor function and then +1 is for the leftover for 33rd barrel.

    files = [open(os.path.join(barrels_dir, f"barrel_{i:02d}.txt"), "wb")   #This opens the 32 output (barrel files) in a list. The {i:02d} pads double digits to each file name like barrel_00. 
             for i in range(num_barrels)]   #wb means that write in binary. Every new line is exactly one byte.
    offsets = [0] * num_barrels #offset tells how many bytes barrel b holds so far. It is also where next line starts. At this point the list contains 32 zeros.
    b = 0   #it is the barrel we are currently filling
    count = 0   #it is the word count

    try:
        with open(inverted_path, "rb") as src, open(os.path.join(out_dir, "barrel_dir.tsv"), "wb") as d:    #2 files are opened. src is the input. It reads binary and d is the directory file. It writes binary.
            for raw  in src:    #reads the inverted.txt line by line.
                line = raw.rstrip(b"\r\n")  #removes the \r\n. In windows the file ends line with \r\n sot they are removed.
                if not line:
                    continue    #if line is blank skip it.
                word_id = int(line.split(b"\t", 1)[0])  #Splitting the line at first tab. The part before 1st tab is wordID. This goes into [0]. All this is turned into an int. 1 is for splitting once only.
                data = line + b"\n" #rebuilding the line with only one \n at the end. len(data) will give the byte length of the line newline included.

                #Ranging logic
                if offsets[b] >= target and b < num_barrels - 1:    
                    b += 1  #if the current barrel has reached the target size move to the next one. While making sure that last barrel takes whatever is left. Each barrel ends up with range of words. 

                files[b].write(data)    #Write the line into the current barrel.
                d.write(f"{word_id}\t{b}\t{offsets[b]}\t{len(data)}\n".encode())    #It writes one row into the barrel_dir.tsv. First the wordid, then which barrel, then where in that barrel the line starts and length of it. Encode() will turn the text into bytes.
                offsets[b] += len(data) #it just adds the length of the new data written and keeps the track of where the line is ending.
                count +=1   #It is the word count. It increases after each line.
    
    finally:
        for f in files:
            f.close()   #It closes all 32 files so that the data is saved to disk. 
    return count    #returns the word count it wrote.

#This function reads the directory into the memory.
def load_barrel_dir(out_dir = INDEX_DIR):

    directory = {}  #first an empty dictionary is created.
    with open(os.path.join(out_dir, "barrel_dir.tsv"), encoding = "utf-8") as f:    #barrels_dir.tsv is opened as text.
        for line in f:
            w, b, off, ln = map(int, line.split("\t"))  #splits each row by tab. Divides in 4 strings. w is wordID, b is barrel, off is offset and ln is length. Map() turns all four of them into a number.
            directory[w] = (b, off, ln) #it stores those numbers so we can lookup any wordID and know where it is.

    return directory

#This function fetches the pages where that one word exists without reading the whole index.
def read_postings(word_id, directory, out_dir = INDEX_DIR): #Takes the wordID and the dictionary loaded by load_barrel_dir(). out_dir is there to let the caller choose which index folder to read.(it is helpful to prevent touching the real folder while testing.)

    if word_id not in directory:
        return []   #If word is not in the dictionary it returns empty list.
    
    b, off, ln = directory[word_id] #it creates the variables for the three numbers by looking up that word.
    path = os.path.join(out_dir, "barrels", f"barrel_{b:02d}.txt")  #builds the file name of that barrel.
    with open(path, "rb") as f: #opens one barrel file for reading in binary mode. Binary mode is important b/c seek fxn counts bytes. When the block ends with will close the file.
        f.seek(off) #This will seek the offset in the file directly instead of reading everything.
        data = f.read(ln)   #it reads ln bytes starting from the cursor. This will read the entire line.
    return parse_postings_line(data.decode("utf-8"))[1]    #data.decode() turns the bytes into text. parse_postings_line() splits text into numbers which is a wordID and list of postings. [1] returns the second thing which is the postings list.

#this block is just for the time when the barrels file is run directly. basically it is for checking while creating the file.
if __name__ == "__main__":
    n = build_barrels(f"{INDEX_DIR}/inverted.txt")
    print("words written to barrels: ", n)
