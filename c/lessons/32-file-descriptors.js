module.exports = {
  id: "file-descriptors",
  title: "Asking Linux directly: open, read, write",
  titlePt: "Pedir diretamente ao Linux: open, read, write",
  needs: ["posix"],
  screens: [
    [
      "This lesson and the next ones talk to the system itself, Linux. (They also work on macOS and in WSL, but not on plain Windows.) A request to the system is a system call. fopen and printf make them for you; here you make them yourself.",
      "An open file is a small number, a file descriptor. Every program starts with three: 0 is what is typed (standard input), 1 is the screen (standard output), 2 is for error messages:",
      {
        code: String.raw`#include <string.h>
#include <unistd.h>

int main(void)
{
    const char *text = "straight to the screen\n";
    ssize_t n = write(1, text, strlen(text));
    return n < 0 ? 1 : 0;
}`,
      },
      "write takes the descriptor, an address and how many bytes. There is no format and no '\\0': only bytes. ssize_t is a size that can also be -1, for an error.",
    ],
    [
      "open gives you a new descriptor. The words joined with | say how: write only, create it if needed, and empty it first. 0644 is who may use it: you read and write, others only read:",
      {
        code: String.raw`#include <fcntl.h>
#include <stdio.h>
#include <unistd.h>

int main(void)
{
    int fd = open("notes.txt", O_WRONLY | O_CREAT | O_TRUNC, 0644);
    if (fd < 0) return 1;
    if (write(fd, "hello\nworld\n", 12) != 12) return 1;
    close(fd);

    char buffer[100];
    fd = open("notes.txt", O_RDONLY);
    if (fd < 0) return 1;
    ssize_t n = read(fd, buffer, sizeof buffer);
    close(fd);
    printf("%zd bytes, first is %c\n", n, buffer[0]);
    return 0;
}`,
      },
      "0644 starts with 0, which in C means base 8. read does not add a '\\0', so do not print buffer with %s. %zd prints a ssize_t.",
    ],
    [
      "When a system call fails it gives -1 and puts a number in errno saying why. strerror turns that number into words, and perror prints them for you:",
      {
        code: String.raw`#include <errno.h>
#include <fcntl.h>
#include <stdio.h>
#include <string.h>

int main(void)
{
    int fd = open("no-such-file", O_RDONLY);
    if (fd < 0) {
        printf("error %d: %s\n", errno, strerror(errno));
    }
    fd = open("/", O_WRONLY);
    if (fd < 0) {
        printf("error %d: %s\n", errno, strerror(errno));
    }
    return 0;
}`,
      },
      "Look at errno only after a call said it failed, and before making another one, which may change it.",
    ],
    [
      "The trap: read may give you less than you asked for, and that is not an error. From a keyboard or another program, it gives what is there now. 0 means the end. So reading everything needs a loop:",
      {
        code: String.raw`#include <stdio.h>
#include <unistd.h>

int main(void)
{
    char buffer[4];
    long total = 0;
    ssize_t n;
    while ((n = read(0, buffer, sizeof buffer)) > 0) {
        printf("got %zd\n", n);
        total += n;
    }
    if (n < 0) {
        perror("read");
        return 1;
    }
    printf("total %ld\n", total);
    return 0;
}`,
        output: ["{abcdefghi}", "got 4", "got 4", "got 2", "total 10"],
      },
      "Nine letters and the Enter are 10 bytes.",
      { quiz: "read gives 0. What does it mean?", choices: ["an error", "the end: nothing more will come", "try again"], answer: 2, why: "-1 is an error, and any number above 0 is how many bytes came." },
      { tip: "Below 0: look at errno. 0: the end. Above 0: use exactly that many bytes." },
    ],
    [
      {
        exercise: "copy-file",
        task: "Using only open, read, write and close (printf only for messages): copy the file \"source.txt\" to \"copy.txt\" and print how many bytes were copied. The file already makes source.txt for you. The copy must work for a file of any size, with a buffer of 64 bytes. Last, try to open \"missing.txt\" and print why it fails.",
        expected: ["copied 1000 bytes", "missing.txt: No such file or directory"],
        sanitize: true,
        starter: String.raw`#include <errno.h>
#include <fcntl.h>
#include <stdio.h>
#include <string.h>
#include <unistd.h>

/* Makes source.txt, 1000 bytes long. Already done; leave it. */
static int make_source(void)
{
    FILE *f = fopen("source.txt", "w");
    if (f == NULL) return 0;
    for (int i = 0; i < 100; i++) fprintf(f, "line %04d\n", i);
    return fclose(f) == 0;
}

int main(void)
{
    if (!make_source()) return 1;
    // your code here
    return 0;
}`,
        hints: ["while ((n = read(from, buffer, sizeof buffer)) > 0) write(to, buffer, n): n, not sizeof buffer, or the last piece is too long.", 'printf("missing.txt: %s\\n", strerror(errno));'],
        solution: String.raw`#include <errno.h>
#include <fcntl.h>
#include <stdio.h>
#include <string.h>
#include <unistd.h>

/* Makes source.txt, 1000 bytes long. Already done; leave it. */
static int make_source(void)
{
    FILE *f = fopen("source.txt", "w");
    if (f == NULL) return 0;
    for (int i = 0; i < 100; i++) fprintf(f, "line %04d\n", i);
    return fclose(f) == 0;
}

int main(void)
{
    if (!make_source()) return 1;
    int from = open("source.txt", O_RDONLY);
    int to = open("copy.txt", O_WRONLY | O_CREAT | O_TRUNC, 0644);
    if (from < 0 || to < 0) {
        perror("open");
        return 1;
    }
    char buffer[64];
    long total = 0;
    ssize_t n;
    while ((n = read(from, buffer, sizeof buffer)) > 0) {
        ssize_t done = 0;
        while (done < n) {
            ssize_t w = write(to, buffer + done, (size_t)(n - done));
            if (w < 0) {
                perror("write");
                return 1;
            }
            done += w;
        }
        total += n;
    }
    close(from);
    if (n < 0 || close(to) != 0) {
        perror("copy");
        return 1;
    }
    printf("copied %ld bytes\n", total);
    if (open("missing.txt", O_RDONLY) < 0) {
        printf("missing.txt: %s\n", strerror(errno));
    }
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "An open file is a number. 0 is input, 1 the screen, 2 errors.",
    "open, read, write and close are requests to the system itself.",
    "On failure they give -1 and errno says why; perror prints it.",
    "read may give less than you asked for; 0 is the end. Use a loop.",
  ],
  recapPt: [
    "Um ficheiro aberto é um número. 0 é a entrada, 1 o ecrã, 2 os erros.",
    "open, read, write e close são pedidos ao próprio sistema.",
    "Quando falham dão -1 e o errno diz porquê; perror mostra-o.",
    "read pode dar menos do que pediste; 0 é o fim. Usa um ciclo.",
  ],
  remember: {
    questions: [
      { concept: "file descriptors", conceptPt: "descritores de ficheiro", q: "What are descriptors 0, 1 and 2?", qPt: "O que são os descritores 0, 1 e 2?", a: "Standard input, standard output and standard error.", aPt: "Entrada, saída e erros." },
      { concept: "read", conceptPt: "read", q: "What do -1, 0 and 5 mean when read gives them back?", qPt: "O que querem dizer -1, 0 e 5 quando o read os devolve?", a: "An error (see errno), the end, and 5 bytes read.", aPt: "Um erro (vê errno), o fim, e 5 bytes lidos." },
    ],
    example: {
      code: String.raw`#include <fcntl.h>
#include <stdio.h>

int main(void)
{
    if (open("nothing-here", O_RDONLY) < 0) {
        fflush(stdout);
        perror("nothing-here");
        printf("it failed\n");
    }
    return 0;
}`,
    },
    trap: "read does not add a '\\0' and may give less than you asked for.",
    trapPt: "O read não põe '\\0' e pode dar menos do que pediste.",
  },
};
