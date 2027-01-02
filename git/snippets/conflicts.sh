git init -q
echo "colour: red" > a.txt
git add . && git commit -q -m "Start"

git switch -q -c blue
echo "colour: blue" > a.txt && git commit -q -a -m "Blue"
git switch -q main
echo "colour: green" > a.txt && git commit -q -a -m "Green"

git merge blue > /dev/null      # both changed the same line: it stops
cat a.txt                       # <<<<<<< yours ======= theirs >>>>>>>

echo "colour: teal" > a.txt     # 1. write how it should end up
git add a.txt                   # 2. say it is solved
git commit -q -m "Merge blue"   # 3. finish
git log --format="%s" -1
# Changed your mind? Before step 3: git merge --abort
