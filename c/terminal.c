/*
 * Runs a program in a pseudo-terminal, presses keys for it, and prints what
 * its screen looked like as plain text. The lessons on escape codes and
 * termios use it: through a pipe those programs behave differently (printf
 * waits longer before writing, and there is no terminal to configure).
 *
 *   terminal [-f] program      keys on standard input, one per line, in hex
 *
 * A key is pressed once the program has written nothing for QUIET_MS, so a
 * key never arrives before the program has set up the terminal. -f prints the
 * screen at every such pause; without it only the last screen is printed.
 * Coloured text is printed as [green]text[/].
 */

#define _GNU_SOURCE
#include <fcntl.h>
#include <poll.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/ioctl.h>
#include <sys/wait.h>
#include <termios.h>
#include <unistd.h>

enum { ROWS = 24, COLS = 80, QUIET_MS = 150, MAX_KEYS = 200 };

typedef struct {
    char text[5];   /* one UTF-8 character */
    int colour;     /* 0 for none, else 30 to 37 */
} Cell;

static Cell screen[ROWS][COLS];
static int row, col, colour;

/* The escape sequence being read: 0 none, 1 after ESC, 2 after ESC [. */
static int state;
static char params[32];
static size_t params_used;

static const char *const COLOURS[] = {
    "black", "red", "green", "yellow", "blue", "magenta", "cyan", "white",
};

static int clamp(int value, int low, int high)
{
    return value < low ? low : value > high ? high : value;
}

static void clear_cells(int from, int to)
{
    for (int i = from; i < to; i++) {
        memset(&screen[i / COLS][i % COLS], 0, sizeof(Cell));
    }
}

static void line_feed(void)
{
    if (row < ROWS - 1) {
        row++;
        return;
    }
    memmove(screen[0], screen[1], sizeof screen[0] * (ROWS - 1));
    clear_cells((ROWS - 1) * COLS, ROWS * COLS);
}

static void control_sequence(char final)
{
    int first = 0, second = 0;
    int here = row * COLS + clamp(col, 0, COLS - 1);

    if (params[0] == '?') {
        return;     /* private modes, such as hiding the cursor */
    }
    sscanf(params, "%d;%d", &first, &second);
    int count = first > 0 ? first : 1;

    switch (final) {
    case 'A': row = clamp(row - count, 0, ROWS - 1); break;
    case 'B': row = clamp(row + count, 0, ROWS - 1); break;
    case 'C': col = clamp(col + count, 0, COLS - 1); break;
    case 'D': col = clamp(col - count, 0, COLS - 1); break;
    case 'G': col = clamp(count - 1, 0, COLS - 1); break;
    case 'H':
    case 'f':
        row = clamp(count - 1, 0, ROWS - 1);
        col = clamp((second > 0 ? second : 1) - 1, 0, COLS - 1);
        break;
    case 'J':
        clear_cells(first == 0 ? here : 0, first == 1 ? here + 1 : ROWS * COLS);
        break;
    case 'K':
        clear_cells(first == 0 ? here : row * COLS,
                    first == 1 ? here + 1 : (row + 1) * COLS);
        break;
    case 'm':
        for (char *p = params;; p++) {
            int code = (int)strtol(p, &p, 10);
            if (code == 0 || code == 39) {
                colour = 0;
            } else if (code >= 30 && code <= 37) {
                colour = code;
            }
            if (*p != ';') {
                break;
            }
        }
        break;
    default:
        break;      /* a sequence the lessons do not use */
    }
}

static void put_byte(unsigned char c)
{
    if (state == 1) {
        state = c == '[' ? 2 : 0;
        params_used = 0;
        memset(params, 0, sizeof params);
    } else if (state == 2) {
        if (c >= 0x40 && c <= 0x7e) {
            control_sequence((char)c);
            state = 0;
        } else if (params_used < sizeof params - 1) {
            params[params_used++] = (char)c;
        }
    } else if (c == 0x1b) {
        state = 1;
    } else if (c == '\n') {
        line_feed();
    } else if (c == '\r') {
        col = 0;
    } else if (c == '\t') {
        col = clamp((col / 8 + 1) * 8, 0, COLS - 1);
    } else if (c == '\b') {
        col = clamp(col - 1, 0, COLS - 1);
    } else if ((c & 0xc0) == 0x80) {    /* the rest of a UTF-8 character */
        if (col > 0) {
            char *text = screen[row][col - 1].text;
            size_t used = strlen(text);
            if (used < sizeof screen[0][0].text - 1) {
                text[used] = (char)c;
            }
        }
    } else if (c >= 0x20 && c != 0x7f) {
        if (col == COLS) {
            col = 0;
            line_feed();
        }
        Cell *cell = &screen[row][col++];
        memset(cell, 0, sizeof *cell);
        cell->text[0] = (char)c;
        cell->colour = colour;
    }
}

