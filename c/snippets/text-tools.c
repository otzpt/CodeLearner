#include <stdio.h>
#include <string.h>

int main(void)
{
    char text[] = "key=value";

    char *equals = strchr(text, '=');   // finds a character, or NULL
    if (equals != NULL) {
        printf("at position %td\n", equals - text);
        printf("after it: %s\n", equals + 1);
    }

    if (strstr(text, "val") != NULL) {  // finds a piece of text, or NULL
        printf("has val\n");
    }

    char copy[6];
    // Never writes past the array, and always ends the text with '\0'.
    int needed = snprintf(copy, sizeof copy, "%s", text);
    printf("%s\n", copy);
    if (needed >= (int)sizeof copy) {
        printf("it was cut\n");
    }
    return 0;
}
