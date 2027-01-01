module.exports = {
  id: "pipes-and-signals",
  title: "Pipes, redirection and signals",
  titlePt: "Pipes, redirecionamento e sinais",
  needs: ["posix"],
  screens: [
    [
      "A pipe joins two descriptors: what is written to one comes out of the other. pipe fills an array: [0] is the end to read from, [1] the end to write to. Made before fork, both processes share it:",
      {
        code: String.raw`#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void)
{
    int ends[2];
    if (pipe(ends) != 0) return 1;
    pid_t pid = fork();
    if (pid < 0) return 1;
    if (pid == 0) {
        close(ends[0]);
        ssize_t w = write(ends[1], "hi parent", 9);
        _exit(w == 9 ? 0 : 1);
    }
    close(ends[1]);
    char text[50];
    ssize_t n;
    while ((n = read(ends[0], text, sizeof text)) > 0) {
        printf("%.*s\n", (int)n, text);
    }
    close(ends[0]);
    waitpid(pid, NULL, 0);
    return 0;
}`,
      },
      "%.*s prints a given number of characters, for text without a '\\0'.",
      "Close the end you do not use. read gives 0, the end, only when every copy of the writing end is closed. If the parent keeps ends[1] open, it waits for itself forever.",
    ],
    [
      "dup2(a, b) makes descriptor b go where a goes. Point 1 at a file, and everything the program prints goes there. This is what the shell does for echo hello > out.txt:",
      {
        code: String.raw`#include <fcntl.h>
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void)
{
    pid_t pid = fork();
    if (pid < 0) return 1;
    if (pid == 0) {
        int fd = open("out.txt", O_WRONLY | O_CREAT | O_TRUNC, 0644);
        if (fd < 0) _exit(1);
        dup2(fd, 1);
        close(fd);
        execlp("echo", "echo", "hello", (char *)NULL);
        _exit(127);
    }
    waitpid(pid, NULL, 0);

    char line[50];
    FILE *f = fopen("out.txt", "r");
    if (f == NULL) return 1;
    if (fgets(line, sizeof line, f)) printf("in the file: %s", line);
    fclose(f);
    return 0;
}`,
      },
      "echo knows nothing about the file. It writes to 1, as always. execlp is execvp with the words written one by one.",
    ],
    [
      "A signal is a short message to a process: Ctrl+C sends SIGINT, which normally ends it. sigaction chooses a function to run instead:",
      {
        code: String.raw`#include <signal.h>
#include <stdio.h>
#include <unistd.h>

static volatile sig_atomic_t asked_to_stop = 0;

static void on_signal(int number)
{
    (void)number;
    asked_to_stop = 1;
}

int main(void)
{
    struct sigaction action = {0};
    action.sa_handler = on_signal;
    sigaction(SIGINT, &action, NULL);

    kill(getpid(), SIGINT);   /* the same as pressing Ctrl+C */
    if (asked_to_stop) {
        printf("saving, then stopping\n");
    }
    return 0;
}`,
      },
      "The handler runs at any moment, even in the middle of printf or malloc, so it must not call them. The safe habit: set a flag and let the program look at it. volatile tells the compiler the value can change behind its back. SIGKILL cannot be caught. (void)number; does nothing: it tells the compiler that you know number is not used.",
    ],
    [
      { quiz: "The parent reads from a pipe and never gets to the end. What is the usual reason?", choices: ["the pipe is too small", "somebody still has the writing end open", "read is slow"], answer: 2, why: "Often it is the parent itself. Close ends[1] right after fork." },
      "Now both together: the shell's echo b a | sort is one pipe and two children. The first has its 1 on the writing end, the second its 0 on the reading end.",
      { tip: "Pipe before fork. dup2 in the child. Close every end you do not use." },
    ],
    [
      {
        exercise: "pipeline",
        task: 'Do what the shell does for: printf "pear\\napple\\nfig\\n" | sort . Start both programs from yours, joined by a pipe, wait for both, and then print "done".',
        expected: ["apple", "fig", "pear", "done"],
        sanitize: true,
        hints: ["Two forks. In the first child: dup2(ends[1], 1). In the second: dup2(ends[0], 0). Both then close ends[0] and ends[1] and exec.", "The parent must close both ends before waiting, or sort never sees the end."],
        solution: String.raw`#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void)
{
    int ends[2];
    if (pipe(ends) != 0) {
        perror("pipe");
        return 1;
    }
    pid_t writer = fork();
    if (writer == 0) {
        dup2(ends[1], 1);
        close(ends[0]);
        close(ends[1]);
        execlp("printf", "printf", "pear\napple\nfig\n", (char *)NULL);
        _exit(127);
    }
    pid_t sorter = fork();
    if (sorter == 0) {
        dup2(ends[0], 0);
        close(ends[0]);
        close(ends[1]);
        execlp("sort", "sort", (char *)NULL);
        _exit(127);
    }
    close(ends[0]);
    close(ends[1]);
    if (writer < 0 || sorter < 0) {
        perror("fork");
        return 1;
    }
    waitpid(writer, NULL, 0);
    waitpid(sorter, NULL, 0);
    printf("done\n");
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "pipe(ends): write to ends[1], read from ends[0].",
    "The reader sees the end only when every writing end is closed.",
    "dup2(fd, 1) sends everything the program prints to fd.",
    "A signal handler only sets a flag; the program checks it.",
  ],
  recapPt: [
    "pipe(ends): escreve em ends[1], lê de ends[0].",
    "Quem lê só vê o fim quando todas as pontas de escrita estão fechadas.",
    "dup2(fd, 1) manda tudo o que o programa mostra para fd.",
    "Uma função de sinal só liga uma flag; o programa verifica-a.",
  ],
  remember: {
    questions: [
      { concept: "pipe", conceptPt: "pipe", q: "Which end of a pipe do you read from?", qPt: "De que ponta de um pipe se lê?", a: "ends[0], as 0 is standard input.", aPt: "ends[0], como 0 é a entrada." },
      { concept: "dup2", conceptPt: "dup2", q: "What does dup2(fd, 1) do?", qPt: "O que faz dup2(fd, 1)?", a: "Everything written to 1 now goes where fd goes.", aPt: "Tudo o que é escrito em 1 passa a ir para onde vai fd." },
    ],
    example: {
      code: String.raw`#include <stdio.h>
#include <unistd.h>

int main(void)
{
    int ends[2];
    char c;
    if (pipe(ends) != 0) return 1;
    if (write(ends[1], "x", 1) != 1) return 1;
    if (read(ends[0], &c, 1) == 1) printf("%c\n", c);
    return 0;
}`,
    },
    trap: "If the reader keeps its own writing end open, it waits forever.",
    trapPt: "Se quem lê mantém aberta a sua ponta de escrita, espera para sempre.",
  },
};
