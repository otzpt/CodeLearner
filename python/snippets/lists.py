fruit = ["apple", "pear"]
fruit.append("fig")             # adds to the end
fruit[0] = "kiwi"               # replaces
print(fruit, len(fruit))

for name in fruit:              # every value
    print(name)
for i, name in enumerate(fruit):    # with its position
    print(i, name)

print("fig" in fruit)           # is it there?
print(sorted([3, 1, 2]))        # a new, sorted list
print([n * 2 for n in [1, 2, 3] if n > 1])    # a list made from another

same = fruit                    # the same list, with two names
copy = fruit.copy()             # another list
fruit.pop()                     # takes out the last one
print(len(same), len(copy))
