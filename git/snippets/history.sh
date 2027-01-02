git init -q
echo "one" > a.txt
git add . && git commit -q -m "First"
echo "two" > a.txt

git diff --unified=0 | tail -n 2  # not added yet: - before, + now
git commit -q -a -m "Second"      # -a adds the files Git already follows

git log --oneline | wc -l         # one line per commit
git show HEAD:a.txt               # the file as it is in the last commit
git show HEAD~1:a.txt             # and in the one before
