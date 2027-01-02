import random

secret = random.randint(1, 100)     # both ends included
secret = 42                         # fixed here, so you can follow it
tries = 0

while True:
    guess = int(input("Guess: "))
    tries += 1
    if guess == secret:
        print(f"Yes! {tries} tries")
        break
    print("higher" if guess < secret else "lower")
