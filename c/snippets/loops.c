#include <stdio.h>

int main(void)
{
    // start; keep going while this is true; after every lap
    for (int i = 0; i < 3; i++) {
        printf("lap %d\n", i);    // 0, 1, 2
    }

    int total = 0;                // made before the loop, so it is kept
    for (int i = 1; i <= 4; i++) {
        total += i;               // total = total + i
    }
    printf("total %d\n", total);

    int money = 10;
    while (money > 0) {           // when you do not know how many laps
        if (money == 4) break;    // leaves the loop at once
        money -= 3;
    }
    printf("money %d\n", money);
    return 0;
}
