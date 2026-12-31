const START = String.raw`#include <dirent.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>
#include <unistd.h>

static void put(const char *path, const char *text)
{
    FILE *f = fopen(path, "w");
    if (f == NULL) return;
    fputs(text, f);
    fclose(f);
}

/* Makes a folder "inbox" to practise on. Already done; leave it. */
static void make_inbox(void)
{
    mkdir("inbox", 0755);
    mkdir("inbox/txt", 0755);
    mkdir("inbox/old.stuff", 0755);
    unlink("inbox/txt/notes.txt");
    unlink("inbox/png/cat.png");
    unlink("inbox/gz/backup.tar.gz");
    put("inbox/txt/list.txt", "the old list");
    put("inbox/notes.txt", "notes");
    put("inbox/list.txt", "the new list");
    put("inbox/cat.png", "cat");
    put("inbox/backup.tar.gz", "zip");
    put("inbox/README", "no extension");
    put("inbox/.hidden", "leave me");
}`;

module.exports = {
  id: "file-organiser",
  title: "Project: a file organiser",
  titlePt: "Projeto: um organizador de ficheiros",
  needs: ["posix"],
  screens: [
    [
      "The program goes through a folder and moves each file into a folder named after its extension: cat.png goes to png/cat.png. It uses folders and stat (35), text (15), qsort (17) and errors (32).",
      "This is the first program in the course that could destroy something of yours. So decide the dangerous cases before writing any code:",
      "- A file with the same name is already there.\n- A name without an extension, such as README.\n- A hidden file, such as .hidden: the dot is not an extension.\n- A folder whose name has a dot.\n- A name so long that the path is cut.",
      "For each: when in doubt, leave the file where it is and say so.",
    ],
    [
      "rename moves a file to another path. The trap: if there is already a file there, it is replaced, without a question and without a way back:",
      {
        code: String.raw`#include <stdio.h>

int main(void)
{
    FILE *f = fopen("old.txt", "w");
    if (f == NULL) return 1;
    fprintf(f, "important\n");
    fclose(f);
    f = fopen("new.txt", "w");
    if (f == NULL) return 1;
    fprintf(f, "something else\n");
    fclose(f);

    if (rename("new.txt", "old.txt") != 0) perror("rename");

    char line[50];
    f = fopen("old.txt", "r");
    if (f != NULL && fgets(line, sizeof line, f)) printf("%s", line);
    if (f != NULL) fclose(f);
    return 0;
}`,
      },
      "\"important\" is gone. Look first: access(path, F_OK) == 0, from unistd.h, means something is there. rename also cannot move between two disks; it fails, and errno is EXDEV.",
    ],
    [
      "Real tools like this one have a dry run: they print what they would do, and do nothing. Write that part first. Once the list is right, add the rename.",
      "Read all the names before you start moving. Moving files while readdir is still going through the same folder can make it miss some, or give some twice.",
      { quiz: "What is the extension of .hidden?", choices: ["hidden", "it has none", "."], answer: 2, why: "A dot at the start only means hidden. Look for the last dot, and ignore it if it is the first character." },
    ],
    [
      {
        exercise: "organiser",
        task: 'Organise "inbox". Go through its files in order of name (strcmp). For each file with an extension (after its last dot), make the folder if needed and move it, printing "name -> folder/name". If something with that name is already there, print "name: already there" and leave it. Ignore folders, hidden files and names with no extension. Last, print how many were moved. Never work outside inbox.',
        expected: ["backup.tar.gz -> gz/backup.tar.gz", "cat.png -> png/cat.png", "list.txt: already there", "notes.txt -> txt/notes.txt", "moved 3"],
        sanitize: true,
        starter: START + String.raw`

int main(void)
{
    make_inbox();
    // your code here
    return 0;
}`,
        hints: ["mkdir failing with errno == EEXIST is fine: the folder was already there. Any other error is not."],
        solution: START.replace("#include <dirent.h>", "#include <dirent.h>\n#include <errno.h>") + String.raw`

typedef struct {
    char **items;
    size_t count, room;
} Names;

static int add_name(Names *names, const char *name)
{
    if (names->count == names->room) {
        size_t room = names->room == 0 ? 16 : names->room * 2;
        char **items = realloc(names->items, room * sizeof *items);
        if (items == NULL) return 0;
        names->items = items;
        names->room = room;
    }
    char *copy = strdup(name);   /* malloc and strcpy in one */
    if (copy == NULL) return 0;
    names->items[names->count++] = copy;
    return 1;
}

static int by_name(const void *a, const void *b)
{
    return strcmp(*(char *const *)a, *(char *const *)b);
}

static const char *extension(const char *name)
{
    const char *dot = strrchr(name, '.');
    if (dot == NULL || dot == name || dot[1] == '\0') return NULL;
    return dot + 1;
}

/* 1 if the file was moved, 0 if it was left where it is. */
static int organise(const char *name)
{
    char from[512], folder[512], to[1024];
    const char *ext = extension(name);
    struct stat info;
    if (name[0] == '.' || ext == NULL) return 0;
    int a = snprintf(from, sizeof from, "inbox/%s", name);
    int b = snprintf(folder, sizeof folder, "inbox/%s", ext);
    if (a >= (int)sizeof from || b >= (int)sizeof folder) return 0;
    if (stat(from, &info) != 0 || !S_ISREG(info.st_mode)) return 0;
    if (mkdir(folder, 0755) != 0 && errno != EEXIST) {
        perror(folder);
        return 0;
    }
    snprintf(to, sizeof to, "%s/%s", folder, name);
    if (access(to, F_OK) == 0) {
        printf("%s: already there\n", name);
        return 0;
    }
    if (rename(from, to) != 0) {
        perror(name);
        return 0;
    }
    printf("%s -> %s/%s\n", name, ext, name);
    return 1;
}

int main(void)
{
    make_inbox();
    DIR *dir = opendir("inbox");
    if (dir == NULL) {
        perror("inbox");
        return 1;
    }
    Names names = {0};
    struct dirent *entry;
    while ((entry = readdir(dir)) != NULL) {
        if (!add_name(&names, entry->d_name)) return 1;
    }
    closedir(dir);
    qsort(names.items, names.count, sizeof names.items[0], by_name);
    int moved = 0;
    for (size_t i = 0; i < names.count; i++) {
        moved += organise(names.items[i]);
        free(names.items[i]);
    }
    free(names.items);
    printf("moved %d\n", moved);
    return 0;
}`,
      },
    ],
    [
      "To use it on a real folder, take the path from argv (lesson 29), take make_inbox out, and make the dry run the normal way to run it: move files only when --go is given. Try it on a copy of a folder first.",
      "Between access and rename there is a tiny moment in which another program could put a file there. For a tool you run by hand that is acceptable. Linux has renameat2 with RENAME_NOREPLACE, which checks and moves in one step.",
    ],
  ],
  recap: [
    "List the dangerous cases before writing a program that moves files.",
    "rename replaces a file that is already there, without asking.",
    "Dry run first: print what would happen, then do it.",
    "Read all the names before changing the folder.",
  ],
  recapPt: [
    "Lista os casos perigosos antes de escrever um programa que move ficheiros.",
    "rename substitui um ficheiro que já lá esteja, sem perguntar.",
    "Primeiro um ensaio: mostra o que ia acontecer, e só depois faz.",
    "Lê todos os nomes antes de mudares a pasta.",
  ],
  remember: {
    questions: [
      { concept: "rename", conceptPt: "rename", q: "What does rename do when the new name already exists?", qPt: "O que faz o rename quando o novo nome já existe?", a: "It replaces that file. Check with access(path, F_OK) first.", aPt: "Substitui esse ficheiro. Vê primeiro com access(caminho, F_OK)." },
      { concept: "dry run", conceptPt: "ensaio", q: "What is a dry run?", qPt: "O que é um ensaio (dry run)?", a: "The program prints what it would do, and changes nothing.", aPt: "O programa mostra o que faria, e não muda nada." },
    ],
    example: {
      code: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    const char *names[] = {"a.tar.gz", "README", ".hidden"};
    for (int i = 0; i < 3; i++) {
        const char *dot = strrchr(names[i], '.');
        int has = dot != NULL && dot != names[i];
        printf("%s: %s\n", names[i], has ? dot + 1 : "none");
    }
    return 0;
}`,
    },
    trap: "rename destroys the file that was there. Look before you move.",
    trapPt: "O rename destrói o ficheiro que lá estava. Vê antes de mover.",
  },
};
