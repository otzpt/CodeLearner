#include <stdio.h>

typedef struct { int x; } Game;        // everything that can change

static void draw(const Game *g)        // only draws
{
    printf("\x1b[H");                  // over the last frame: no blinking
    for (int i = 0; i < 9; i++) putchar(i == g->x ? '@' : '.');
    putchar('\n');
}

static void update(Game *g, char key)  // only changes the state
{
    if (key == 'd' && g->x < 8) g->x++;
    if (key == 'a' && g->x > 0) g->x--;
}

int main(void)
{
    Game game = {4};

    printf("\x1b[2J\x1b[?25l");        // clear, hide the cursor
    draw(&game);
    for (const char *key = "dda"; *key != '\0'; key++) {  // a real game reads
        update(&game, *key);                              // these one by one
        draw(&game);
    }
    printf("\x1b[?25h");               // show the cursor again
    return 0;
}
