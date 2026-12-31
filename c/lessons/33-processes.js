module.exports = {
  id: "processes",
  title: "Processes: fork, exec and wait",
  titlePt: "Processos: fork, exec e wait",
  needs: ["posix"],
  screens: [
    [
      "A running program is a process, and has a number, its pid. fork makes a copy of the process that calls it. From there, two processes run the same code. In the copy, the child, fork gives 0; in the original, the parent, it gives the child's pid:",
      {
        code: String.raw`#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void)
{
    pid_t pid = fork();
    if (pid < 0) {
        perror("fork");
        return 1;
    }
    if (pid == 0) {
        printf("I am the child\n");
        return 0;
    }
    waitpid(pid, NULL, 0);
    printf("I am the parent, and the child has ended\n");
    return 0;
}`,
      },
      "waitpid makes the parent wait. Without it, either line could come first.",
    ],
    [
      "The child gets a copy of all the variables. What it changes, the parent does not see:",
      {
        code: String.raw`#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void)
{
    int n = 1;
    pid_t pid = fork();
    if (pid < 0) return 1;
    if (pid == 0) {
        n = 100;
        printf("child: %d\n", n);
        return 0;
    }
    waitpid(pid, NULL, 0);
    printf("parent: %d\n", n);
    return 0;
}`,
      },
      "One thing it can give back is its exit code, the number main returns:",
    ],
    [
      "waitpid stores how the child ended in a status. WIFEXITED says whether it ended normally, and WEXITSTATUS gives the exit code. If a crash ended it, WTERMSIG gives the signal:",
      {
        code: String.raw`#include <signal.h>
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void)
{
    for (int round = 0; round < 2; round++) {
        pid_t pid = fork();
        if (pid < 0) return 1;
        if (pid == 0) {
            if (round == 1) raise(SIGSEGV);   /* a crash */
            _exit(3);
        }
        int status;
        waitpid(pid, &status, 0);
        if (WIFEXITED(status)) {
            printf("exit code %d\n", WEXITSTATUS(status));
        } else if (WIFSIGNALED(status)) {
            printf("signal %d\n", WTERMSIG(status));
        }
    }
    return 0;
}`,
      },
      "_exit ends the process at once. Exit code 0 means it went well; anything else means it did not.",
    ],
    [
      "exec replaces the program inside a process with another one. fork, then exec in the child, is how a program starts another. The p in execvp means: look for it where the shell does:",
      {
        code: String.raw`#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void)
{
    char *words[] = {"echo", "hello", "there", NULL};
    pid_t pid = fork();
    if (pid < 0) return 1;
    if (pid == 0) {
        execvp(words[0], words);
        perror(words[0]);
        _exit(127);
    }
    waitpid(pid, NULL, 0);
    return 0;
}`,
      },
      "The array is the new program's argv, and must end with NULL. If execvp works, it never comes back: the lines after it run only when it failed. 127 is the code shells use for \"not found\".",
    ],
    [
      "The trap: printf keeps text in memory before writing it. If you fork while some is waiting, both copies write it. Here the output goes to the course, not to a screen, so the text waits:",
      {
        code: String.raw`#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void)
{
    printf("once?\n");
    if (fork() == 0) {
        return 0;
    }
    wait(NULL);
    return 0;
}`,
      },
      "fflush(stdout) before fork fixes it. On a terminal you see it once, which is what makes this bug hard to find: it appears when you save the output to a file.",
      { quiz: "What runs after a successful execvp?", choices: ["the next line", "nothing of this program", "main again"], answer: 2, why: "The new program took its place." },
      { tip: "fflush before fork. Check fork. After execvp: an error message and _exit(127). Always wait." },
    ],
    [
      {
        exercise: "run-commands",
        task: 'Write int run(char *words[]) that starts a program, waits for it, and gives back its exit code (127 if it does not exist). Use it to run echo one two, then sh -c "exit 4", then no-such-program, printing "exit code N" after each.',
        expected: ["one two", "exit code 0", "exit code 4", "exit code 127"],
        sanitize: true,
        hints: ['char *second[] = {"sh", "-c", "exit 4", NULL};', "Both the parent and the program it starts write to the same place. fflush(stdout) before each fork keeps the order right."],
        solution: String.raw`#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int run(char *words[])
{
    fflush(stdout);
    pid_t pid = fork();
    if (pid < 0) {
        perror("fork");
        return -1;
    }
    if (pid == 0) {
        execvp(words[0], words);
        perror(words[0]);
        _exit(127);
    }
    int status;
    if (waitpid(pid, &status, 0) < 0 || !WIFEXITED(status)) {
        return -1;
    }
    return WEXITSTATUS(status);
}

int main(void)
{
    char *first[] = {"echo", "one", "two", NULL};
    char *second[] = {"sh", "-c", "exit 4", NULL};
    char *third[] = {"no-such-program", NULL};
    printf("exit code %d\n", run(first));
    printf("exit code %d\n", run(second));
    printf("exit code %d\n", run(third));
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "fork copies the process: 0 in the child, the child's pid in the parent.",
    "waitpid waits for the child; WEXITSTATUS(status) is its exit code.",
    "execvp replaces the program, and only comes back if it failed.",
    "fflush(stdout) before fork, or waiting text can be written twice.",
  ],
  recapPt: [
    "fork copia o processo: 0 no filho, o pid do filho no pai.",
    "waitpid espera pelo filho; WEXITSTATUS(status) é o código de saída.",
    "execvp troca o programa, e só volta se falhou.",
    "fflush(stdout) antes do fork, ou o texto à espera pode sair duas vezes.",
  ],
  remember: {
    questions: [
      { concept: "fork", conceptPt: "fork", q: "What does fork give back in the child, and in the parent?", qPt: "O que devolve o fork no filho, e no pai?", a: "0 in the child, the child's pid in the parent, -1 on failure.", aPt: "0 no filho, o pid do filho no pai, -1 se falhar." },
      { concept: "execvp", conceptPt: "execvp", q: "Which lines after execvp run?", qPt: "Que linhas depois do execvp correm?", a: "Only when it failed: a successful one never comes back.", aPt: "Só quando falhou: se resultar, nunca volta." },
    ],
    example: {
      code: String.raw`#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void)
{
    int status;
    pid_t pid = fork();
    if (pid == 0) _exit(7);
    waitpid(pid, &status, 0);
    printf("%d\n", WEXITSTATUS(status));
    return 0;
}`,
    },
    trap: "Text still waiting in printf is written by both processes. fflush before fork.",
    trapPt: "O texto que ainda espera no printf é escrito pelos dois processos. fflush antes do fork.",
  },
};
