#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    int count = 3;
    int *n = malloc(count * sizeof *n);  // room for 3 ints
    if (n == NULL) return 1;             // it can fail: always check

    for (int i = 0; i < count; i++) {
        n[i] = i * 10;                   // used like an array
    }

    // Make it bigger. Keep the old pointer until you know it worked.
    int *bigger = realloc(n, 5 * sizeof *n);
    if (bigger == NULL) {
        free(n);
        return 1;
    }
    n = bigger;
    n[4] = 40;
    printf("%d %d\n", n[2], n[4]);

    free(n);                             // one free for each malloc
    n = NULL;                            // so it cannot be used by mistake
    return 0;
}
