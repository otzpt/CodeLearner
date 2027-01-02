#!/usr/bin/env python3
"""Drive the full-screen terminal page (screen.js) in a pseudo-terminal.

    python3 learn/check-screen.py            one C lesson, the main menu, a page
                                             of Libraries and Remember, for real
    python3 learn/check-screen.py --walk     every screen of every course, in a
                                             wide and a small terminal. Programs
                                             are not run: check.js does that.
"""

import fcntl
import json
import os
import pty
import re
import select
import signal
import struct
import subprocess
import sys
import tempfile
import termios
import time
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RIGHT, TAB, ESCAPE = "\x1b[C", "\t", "\x1b"

# Stands in for the engine in a walk: real lessons, no compilers.
STUB = """
const child = require("node:child_process");
const spawn = child.spawn;
child.spawn = (node, [gui], options) => spawn(node, ["-e", `
  const { answer } = require(${JSON.stringify(gui)});
  const canned = { run: { lines: [{ text: "ok" }] }, trace: { error: "not in a walk" }, open: { path: "/nowhere/file", text: "x" } };
  require("node:readline").createInterface({ input: process.stdin }).on("line", (line) =>
    console.log(JSON.stringify(canned[JSON.parse(line)[0]] || answer(line))));
`], options);
"""


class Page:
    def __init__(self, script, practice, columns=160, rows=45, **env):
        self.rows, self.raw = [""] * rows, ""
        size = struct.pack("HHHH", rows, columns, 0, 0)
        ours, theirs = pty.openpty()
        fcntl.ioctl(theirs, termios.TIOCSWINSZ, size)
        full = dict(os.environ, TERM="xterm-256color", COLORTERM="truecolor", CODELEARNER_LANG="", CODELEARNER_PRACTICE_DIR=practice, **env)
        for name in ("NO_COLOR", "CODELEARNER_PLAIN"):
            full.pop(name, None)
        self.node = subprocess.Popen(["node", os.path.join(ROOT, script)], stdin=theirs, stdout=theirs, stderr=theirs, env=full, start_new_session=True)
        os.close(theirs)
        self.fd = ours

    def read(self, wait):
        """Take what the page wrote; False if nothing came in `wait` seconds."""
        if not select.select([self.fd], [], [], wait)[0]:
            return False
        try:
            self.raw += os.read(self.fd, 1 << 16).decode("utf-8", "ignore")
        except OSError:  # the program ended
            return False
        *whole, self.raw = self.raw.split("\x1b[?2026l")
        for picture in whole:
            for number, text in re.findall(r"\x1b\[(\d+);1H(.*?)(?=\x1b\[\d+;1H|$)", picture, re.S):
                self.rows[int(number) - 1] = re.sub(r"\x1b\[[0-9;?]*[A-Za-z]", "", text)
        return True

    def text(self):
        return "\n".join(self.rows)

    def see(self, pattern, seconds=30):
        until = time.time() + seconds
        while not re.search(pattern, self.text()):
            if time.time() > until or (not self.read(0.5) and self.node.poll() is not None):
                raise AssertionError(f"never showed {pattern!r}:\n{self.text()}\n{self.raw[-2000:]}")

    def press(self, *keys):
        for key in keys:
            os.write(self.fd, key.encode())

    def click(self, text):
        y = next(i for i, row in enumerate(self.rows) if text in row)
        x = self.rows[y].index(text) + 1
        self.press(f"\x1b[<0;{x + 1};{y + 1}M", f"\x1b[<0;{x + 1};{y + 1}m")

    def quit(self, by=None):
        """With q, or with a signal."""
        if by:
            self.node.send_signal(by)
        else:
            self.press("q")
        while self.read(2):
            pass
        code = self.node.wait(5)
        assert code == 0, f"ended with {code}"
        for left in ("\x1b[?1049l", "\x1b[?1003l", "\x1b[?25h"):
            assert left in self.raw, f"left the terminal without {left!r}"


def lesson():
    with tempfile.TemporaryDirectory() as practice:
        page = Page("c/learn.js", practice)
        page.see("Your first program")
        page.press(*"/pointers")
        page.see(r"Find: pointers")
        page.press("\r")
        page.see(r"Lesson 9\b")
        page.see(r"x is 42\s*\n.*p points to 42")     # it really ran
        page.see(r"as the program ends")
        page.press(RIGHT)
        page.see(r"\*p = 7;")
        page.see(r"as the program ends")
        page.press(*"    ")
        page.see(r"Memory\s+4/8\s+next is line 7")
        page.see(r"◀.*╮")
        page.press("\x7f")
        page.see(r"Memory\s+3/8")
        page.press("1")
        page.see("not this one")
        page.press("2")
        page.see("5   right")
        page.click("m lessons")                       # not a button: nothing
        page.press(RIGHT, RIGHT, RIGHT)
        page.see("YOUR TURN")
        page.see("09-pointers.c")
        page.press("\r")
        page.see("Not yet|Your program")
        page.press("h")
        page.see(r"Hint: 1\.")
        source = os.path.join(practice, "09-pointers.c")
        solution = subprocess.run(["node", "-p", f"require({json.dumps(ROOT + '/learn/gui.js')}).answer('[\"lesson\",\"c\",\"9\"]').screens.flat().find((b) => b.kind === 'exercise').solution"], capture_output=True, text=True, check=True).stdout
        with open(source, "w") as file:               # as another editor would
            file.write(solution)
        page.see(r"\d  void min_max\(")          # the file, not the task
        page.click("check ")
        page.see("Correct!")
        page.press("\r")
        page.see("WHAT YOU LEARNED")
        page.press(TAB)
        page.see("C[+][+]  ")
        page.press("\x1b[Z")
        page.see(r"WHAT YOU LEARNED")                 # where C was left
        page.quit()
        with open(os.path.join(practice, ".progress.json")) as file:
            saved = json.load(file)
        assert saved["done"] == ["pointers"] and len(saved["passed"]) == 1, saved


