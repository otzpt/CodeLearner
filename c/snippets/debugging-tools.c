#include <stdio.h>

int main(void)
{
    int day = 3;

    // Built with -fsanitize=undefined, the program stops here and says why.
    printf("%d\n", 12 / (day - 3));     // a division by zero
    return 0;
}
// cc -g -fsanitize=address,undefined main.c    bad memory, undefined behaviour
// gdb ./program       run, then bt (where it crashed), print day
// valgrind ./program  values never set, memory never freed
