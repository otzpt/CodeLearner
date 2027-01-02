#include <stdio.h>

// Takes the address of an int, so it can change the caller's variable.
void add_one(int *n)
{
    *n = *n + 1;            // *n is the value at that address
}

int main(void)
{
    int x = 5;
    int *p = &x;            // &x is where x lives; p holds that address

    *p = 10;                // changes x
    printf("%d\n", x);

    add_one(&x);            // give the address, not the value
    printf("%d\n", x);

    int *nothing = NULL;    // points nowhere: check before using it
    if (nothing == NULL) {
        printf("nothing to read\n");
    }
    return 0;
}
