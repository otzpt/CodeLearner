for i in range(3):              # 0, 1, 2: stops before 3
    print(i)

for i in range(10, 0, -5):      # start, stop before, step
    print(i)

total = 0                       # made before the loop, so it is kept
for i in range(1, 5):
    total += i
print("total", total)

while True:                     # until a break
    total -= 3
    if total < 0:
        break                   # leaves the loop
    if total % 2 == 0:
        continue                # goes straight to the next lap
    print("odd", total)
