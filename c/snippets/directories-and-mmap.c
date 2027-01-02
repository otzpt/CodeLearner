#include <dirent.h>
#include <fcntl.h>
#include <stdio.h>
#include <string.h>
#include <sys/mman.h>
#include <sys/stat.h>
#include <unistd.h>

int main(void)
{
    FILE *f = fopen("a.txt", "w");
    if (f == NULL) return 1;
    fputs("hello", f);
    fclose(f);

    struct stat info;                         // size, kind, dates...
    if (stat("a.txt", &info) != 0) return 1;
    printf("%ld bytes, folder: %d\n",
           (long)info.st_size, S_ISDIR(info.st_mode));

    DIR *folder = opendir(".");
    if (folder == NULL) return 1;
    struct dirent *entry;
    while ((entry = readdir(folder)) != NULL) { // in no order
        if (strcmp(entry->d_name, "a.txt") == 0) {  // . and .. come too
            printf("found %s\n", entry->d_name);
        }
    }
    closedir(folder);

    int fd = open("a.txt", O_RDONLY);         // a file seen as an array
    char *text = mmap(NULL, info.st_size, PROT_READ, MAP_PRIVATE, fd, 0);
    if (text == MAP_FAILED) return 1;         // not NULL
    printf("first letter: %c\n", text[0]);
    munmap(text, info.st_size);
    close(fd);
    return 0;
}
