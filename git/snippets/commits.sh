git init -q
echo "hello" > a.txt
git add a.txt               # 1. choose what goes in (git add . for all)
git status --short          # A = added, M = changed
git commit -q -m "Add a greeting"       # 2. save it, with a message

echo "bye" >> a.txt
git add a.txt               # every change has to be added again
git commit -q -m "Say bye too"
git log --format="%s"       # newest first
