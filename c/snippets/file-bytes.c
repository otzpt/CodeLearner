#include <stdio.h>

int main(void)
{
    int out[3] = {10, 20, 30}, in = 0;

    FILE *f = fopen("n.bin", "wb+");      // b: bytes. +: read and write
    if (f == NULL) return 1;

    // from, size of each, how many, the file. Gives how many it wrote.
    if (fwrite(out, sizeof out[0], 3, f) != 3) return 1;

    printf("%ld bytes\n", ftell(f));      // where we are in the file

    fseek(f, 1 * sizeof(int), SEEK_SET);  // go to the second int
    if (fread(&in, sizeof in, 1, f) == 1) {
        printf("second: %d\n", in);
    }
    fclose(f);
    return 0;
}
// Read everything: while (fread(&in, sizeof in, 1, f) == 1) { ... }
