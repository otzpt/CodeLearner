#include <stdio.h>

int main(void)
{
    int age;

    printf("Age? ");
    // &age: scanf needs to know where the variable is, to write in it.
    // It gives back how many values it read, so 1 means it worked.
    if (scanf("%d", &age) == 1) {
        printf("Next year: %d\n", age + 1);
    } else {
        printf("That is not a number.\n");
    }
    return 0;
}
// For a double: scanf("%lf", &price)
