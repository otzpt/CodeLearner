def half(n):
    if n % 2:
        raise ValueError(f"{n} is odd")     # your own error
    return n // 2


try:
    print(half(10))
    print(half(7))
    print("never gets here")
except ValueError as error:        # catch the error you expect, by name
    print("problem:", error)
except (KeyError, IndexError):     # or several
    print("not found")
else:
    print("no errors")
finally:
    print("always runs")
# Reading an error: start at the last line, then the line number above it.
