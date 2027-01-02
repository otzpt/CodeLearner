#include <stdio.h>

int main(void)
{
    int age = 25;               // whole number
    double price = 4.5;         // number with decimals

    printf("%d\n", age);        // %d prints an int
    printf("%.2f\n", price);    // %.2f prints a double with 2 decimals

    printf("%d\n", 7 / 2);      // 3: int / int throws away the decimals
    printf("%.1f\n", 7.0 / 2);  // 3.5: one double is enough to keep them
    printf("%d\n", 7 % 2);      // 1: what is left over from the division
    return 0;
}
