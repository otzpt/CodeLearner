#include <stdio.h>

#define BOLD   (1u << 0)            // 001
#define ITALIC (1u << 1)            // 010
#define RED    (1u << 2)            // 100

int main(void)
{
    unsigned int style = 0;

    style |= BOLD | RED;            // turn on
    printf("%u\n", style);          // 101 is 5

    style &= ~BOLD;                 // turn off
    style ^= ITALIC;                // flip
    printf("%u\n", style);          // 110 is 6

    if ((style & RED) != 0) {       // is it on? The brackets are needed
        printf("red\n");
    }
    printf("%u\n", (style >> 1) & 1u);      // the value of bit 1
    return 0;
}
