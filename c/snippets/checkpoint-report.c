#include <stdio.h>
#include <string.h>
#include <sys/wait.h>

// Runs a command and compares its first line with what it should print.
static int check(const char *command, const char *expected)
{
    char line[100] = "", rest[100];
    FILE *p = popen(command, "r");       // read what the command prints
    if (p == NULL) return 0;
    if (fgets(line, sizeof line, p) == NULL) line[0] = '\0';
    while (fgets(rest, sizeof rest, p)) { } // read to the end before pclose
    int status = pclose(p);              // waits, and gives its status
    line[strcspn(line, "\n")] = '\0';    // takes the \n off
    return WIFEXITED(status) && WEXITSTATUS(status) == 0
        && strcmp(line, expected) == 0;
}

int main(void)
{
    printf("%s\n", check("echo hi", "hi") ? "pass" : "FAIL");
    printf("%s\n", check("echo no", "hi") ? "pass" : "FAIL");
    return 0;
}
// man 2 read: system calls.   man 3 printf: C functions.
