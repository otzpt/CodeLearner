#include <stdio.h>
#include <string.h>

int main(void)
{
    char word[20] = "cat";          // 'c' 'a' 't' '\0', and room for more

    printf("%s\n", word);           // the whole text
    printf("%c\n", word[0]);        // one character
    printf("%zu\n", strlen(word));  // 3: the '\0' is not counted

    if (strcmp(word, "cat") == 0) { // 0 means equal. == compares addresses
        printf("same text\n");
    }

    word[0] = 'b';                  // '' for a character, "" for text
    printf("%s\n", word);
    return 0;
}
// Read one word, 19 characters at most: scanf("%19s", word)