def menu():
    with tempfile.TemporaryDirectory() as practice:
        with open(os.path.join(practice, ".progress.json"), "w") as file:
            json.dump({"done": ["first-program", "numbers-and-variables"]}, file)
        page = Page("learn/screen.js", practice)
        page.see(r"1  Lessons(.|\n)*2  Libraries +85 pages(.|\n)*3  Remember +185 pages(.|\n)*4  How to +Coming soon")
        page.press("4", *["\x1b[B"] * 3, "\r")     # nothing to open yet
        page.see("q  Quit")
        page.press("1")
        page.see(r"asm +Assembly")
        page.press(ESCAPE)
        page.see("2  Libraries")
        page.press("2", "\r")
        page.see("Standard C library")
        page.press(*"/difftime")
        page.see(r"Find: difftime(.|\n)*time\.h  now, dates")
        page.press("\r")
        page.see("RETURN VALUE|SYNOPSIS")
        page.see(r"difftime\(100, 40\) = 60 seconds")     # it really ran
        page.press(RIGHT)
        page.see(r"C library  /  errno\.h")
        page.press(ESCAPE)
        page.see("Search every page")
        page.press(ESCAPE)
        page.see("Python standard library")
        page.press(ESCAPE)
        page.see("3  Remember")
        page.press("3", "\r")
        page.see("Your first program")
        page.press(*"/malloc(")
        page.see(r"Find: malloc\((.|\n)*Memory you ask for")
        page.press("\r")
        page.see("THE TRAP(.|\n)*COMMON QUESTIONS")
        page.see(r"Output(.|\n)*│  20 40")       # it really ran
        page.press(RIGHT)
        page.see(r"Remember  /  C  /  Structs")
        page.press(ESCAPE)
        page.see("Search every page")
        page.press(ESCAPE)
        page.see(r"Assembly +9 pages")
        page.press(ESCAPE)
        page.see("l  Portugu")
        page.press("l")
        page.see(r"2  Bibliotecas +85 p")
        page.press("1", "\r")
        page.see("primeiro programa")
        page.quit()


def signals():
    """Whatever ends the program, the terminal is as it was."""
    for number in (signal.SIGINT, signal.SIGTERM, signal.SIGHUP):
        with tempfile.TemporaryDirectory() as practice:
            page = Page("learn/screen.js", practice)
            page.see("Lessons")
            page.quit(number)


def engine_dies():
    """The engine ends in the middle of a request: the page says so, and the
    next key starts another one."""
    with tempfile.TemporaryDirectory() as practice:
        page = Page("learn/screen.js", practice)
        page.see("Lessons")
        for before, key, after in (("Lessons", "\r", "Assembly"), ("Assembly", "\r", "Your first program")):
            page.see(before)
            engine = int(subprocess.run(["pgrep", "-P", str(page.node.pid)], capture_output=True, text=True, check=True).stdout)
            os.kill(engine, signal.SIGSTOP)
            page.press(key)
            while page.read(0.5):
                pass
            os.kill(engine, signal.SIGKILL)
            page.see("The lesson engine stopped")
            page.press(key)
            page.see(before if before != "Lessons" else after)
        page.press("\r")
        page.see("Your first program")
        page.quit()


def walk(course, columns, rows):
    with tempfile.TemporaryDirectory() as practice:
        stub = os.path.join(practice, "stub.js")
        with open(stub, "w") as file:
            file.write(STUB)
        lessons = len([n for n in os.listdir(os.path.join(ROOT, course, "lessons")) if n.endswith(".js")])
        page = Page(f"{course}/learn.js", practice, columns, rows, NODE_OPTIONS=f"--require={stub}")
        page.see("Lessons|Find")
        page.press("\r")
        for number in range(1, lessons + 1):
            page.see(rf"Lesson {number}\b")
            while "WHAT YOU LEARNED" not in page.text():
                page.press(RIGHT)
                while page.read(0.03):
                    pass
                assert page.node.poll() is None, f"{course} {number} stopped:\n{page.raw[-2000:]}"
            page.press(RIGHT)
            if number < lessons:
                page.see(rf"Lesson {number + 1}\b")
        page.see("Lessons")
        page.quit()
        with open(os.path.join(practice, ".progress.json")) as file:
            assert len(json.load(file)["done"]) == lessons
    return f"{course} {columns}x{rows}: {lessons} lessons"


def main():
    signal.signal(signal.SIGHUP, signal.SIG_IGN)
    if sys.argv[1:] != ["--walk"]:
        with ThreadPoolExecutor() as pool:
            for done in [pool.submit(lesson), pool.submit(menu), pool.submit(signals), pool.submit(engine_dies)]:
                done.result()
        print("the terminal page works")
        return
    courses = [name for name in sorted(os.listdir(ROOT)) if os.path.exists(os.path.join(ROOT, name, "learn.js"))]
    with ThreadPoolExecutor(6) as pool:
        for done in [pool.submit(walk, course, *size) for size in ((180, 45), (76, 20)) for course in courses]:
            print(done.result())


if __name__ == "__main__":
    main()
