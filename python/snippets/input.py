name = input("Name? ")          # always gives text

while True:                     # asks until it gets a number
    try:
        age = int(input("Age? "))
        break
    except ValueError:          # int() could not read it
        print("A number, please.")

print(f"{name} will be {age + 1}")
