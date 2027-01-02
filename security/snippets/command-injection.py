import subprocess
import sys

typed = "notes.txt; echo HACKED"  # what an attacker types as a file name

# WRONG: a shell reads the ; and runs a second command.
#   subprocess.run("cat " + typed, shell=True)

# RIGHT: a list. Every item is one argument, whatever is in it.
show = [sys.executable, "-c", "import sys; print('one argument:', sys.argv[1])"]
subprocess.run([*show, typed])
