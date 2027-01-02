#!/usr/bin/env python3
"""Uses the real window, on a display nobody sees: goes through its pages with
the keyboard, and types while the lesson engine is slow to answer, to check
that nothing the student wrote is lost.

Needs Xvfb, dbus-daemon and libXtst. Run after `make`. About 20 seconds.
Leaves its files in a new folder under /tmp."""

import concurrent.futures
import ctypes
import itertools
import os
import pathlib
import re
import shutil
import signal
import subprocess
import sys
import tempfile
import time

GUI = pathlib.Path(__file__).resolve().parent
DELAY = 1.5     # seconds between an answer of the engine and the window getting it

# Passes each line on DELAY seconds after it came.
SLOWLY = """import queue, sys, threading, time
lines = queue.Queue()
def read():
    for line in sys.stdin.buffer:
        lines.put((time.monotonic() + float(sys.argv[1]), line))
    lines.put(None)
threading.Thread(target=read, daemon=True).start()
while (item := lines.get()) is not None:
    time.sleep(max(0, item[0] - time.monotonic()))
    sys.stdout.buffer.write(item[1])
    sys.stdout.buffer.flush()
"""

BUS = """<busconfig><type>session</type><listen>unix:tmpdir=/tmp</listen><auth>EXTERNAL</auth>
<policy context="default"><allow send_destination="*" eavesdrop="true"/><allow eavesdrop="true"/><allow own="*"/></policy></busconfig>"""

DISPLAYS = itertools.count(100 + os.getpid() % 400)      # each window takes the next free one


class Window:
    """The program on its own display, bus, settings and practice folder."""

    def __init__(self, delay=DELAY, program=GUI / "codelearner-gui"):
        self.folder = pathlib.Path(tempfile.mkdtemp(prefix="codelearner-"))
        (self.folder / "run").mkdir(mode=0o700)
        (self.folder / "bin").mkdir()
        (self.folder / "bus.conf").write_text(BUS)
        (self.folder / "slowly.py").write_text(SLOWLY)
        node = self.folder / "bin/node"
        node.write_text(f'#!/bin/sh\n"{shutil.which("node")}" "$@" | "{sys.executable}" "{self.folder}/slowly.py" {delay}\n')
        node.chmod(0o755)

        # Left to choose, Xvfb can take the display of a running Xwayland and
        # remove its socket, and then no X11 program opens on that desktop.
        number = next(n for n in DISPLAYS if not os.path.exists(f"/tmp/.X{n}-lock") and not os.path.exists(f"/tmp/.X11-unix/X{n}"))
        read, write = os.pipe()
        self.server = subprocess.Popen(["Xvfb", f":{number}", "-displayfd", str(write), "-screen", "0", "1120x780x24"],
                                       pass_fds=[write], stderr=subprocess.DEVNULL)
        os.close(write)
        self.name = ":" + os.fdopen(read).readline().strip()

        env = {k: v for k, v in os.environ.items() if k not in ("WAYLAND_DISPLAY", "DBUS_SESSION_BUS_ADDRESS", "CODELEARNER_LANG")}
        env |= {"DISPLAY": self.name, "GDK_BACKEND": "x11", "GSK_RENDERER": "cairo", "LC_ALL": "C.UTF-8", "GTK_A11Y": "none",
                "XDG_RUNTIME_DIR": str(self.folder / "run"), "XDG_CONFIG_HOME": str(self.folder / "config"),
                "CODELEARNER_PRACTICE_DIR": str(self.folder / "practice"), "PATH": f"{self.folder}/bin:{env['PATH']}"}
        self.log = self.folder / "log"
        self.program = subprocess.Popen(["dbus-run-session", f"--config-file={self.folder}/bus.conf", "--", str(program), "--debug"],
                                        env=env, stdout=self.log.open("w"), stderr=subprocess.STDOUT, start_new_session=True)

        self.x = ctypes.CDLL("libX11.so.6")
        self.test = ctypes.CDLL("libXtst.so.6")
        self.x.XOpenDisplay.restype = ctypes.c_void_p
        self.display = ctypes.c_void_p(self.x.XOpenDisplay(self.name.encode()))
        self.x.XDefaultRootWindow.restype = ctypes.c_ulong
        self.x.XStringToKeysym.restype = ctypes.c_ulong
        # Hidden helper windows refuse the focus, which would end this script.
        self.ignore = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.c_void_p, ctypes.c_void_p)(lambda display, error: 0)
        self.x.XSetErrorHandler(self.ignore)
        self.wait_for('engine > {"courses"')
        self.focus()

    def wait_for(self, text, times=1, seconds=15):
        end = time.monotonic() + seconds
        while self.log.read_text(errors="replace").count(text) < times:
            if time.monotonic() > end or self.program.poll() is not None:
                self.close()
                raise SystemExit(f"FAIL  no {text!r} in {self.log}")
            time.sleep(0.05)
        time.sleep(0.3)     # the window shows what it just got

    def focus(self):
        """There is no window manager here to give the window the keyboard."""
        root, parent, count = ctypes.c_ulong(), ctypes.c_ulong(), ctypes.c_uint()
        children = ctypes.POINTER(ctypes.c_ulong)()
        self.x.XQueryTree(self.display, ctypes.c_ulong(self.x.XDefaultRootWindow(self.display)), ctypes.byref(root),
                          ctypes.byref(parent), ctypes.byref(children), ctypes.byref(count))
        for i in range(count.value):
            self.x.XSetInputFocus(self.display, ctypes.c_ulong(children[i]), 2, ctypes.c_ulong(0))
        self.x.XSync(self.display, 0)
        time.sleep(0.3)

    def keys(self, *names, held=None):
        code = lambda name: self.x.XKeysymToKeycode(self.display, ctypes.c_ulong(self.x.XStringToKeysym(name.encode())))
        if held:
            self.test.XTestFakeKeyEvent(self.display, code(held), 1, 0)
        for name in names:
            self.test.XTestFakeKeyEvent(self.display, code(name), 1, 0)
            self.test.XTestFakeKeyEvent(self.display, code(name), 0, 0)
        if held:
            self.test.XTestFakeKeyEvent(self.display, code(held), 0, 0)
        self.x.XSync(self.display, 0)
        time.sleep(0.15)

    def click(self, x, y):
        self.test.XTestFakeMotionEvent(self.display, -1, x, y, 0)
        self.x.XSync(self.display, 0)
        time.sleep(0.15)
        self.test.XTestFakeButtonEvent(self.display, 1, 1, 0)
        self.test.XTestFakeButtonEvent(self.display, 1, 0, 0)
        self.x.XSync(self.display, 0)
        time.sleep(0.15)

    def close(self):
        # The whole session: dbus-run-session leaves its dbus-daemon behind.
        if self.program.poll() is None:
            os.killpg(self.program.pid, signal.SIGTERM)
        self.program.wait()
        self.server.terminate()
        self.server.wait()


