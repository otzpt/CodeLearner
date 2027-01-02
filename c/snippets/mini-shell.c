#include <stdio.h>
#include <string.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void)
{
    char line[] = "echo one two";       // a shell reads this with fgets
    char *words[10];
    int count = 0;

    // strtok cuts at the spaces, and changes the text. NULL means go on.
    for (char *w = strtok(line, " \n"); w != NULL && count < 9;
         w = strtok(NULL, " \n")) {
        words[count++] = w;
    }
    words[count] = NULL;                // execvp needs a NULL at the end
    if (count == 0) return 0;

    if (strcmp(words[0], "cd") == 0) {  // the shell itself has to do this one
        return count > 1 ? chdir(words[1]) : 0;
    }

    fflush(stdout);
    pid_t pid = fork();
    if (pid < 0) return 1;
    if (pid == 0) {
        execvp(words[0], words);        // becomes the command
        perror(words[0]);
        _exit(127);
    }
    waitpid(pid, NULL, 0);
    return 0;
}
