module.exports = {
  id: "checkpoint-report",
  title: "Final checkpoint: a program that tests programs",
  titlePt: "Ponto de controlo final: um programa que testa programas",
  needs: ["posix"],
  screens: [
    [
      "The last program of the course joins processes and pipes (33, 34), text (15), memory that grows (23) and sorting (17). It is close to what this course's own checker does: run a program, catch what it prints, and compare.",
      "There are no steps here and only one hint. You have what you need. Plan first, in plain words, and write the parts so that each can be tried alone.",
      "Two things to think about before you start:",
      "- What if a program prints more than you have room for?\n- What if a line of the input is not in the right form?",
    ],
    [
      {
        exercise: "tester",
        task: 'Each line of input is: name | command | expected output. The parts are separated by " | ". Run each command with sh -c, read everything it prints through a pipe, and take off the last \\n. The test passes if the output is the expected text and the exit code is 0. At the end of the input, print the failed tests, sorted by name, as "FAIL name: got OUTPUT" (or "FAIL name: code N" if the exit code was not 0), and then "N of M passed". A line without three parts prints "bad line N" at once and does not count. There is no limit on the number of tests, the length of a line, or how much a command prints. getline(&line, &room, stdin) reads a line of any length: start with char *line = NULL and size_t room = 0, and free line at the end.',
        expected: ["{sum | expr 2 + 3 | 5}", "{word | echo hi | ho}", "{gone | exit 3 | x}", "FAIL gone: code 3", "FAIL word: got hi", "1 of 3 passed"],
        also: [
          { expected: ["{a | echo 1 | 1}", "{nothing here}", "{b | echo 2 | 2}", "bad line 2", "2 of 2 passed"], why: "The second line has no parts.", whyPt: "A segunda linha não tem partes." },
          { expected: ["{big | i=0; while [ $i -lt 3000 ]; do echo 12345678901234567890123456789; i=$((i+1)); done | small}", "FAIL big: got " + Array(3000).fill("12345678901234567890123456789").join("\n"), "0 of 1 passed"].flatMap((l) => l.split("\n")), why: "This one prints 90000 bytes, more than a pipe can hold.", whyPt: "Este mostra 90000 bytes, mais do que cabe num pipe." },
        ],
        sanitize: true,
        hints: ["Read the pipe to its end before waitpid. If you wait first, a program that prints a lot fills the pipe and waits for you, while you wait for it."],
        solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/wait.h>
#include <unistd.h>

typedef struct {
    char *name;
    char *output;
    int code;
} Failure;

typedef struct {
    Failure *items;
    size_t count, room;
} Failures;

static void die(const char *what)
{
    perror(what);
    exit(1);
}

/* Everything that can be read from fd, as a string to free. */
static char *read_all(int fd)
{
    size_t used = 0, room = 256;
    char *text = malloc(room);
    if (text == NULL) die("malloc");
    for (;;) {
        ssize_t n = read(fd, text + used, room - used - 1);
        if (n < 0) die("read");
        if (n == 0) break;
        used += (size_t)n;
        if (room - used < 2) {
            char *bigger = realloc(text, room * 2);
            if (bigger == NULL) die("realloc");
            text = bigger;
            room *= 2;
        }
    }
    if (used > 0 && text[used - 1] == '\n') used--;
    text[used] = '\0';
    return text;
}

static char *run(const char *command, int *code)
{
    int ends[2], status;
    fflush(stdout);
    if (pipe(ends) != 0) die("pipe");
    pid_t pid = fork();
    if (pid < 0) die("fork");
    if (pid == 0) {
        dup2(ends[1], 1);
        close(ends[0]);
        close(ends[1]);
        execlp("sh", "sh", "-c", command, (char *)NULL);
        _exit(127);
    }
    close(ends[1]);
    char *output = read_all(ends[0]);
    close(ends[0]);
    if (waitpid(pid, &status, 0) < 0) die("waitpid");
    *code = WIFEXITED(status) ? WEXITSTATUS(status) : 128 + WTERMSIG(status);
    return output;
}

/* Cuts text at the first " | " and gives back what comes after, or NULL. */
static char *cut(char *text)
{
    char *bar = strstr(text, " | ");
    if (bar == NULL) return NULL;
    *bar = '\0';
    return bar + 3;
}

static void add(Failures *f, const char *name, char *output, int code)
{
    if (f->count == f->room) {
        size_t room = f->room == 0 ? 8 : f->room * 2;
        Failure *items = realloc(f->items, room * sizeof *items);
        if (items == NULL) die("realloc");
        f->items = items;
        f->room = room;
    }
    char *copy = strdup(name);
    if (copy == NULL) die("strdup");
    Failure *new = &f->items[f->count++];
    new->name = copy;
    new->output = output;
    new->code = code;
}

static int by_name(const void *a, const void *b)
{
    return strcmp(((const Failure *)a)->name, ((const Failure *)b)->name);
}

int main(void)
{
    Failures failures = {0};
    char *line = NULL;
    size_t room = 0;
    int number = 0, tests = 0, passed = 0;
    while (getline(&line, &room, stdin) > 0) {
        number++;
        line[strcspn(line, "\n")] = '\0';
        char *command = cut(line);
        char *expected = command == NULL ? NULL : cut(command);
        if (expected == NULL) {
            printf("bad line %d\n", number);
            continue;
        }
        int code;
        char *output = run(command, &code);
        tests++;
        if (code == 0 && strcmp(output, expected) == 0) {
            passed++;
            free(output);
        } else {
            add(&failures, line, output, code);
        }
    }
    free(line);
    if (failures.count > 0) {
        qsort(failures.items, failures.count, sizeof(Failure), by_name);
    }
    for (size_t i = 0; i < failures.count; i++) {
        Failure *f = &failures.items[i];
        if (f->code != 0) {
            printf("FAIL %s: code %d\n", f->name, f->code);
        } else {
            printf("FAIL %s: got %s\n", f->name, f->output);
        }
        free(f->name);
        free(f->output);
    }
    free(failures.items);
    printf("%d of %d passed\n", passed, tests);
    return 0;
}`,
      },
    ],
    [
      "That is the end of the C course. You started with printf, and you have written a shell, an editor and a test runner, and read the kernel's lists.",
      "What to do next: choose something you want to exist, and write it. When you meet something new, look it up in the Libraries entry of the launcher or with man (man 2 for system calls, man 3 for C functions), and try it in ten lines before you put it in your program.",
    ],
  ],
  recap: [
    "Plan, write in parts, and try each part alone.",
    "Read a pipe to its end before waiting for the program.",
    "Check the form of every line of input before using it.",
    "man 2 is for system calls and man 3 for C functions.",
  ],
  recapPt: [
    "Planeia, escreve por partes, e experimenta cada parte sozinha.",
    "Lê o pipe até ao fim antes de esperar pelo programa.",
    "Verifica a forma de cada linha de entrada antes de a usar.",
    "man 2 é para chamadas ao sistema e man 3 para funções de C.",
  ],
  remember: {
    questions: [
      { concept: "pipe deadlock", conceptPt: "bloqueio num pipe", q: "Why read the pipe before calling waitpid?", qPt: "Porque se lê o pipe antes de chamar waitpid?", a: "A full pipe stops the child, and it would never end.", aPt: "Um pipe cheio para o filho, e ele nunca acabava." },
      { concept: "man", conceptPt: "man", q: "Which man section has open, and which has fopen?", qPt: "Que secção do man tem o open, e qual tem o fopen?", a: "open is in 2 (system calls), fopen in 3 (C functions).", aPt: "open está na 2 (chamadas ao sistema), fopen na 3 (funções de C)." },
    ],
    example: {
      code: String.raw`#include <stdio.h>

int main(void)
{
    char line[50];
    FILE *p = popen("echo from a pipe", "r");
    if (p == NULL) return 1;
    if (fgets(line, sizeof line, p)) printf("%s", line);
    printf("%d\n", pclose(p));
    return 0;
}`,
    },
    trap: "waitpid before reading can wait forever when the program prints a lot.",
    trapPt: "waitpid antes de ler pode esperar para sempre se o programa mostrar muito.",
  },
};
