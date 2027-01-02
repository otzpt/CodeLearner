#include <signal.h>
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

static volatile sig_atomic_t stopped;

static void on_signal(int number)
{
    (void)number;
    stopped = 1;                    // only set a flag; main looks at it
}

int main(void)
{
    int ends[2];
    if (pipe(ends) != 0) return 1;  // ends[0] reads, ends[1] writes

    pid_t pid = fork();
    if (pid < 0) return 1;
    if (pid == 0) {
        dup2(ends[1], 1);           // what the child prints goes in the pipe
        close(ends[0]);
        close(ends[1]);
        execlp("echo", "echo", "through the pipe", NULL);
        _exit(127);
    }
    close(ends[1]);                 // or the read below never ends

    char text[64];
    ssize_t got = read(ends[0], text, sizeof text);
    if (got > 0) printf("got: %.*s", (int)got, text);
    waitpid(pid, NULL, 0);

    signal(SIGINT, on_signal);      // Ctrl+C sends SIGINT
    raise(SIGINT);                  // here we send it to ourselves
    printf("stopped = %d\n", (int)stopped);
    return 0;
}
