#include <stdio.h>

int main(void)
{
    printf("\x1b[2J\x1b[H");              // clear, go to the top left
    printf("\x1b[32mgreen\x1b[0m normal\n"); // 0 ends the colour: always do it
    printf("\x1b[1mbold\x1b[0m\n");

    printf("\x1b[5;10Hrow 5, column 10\n"); // go to a place

    printf("loading...");
    fflush(stdout);                       // show it now, without a \n
    printf("\r\x1b[Kready\n");            // start of the line, clear it
    return 0;
}
// 31 red  32 green  33 yellow  34 blue  35 magenta  36 cyan
