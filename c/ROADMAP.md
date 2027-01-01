# C course roadmap

Where the C course stops now, and what comes next. The whole project's plan is
in [`../ROADMAP.md`](../ROADMAP.md); how a lesson is written is in
[`../docs/writing-a-course.md`](../docs/writing-a-course.md).

## Where it stops

46 lessons, for someone who has never programmed.

| Lessons | What |
| --- | --- |
| 1-14 | The language: variables, input, `if`, loops, arrays, functions, strings, pointers, `malloc`, structs, files, errors, a guessing game |
| 15-20 | More of the standard library, `qsort` and function pointers, bits, the preprocessor |
| 21 | gdb, valgrind, the sanitizers, core dumps |
| 22-28 | Recursion, stack, queue, linked list, hash table, tree, sorting, searching, DFS and BFS |
| 29-31 | A checkpoint, a bug hunt, reading unfamiliar code |
| 32-36 | POSIX: descriptors, processes, pipes, signals, folders, `mmap`, threads |
| 37-39 | Escape codes, termios, a full-screen game |
| 40-42 | Projects: a file organiser, a shell, a text editor |
| 43-45 | Reading the compiler's assembly, the kernel's style, intrusive lists |
| 46 | A final checkpoint |

New lessons go at the end or keep the numbers before them: a student's
practice files are named after the lesson's number.

## Next

- **Programs in several files**, built with `make`: headers, declarations,
  `static`, why the order of `-l` options can matter.
- `switch`, `union` and variadic functions, which no lesson teaches yet.
- Passing an array to a function, and how arrays and pointers relate, said
  outright in lesson 7 or 9.
- Sockets: a small server and a client.
- Inline assembly.
- A kernel module built and loaded in a virtual machine; lesson 44 only shows
  one.
- On Windows, lesson 38's keys with `conio.h` instead of termios.
