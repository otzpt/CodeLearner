#include <errno.h>
#include <fcntl.h>
#include <stdio.h>
#include <string.h>
#include <unistd.h>

int main(void)
{
    // An open file is a number. 0 input, 1 screen, 2 errors are already open.
    int fd = open("a.txt", O_RDWR | O_CREAT | O_TRUNC, 0644);
    if (fd < 0) return 1;

    if (write(fd, "hello", 5) != 5) return 1;
    lseek(fd, 0, SEEK_SET);               // back to the start

    char part[3];
    ssize_t got;                          // read may give less than asked
    while ((got = read(fd, part, sizeof part)) > 0) {   // 0 is the end
        printf("%zd bytes: %.*s\n", got, (int)got, part);
    }
    close(fd);

    if (open("nothing-here", O_RDONLY) < 0) {
        printf("%s\n", strerror(errno));  // errno says why it failed
    }
    return 0;
}
