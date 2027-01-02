with open("notes.txt", "w", encoding="utf-8") as f:  # "w" erases the old one
    f.write("first\n")              # write adds no \n
    f.write("second\n")
# here the file is already closed

with open("notes.txt", "a", encoding="utf-8") as f:  # "a" adds to the end
    f.write("third\n")

with open("notes.txt", encoding="utf-8") as f:
    for line in f:                  # one line at a time
        print(line.strip())         # without the \n

try:
    open("missing.txt")
except FileNotFoundError:
    print("no such file")
