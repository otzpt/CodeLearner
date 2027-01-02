#include <stdio.h>

#define SIZE 4                      // swaps the text: no = and no ;
#define SQUARE(x) ((x) * (x))       // brackets around every x and the whole

int main(void)
{
    int a[SIZE] = {0};

    printf("%d\n", a[SIZE - 1]);
    printf("%d\n", SQUARE(2 + 1));  // 9. Without the brackets, 2 + 1 * 2 + 1

#ifdef DEBUG                        // only with cc -DDEBUG
    printf("debug is on\n");
#else
    printf("debug is off\n");
#endif
    return 0;
}
// SQUARE(i++) would add 1 twice: a function is safer.
