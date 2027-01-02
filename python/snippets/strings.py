name = "Ana"
price = 4.5

print(f"Hi, {name}!")           # f before the quotes fills in the { }
print(f"{price:.2f} euros")     # :.2f is 2 decimals

word = "Python"
print(len(word))                # 6
print(word[0], word[-1])        # first, last
print(word[1:3])                # from 1 up to before 3
print(word.upper(), word.replace("P", "J"))
print("th" in word)             # is it inside?

print("a,b,c".split(","))       # text to list
print("-".join(["a", "b"]))     # list to text
