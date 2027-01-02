git init -q --bare server.git        # plays the part of GitHub
git clone -q server.git ana 2> /dev/null  # a copy; the server is "origin"
cd ana
echo "one" > a.txt
git add . && git commit -q -m "First"
git push -q -u origin main           # send; -u: next time just git push

cd .. && git clone -q server.git rui && cd rui
echo "two" > b.txt
git add . && git commit -q -m "From Rui"
git push -q

cd ../ana
git pull -q                          # get what the others sent
ls
# "rejected" when you push: somebody was first. git pull, then push again.
