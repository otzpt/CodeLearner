#include <stdio.h>
#include <string.h>

// Opens a gap at `at` and puts the letter in it.
static void insert(char *line, size_t size, size_t at, char letter)
{
    size_t length = strlen(line);
    if (length + 1 >= size || at > length) return;      // no room
    memmove(line + at + 1, line + at, length - at + 1); // + 1: the '\0' too
    line[at] = letter;
}

// Closes the gap over the letter at `at`.
static void erase(char *line, size_t at)
{
    size_t length = strlen(line);
    if (at < length) memmove(line + at, line + at + 1, length - at);
}

int main(void)
{
    char line[20] = "ct";

    insert(line, sizeof line, 1, 'a');
    printf("%s\n", line);
    erase(line, 0);
    printf("%s\n", line);
    return 0;
}
// Save safely: write "file.new", check fclose, then rename it over "file".
