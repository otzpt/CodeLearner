module.exports = {
  id: "directories-and-mmap",
  title: "Folders, file details and mmap",
  titlePt: "Pastas, detalhes de ficheiros e mmap",
  needs: ["posix"],
  screens: [
    [
      "stat fills a struct with what the system knows about a file, without opening it. st_size is its size in bytes, and S_ISDIR(st_mode) says whether it is a folder:",
      {
        code: String.raw`#include <stdio.h>
#include <sys/stat.h>

int main(void)
{
    FILE *f = fopen("five.txt", "w");
    if (f == NULL) return 1;
    fprintf(f, "12345");
    fclose(f);

    struct stat info;
    if (stat("five.txt", &info) != 0) {
        perror("five.txt");
        return 1;
    }
    printf("%lld bytes\n", (long long)info.st_size);
    if (stat("/tmp", &info) == 0) {
        printf("/tmp is a folder: %d\n", S_ISDIR(info.st_mode) != 0);
    }
    return 0;
}`,
      },
    ],
    [
      "opendir opens a folder and readdir gives its names one by one, then NULL. The trap: the names come in no useful order, and two of them, . and .., are the folder itself and the one above:",
      {
        code: String.raw`#include <dirent.h>
#include <stdio.h>
#include <sys/stat.h>

int main(void)
{
    mkdir("box", 0755);
    FILE *f = fopen("box/pen.txt", "w");
    if (f != NULL) fclose(f);

    DIR *folder = opendir("box");
    if (folder == NULL) {
        perror("box");
        return 1;
    }
    struct dirent *entry;
    int count = 0;
    while ((entry = readdir(folder)) != NULL) {
        printf("%s\n", entry->d_name);
        count++;
    }
    closedir(folder);
    printf("%d names\n", count);
    return 0;
}`,
      },
      "A program that goes into every folder it finds, and does not skip . and .., never ends. If the order matters, collect the names and use qsort.",
    ],
    [
      "d_name is only the name, not the way to it. stat(entry->d_name) would look in the folder you are in, not in box. Join the two with snprintf, and check that it fits:",
      {
        code: String.raw`#include <stdio.h>

int join(char *out, size_t size, const char *dir, const char *name)
{
    int needed = snprintf(out, size, "%s/%s", dir, name);
    return needed >= 0 && (size_t)needed < size;
}

int main(void)
{
    char path[12];
    if (join(path, sizeof path, "box", "pen.txt")) {
        printf("%s\n", path);
    }
    if (!join(path, sizeof path, "box", "umbrella.txt")) {
        printf("too long\n");
    }
    return 0;
}`,
      },
      "A path that was cut is a different path. For a program that deletes or moves files, that is dangerous.",
    ],
    [
      "mmap makes a file appear in memory, as if it were an array. The system reads the parts you touch, when you touch them:",
      {
        code: String.raw`#include <fcntl.h>
#include <stdio.h>
#include <sys/mman.h>
#include <sys/stat.h>
#include <unistd.h>

int main(void)
{
    int fd = open("text.txt", O_RDWR | O_CREAT | O_TRUNC, 0644);
    if (fd < 0 || write(fd, "one\ntwo\nthree\n", 14) != 14) return 1;
    struct stat info;
    if (fstat(fd, &info) != 0) return 1;
    size_t size = (size_t)info.st_size;
    char *text = mmap(NULL, size, PROT_READ, MAP_PRIVATE, fd, 0);
    close(fd);
    if (text == MAP_FAILED) {
        perror("mmap");
        return 1;
    }
    int lines = 0;
    for (size_t i = 0; i < size; i++) {
        lines += text[i] == '\n';
    }
    printf("%d lines\n", lines);
    munmap(text, size);
    return 0;
}`,
      },
      "PROT_READ: only for reading. MAP_PRIVATE: any change would be yours alone. Failure is MAP_FAILED, not NULL. There is no '\\0' at the end, and an empty file cannot be mapped (size 0 is an error).",
      { quiz: "How do you notice that mmap failed?", choices: ["it gives NULL", "it gives MAP_FAILED", "it gives 0 bytes"], answer: 2, why: "MAP_FAILED is a different address from NULL, so == NULL would miss it." },
      { tip: "Skip . and .. . Join the folder and the name. Compare mmap with MAP_FAILED." },
    ],
    [
      {
        exercise: "folder-size",
        task: 'The file makes a folder "shelf" with files and a folder inside. Print each file directly in it as "name size", sorted by name, and folders as "name/". Then print the total size of the files.',
        expected: ["a.txt 5", "b.txt 12", "old/", "z.txt 0", "total 17"],
        sanitize: true,
        starter: String.raw`#include <dirent.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>

static void put(const char *path, const char *text)
{
    FILE *f = fopen(path, "w");
    if (f == NULL) return;
    fputs(text, f);
    fclose(f);
}

/* Makes the folder to look at. Already done; leave it. */
static void make_shelf(void)
{
    mkdir("shelf", 0755);
    mkdir("shelf/old", 0755);
    put("shelf/z.txt", "");
    put("shelf/b.txt", "twelve bytes");
    put("shelf/a.txt", "five!");
    put("shelf/old/hidden.txt", "not counted");
}

int main(void)
{
    make_shelf();
    // your code here
    return 0;
}`,
        hints: ["Copy the names into an array of char[256] first (32 are enough here), qsort it with strcmp, and only then stat each one.", 'stat needs "shelf/" in front of the name.'],
        solution: String.raw`#include <dirent.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>

static void put(const char *path, const char *text)
{
    FILE *f = fopen(path, "w");
    if (f == NULL) return;
    fputs(text, f);
    fclose(f);
}

/* Makes the folder to look at. Already done; leave it. */
static void make_shelf(void)
{
    mkdir("shelf", 0755);
    mkdir("shelf/old", 0755);
    put("shelf/z.txt", "");
    put("shelf/b.txt", "twelve bytes");
    put("shelf/a.txt", "five!");
    put("shelf/old/hidden.txt", "not counted");
}

static int by_name(const void *a, const void *b)
{
    return strcmp(a, b);
}

int main(void)
{
    make_shelf();
    DIR *folder = opendir("shelf");
    if (folder == NULL) {
        perror("shelf");
        return 1;
    }
    char names[32][256];
    int count = 0;
    struct dirent *entry;
    while (count < 32 && (entry = readdir(folder)) != NULL) {
        if (strcmp(entry->d_name, ".") != 0 &&
            strcmp(entry->d_name, "..") != 0) {
            snprintf(names[count++], 256, "%s", entry->d_name);
        }
    }
    closedir(folder);
    qsort(names, (size_t)count, sizeof names[0], by_name);

    long long total = 0;
    for (int i = 0; i < count; i++) {
        char path[300];
        struct stat info;
        snprintf(path, sizeof path, "shelf/%s", names[i]);
        if (stat(path, &info) != 0) {
            perror(path);
        } else if (S_ISDIR(info.st_mode)) {
            printf("%s/\n", names[i]);
        } else {
            printf("%s %lld\n", names[i], (long long)info.st_size);
            total += info.st_size;
        }
    }
    printf("total %lld\n", total);
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "stat(path, &info) gives the size and kind of a file.",
    "readdir gives names in no order, and always . and .. too.",
    "Join folder and name with snprintf, and check that it was not cut.",
    "mmap shows a file as an array; compare it with MAP_FAILED.",
  ],
  recapPt: [
    "stat(caminho, &info) dá o tamanho e o tipo de um ficheiro.",
    "readdir dá nomes sem ordem, e sempre também . e ..",
    "Junta a pasta e o nome com snprintf, e vê se não foi cortado.",
    "mmap mostra um ficheiro como um array; compara com MAP_FAILED.",
  ],
  remember: {
    questions: [
      { concept: "readdir", conceptPt: "readdir", q: "Which two names must you skip when reading a folder?", qPt: "Que dois nomes tens de saltar ao ler uma pasta?", a: ". (the folder itself) and .. (the one above).", aPt: ". (a própria pasta) e .. (a de cima)." },
      { concept: "stat", conceptPt: "stat", q: "How do you ask whether a path is a folder?", qPt: "Como perguntas se um caminho é uma pasta?", a: "stat(path, &info), then S_ISDIR(info.st_mode).", aPt: "stat(caminho, &info) e depois S_ISDIR(info.st_mode)." },
    ],
    example: {
      code: String.raw`#include <stdio.h>
#include <sys/stat.h>

int main(void)
{
    struct stat info;
    if (stat("/", &info) == 0) {
        printf("%d\n", S_ISDIR(info.st_mode) != 0);
    }
    return 0;
}`,
    },
    trap: "readdir gives only the name. Put the folder in front before using it.",
    trapPt: "O readdir dá só o nome. Põe a pasta antes de o usar.",
  },
};
