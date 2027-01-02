#include <stdio.h>

int main(void)
{
    int a[] = {4, 8, 15};                // positions 0, 1 and 2
    int count = sizeof a / sizeof a[0];  // 3, only where the array was made

    a[0] = 5;                            // change one value

    for (int i = 0; i < count; i++) {    // < and not <=: a[3] does not exist
        printf("a[%d] = %d\n", i, a[i]);
    }

    int zeros[100] = {0};                // all 100 start at 0
    printf("%d\n", zeros[99]);
    return 0;
}
