import random
import secrets

random.seed(1)                      # anyone who knows the seed...
first = random.randint(0, 999999)
random.seed(1)
print(first == random.randint(0, 999999))  # ...gets the same "random" number

# For anything secret, use secrets: nobody can predict it.
token = secrets.token_hex(16)       # 16 bytes, as 32 letters and digits
print(len(token))

code = "".join(secrets.choice("0123456789") for _ in range(6))
print(len(code), code.isdigit())
