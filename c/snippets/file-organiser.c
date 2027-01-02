#include <stdio.h>
#include <string.h>

// "photo.jpg" gives "jpg"; NULL when there is none.
static const char *extension(const char *name)
{
    const char *dot = strrchr(name, '.');       // the last dot
    if (dot == NULL || dot == name) return NULL;    // README, .hidden
    return dot[1] != '\0' ? dot + 1 : NULL;         // "name."
}

int main(void)
{
    int really = 0;         // dry run first: only say what would happen
    const char *names[] = {"a.tar.gz", "README", ".hidden"};

    for (int i = 0; i < 3; i++) {
        const char *ext = extension(names[i]);
        if (ext == NULL) {
            printf("leave %s\n", names[i]);
            continue;
        }
        char to[100];
        snprintf(to, sizeof to, "%s/%s", ext, names[i]);
        printf("move %s to %s\n", names[i], to);
        // First mkdir(ext, 0755). rename replaces a file without asking!
        if (really) rename(names[i], to);
    }
    return 0;
}
