#include <stdio.h>

int main(void)
{
    FILE *f = fopen("notes.txt", "w");     // "w" write, "r" read, "a" add
    if (f == NULL) {                       // could not open it
        perror("notes.txt");               // prints why
        return 1;
    }
    fprintf(f, "first line\n");            // printf, but into the file
    fprintf(f, "second line\n");
    fclose(f);                             // now it is really saved

    f = fopen("notes.txt", "r");
    if (f == NULL) return 1;
    char line[100];
    while (fgets(line, sizeof line, f)) {  // NULL when the file ends
        printf("> %s", line);              // the line still has its \n
    }
    fclose(f);
    return 0;
}
