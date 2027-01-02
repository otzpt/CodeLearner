#include <stdio.h>

int main(void)
{
    int total = 0;

    for (int i = 1; i <= 3; i++) {
        total += i * i;
        // Print the values along the way, and compare with what you expected.
        printf("debug: i=%d total=%d\n", i, total);
    }
    printf("%d\n", total);
    return 0;
}
// Find bad memory use:  cc -g -fsanitize=address,undefined main.c
// Many errors at once?  Fix the first one and compile again.
