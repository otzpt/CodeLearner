module.exports = {
  id: "terminal-game",
  title: "Project: a game that fills the screen",
  titlePt: "Projeto: um jogo no ecrã inteiro",
  needs: ["posix"],
  screens: [
    [
      "This project joins the last two lessons: escape codes to draw, and termios to read keys. You are the @ in a room, and you collect coins with the arrow keys.",
      "Almost every program that fills the screen has the same three steps, again and again:",
      "1. Draw everything, from the current state.\n2. Wait for a key.\n3. Change the state.",
      "The state is only a few variables: where the player is, where the coins are, how many you have. Keep drawing and changing apart: draw changes nothing, and the part that moves draws nothing. Then each can be wrong on its own, and is easier to repair.",
    ],
    [
      "Clearing the whole screen on every key makes it flicker. Go to the top left instead and draw over what is there. Hide the cursor while you play and show it again at the end:",
      {
        code: String.raw`#include <stdio.h>

int main(void)
{
    int x = 2, y = 1;
    printf("\x1b[2J\x1b[?25l");        /* clear, hide the cursor */
    printf("\x1b[H");
    for (int row = 0; row < 3; row++) {
        for (int col = 0; col < 6; col++) {
            putchar(row == y && col == x ? '@' : '.');
        }
        putchar('\n');
    }
    printf("\x1b[?25h");               /* show it again */
    fflush(stdout);
    return 0;
}`,
        tty: {},
      },
      "putchar prints one character.",
    ],
    [
      {
        exercise: "coins",
        task: 'The room is 10 wide and 5 high, drawn with dots. The player @ starts at column 0, row 0. There are coins, $ in yellow, at column 3 row 0, column 3 row 2 and column 9 row 4. Arrows move the player, who cannot leave the room. Under the room, print "coins N of 3". When all are collected, or q is pressed, print "well done" or "bye" on the next line and end, leaving the terminal as it was.',
        expected: ["..........", "..........", "..........", "..........", ".........@", "coins 3 of 3", "well done"],
        tty: { keys: ["\x1b[D", "\x1b[A", "\x1b[C", "\x1b[C", "\x1b[C", "\x1b[B", "\x1b[B", ..."CCCCCCC".split("").map((c) => "\x1b[" + c), "\x1b[B", "\x1b[B"] },
        also: [
          {
            expected: ["...[yellow]$[/]......", ".@........", "...[yellow]$[/]......", "..........", ".........[yellow]$[/]", "coins 0 of 3", "bye"],
            tty: { keys: ["\x1b[C", "\x1b[B", "q"] },
            why: "Leaving early, with every coin still there.",
            whyPt: "Sair a meio, com as moedas todas no sítio.",
          },
        ],
        hints: ["Keep the coins in an array of struct { int x, y, taken; }.", "Draw after every move, also the last one, before you print well done."],
        solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <termios.h>
#include <unistd.h>

enum { WIDTH = 10, HEIGHT = 5, COINS = 3 };

typedef struct {
    int x, y, taken;
} Coin;

static struct termios saved;

static void restore(void)
{
    tcsetattr(0, TCSANOW, &saved);
    printf("\x1b[?25h");
    fflush(stdout);
}

static int coin_at(const Coin coins[], int x, int y)
{
    for (int i = 0; i < COINS; i++) {
        if (!coins[i].taken && coins[i].x == x && coins[i].y == y) {
            return i;
        }
    }
    return -1;
}

static void draw(const Coin coins[], int x, int y, int found)
{
    printf("\x1b[H");
    for (int row = 0; row < HEIGHT; row++) {
        for (int col = 0; col < WIDTH; col++) {
            if (row == y && col == x) {
                putchar('@');
            } else if (coin_at(coins, col, row) >= 0) {
                printf("\x1b[33m$\x1b[0m");
            } else {
                putchar('.');
            }
        }
        putchar('\n');
    }
    printf("coins %d of %d\n", found, COINS);
    fflush(stdout);
}

int main(void)
{
    if (tcgetattr(0, &saved) != 0) {
        perror("this needs a terminal");
        return 1;
    }
    atexit(restore);
    struct termios now = saved;
    now.c_lflag &= ~(tcflag_t)(ICANON | ECHO | ISIG);
    tcsetattr(0, TCSANOW, &now);

    Coin coins[COINS] = {{3, 0, 0}, {3, 2, 0}, {9, 4, 0}};
    int x = 0, y = 0, found = 0;
    printf("\x1b[2J\x1b[?25l");
    draw(coins, x, y, found);
    while (found < COINS) {
        char k[8];
        ssize_t n = read(0, k, sizeof k);
        if (n <= 0 || k[0] == 'q' || k[0] == 3) {
            break;
        }
        if (n == 3 && k[0] == 27 && k[1] == '[') {
            if (k[2] == 'A' && y > 0) y--;
            if (k[2] == 'B' && y < HEIGHT - 1) y++;
            if (k[2] == 'C' && x < WIDTH - 1) x++;
            if (k[2] == 'D' && x > 0) x--;
        }
        int coin = coin_at(coins, x, y);
        if (coin >= 0) {
            coins[coin].taken = 1;
            found++;
        }
        draw(coins, x, y, found);
    }
    printf(found == COINS ? "well done\n" : "bye\n");
    return 0;
}`,
      },
    ],
    [
      "When it passes, make it yours. Some ideas, from easy to hard:",
      "- Walls, from a map in an array of strings.\n- Coins in random places (lesson 14).\n- Count the moves, and keep the best score in a file (lesson 12).\n- An enemy that moves on its own. For that, read must not wait forever: with now.c_cc[VMIN] = 0 and now.c_cc[VTIME] = 2, it gives 0 after 0.2 seconds without a key.",
    ],
  ],
  recap: [
    "Draw, wait for a key, change the state, and again.",
    "Keep the part that draws apart from the part that changes the state.",
    "\\x1b[H and drawing over is smoother than clearing every time.",
    "\\x1b[?25l hides the cursor; \\x1b[?25h shows it again, on every way out.",
  ],
  recapPt: [
    "Desenhar, esperar uma tecla, mudar o estado, e outra vez.",
    "Separa a parte que desenha da parte que muda o estado.",
    "\\x1b[H e desenhar por cima é mais suave do que limpar sempre.",
    "\\x1b[?25l esconde o cursor; \\x1b[?25h volta a mostrá-lo, em todas as saídas.",
  ],
  remember: {
    questions: [
      { concept: "draw loop", conceptPt: "ciclo de desenho", q: "What are the three steps of a program that fills the screen?", qPt: "Quais são os três passos de um programa de ecrã inteiro?", a: "Draw the state, wait for a key, change the state.", aPt: "Desenhar o estado, esperar uma tecla, mudar o estado." },
      { concept: "flicker", conceptPt: "ecrã a piscar", q: "How do you redraw without flicker?", qPt: "Como redesenhas sem o ecrã piscar?", a: "Go to the top left with \\x1b[H and draw over, without clearing.", aPt: "Vai ao canto com \\x1b[H e desenha por cima, sem limpar." },
    ],
    example: {
      code: String.raw`#include <stdio.h>

int main(void)
{
    printf("\x1b[2J");
    for (int x = 0; x < 3; x++) {
        printf("\x1b[H");
        for (int i = 0; i < 5; i++) putchar(i == x ? '@' : '.');
        putchar('\n');
    }
    return 0;
}`,
      tty: {},
    },
    trap: "If the program ends with the cursor hidden, it stays hidden in the shell.",
    trapPt: "Se o programa acabar com o cursor escondido, ele fica escondido na shell.",
  },
};
