#include <stdio.h>

// Somebody else's function: what does it accept?
static int whole_number(const char *text, int *n)
{
    char extra;
    // sscanf gives how many values it filled: "12" fills 1, "12x" fills 2
    return sscanf(text, "%d%c", n, &extra) == 1;
}

int main(void)
{
    // Guess first, then run it with real input to check.
    const char *tries[] = {"12", "12x", "x"};
    for (int i = 0; i < 3; i++) {
        int n;
        printf("%-4s %s\n", tries[i],
               whole_number(tries[i], &n) ? "yes" : "no");
    }
    return 0;
}
// Order to read in: the types, main, then one input all the way through.
