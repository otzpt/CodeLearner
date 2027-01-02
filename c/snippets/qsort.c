#include <stdio.h>
#include <stdlib.h>

// Negative: a goes first. Positive: b goes first. 0: the same.
int by_value(const void *a, const void *b)
{
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);               // x - y could overflow
}

int main(void)
{
    int n[] = {9, 2, 5};
    // the array, how many, the size of each, how to compare two
    qsort(n, 3, sizeof n[0], by_value);
    printf("%d %d %d\n", n[0], n[1], n[2]);

    char *end;
    long value = strtol("42abc", &end, 10); // 10: in base ten
    printf("%ld, then \"%s\"\n", value, end);
    if (*end != '\0') {                     // something was left
        printf("not only a number\n");
    }
    return 0;
}
