git init -q
echo "good" > a.txt
git add . && git commit -q -m "Good"

echo "bad" > a.txt
git restore a.txt            # throws the change away, for good
cat a.txt

echo "maybe" > b.txt
git add b.txt
git restore --staged b.txt   # takes it out of the next commit, keeps it
git status --short

echo "bad" > a.txt
git commit -q -a -m "Bad"
git revert --no-edit HEAD > /dev/null  # a new commit that undoes the last one
cat a.txt
git log --format="%s"
