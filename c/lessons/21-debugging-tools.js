const COUNTDOWN = String.raw`#include <stdio.h>

int divide(int total, int parts)
{
    return total / parts;
}

int main(void)
{
    int total = 100;
    for (int parts = 2; parts >= 0; parts--) {
        printf("%d\n", divide(total, parts));
        fflush(stdout);
    }
    return 0;
}`;

module.exports = {
  id: "debugging-tools",
  title: "Finding bugs with tools",
  titlePt: "Encontrar erros com ferramentas",
  screens: [
    [
      "Lesson 13 used -fsanitize=address, which finds memory errors. -fsanitize=undefined finds other things C does not define: a number too big for its type, a division by zero, a bad shift. Use both together:",
      {
        code: String.raw`#include <stdio.h>

int main(void)
{
    int views = 2147483647;
    views = views + 1;
    printf("%d\n", views);
    return 0;
}`,
        flags: ["-g", "-fsanitize=address,undefined", "-fno-sanitize-recover=all"], needs: ["posix"],
        error: true,
      },
      "2147483647 is the biggest int. Without the sanitizer, this usually prints a negative number and says nothing. -g keeps the line numbers in the program; -fno-sanitize-recover=all stops at the first problem.",
    ],
    [
      "gdb runs a program and stops when it crashes, so you can look inside. This one divides by zero on its last round. In a terminal: gdb ./program, then run, then bt when it stops. Here the same commands are given with -ex:",
      {
        code: COUNTDOWN,
        needs: ["posix", "gdb"],
        flags: ["-g"],
        env: { DEBUGINFOD_URLS: "" },
        command: ["gdb", "-q", "-nx", "-batch", "-ex", "run", "-ex", "bt", "./program"],
      },
      "SIGFPE is the crash. bt (backtrace) lists the functions that were running, the newest first: #0 is where it stopped, and #1 is the line that called it. parts=0 is the cause.",
    ],
    [
      "You do not have to wait for a crash. A breakpoint stops the program at a function or a line. print shows a variable, next runs one line, and continue goes on:",
      {
        code: COUNTDOWN,
        needs: ["posix", "gdb"],
        flags: ["-g"],
        env: { DEBUGINFOD_URLS: "" },
        command: ["gdb", "-q", "-nx", "-batch", "-ex", "break divide if parts == 1", "-ex", "run", "-ex", "print total", "-ex", "up", "-ex", "print parts", "./program"],
      },
      "break divide if parts == 1 stops only when that is true, which saves going through every round by hand. up moves to the function that called this one, to see its variables.",
    ],
    [
      "valgrind runs a program you have already built and watches every use of memory. It needs no special build option, but is slow. Give it --leak-check=full to list memory never freed:",
      {
        code: String.raw`#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    int *n = malloc(3 * sizeof(int));
    if (n == NULL) return 1;
    n[0] = 1;
    n[1] = 2;
    if (n[2] > 0) {
        printf("positive\n");
    }
    return 0;
}`,
        needs: ["posix", "valgrind"],
        flags: ["-g"],
        command: ["valgrind", "-q", "--leak-check=full", "--log-fd=1", "./program"],
      },
      "Two bugs. n[2] was never given a value (\"uninitialised\"), which -fsanitize=address does not notice. And the 12 bytes were never freed (\"definitely lost\"). If valgrind says it cannot start, it is missing the C library's debug symbols: on Debian and Ubuntu, install libc6-dbg.",
    ],
    [
      "When a program crashes, Linux can save its memory to a file: a core dump. You open it later in gdb and use bt, as if you had been there. It is how you study a crash that happened on another day.",
      "Two things decide whether you get one. The shell's limit, often 0: ulimit -c unlimited allows it for this terminal. And where the system puts them:",
      "cat /proc/sys/kernel/core_pattern\n\nIf that starts with | the crash goes to a program. With systemd:\n   coredumpctl list\n   coredumpctl gdb\nIf it is just a name such as core:\n   gdb ./program core",
      { quiz: "A program crashes only once a day. What lets you see where?", choices: ["a core dump, opened in gdb", "-Wall", "running it again"], answer: 1, why: "The core dump keeps the memory as it was at the crash, so bt still works." },
      { tip: "Crash: gdb and bt. Wrong memory: sanitizers or valgrind. Crash you missed: core dump." },
    ],
    [
      {
        exercise: "repair",
        task: "The file for this exercise already has a program. It should make a copy of the word and print it in capitals, but it has two memory bugs. It may even seem to work. The checker builds it with the sanitizers: use what they say to repair it.",
        expected: ["HELLO", "hello"],
        sanitize: true,
        buggy: true,
        needs: ["posix"], // without the sanitizers, which MinGW lacks, the bug does not show
        starter: String.raw`#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* A new copy of text in capitals. The caller frees it. */
char *capitals(const char *text)
{
    char *copy = malloc(strlen(text));
    if (copy == NULL) return NULL;
    strcpy(copy, text);
    for (int i = 0; copy[i] != '\0'; i++) {
        copy[i] = (char)toupper((unsigned char)copy[i]);
    }
    return copy;
}

int main(void)
{
    char word[] = "hello";
    char *big = capitals(word);
    if (big == NULL) return 1;
    printf("%s\n", big);
    printf("%s\n", word);
    return 0;
}`,
        hints: ["The first report is about writing past the end. How many bytes does \"hello\" need, counting its end?", "The second report is a leak. The comment above capitals says who must free the copy."],
        solution: String.raw`#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* A new copy of text in capitals. The caller frees it. */
char *capitals(const char *text)
{
    char *copy = malloc(strlen(text) + 1);
    if (copy == NULL) return NULL;
    strcpy(copy, text);
    for (int i = 0; copy[i] != '\0'; i++) {
        copy[i] = (char)toupper((unsigned char)copy[i]);
    }
    return copy;
}

int main(void)
{
    char word[] = "hello";
    char *big = capitals(word);
    if (big == NULL) return 1;
    printf("%s\n", big);
    printf("%s\n", word);
    free(big);
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "cc -g -fsanitize=address,undefined finds memory errors and undefined behaviour.",
    "gdb ./program: run, bt after a crash, break to stop, print to look.",
    "valgrind ./program finds values never set and memory never freed.",
    "A core dump keeps a crash for later: coredumpctl gdb, or gdb ./program core.",
  ],
  recapPt: [
    "cc -g -fsanitize=address,undefined encontra erros de memória e comportamento indefinido.",
    "gdb ./program: run, bt depois de um crash, break para parar, print para ver.",
    "valgrind ./program encontra valores nunca definidos e memória nunca libertada.",
    "Um core dump guarda o crash para depois: coredumpctl gdb, ou gdb ./program core.",
  ],
  remember: {
    questions: [
      { concept: "gdb backtrace", conceptPt: "backtrace no gdb", q: "A program crashed inside gdb. Which command shows how it got there?", qPt: "Um programa rebentou dentro do gdb. Que comando mostra como chegou lá?", a: "bt: the functions that were running, the newest first.", aPt: "bt: as funções que estavam a correr, da mais recente para a mais antiga." },
      { concept: "valgrind", conceptPt: "valgrind", q: "Which tool finds a value that was never set: valgrind or -fsanitize=address?", qPt: "Que ferramenta encontra um valor nunca definido: valgrind ou -fsanitize=address?", a: "valgrind.", aPt: "valgrind." },
    ],
    example: {
      code: String.raw`#include <stdio.h>

int main(void)
{
    int day = 3;
    printf("%d\n", 12 / (day - 3));
    return 0;
}`,
      flags: ["-g", "-fsanitize=undefined", "-fno-sanitize-recover=all"], needs: ["posix"],
      error: true,
    },
    trap: "A program that prints the right answer can still have a memory bug. Run the sanitizers anyway.",
    trapPt: "Um programa que mostra a resposta certa pode ter um erro de memória na mesma. Corre os sanitizers.",
  },
};
