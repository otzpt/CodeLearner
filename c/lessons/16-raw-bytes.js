module.exports = {
  id: "raw-bytes",
  title: "Bytes: exact sizes, memcpy and memset",
  titlePt: "Bytes: tamanhos exatos, memcpy e memset",
  screens: [
    [
      "Memory is a long row of bytes. A byte holds a number from 0 to 255. C does not fix how many bytes an int has; stdint.h has types that always have the size in their name, in bits (8 bits are 1 byte):",
      {
        code: String.raw`#include <stdint.h>
#include <stdio.h>

int main(void)
{
    printf("%d %d %d\n", (int)sizeof(uint8_t),
           (int)sizeof(int32_t), (int)sizeof(int64_t));
    uint8_t level = 255;
    level = level + 1;
    printf("%d\n", level);
    return 0;
}`,
      },
      "The u means unsigned: never negative. A uint8_t stops at 255, and adding 1 takes it back to 0. Use these types when the size matters, such as in a file or a picture; use int for ordinary counting.",
    ],
    [
      "memset fills bytes with one value. It is the usual way to set an array or a struct to zero:",
      {
        code: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    int numbers[3] = {7, 8, 9};
    memset(numbers, 0, sizeof numbers);
    printf("%d %d\n", numbers[0], numbers[2]);
    memset(numbers, 1, sizeof numbers);
    printf("%d\n", numbers[0]);
    return 0;
}`,
      },
      "The trap is the second memset. It puts 1 in every byte, not in every int, and four bytes of 1 make 16843009. memset on ints is for 0 only.",
    ],
    [
      "memcpy(to, from, bytes) copies any kind of value, not only text. It does not look for a '\\0'; it copies exactly the bytes you ask for:",
      {
        code: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    int from[4] = {10, 20, 30, 40};
    int to[4] = {0};
    memcpy(to, from, 2 * sizeof(int));
    printf("%d %d %d\n", to[0], to[1], to[2]);
    return 0;
}`,
      },
      "The size is in bytes, so 2 ints are 2 * sizeof(int). Writing just 2 would copy half of the first int. = {0} sets every place of a new array to 0.",
    ],
    [
      "memcpy must not be used when the two places overlap, such as moving values along inside one array. memmove does the same job and allows it:",
      {
        code: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    int row[5] = {1, 2, 3, 4, 5};
    memmove(&row[1], &row[0], 4 * sizeof(int));
    row[0] = 0;
    for (int i = 0; i < 5; i++) {
        printf("%d ", row[i]);
    }
    printf("\n");
    return 0;
}`,
      },
      "With memcpy here, C does not say what happens: it may work on your machine and fail on another.",
      { quiz: "How do you copy an array of 10 doubles?", choices: ["memcpy(to, from, 10)", "memcpy(to, from, 10 * sizeof(double))", "strcpy(to, from)"], answer: 2, why: "The size is in bytes, and strcpy is only for text." },
    ],
    [
      "memcmp compares bytes and gives 0 when they are all equal. It is right for arrays of whole numbers:",
      {
        code: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    int a[3] = {1, 2, 3};
    int b[3] = {1, 2, 3};
    printf("%d\n", a == b);
    printf("%d\n", memcmp(a, b, sizeof a) == 0);
    return 0;
}`,
        warning: true,
      },
      "a == b compares two addresses, as with strings. Do not use memcmp on structs: the compiler may leave unused bytes between the members, and those can differ. Compare the members one by one.",
      { tip: "The mem functions count bytes. Always write the size with sizeof." },
    ],
    [
      {
        exercise: "insert",
        task: 'Start with an int array of 6 places holding 10, 20, 30, 40, 50 (count is 5). Ask "Position? " and "Value? ". Put the value at that position, moving the rest one place along with memmove, and print the 6 numbers on one line. If the position is not between 0 and 5, print "no such position".',
        expected: ["Position? {2}", "Value? {99}", "10 20 99 30 40 50"],
        also: [
          { expected: ["Position? {5}", "Value? {60}", "10 20 30 40 50 60"], why: "At the end, there is nothing to move.", whyPt: "No fim, não há nada para mover." },
          { expected: ["Position? {0}", "Value? {1}", "1 10 20 30 40 50"] },
          { expected: ["Position? {6}", "Value? {1}", "no such position"], why: "Position 6 is outside the array.", whyPt: "A posição 6 está fora do array." },
        ],
        sanitize: true,
        hints: ["From position on, there are 5 - position numbers to move.", "memmove(&numbers[position + 1], &numbers[position], (5 - position) * sizeof(int));"],
        solution: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    int numbers[6] = {10, 20, 30, 40, 50};
    int position, value;
    printf("Position? ");
    scanf("%d", &position);
    printf("Value? ");
    scanf("%d", &value);
    if (position < 0 || position > 5) {
        printf("no such position\n");
        return 0;
    }
    memmove(&numbers[position + 1], &numbers[position],
            (5 - position) * sizeof(int));
    numbers[position] = value;
    for (int i = 0; i < 6; i++) {
        if (i > 0) {
            printf(" ");
        }
        printf("%d", numbers[i]);
    }
    printf("\n");
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "uint8_t, int32_t and int64_t (stdint.h) have an exact size.",
    "memset fills bytes: use it for 0. memcpy copies bytes.",
    "When the two places overlap, use memmove, not memcpy.",
    "memcmp gives 0 when all bytes are equal; not for structs.",
  ],
  recapPt: [
    "uint8_t, int32_t e int64_t (stdint.h) têm um tamanho exato.",
    "memset enche bytes: usa-o para 0. memcpy copia bytes.",
    "Quando os dois sítios se sobrepõem, usa memmove e não memcpy.",
    "memcmp dá 0 quando os bytes são todos iguais; não serve para structs.",
  ],
  remember: {
    questions: [
      { concept: "memcpy", conceptPt: "memcpy", q: "In what unit is the size you give to memcpy?", qPt: "Em que unidade é o tamanho que dás ao memcpy?", a: "Bytes, so 3 ints are 3 * sizeof(int).", aPt: "Bytes, por isso 3 ints são 3 * sizeof(int)." },
      { concept: "memmove", conceptPt: "memmove", q: "When must you use memmove instead of memcpy?", qPt: "Quando tens de usar memmove em vez de memcpy?", a: "When the two places overlap, such as inside one array.", aPt: "Quando os dois sítios se sobrepõem, por exemplo dentro do mesmo array." },
    ],
    example: {
      code: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    int row[4] = {1, 2, 3, 4};
    memmove(&row[0], &row[1], 3 * sizeof(int));
    printf("%d %d %d\n", row[0], row[1], row[2]);
    return 0;
}`,
    },
    trap: "memset(numbers, 1, ...) does not store 1 in each int: it fills every byte.",
    trapPt: "memset(numbers, 1, ...) não guarda 1 em cada int: enche cada byte.",
  },
};
