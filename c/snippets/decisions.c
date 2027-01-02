#include <stdio.h>

int main(void)
{
    int points = 64;

    if (points >= 80) {
        printf("great\n");
    } else if (points >= 50) {  // only looked at if the first was false
        printf("good\n");
    } else {                    // everything else
        printf("try again\n");
    }

    // && and     || or     ! not
    if (points > 0 && points % 2 == 0) {    // == compares, = stores
        printf("positive and even\n");
    }
    return 0;
}
