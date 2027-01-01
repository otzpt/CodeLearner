module.exports = {
  id: "qsort",
  title: "Function pointers, qsort and strtol",
  titlePt: "Ponteiros para funções, qsort e strtol",
  screens: [
    [
      "A function also has an address, and a pointer can hold it. Then you can choose which function to run while the program runs:",
      {
        code: String.raw`#include <stdio.h>

int add(int a, int b) { return a + b; }
int multiply(int a, int b) { return a * b; }

int main(void)
{
    int (*work)(int, int) = add;
    printf("%d\n", work(3, 4));
    work = multiply;
    printf("%d\n", work(3, 4));
    return 0;
}`,
      },
      "Read int (*work)(int, int) from the name: work is a pointer to a function that takes two ints and gives an int. The brackets around *work are needed. A function's name without ( ) is its address.",
    ],
    [
      "The main use is handing a function to another function. qsort, from stdlib.h, sorts any array, but it cannot know what \"smaller\" means for your values. You give it a function that compares two of them:",
      {
        code: String.raw`#include <stdio.h>
#include <stdlib.h>

int by_value(const void *a, const void *b)
{
    int x = *(const int *)a;
    int y = *(const int *)b;
    if (x < y) return -1;
    if (x > y) return 1;
    return 0;
}

int main(void)
{
    int n[] = {30, 4, 100, 25};
    qsort(n, 4, sizeof n[0], by_value);
    printf("%d %d %d %d\n", n[0], n[1], n[2], n[3]);
    return 0;
}`,
      },
      "qsort takes the array, how many values, the size of one, and the function. It must give a negative number when a goes first, positive when b goes first, and 0 when they are equal.",
    ],
    [
      "qsort works with any type, so it passes each value as a void *: an address with no type. const means the function may not change it. (const int *)a says \"this is the address of an int\", and the * in front reads it.",
      "Many programs compare with return x - y. It is short, and it goes wrong for numbers far apart:",
      {
        code: String.raw`#include <stdio.h>

int main(void)
{
    int x = 2000000000;
    int y = -2000000000;
    printf("%d\n", x - y);
    return 0;
}`,
        flags: ["-g", "-fsanitize=undefined", "-fno-sanitize-recover=all"], needs: ["posix"],
        error: true,
      },
      "The difference does not fit in an int, so the sort would put them in the wrong order. Use < and >.",
    ],
    [
      "To sort structs, only the comparing function changes. strcmp already gives negative, 0 or positive, which is what qsort wants:",
      {
        code: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { char name[10]; int age; } Person;

int by_name(const void *a, const void *b)
{
    const Person *p = a;
    const Person *q = b;
    return strcmp(p->name, q->name);
}

int main(void)
{
    Person list[] = {{"rui", 30}, {"ana", 25}, {"eva", 41}};
    qsort(list, 3, sizeof list[0], by_name);
    for (int i = 0; i < 3; i++) {
        printf("%s %d\n", list[i].name, list[i].age);
    }
    return 0;
}`,
      },
    ],
    [
      "strtol, also in stdlib.h, turns text into a number and tells you where it stopped reading. That is how you notice text that is not a number:",
      {
        code: String.raw`#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    char *texts[] = {"42", "42abc", "abc"};
    for (int i = 0; i < 3; i++) {
        char *end;
        long n = strtol(texts[i], &end, 10);
        if (end == texts[i] || *end != '\0') {
            printf("%s: not a number\n", texts[i]);
        } else {
            printf("%s: %ld\n", texts[i], n);
        }
    }
    return 0;
}`,
      },
      "end == text means it read nothing; *end != '\\0' means something was left over. char *texts[] is an array of strings, each one a pointer to its first character. The 10 is the base: ordinary decimal numbers. atoi is shorter, but gives 0 for \"abc\", the same as for \"0\".",
      { quiz: 'What does atoi("abc") give?', choices: ["an error", "0", "-1"], answer: 2, why: "You cannot tell it from a real 0, which is why strtol is better." },
    ],
    [
      {
        exercise: "ranking",
        task: 'Make a struct with a name and points, and an array with ana 40, rui 75, eva 40 and tom 90. Sort it with qsort: most points first, and by name when the points are equal. Print one per line.',
        expected: ["tom 90", "rui 75", "ana 40", "eva 40"],
        sanitize: true,
        hints: ["Most points first: when a has more points, a goes first, so give back a negative number.", "Only when the points are equal, give back strcmp of the names."],
        solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct {
    char name[10];
    int points;
} Player;

int by_points(const void *a, const void *b)
{
    const Player *p = a;
    const Player *q = b;
    if (p->points > q->points) return -1;
    if (p->points < q->points) return 1;
    return strcmp(p->name, q->name);
}

int main(void)
{
    Player list[] = {{"ana", 40}, {"rui", 75}, {"eva", 40}, {"tom", 90}};
    int count = sizeof list / sizeof list[0];
    qsort(list, count, sizeof list[0], by_points);
    for (int i = 0; i < count; i++) {
        printf("%s %d\n", list[i].name, list[i].points);
    }
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "int (*work)(int, int) = add; holds a function's address; work(3, 4) runs it.",
    "qsort(array, count, sizeof array[0], compare) sorts any array.",
    "compare gives negative, 0 or positive. Use < and >, not x - y.",
    "strtol(text, &end, 10) reads a number and shows where it stopped.",
  ],
  recapPt: [
    "int (*work)(int, int) = add; guarda o endereço de uma função; work(3, 4) corre-a.",
    "qsort(array, quantos, sizeof array[0], comparar) ordena qualquer array.",
    "A comparação dá negativo, 0 ou positivo. Usa < e >, não x - y.",
    "strtol(texto, &end, 10) lê um número e mostra onde parou.",
  ],
  remember: {
    questions: [
      { concept: "qsort", conceptPt: "qsort", q: "What must qsort's comparing function give back?", qPt: "O que tem de devolver a função de comparação do qsort?", a: "Negative if a goes first, positive if b goes first, 0 if equal.", aPt: "Negativo se a vem primeiro, positivo se b vem primeiro, 0 se são iguais." },
      { concept: "strtol", conceptPt: "strtol", q: "How do you know that strtol did not read the whole text?", qPt: "Como sabes que o strtol não leu o texto todo?", a: "*end is not '\\0': something was left over.", aPt: "*end não é '\\0': sobrou alguma coisa." },
    ],
    example: {
      code: String.raw`#include <stdio.h>
#include <stdlib.h>

int by_value(const void *a, const void *b)
{
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void)
{
    int n[] = {9, 2, 5};
    qsort(n, 3, sizeof n[0], by_value);
    printf("%d %d %d\n", n[0], n[1], n[2]);
    return 0;
}`,
    },
    trap: "return x - y in the comparing function breaks when the numbers are far apart.",
    trapPt: "return x - y na comparação falha quando os números estão muito afastados.",
  },
};
