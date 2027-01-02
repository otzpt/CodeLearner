points = 64

if points >= 80:                # the line ends with a colon
    print("great")              # the block is what is indented
elif points >= 50:              # only looked at if the first was False
    print("good")
else:
    print("try again")

if points > 0 and points % 2 == 0:      # and, or, not
    print("positive and even")

if 50 <= points < 80:           # two comparisons in one
    print("in the middle")

result = "pass" if points >= 50 else "fail"    # picks one of two values
print(result)
