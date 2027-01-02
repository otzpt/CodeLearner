student = {"name": "Ana", "age": 17}

print(student["name"])          # read: a missing key is a KeyError
print(student.get("city"))      # None when it is missing
print(student.get("city", "?")) # or the value you choose

student["age"] = 18             # change
student["city"] = "Porto"       # add
del student["city"]             # take out

for key, value in student.items():
    print(key, value)

print("age" in student)         # looks at the keys

count = {}                      # how many times each letter appears
for letter in "banana":
    count[letter] = count.get(letter, 0) + 1
print(count)
