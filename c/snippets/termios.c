#include <stdio.h>
#include <stdlib.h>
#include <termios.h>
#include <unistd.h>

static struct termios saved;

static void restore(void)
{
    tcsetattr(0, TCSANOW, &saved);          // or the terminal stays odd
}

int main(void)
{
    if (tcgetattr(0, &saved) != 0) return 1;
    atexit(restore);                        // runs at the end, but not after a crash

    struct termios now = saved;
    now.c_lflag &= ~(tcflag_t)(ICANON | ECHO);  // no ENTER needed, not shown
    tcsetattr(0, TCSANOW, &now);

    printf("press a key\n");
    char key;
    if (read(0, &key, 1) == 1) {
        printf("you pressed %c, number %d\n", key, key);
    }
    return 0;
}
// An arrow key is three bytes: 27, '[' and a letter.
// 'A' is up, 'B' down, 'C' right, 'D' left.
