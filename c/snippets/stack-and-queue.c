#include <stdio.h>

#define SIZE 4

int main(void)
{
    // Stack: the last one in is the first one out.
    int stack[SIZE], count = 0;
    stack[count++] = 5;                     // push: store, then count
    stack[count++] = 8;
    while (count > 0) {
        printf("pop %d\n", stack[--count]); // pop: count, then read
    }

    // Queue: the first one in is the first one out.
    int queue[SIZE], front = 0, waiting = 0;
    for (int i = 1; i <= 3; i++) {
        queue[(front + waiting) % SIZE] = i;  // % goes back to the start
        waiting++;                            // full when waiting == SIZE
    }
    while (waiting > 0) {
        printf("take %d\n", queue[front]);
        front = (front + 1) % SIZE;
        waiting--;
    }
    return 0;
}
