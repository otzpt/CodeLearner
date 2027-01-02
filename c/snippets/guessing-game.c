#include <stdio.h>
#include <stdlib.h>
#include <time.h>

int main(void)
{
    srand(time(NULL));                   // once, or every game is the same
    int secret = rand() % 100 + 1;       // 1 to 100
    secret = 42;                         // fixed here, so you can follow it
    int guess, tries = 0;

    while (1) {                          // until a break
        printf("Guess: ");
        if (scanf("%d", &guess) != 1) {  // not a number: do not loop forever
            break;
        }
        tries++;
        if (guess == secret) {
            printf("Yes! %d tries\n", tries);
            break;
        }
        printf(guess < secret ? "higher\n" : "lower\n");
    }
    return 0;
}
