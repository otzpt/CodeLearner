git init -q
echo "one" > a.txt
git add . && git commit -q -m "Start"

git switch -q -c idea           # -c makes the branch, and moves to it
echo "new" > b.txt
git add . && git commit -q -m "Try an idea"
git branch                      # * is where you are

git switch -q main              # back: b.txt is not here
ls
git merge -q idea               # brings the idea into main
ls
git branch -d idea > /dev/null  # merged: the name is not needed any more
