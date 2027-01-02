#include <stdio.h>
#include <string.h>

int main(void)
{
    char word[10] = "one";

    char *same = word;           // BUG when you want a copy: only a pointer
    char copy[10];
    strcpy(copy, word);          // this one is a copy

    strcpy(word, "two");         // changing the original...
    printf("same: %s\n", same);  // ...changes what same shows
    printf("copy: %s\n", copy);
    return 0;
}
// 1. What did I expect, and what came out?
// 2. Say in one sentence what is wrong.
// 3. Only then change the code.