def first_lesson(window):
    """The main menu has the keyboard on Lessons, which has it on C, and C's
    page on its first lesson."""
    window.keys("Return")
    window.wait_for('engine > {"courses"', times=2)
    window.keys("Return")
    window.wait_for('engine > {"id": <"c">')
    window.keys("Return")
    window.wait_for('engine > {"course": <"c">')


def first_exercise(window):
    """Lesson 1 of C ends with one: a screen with the editor and nothing else."""
    first_lesson(window)
    window.keys("Right", "Right", "Right", "Right", held="Alt_L")


def written(window):
    files = list(window.folder.glob("practice/**/*.c"))
    return files[0].read_text() if files else ""


def check(name, good, window):
    print(f"{'ok  ' if good else 'FAIL'}  {name}" + ("" if good else f" ({window.folder})"), flush=True)
    return good


def leave_and_return():
    """The answer to the save comes after the page was built again."""
    window = Window()
    first_exercise(window)
    window.wait_for('engine > {"path"')
    window.keys("a", "b", "c")
    window.keys("Left", held="Alt_L")
    window.keys("Right", held="Alt_L")
    window.wait_for('engine > {"path"', times=2)
    window.keys("Left", held="Alt_L")       # saves, if the editor differs from the file
    time.sleep(2 * DELAY)
    good = check("text survives leaving and coming back during a save", written(window).startswith("abc#include"), window)
    window.close()
    return good


def conflict():
    """Closing the question of which text to keep must not choose one."""
    window = Window(delay=0)
    first_exercise(window)
    window.wait_for('engine > {"path"')
    next(window.folder.glob("practice/**/*.c")).write_text("from another editor\n")
    window.keys("a", "b", "c")
    window.wait_for('"conflict"')
    window.focus()
    window.keys("Escape")
    time.sleep(0.5)
    window.focus()                  # back in the window, it asks again
    time.sleep(0.5)
    window.focus()
    window.keys("Tab", "Return")    # the one written here
    time.sleep(1)
    good = check("closing the question about two texts loses neither", written(window).startswith("abc#include"), window)
    window.close()
    return good


