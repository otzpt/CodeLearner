import hashlib
import hmac
import os


def protect(password, salt=None):
    salt = salt or os.urandom(16)     # random, and different for every user
    # n, r and p make every guess slow and expensive
    key = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
    return salt, key                  # store both


def check(password, salt, key):
    # compare_digest takes the same time however much is equal
    return hmac.compare_digest(protect(password, salt)[1], key)


salt, key = protect("sunshine")
print(check("sunshine", salt, key))
print(check("password", salt, key))
print(protect("sunshine")[1] == key)  # same password, other salt: other hash
