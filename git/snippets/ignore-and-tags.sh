git init -q
echo "*.log" > .gitignore       # every file that ends in .log
echo "build/" >> .gitignore     # a whole folder
echo "x" > a.txt
echo "x" > debug.log
git status --short              # debug.log is not there

git add . && git commit -q -m "First version"
git tag v1.0                    # a name that stays on this commit
git tag
# A file that was already committed: git rm --cached file
# Tags are sent apart: git push origin v1.0
