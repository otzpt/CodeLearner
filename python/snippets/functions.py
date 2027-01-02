def power(base, exponent=2):    # exponent is 2 when you do not give one
    """What the function does, for whoever reads it."""
    return base ** exponent     # gives the value back, and ends


print(power(5))
print(power(2, 3))
print(power(2, exponent=4))     # by name


def smallest_and_biggest(values):
    return min(values), max(values)     # two values at once


low, high = smallest_and_biggest([4, 9, 1])
print(low, high)


def greet(name):
    print("Hi,", name)          # no return: it gives None


greet("Ana")
