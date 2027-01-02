import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE users (name TEXT, secret TEXT)")
db.execute("INSERT INTO users VALUES ('ana', 'cat'), ('rui', 'dog')")

typed = "x' OR '1'='1"              # what an attacker types as a name

# WRONG: the text becomes part of the query, and matches everybody.
bad = f"SELECT secret FROM users WHERE name = '{typed}'"
print(db.execute(bad).fetchall())

# RIGHT: ? keeps it a value. The comma makes it a tuple.
good = "SELECT secret FROM users WHERE name = ?"
print(db.execute(good, (typed,)).fetchall())
print(db.execute(good, ("ana",)).fetchall())