def leave_during_a_trace():
    """The memory diagram of a page that is gone must not open."""
    window = Window()
    first_lesson(window)
    window.keys("Right", held="Alt_L")
    window.wait_for('engine > {"warnings"')
    window.wait_for('engine < ["trace"')        # by itself, once the example has run
    window.keys("Up", "Up", held="Alt_L")       # all courses
    window.wait_for('"steps": ', seconds=40)
    time.sleep(1)
    good = check("leaving the page while its program is traced", window.program.poll() is None, window)
    window.close()
    return good


def every_page():
    """Start page, course, a lesson to its end, the next one, and back up."""
    window = Window(delay=0)
    first_lesson(window)
    for _ in range(6):      # four screens, the exercise, the summary
        window.keys("Right", held="Alt_L")
        time.sleep(0.3)
        window.keys("F10", "F10", "1")      # the program's memory, and an answer
    window.wait_for('engine > {"course": <"c">, "number": <2>')
    window.keys("Up", "Up", "Up", held="Alt_L")
    window.wait_for('engine > {"courses"', times=4)
    window.keys("Return")       # goes on with lesson 2
    window.wait_for('engine > {"course": <"c">, "number": <2>', times=2)
    window.keys("Up", "Up", "Up", held="Alt_L")
    window.wait_for('engine > {"courses"', times=6)
    window.keys("1", "2", "3", held="Alt_L")    # faster than the pages are shown
    window.wait_for('engine < ["courses"]', times=9)
    complaints = re.findall(r".*(?:Gtk-WARNING|CRITICAL|Theme parser).*", window.log.read_text())
    good = check("every page with the keyboard, and GTK complains about nothing", not complaints, window)
    print("".join(f"      {line}\n" for line in complaints[:5]), end="")
    window.close()
    return good


def libraries_and_remember():
    """A page of a manual and one of Remember, found by a word in them."""
    window = Window(delay=0)
    first_exercise(window)
    window.keys("Right", held="Alt_L")      # the summary: lesson 1 is done
    window.wait_for('engine < ["done"')
    window.keys("2", held="Alt_L")
    window.wait_for('engine > {"courses"', times=3)
    window.keys("Return")
    window.wait_for('engine > {"id": <"lib-c">')
    window.keys("f", held="Control_L")
    window.keys(*"difftime")
    window.wait_for('engine > {"id": <"lib-c">, "text": <"difftime">')
    window.keys("Return")
    window.wait_for('engine > {"course": <"lib-c">')
    window.wait_for("difftime(100, 40) = 60 seconds")       # it really ran
    window.keys("Right", held="Alt_L")
    window.wait_for('engine > {"course": <"lib-c">', times=2)
    window.keys("3", held="Alt_L")
    window.wait_for('engine > {"courses"', times=4)
    window.keys("Return")
    window.wait_for('engine > {"id": <"mem-c">')
    window.keys("f", held="Control_L")
    window.keys(*"strtok")
    window.wait_for('engine > {"id": <"mem-c">, "text": <"strtok">')
    window.keys("Return")
    window.wait_for('engine > {"course": <"mem-c">')
    window.wait_for("one two")      # the mini shell, run
    time.sleep(0.5)
    complaints = re.findall(r".*(?:Gtk-WARNING|CRITICAL|Theme parser).*", window.log.read_text())
    good = check("Libraries and Remember with the keyboard", not complaints, window)
    window.close()
    return good


def arrows():
    """The arrow keys go through the tiles, and from one group to the next."""
    window = Window(delay=0)
    for number, (keys, course) in enumerate([(["Right"], "cpp"), (["Down", "Down"], "python"), (["Down", "Down", "Left"], "micropython"),
                                             (["Down", "Down", "Down", "Up"], "csharp")]):
        window.keys("3", held="Alt_L")
        window.wait_for('engine > {"courses"', times=number + 2)
        window.keys(*keys)
        window.keys("Return")
        window.wait_for(f'engine > {{"id": <"mem-{course}">')
    good = check("the arrow keys in a menu", True, window)
    window.close()
    return good


if __name__ == "__main__":
    with concurrent.futures.ThreadPoolExecutor() as pool:
        tests = [pool.submit(test) for test in (every_page, libraries_and_remember, arrows, conflict, leave_and_return, leave_during_a_trace)]
        results = [test.result() for test in tests]
    sys.exit(0 if all(results) else 1)
