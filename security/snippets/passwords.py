import hashlib


def hash_of(password):
    # The same text always gives the same hash, and it cannot be undone.
    return hashlib.sha256(password.encode()).hexdigest()


stored = hash_of("sunshine")        # keep this, never the password
print(stored[:16] + "...")

print(hash_of("sunshine") == stored)    # login: hash it and compare
print(hash_of("Sunshine") == stored)
# sha256 alone is too fast for real passwords: see "Salt and slow hashing".
