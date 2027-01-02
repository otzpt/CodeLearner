#include <stdint.h>
#include <stdio.h>
#include <string.h>

int main(void)
{
    uint8_t small = 255;                    // always 8 bits: 0 to 255
    small++;                                // goes round to 0
    printf("%d\n", small);

    int32_t a[4] = {1, 2, 3, 4}, b[4];      // always 32 bits
    memcpy(b, a, sizeof a);                 // to, from, how many bytes
    printf("%d\n", memcmp(a, b, sizeof a)); // 0: all the bytes are equal

    memmove(&a[0], &a[1], 3 * sizeof a[0]); // the two places overlap: memmove
    printf("%d %d %d\n", a[0], a[1], a[2]);

    memset(b, 0, sizeof b);                 // every byte to 0
    printf("%d\n", b[3]);
    return 0;
}
