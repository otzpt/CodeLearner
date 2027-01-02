# CodeLearner

Programming courses for the terminal, written for someone who has never
programmed: C, C++, Assembly, Rust, Arduino and MicroPython (on a PC, no board
needed), Python, JavaScript, Java, C#, HTML, CSS, Web JavaScript, Security,
GTK, raylib and Git. No browser, no account, nothing online except the update
check, which only runs when you pick it.

Every lesson runs its examples while you read them, explains each error in
plain words, and ends with a small program you write in a real file. The
course runs it and tells you whether it printed what was asked.

```sh
curl -fsSL https://raw.githubusercontent.com/otzpt/CodeLearner/main/install.sh | sh
codelearner
```

That opens the main menu (this is its real output; the install options for
Windows and the other systems are under [Installing](#installing)):

```text
  CodeLearner
  ────────────────────────────────────────────────────────────────────────────

  ▌
  ▌  1  Lessons                                             0 of 185 lessons
  ▌     One idea at a time, with programs that run and one you write.
  ▌


     2  Libraries                                                   85 pages
        What each function does, with an example that runs on this machine.



     3  Remember                                                   185 pages
        Every lesson on one page: quick explanation, commented example.



     4  How to                                                   Coming soon
        One task at a time, step by step: read a file, sort a list.



     u  Check for updates   this is version 2.1.0
     l  Português
     q  Quit
```

**Lessons** has the 17 courses below. **Libraries** is a reference manual for C
and Python, and **Remember** is the same for the lessons: one page each, to look
something up in. **How to** is not written yet. On Windows, and wherever a
full-screen page does not fit (a pipe, a screen reader), the launcher prints the
same entries as a numbered menu.

## About this project

This is vibecoded and made for my own personal use. It is on GitHub so that
anyone looking for something like this can use it, and because GitHub gives
me version control and a backup of the code. Treat it as a personal project
shared as is, not a polished product.

## What a lesson looks like

A lesson is a few screens, each with one idea and at most one example. The
example runs as you read it, and what it prints is real. This is a screen from
Python's lesson 2:

```text
  LESSON 2: TEXT AND NUMBERS   (4/6)
  ----------------------------------------------------------------

  Text and numbers do not mix with +. Python refuses rather than
  guess what you meant:

    print("5" + 1)

  Output:
    TypeError: can only concatenate str (not "int") to str
    (line 1)

  What this means: a value used in a way its type does not allow,
  like adding text to a number.
```

Short multiple-choice questions check the idea as you go; a wrong answer gets
a second try and then the reason. At the end, YOUR TURN gives a task, the exact
output it must print, and a file to write it in. Press ENTER and the course
runs your file:

```text
  Not yet. Your program printed:
    60
    3.4
    2

  Line 2 should be:  3
```

`h` gives a hint, `s` shows one solution (yours can look different and still
be right), `k` skips. Each lesson ends with WHAT YOU LEARNED, a few lines worth
remembering. Finished lessons are ticked in the course's menu, and your files
and progress stay in `~/codelearner/<course>/`.

**Remember**, the third entry of the main menu, is for looking a lesson up later:
"how did that go again?". Each of the 185 lessons has a page with what it taught
in a few lines and a short program with a comment on every line that matters,
which runs and shows its output. Pages of the C course also have a common mistake
and questions with their answers. Every page is open from the start, and the
search goes through all of a course's pages, their programs included.

## The courses

| Group | Course | Lessons |
| --- | --- | --- |
| Low-level and systems | C | 46: first program and the compiler through pointers, `malloc`/`free`, structs and files, then data structures, algorithms, gdb and the sanitizers, processes, pipes and threads, full-screen terminal programs, a shell and a text editor, reading assembly, and the Linux kernel's style of C |
| Low-level and systems | C++ | 12: `std::cout` through `std::vector`, references, classes, inheritance and exceptions |
| Low-level and systems | Assembly | 9: NASM for 64-bit Linux, from syscalls and registers through the stack, functions and text, then a look at boot sectors |
| Low-level and systems | Rust | 12: `println!` through ownership and borrowing, structs, `match`, `Option` and `Result` |
| Low-level and systems | Arduino | 8: `setup`/`loop`, pins, buttons, analog, timing with `millis`, Serial, a traffic light, on a PC stand-in for the board |
| Low-level and systems | MicroPython | 7: pins, the clock, buttons, ADC and PWM, interrupts, a traffic light, on a PC stand-in for a Pico |
| Languages | Python | 14: `print` through lists, dictionaries, classes, files and a guessing game |
| Languages | JavaScript | 13: `console.log` through arrays, functions, objects, classes, input and errors |
| Languages | Java | 12: `System.out` through `ArrayList`, classes, interfaces, exceptions and files |
| Languages | C# | 11: top-level statements through `List`, classes, interfaces, exceptions and files |
| Web | HTML | 7: tags, a whole page, nesting, links, lists, forms and structure |
| Web | CSS | 6: rules, class and id, the cascade, inheritance, `!important`, combinators |
| Web | Web JavaScript | 5: the DOM, changing the page, click events, inputs, adding elements |
| Security | Security | 7: password hashing and salt, unguessable tokens, SQL and command injection, path traversal, escaping HTML |
| GUI | GTK | 4: a window, widgets in boxes, signals, a text entry |
| GUI | raylib | 4: the game loop, shapes, keys and movement, a catching game |
| Tooling | Git | 8: commits, history, undoing, branches, conflicts, remotes, `.gitignore` and tags |

No lesson explains anything by comparing it to another language: every course
starts from zero on its own. Some subjects cannot be shown in a terminal, and
those courses say so:

- **HTML, CSS and Web JavaScript** use a small stand-in for a browser. It shows
  the page's element tree, each element's final CSS and the rule that won it,
  and runs the page's scripts. `sim.click` and `sim.type` play the user; they
  exist only on the PC.
- **Arduino and MicroPython** run on a PC stand-in for the board: pins are
  variables and time is simulated. Anything named `sim` is PC-only.
- **GTK and raylib** open windows, which the course cannot show: it builds your
  program and you run it.
- **C**, from lesson 32 on, uses Linux system calls (WSL works on Windows).
  Where they do not exist, those lessons show the code without running it.
- **Assembly** ends with a boot sector you can try in QEMU; the files in
  `assembly/os` go on from there to a small kernel.

[`ROADMAP.md`](ROADMAP.md) lists where each course stops and what comes next.

## Installing

One command, and `codelearner` is on your PATH. Neither installer needs
root or Administrator: both write only inside your own home directory, and
both replace an existing install rather than merging into it.

Linux, any distribution:

```sh
curl -fsSL https://raw.githubusercontent.com/otzpt/CodeLearner/main/install.sh | sh
```

`wget -qO- <same URL> | sh` works identically if curl isn't installed. It
unpacks the release into `~/.local/share/codelearner`, writes a wrapper to
`~/.local/bin/codelearner`, and adds a CodeLearner entry (with the icon) to
your application menu, which opens a terminal. Pass `--prefix DIR` to put
everything elsewhere, or `--uninstall` to remove it.

Windows:

```powershell
irm https://raw.githubusercontent.com/otzpt/CodeLearner/main/install.ps1 | iex
```

Installs to `%LOCALAPPDATA%\Programs\CodeLearner` and adds that directory
to your user PATH, so `codelearner` works in a new terminal. Download the
script and run it directly for `-Uninstall` or `-Prefix`.

> **`install.ps1` is untested.** It has never been run, because it was written
> on a Linux machine with no PowerShell on it, and CI builds the Windows bundle
> without touching the installer. Installing with `-Prefix` into a throwaway
> directory exercises everything except its PATH write.

Piping a script from the internet into a shell is worth reading first
either way. Both are a single file at the root of this repository:
[`install.sh`](install.sh), [`install.ps1`](install.ps1).

### What you need installed

The courses run on **Node.js**, so install it first. Each course also runs its
examples, and your programs, with that language's own tools:

| Course | Needs |
| --- | --- |
| C, GTK, raylib | a C compiler (`gcc`); GTK 4.10 or later, or raylib, for those two |
| C++, Arduino | `g++` |
| Python, Security, MicroPython | Python 3 |
| JavaScript, HTML, CSS, Web JavaScript | nothing beyond Node |
| Java | a JDK, 11 or later |
| C# | the .NET 10 SDK |
| Rust | `rustc` |
| Assembly | `nasm` and `ld`, on 64-bit x86 Linux |
| Git | `bash` and `git` |

The window needs GTK 4.6 or later, and `gdb` for the C course's memory diagram.

A course whose tools are missing still opens; its examples say which program
is not installed. On Arch, for example: `sudo pacman -S nodejs gcc python
jdk-openjdk dotnet-sdk rust nasm git gtk4 raylib`.

### Or without an installer

Every artifact is on the [Releases page](https://github.com/otzpt/CodeLearner/releases):

| Download | What it is |
| --- | --- |
| `codelearner-x86_64.AppImage` | one file, `chmod +x` and run, nothing installed |
| `codelearner-amd64.deb` | Debian/Ubuntu package, `sudo dpkg -i` |
| `codelearner-x86_64.pkg.tar.zst` | Arch package, `sudo pacman -U` |
| `codelearner-linux-x86_64.tar.gz` | the plain bundle, extract and run `codelearner.sh` |
| `codelearner-windows-x86_64.zip` | the plain bundle, extract and run `codelearner.bat` |

The `.deb` and Arch packages install to `/opt/codelearner`, depend on Node and
GTK 4, and put the same `codelearner` command on PATH system-wide. The AppImage does not
touch PATH at all, and uses the system's GTK 4 for the window. Assembly, Arduino, Git and Libraries are Linux only.

### Updating

CodeLearner does not update itself. The main menu shows its version, and
`u`, Check for updates, asks GitHub, once and only when you pick
it, whether a newer release exists. It prints the release page and installs
nothing. It needs `curl` (or `wget` on Linux). Like any web request it shows
GitHub your IP address, and the request carries a `User-Agent` of
`CodeLearner/<version>`; nothing else is sent.

To update, reinstall the way you installed it: run `install.sh` again, or
install the new package or AppImage.

## Running from the source

```bash
cd launcher
make
./launcher
```

`Esc` goes back one step, up to the main menu, and `q` quits. In the numbered
menu a course runs in place, and quitting it returns to the menu.
To run one course directly, without the launcher:

```bash
node python/learn.js
```

In a terminal a course is a full-screen page: the lesson on the left, and on the
right its program, what it prints and, in C, its memory. `Space` runs a C program
one line at a time. It uses the terminal's own colours. `CODELEARNER_PLAIN=1`
gives the line-by-line version, which is also the one on Windows.

## Opening a course directly

`codelearner` alone opens the menu. With an option it opens one entry, by the
language's name or its file extension, in any case: `codelearner --c`,
`codelearner --python` or `--py`, `codelearner --remember`. `--lib` opens the
Libraries reference, and `--lib-c` or `--lib-py` one of its manuals. `--update`
checks for a newer release. `--help` lists them all.

## The window

On Linux, the entry in the applications menu, or `codelearner --gui`, opens the
same lessons, Libraries and Remember in a window instead of the terminal. Progress and practice files
are shared, so you can go from one to the other.

- Exercises have a small editor. It saves to the same file in
  `~/codelearner/<course>/`; if you change that file in your own editor, the
  window picks it up.
- The text is on one side, and the program with its output on the other. Drag
  the line between them to change their sizes.
- In the C course, the memory of each example is drawn under it: variables,
  pointers as arrows, and blocks from `malloc`. **Next line** follows the
  program, and **See the memory** does the same for your own exercise.
- The main menu has Lessons, Libraries and Remember, and the lesson to go on
  with. The three are also always at the top of the window.
- The arrow keys and `Enter` go through the menus.
- `Alt+Left` and `Alt+Right` change the screen, `Alt+Up` goes up one level,
  `F10` follows the program by one line and `Shift+F10` goes back, `1` to `9`
  answer a question, `Ctrl+Enter` checks an exercise, `Ctrl+F` finds a lesson,
  or a word in any page of Libraries or Remember, `Alt+1` to `Alt+3` open Lessons, Libraries
  and Remember, `F9` shows the list, and `Ctrl+Tab` leaves the editor. The menu at the top
  right lists them.
- Each course has its own colour. Language, light or dark, one colour for all
  courses and text size are in the same menu. The fonts are in
  `~/.config/codelearner/gui.conf`, and a `style.css` in that folder changes any
  part of the look.

From the source, `make -C gui` builds it.

## Portuguese

Every course is also available in European Portuguese: menus, lessons, quizzes,
exercises and summaries. Press `l` in the main menu to switch; the window has
its language in its settings. To run a course directly, set the variable yourself:

```bash
CODELEARNER_LANG=pt-pt node python/learn.js
```

Code, and what programs print, is never translated. The Libraries reference is
in English, apart from its menus.

## The Libraries reference

**Libraries** is a reference manual, not a course: pick C or Python, then a page,
or press `/` and type a word to find every page that has it. Each page is
laid out like a man page (NAME, SYNOPSIS, DESCRIPTION, PARAMETERS, RETURN VALUE,
ERRORS, STANDARDS, NOTES, APPLICATION USAGE, EXAMPLE, SEE ALSO) and runs its
example on your machine. Both manuals open with Common tasks: reading a file,
parsing text, sorting, timeouts and running another program.
The C manual then covers the standard C library, POSIX, Linux, the files in /proc,
/sys and /etc, terminal control sequences, and raylib; the Python manual
covers the built-ins, the standard library, the same files, and terminal
control sequences.
See [`libraries/README.md`](libraries/README.md) for how a page is written and
how it was verified.

## How it is built and checked

Every course is a folder of lessons written as plain data, run by one shared
engine in [`learn/`](learn/). A course's `course.js` says how its language
builds and runs a file and what its errors mean; `lessons/` holds the lessons.
[`docs/writing-a-course.md`](docs/writing-a-course.md) has the format and the
rules every lesson follows.

Two checks run on every course, locally and in CI:

```bash
node learn/check.js <course>           # every example, question, solution and starter
python3 learn/check-course.py <course> # every lesson played to the end
```

The first runs every example (and confirms the ones meant to fail do fail),
checks every question has its answer among the choices, and runs every
exercise's solution through the same checker you meet. The second plays each
lesson from the menu to WHAT YOU LEARNED. CI runs both for every course on
Linux and for eight of them on Windows; GTK and raylib are checked only on a
machine that has them, since the CI runner has an older GTK and no raylib.

## Layout

```
learn/        the shared lesson engine, the two checks, and web.js
<course>/     learn.js, course.js and lessons/ for each course
launcher/     the menu that starts every course (C)
gui/          the window (C, GTK 4)
libraries/    the reference manual
arduino/shim  the PC stand-in for the Arduino core
micropython/  sim.py, the PC stand-in for a Pico
assembly/os   the boot sector to kernel files, checked in QEMU by check-os.py
              (2 of its 33 checks fail on today's toolchain; see assembly/README.md)
docs/         how a course is written, and notes on how a learner used one
```

## Contributing

Fixes to a lesson are the easiest contribution: point at the claim, show what
you ran and what it actually printed, fix the text. Larger changes, such as a
new course, start with an issue.

One rule matters more than the rest: **every claim in a lesson must be
something you actually ran.** See [`CONTRIBUTING.md`](CONTRIBUTING.md) for the
process, and [`docs/writing-a-course.md`](docs/writing-a-course.md) for how
lessons are written.

## License

[MIT](LICENSE). The courses use nothing beyond Node and each language's own
tools: no packages to install from npm or pip.
