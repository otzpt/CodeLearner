#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void)
{
    fflush(stdout);              // or waiting text is written twice

    pid_t pid = fork();          // from here on there are two processes
    if (pid < 0) return 1;       // it failed
    if (pid == 0) {              // 0: this is the child
        execlp("echo", "echo", "hello from echo", NULL);
        _exit(127);              // only gets here if exec failed
    }

    int status;                  // the parent has the child's pid
    waitpid(pid, &status, 0);    // waits for it to end
    if (WIFEXITED(status)) {
        printf("exit code %d\n", WEXITSTATUS(status));
    }
    return 0;
}
