#include <ctype.h>
#include <stdio.h>

int main(int argc, char *argv[])
{
    // ./program notes.txt: argc is 2 and argv[1] is "notes.txt"
    printf("%d\n", argc);        // argv[0] is always the program itself
    (void)argv;

    const char *text = "Hi, hi! Bye.";
    int words = 0, in_word = 0;
    for (const char *p = text; *p != '\0'; p++) {
        // ctype.h wants an unsigned char
        if (isalpha((unsigned char)*p)) {
            if (!in_word) words++;         // the first letter of a word
            in_word = 1;
            putchar(tolower((unsigned char)*p));
        } else {
            if (in_word) putchar('\n');
            in_word = 0;
        }
    }
    printf("%d words\n", words);
    return 0;
}
