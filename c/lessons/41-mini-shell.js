module.exports = {
  id: "mini-shell",
  title: "Project: a small shell",
  titlePt: "Projeto: uma pequena shell",
  needs: ["posix"],
  screens: [
    [
      "The shell is the program that shows a prompt in your terminal and runs what you type. You already have all of its parts: fork, exec and wait (33), pipe and dup2 (34).",
      "It is one loop that never ends by itself, while (1), often written for (;;):",
      "1. Print the prompt and read a line.\n2. Cut the line into words.\n3. Is it a command of the shell itself, like cd?\n4. If not: fork, exec in the child, wait in the parent.",
      "Why is cd not a program? A child gets a copy, and moving the child to another folder leaves the shell where it was. The shell must call chdir itself.",
      { quiz: "What would happen if the shell called execvp without fork?", choices: ["it would be faster", "the shell would be replaced, and gone after the command", "nothing"], answer: 2, why: "exec takes the place of the program that calls it." },
    ],
    [
      "strtok cuts a string into words. The first call gets the text, the next ones NULL, and it gives NULL when there are no more:",
      {
        code: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    char line[] = "  ls   -l /tmp\n";
    char *words[10];
    int count = 0;
    char *word = strtok(line, " \t\n");
    while (word != NULL && count < 9) {
        words[count++] = word;
        word = strtok(NULL, " \t\n");
    }
    words[count] = NULL;
    for (int i = 0; i < count; i++) {
        printf("[%s]\n", words[i]);
    }
    return 0;
}`,
      },
      "It writes '\\0' over the separators, so it changes the text, and the words point into it. The array ends in NULL, ready for execvp. An empty line gives 0 words: do not run words[0] then, because it is NULL.",
    ],
    [
      {
        exercise: "shell",
        task: 'Write the shell. The prompt is "$ ". Run any program with its words. cd goes to a folder (print the error if it cannot), and exit ends the shell, as does the end of the input. After a command that gives an exit code other than 0, print "[code N]". A program that does not exist is code 127. An empty line does nothing. Lines have up to 199 characters and 19 words.',
        expected: ["$ {echo hello   there}", "hello there", "$ {cd /}", "$ {pwd}", "/", "$ {false}", "[code 1]", "$ {exit}"],
        also: [
          { expected: ["$ {}", "$ {   }", "$ {echo ok}", "ok", "$ {exit}"], why: "Empty lines have no first word.", whyPt: "As linhas vazias não têm primeira palavra." },
          { expected: ["$ {no-such-program}", "[code 127]", "$ {echo still here}", "still here", "$ {exit}"], why: "After a failed exec, the child must end. If not, there are two shells.", whyPt: "Depois de um exec falhado, o filho tem de acabar. Senão ficam duas shells." },
          { expected: ["$ {cd /no/such/folder}", "$ {echo ok}", "ok", "$ {exit}"], why: "cd fails, and the shell goes on.", whyPt: "O cd falha, e a shell continua." },
        ],
        sanitize: true,
        hints: ["The prompt has no \\n, so fflush(stdout) after it. That also keeps it from being printed twice by fork.", "Print errors with perror, which writes to standard error. The checker only looks at standard output."],
        solution: String.raw`#include <stdio.h>
#include <string.h>
#include <sys/wait.h>
#include <unistd.h>

enum { MAX_LINE = 200, MAX_WORDS = 20 };

static int split(char *line, char *words[])
{
    int count = 0;
    char *word = strtok(line, " \t\n");
    while (word != NULL && count < MAX_WORDS - 1) {
        words[count++] = word;
        word = strtok(NULL, " \t\n");
    }
    words[count] = NULL;
    return count;
}

static int run(char *words[])
{
    int status;
    pid_t pid = fork();
    if (pid < 0) {
        perror("fork");
        return 1;
    }
    if (pid == 0) {
        execvp(words[0], words);
        perror(words[0]);
        _exit(127);
    }
    if (waitpid(pid, &status, 0) < 0) {
        perror("waitpid");
        return 1;
    }
    return WIFEXITED(status) ? WEXITSTATUS(status) : 128 + WTERMSIG(status);
}

int main(void)
{
    char line[MAX_LINE];
    char *words[MAX_WORDS];
    for (;;) {
        printf("$ ");
        fflush(stdout);
        if (fgets(line, sizeof line, stdin) == NULL) {
            break;
        }
        if (split(line, words) == 0) {
            continue;
        }
        if (strcmp(words[0], "exit") == 0) {
            break;
        }
        if (strcmp(words[0], "cd") == 0) {
            if (words[1] == NULL || chdir(words[1]) != 0) {
                perror("cd");
            }
            continue;
        }
        int code = run(words);
        if (code != 0) {
            printf("[code %d]\n", code);
        }
    }
    return 0;
}`,
      },
    ],
    [
      "Two more, on a copy of your shell. The words come separated by spaces, so > and | are words of their own.",
      {
        exercise: "shell-pipes",
        task: 'Add "command > file", which writes the output to a file, and "command | command", one pipe between two programs. Only one of the two in a line. The shell must still do everything it did before.',
        expected: ["$ {echo one two > out.txt}", "$ {cat out.txt}", "one two", "$ {cat out.txt | wc -w}", "2", "$ {exit}"],
        also: [
          { expected: ["$ {echo b > new.txt}", "$ {echo a > new.txt}", "$ {cat new.txt}", "a", "$ {exit}"], why: "The second > must empty the file first.", whyPt: "O segundo > tem de esvaziar primeiro o ficheiro." },
          { expected: ["$ {yes | head -n 2}", "y", "y", "$ {exit}"], why: "yes writes forever. It only stops if nobody else holds the reading end.", whyPt: "O yes escreve para sempre. Só para se mais ninguém tiver a ponta de leitura." },
          { expected: ["$ {echo plain}", "plain", "$ {exit}"] },
        ],
        sanitize: true,
        hints: ["Find the > or | in words and put NULL there: what comes before it is one command, and what comes after is the file or the second command."],
        solution: String.raw`#include <fcntl.h>
#include <stdio.h>
#include <string.h>
#include <sys/wait.h>
#include <unistd.h>

enum { MAX_LINE = 200, MAX_WORDS = 20 };

static int split(char *line, char *words[])
{
    int count = 0;
    char *word = strtok(line, " \t\n");
    while (word != NULL && count < MAX_WORDS - 1) {
        words[count++] = word;
        word = strtok(NULL, " \t\n");
    }
    words[count] = NULL;
    return count;
}

/* Cuts words at symbol. Gives back what comes after it, or NULL. */
static char **cut_at(char *words[], const char *symbol)
{
    for (int i = 0; words[i] != NULL; i++) {
        if (strcmp(words[i], symbol) == 0) {
            words[i] = NULL;
            return &words[i + 1];
        }
    }
    return NULL;
}

/* Starts a program with its input and output at the given descriptors. */
static pid_t start(char *words[], int in, int out, int unused)
{
    pid_t pid = fork();
    if (pid == 0) {
        dup2(in, 0);
        dup2(out, 1);
        if (in != 0) close(in);
        if (out != 1) close(out);
        if (unused >= 0) close(unused);
        execvp(words[0], words);
        perror(words[0]);
        _exit(127);
    }
    if (pid < 0) perror("fork");
    return pid;
}

static int wait_for(pid_t pid)
{
    int status;
    if (pid < 0 || waitpid(pid, &status, 0) < 0) return 1;
    return WIFEXITED(status) ? WEXITSTATUS(status) : 128 + WTERMSIG(status);
}

static int run(char *words[])
{
    char **file = cut_at(words, ">");
    char **second = file == NULL ? cut_at(words, "|") : NULL;
    if (words[0] == NULL || (file && !file[0]) || (second && !second[0])) {
        fprintf(stderr, "something is missing\n");
        return 2;
    }
    if (file != NULL) {
        int fd = open(file[0], O_WRONLY | O_CREAT | O_TRUNC, 0644);
        if (fd < 0) {
            perror(file[0]);
            return 1;
        }
        pid_t pid = start(words, 0, fd, -1);
        close(fd);
        return wait_for(pid);
    }
    if (second != NULL) {
        int ends[2];
        if (pipe(ends) != 0) {
            perror("pipe");
            return 1;
        }
        pid_t left = start(words, 0, ends[1], ends[0]);
        pid_t right = start(second, ends[0], 1, ends[1]);
        close(ends[0]);
        close(ends[1]);
        wait_for(left);
        return wait_for(right);
    }
    return wait_for(start(words, 0, 1, -1));
}

int main(void)
{
    char line[MAX_LINE];
    char *words[MAX_WORDS];
    for (;;) {
        printf("$ ");
        fflush(stdout);
        if (fgets(line, sizeof line, stdin) == NULL) {
            break;
        }
        if (split(line, words) == 0) {
            continue;
        }
        if (strcmp(words[0], "exit") == 0) {
            break;
        }
        if (strcmp(words[0], "cd") == 0) {
            if (words[1] == NULL || chdir(words[1]) != 0) {
                perror("cd");
            }
            continue;
        }
        int code = run(words);
        if (code != 0) {
            printf("[code %d]\n", code);
        }
    }
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "A shell reads a line, cuts it into words, forks, execs and waits.",
    "cd must be done by the shell itself: a child cannot move its parent.",
    "strtok cuts text into words and changes the text.",
    "> is open and dup2; | is a pipe and two children.",
  ],
  recapPt: [
    "Uma shell lê uma linha, corta-a em palavras, faz fork, exec e wait.",
    "O cd tem de ser feito pela própria shell: um filho não muda o pai de sítio.",
    "strtok corta o texto em palavras e altera o texto.",
    "> é open e dup2; | é um pipe e dois filhos.",
  ],
  remember: {
    questions: [
      { concept: "built-in commands", conceptPt: "comandos internos", q: "Why is cd part of the shell and not a program?", qPt: "Porque é que o cd faz parte da shell e não é um programa?", a: "A child has its own folder; changing it does not move the shell.", aPt: "Um filho tem a sua própria pasta; mudá-la não move a shell." },
      { concept: "strtok", conceptPt: "strtok", q: "What do you pass to strtok from the second call on?", qPt: "O que passas ao strtok a partir da segunda chamada?", a: "NULL, to go on in the same text.", aPt: "NULL, para continuar no mesmo texto." },
    ],
    example: {
      code: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    char line[] = "echo one two";
    for (char *w = strtok(line, " "); w != NULL; w = strtok(NULL, " ")) {
        printf("%s\n", w);
    }
    return 0;
}`,
    },
    trap: "If exec fails and the child does not _exit, you have two shells.",
    trapPt: "Se o exec falhar e o filho não fizer _exit, ficas com duas shells.",
  },
};
