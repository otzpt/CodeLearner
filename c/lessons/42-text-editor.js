module.exports = {
  id: "text-editor",
  title: "Project: a text editor",
  titlePt: "Projeto: um editor de texto",
  needs: ["posix"],
  screens: [
    [
      "The editor opens a file, shows it, lets you change it with the keyboard, and saves it. It has the same loop as the game (39): draw, wait for a key, change the state.",
      "The state: the lines of text, how many there are, and the cursor, as a line number and a position in that line. Lines as arrays of fixed size are enough to start:",
      "char lines[100][200];\nint count;       how many lines\nint row, col;    the cursor",
      "Everything comes down to four changes to the text: put in a character, take out a character, split a line in two (Enter), and join two lines (Backspace at the start of a line). Write each as a function, and test them without any keyboard. Two more functions from string.h help: strcspn(line, \"\\n\") is the position of the first \\n, or the length if there is none, and strcat(a, b) adds b to the end of a, if a has room.",
    ],
    [
      "Putting a character into a line is a memmove (lesson 16), and so is taking one out. The + 1 moves the '\\0' as well:",
      {
        code: String.raw`#include <stdio.h>
#include <string.h>

enum { WIDTH = 200 };

int put_in(char line[WIDTH], int col, char c)
{
    size_t length = strlen(line);
    if (length + 1 >= WIDTH) return 0;
    memmove(line + col + 1, line + col, length - col + 1);
    line[col] = c;
    return 1;
}

void take_out(char line[WIDTH], int col)
{
    memmove(line + col, line + col + 1, strlen(line + col));
}

int main(void)
{
    char line[WIDTH] = "helo";
    put_in(line, 3, 'l');
    printf("%s\n", line);
    take_out(line, 0);
    printf("%s\n", line);
    return 0;
}`,
      },
    ],
    [
      "Some more keys arrive as numbers: Backspace is 127, and Ctrl with a letter is the letter's place in the alphabet, so Ctrl+S is 19 and Ctrl+Q is 17. The trap: by default the terminal keeps those two for itself, to stop and restart the output. Turn off IXON in c_iflag to get them:",
      "now.c_iflag &= ~(tcflag_t)IXON;",
      "Saving straight over the file is dangerous: if the disk is full halfway, the old text is gone and the new one is not complete. The safe order: write to another file, check that fclose worked, and rename it over the old one. Here, the fact that rename replaces is what you want.",
      { quiz: "Why check fclose when saving?", choices: ["it frees memory", "the last part of the text is often only written then", "no reason"], answer: 2, why: "fprintf keeps text in memory. A full disk may only show up at fclose." },
    ],
    [
      {
        exercise: "editor",
        task: 'Edit "note.txt", which the file for this exercise makes for you with two lines. Keys: arrows, letters, Enter (split the line), Backspace (at the start of a line, join it to the one before), Ctrl+S (save) and Ctrl+Q (quit without saving). Moving up or down to a shorter line puts the cursor at its end. On quitting, clear the screen, put the terminal back as it was, and print what is in the file.',
        expected: ["say hello", "big", "world!"],
        tty: { keys: ["s", "a", "y", " ", "\x1b[B", "\x1b[D", "\n", "\x7f", "\n", "\x1b[A", "\x13", "x", "\x11"] },
        also: [
          { expected: ["hello", "bigworld!"], tty: { keys: ["a", "b", "\x11"] }, why: "Quitting without saving changes nothing.", whyPt: "Sair sem guardar não muda nada." },
          { expected: ["hello", "bigworld!!"], tty: { keys: ["\x1b[A", "\x1b[D", "\x7f", "\x1b[B", "\x1b[B", ..."CCCCCCCCCCC".split("").map((c) => "\x1b[" + c), "!", "\x13", "\x11"] }, why: "Arrows and Backspace at the edges of the text must do nothing.", whyPt: "As setas e o Backspace nas pontas do texto não podem fazer nada." },
        ],
        starter: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <termios.h>
#include <unistd.h>

static void make_note(void)
{
    FILE *f = fopen("note.txt", "w");
    if (f == NULL) return;
    fprintf(f, "hello\nbigworld!\n");
    fclose(f);
}

int main(void)
{
    make_note();
    // your code here
    return 0;
}`,
        hints: ["Write and test load, save, put_in, take_out, split and join first, with a main that only calls them."],
        solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <termios.h>
#include <unistd.h>

enum { MAX_LINES = 100, WIDTH = 200 };

typedef struct {
    char lines[MAX_LINES][WIDTH];
    int count;
    int row, col;
} Text;

static struct termios saved;

static void make_note(void)
{
    FILE *f = fopen("note.txt", "w");
    if (f == NULL) return;
    fprintf(f, "hello\nbigworld!\n");
    fclose(f);
}

static int load(Text *t, const char *path)
{
    FILE *f = fopen(path, "r");
    if (f == NULL) return 0;
    while (t->count < MAX_LINES &&
           fgets(t->lines[t->count], WIDTH, f) != NULL) {
        t->lines[t->count][strcspn(t->lines[t->count], "\n")] = '\0';
        t->count++;
    }
    fclose(f);
    if (t->count == 0) t->count = 1;
    return 1;
}

static int save(const Text *t, const char *path)
{
    char other[300];
    int n = snprintf(other, sizeof other, "%s.new", path);
    if (n >= (int)sizeof other) return 0;
    FILE *f = fopen(other, "w");
    if (f == NULL) return 0;
    for (int i = 0; i < t->count; i++) {
        fprintf(f, "%s\n", t->lines[i]);
    }
    if (fclose(f) != 0) return 0;
    return rename(other, path) == 0;
}

static int length_of(const Text *t, int row)
{
    return (int)strlen(t->lines[row]);
}

static void put_in(Text *t, char c)
{
    char *line = t->lines[t->row];
    size_t length = strlen(line);
    if (length + 1 >= WIDTH) return;
    memmove(line + t->col + 1, line + t->col, length - t->col + 1);
    line[t->col++] = c;
}

static void split_line(Text *t)
{
    if (t->count == MAX_LINES) return;
    memmove(t->lines[t->row + 1], t->lines[t->row],
            (size_t)(t->count - t->row) * WIDTH);
    t->count++;
    char *next = t->lines[t->row + 1];
    memmove(next, next + t->col, strlen(next + t->col) + 1);
    t->lines[t->row][t->col] = '\0';
    t->row++;
    t->col = 0;
}

static void backspace(Text *t)
{
    char *line = t->lines[t->row];
    if (t->col > 0) {
        memmove(line + t->col - 1, line + t->col, strlen(line + t->col) + 1);
        t->col--;
        return;
    }
    if (t->row == 0) return;
    int end = length_of(t, t->row - 1);
    if (end + length_of(t, t->row) >= WIDTH) return;
    strcat(t->lines[t->row - 1], line);
    memmove(line, t->lines[t->row + 1],
            (size_t)(t->count - t->row - 1) * WIDTH);
    t->count--;
    t->row--;
    t->col = end;
}

static void arrow(Text *t, char key)
{
    if (key == 'A' && t->row > 0) t->row--;
    if (key == 'B' && t->row < t->count - 1) t->row++;
    if (key == 'C') t->col++;
    if (key == 'D' && t->col > 0) t->col--;
    int length = length_of(t, t->row);
    if (t->col > length) t->col = length;
}

static void draw(const Text *t)
{
    printf("\x1b[H");
    for (int i = 0; i < t->count; i++) {
        printf("%s\x1b[K\n", t->lines[i]);
    }
    printf("\x1b[J\x1b[%d;%dH", t->row + 1, t->col + 1);
    fflush(stdout);
}

static void restore(void)
{
    tcsetattr(0, TCSANOW, &saved);
}

int main(void)
{
    static Text text;
    make_note();
    if (!load(&text, "note.txt") || tcgetattr(0, &saved) != 0) {
        perror("note.txt");
        return 1;
    }
    atexit(restore);
    struct termios now = saved;
    now.c_lflag &= ~(tcflag_t)(ICANON | ECHO | ISIG);
    now.c_iflag &= ~(tcflag_t)IXON;
    tcsetattr(0, TCSANOW, &now);

    for (;;) {
        char k[8];
        draw(&text);
        ssize_t n = read(0, k, sizeof k);
        if (n <= 0 || k[0] == 17) break;
        if (n == 3 && k[0] == 27 && k[1] == '[') {
            arrow(&text, k[2]);
        } else if (k[0] == 19) {
            if (!save(&text, "note.txt")) putchar('\a');   /* a beep */
        } else if (k[0] == '\n') {
            split_line(&text);
        } else if (k[0] == 127) {
            backspace(&text);
        } else if (n == 1 && k[0] >= ' ') {
            put_in(&text, k[0]);
        }
    }
    printf("\x1b[2J\x1b[H");
    FILE *f = fopen("note.txt", "r");
    int c;
    while (f != NULL && (c = fgetc(f)) != EOF) putchar(c);
    if (f != NULL) fclose(f);
    return 0;
}`,
      },
    ],
    [
      "It now does what matters. What real editors add: scrolling when the file is longer than the screen, a warning when quitting without saving, undo (a stack of changes, lesson 23), and lines that grow with realloc.",
      "To try yours on any file, take the name from argv and take make_note out. Use a copy of the file until you trust it.",
    ],
  ],
  recap: [
    "An editor is: draw, read a key, change the text.",
    "memmove opens and closes the gap for a character, with the '\\0'.",
    "Test the changes to the text without a keyboard first.",
    "Save to a new file, check fclose, then rename over the old one.",
  ],
  recapPt: [
    "Um editor é: desenhar, ler uma tecla, mudar o texto.",
    "memmove abre e fecha o espaço de um caráter, com o '\\0'.",
    "Testa primeiro as mudanças ao texto sem teclado.",
    "Guarda num ficheiro novo, verifica o fclose e depois faz rename por cima.",
  ],
  remember: {
    questions: [
      { concept: "safe saving", conceptPt: "guardar em segurança", q: "What is the safe way to save over a file?", qPt: "Qual é a forma segura de guardar por cima de um ficheiro?", a: "Write another file, check fclose, then rename it over the old one.", aPt: "Escrever outro ficheiro, verificar o fclose, e fazer rename por cima do antigo." },
      { concept: "control keys", conceptPt: "teclas de controlo", q: "What number does Ctrl+C arrive as, and why?", qPt: "Que número chega com Ctrl+C, e porquê?", a: "3: C is the third letter.", aPt: "3: C é a terceira letra." },
    ],
    example: {
      code: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    char line[20] = "ct";
    memmove(line + 2, line + 1, strlen(line + 1) + 1);
    line[1] = 'a';
    printf("%s\n", line);
    return 0;
}`,
    },
    trap: "Ctrl+S and Ctrl+Q never arrive unless you turn off IXON.",
    trapPt: "Ctrl+S e Ctrl+Q nunca chegam se não desligares IXON.",
  },
};
