#include <stdio.h>

int factorial(int n)
{
    if (n <= 1) {                   // the base case: stops the calls
        return 1;
    }
    return n * factorial(n - 1);    // the same problem, one smaller
}

void countdown(int n)
{
    if (n == 0) return;
    printf("down %d\n", n);         // before the call: 2, 1
    countdown(n - 1);
    printf("up %d\n", n);           // after the call: 1, 2
}

int main(void)
{
    printf("%d\n", factorial(5));   // 5 * 4 * 3 * 2 * 1
    countdown(2);
    return 0;
}