static void print_screen(void)
{
    int last_row = ROWS - 1;
    while (last_row >= 0) {
        int used = 0;
        for (int x = 0; x < COLS; x++) {
            used |= screen[last_row][x].text[0];
        }
        if (used) {
            break;
        }
        last_row--;
    }
    for (int y = 0; y <= last_row; y++) {
        int end = COLS;
        int shown = 0;
        while (end > 0 && screen[y][end - 1].text[0] == '\0') {
            end--;
        }
        for (int x = 0; x < end; x++) {
            Cell *cell = &screen[y][x];
            if (cell->colour != shown) {
                if (shown) {
                    printf("[/]");
                }
                if (cell->colour) {
                    printf("[%s]", COLOURS[cell->colour - 30]);
                }
                shown = cell->colour;
            }
            printf("%s", cell->text[0] ? cell->text : " ");
        }
        printf("%s\n", shown ? "[/]" : "");
    }
}

static size_t read_keys(char keys[][16], size_t lengths[])
{
    char line[64];
    size_t count = 0;
    while (count < MAX_KEYS && fgets(line, sizeof line, stdin) != NULL) {
        size_t used = 0;
        unsigned int byte;
        for (char *p = line; used < 16 && sscanf(p, "%2x", &byte) == 1; p += 2) {
            keys[count][used++] = (char)byte;
        }
        lengths[count++] = used;
    }
    return count;
}

static void die(const char *what)
{
    perror(what);
    exit(1);
}

int main(int argc, char **argv)
{
    static char keys[MAX_KEYS][16];
    static size_t lengths[MAX_KEYS];
    static Cell printed[ROWS][COLS];
    int every_pause = argc > 2 && strcmp(argv[1], "-f") == 0;

    if (argc != 2 + every_pause) {
        fprintf(stderr, "usage: terminal [-f] program\n");
        return 2;
    }
    char *program = argv[1 + every_pause];
    size_t key_count = read_keys(keys, lengths);

    int master = posix_openpt(O_RDWR | O_NOCTTY);
    if (master < 0 || grantpt(master) != 0 || unlockpt(master) != 0) {
        die("pseudo-terminal");
    }
    /* Kept open here so the settings can still be read after the program ends. */
    int slave = open(ptsname(master), O_RDWR | O_NOCTTY);
    if (slave < 0) {
        die("pseudo-terminal");
    }
    struct winsize size = { .ws_row = ROWS, .ws_col = COLS };
    struct termios before, after;
    ioctl(slave, TIOCSWINSZ, &size);
    tcgetattr(slave, &before);

    pid_t child = fork();
    if (child < 0) {
        die("fork");
    }
    if (child == 0) {
        setsid();
        ioctl(slave, TIOCSCTTY, 0);
        dup2(slave, 0);
        dup2(slave, 1);
        dup2(slave, 2);
        close(master);
        close(slave);
        execl(program, program, (char *)NULL);
        _exit(127);
    }

    int status = 0;
    int ended = 0;
    size_t next_key = 0;
    int started = 0;
    for (;;) {
        struct pollfd ready = { .fd = master, .events = POLLIN };
        int got = poll(&ready, 1, ended ? 0 : started ? QUIET_MS : 20);
        if (got > 0) {
            char buffer[4096];
            ssize_t length = read(master, buffer, sizeof buffer);
            for (ssize_t i = 0; i < length; i++) {
                put_byte((unsigned char)buffer[i]);
            }
            started = 1;
            continue;
        }
        if (every_pause && started && memcmp(screen, printed, sizeof screen) != 0) {
            print_screen();
            memcpy(printed, screen, sizeof screen);
        }
        if (ended) {
            break;
        }
        if (waitpid(child, &status, WNOHANG) == child) {
            ended = 1;      /* one more round, for output still on its way */
            continue;
        }
        /* A program that prints nothing before its first key gets a second. */
        static int silent;
        if (!started && ++silent < 50) {
            continue;
        }
        started = 1;
        if (next_key < key_count) {
            if (write(master, keys[next_key], lengths[next_key]) < 0) {
                die("write");
            }
            next_key++;
        }
    }

    if (!every_pause) {
        print_screen();
    }
    tcgetattr(slave, &after);
    if ((before.c_lflag & ECHO) != (after.c_lflag & ECHO) ||
        (before.c_lflag & ICANON) != (after.c_lflag & ICANON)) {
        printf("[the terminal was left broken: typed keys do not show]\n");
    }
    if (WIFSIGNALED(status)) {
        if (WTERMSIG(status) == SIGINT) {
            printf("[ended by Ctrl+C]\n");
            return 0;
        }
        fflush(stdout);
        fprintf(stderr, "%s\n", strsignal(WTERMSIG(status)));
        return 1;
    }
    return WEXITSTATUS(status);
}
