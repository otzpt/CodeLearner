module.exports = {
  id: "bug-hunt",
  title: "Bug hunt",
  titlePt: "Caça aos erros",
  screens: [
    [
      "This lesson has three programs that are already written, and wrong. The first two build without a warning. Your job is to find out why it fails, and change as little as possible.",
      "An order that works:",
      "1. Run it. What did you expect, and what came out?\n2. Build with the sanitizers and run again. Read the first report only.\n3. If they are silent, the logic is wrong: print the values, or stop in gdb.\n4. Say in one sentence what is wrong, before you change anything.\n5. After the fix, try other input too.",
      "Step 4 matters most. If you cannot say what was wrong, a change that makes it work may only have hidden it.",
      { quiz: "You add a printf and the crash goes away. What does that tell you?", choices: ["it is fixed", "the bug is still there: memory was moved around", "printf repairs memory"], answer: 2, why: "A bad write now lands somewhere that does not show. Use the sanitizers to find it." },
    ],
    [
      {
        exercise: "hunt-1",
        task: "Hunt 1. This program should read words until \"end\" and print the longest one. Repair it.",
        expected: ["{sun}", "{mountain}", "{sea}", "{end}", "longest: mountain"],
        also: [
          { expected: ["{a}", "{end}", "longest: a"] },
          { expected: ["{end}", "longest: none"], why: "There were no words at all.", whyPt: "Não houve palavra nenhuma." },
        ],
        sanitize: true,
        buggy: true,
        starter: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    char word[50];
    char *longest = NULL;
    while (scanf("%49s", word) == 1 && strcmp(word, "end") != 0) {
        if (longest == NULL || strlen(word) > strlen(longest)) {
            longest = word;
        }
    }
    printf("longest: %s\n", longest);
    return 0;
}`,
        hints: ["What does longest = word copy: the letters, or an address?", "Every word is read into the same array. Keep the best one in an array of its own, with strcpy. And think about what is printed when nothing was read."],
        solution: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    char word[50];
    char longest[50] = "";
    while (scanf("%49s", word) == 1 && strcmp(word, "end") != 0) {
        if (strlen(word) > strlen(longest)) {
            strcpy(longest, word);
        }
    }
    printf("longest: %s\n", longest[0] != '\0' ? longest : "none");
    return 0;
}`,
      },
    ],
    [
      {
        exercise: "hunt-2",
        task: "Hunt 2. A list that grows. It should print 0 to 9 squared, then the total. It has two memory bugs. Repair it.",
        expected: ["0 1 4 9 16 25 36 49 64 81", "total 285"],
        sanitize: true,
        buggy: true,
        starter: String.raw`#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int *items;
    size_t count, room;
} List;

int add(List *list, int value)
{
    if (list->count > list->room) {
        size_t room = list->room * 2;
        int *items = realloc(list->items, room * sizeof *items);
        if (items == NULL) return 0;
        list->items = items;
        list->room = room;
    }
    list->items[list->count++] = value;
    return 1;
}

int main(void)
{
    List list = {malloc(4 * sizeof(int)), 0, 4};
    if (list.items == NULL) return 1;
    for (int i = 0; i < 10; i++) {
        if (!add(&list, i * i)) return 1;
    }
    int total = 0;
    for (size_t i = 0; i < list.count; i++) {
        printf(i == 0 ? "%d" : " %d", list.items[i]);
        total += list.items[i];
    }
    printf("\ntotal %d\n", total);
    return 0;
}`,
        hints: ["There is room for 4. With count at 4, is it full? What does the if say?", "The second one only shows at the end: what is never given back?"],
        solution: String.raw`#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int *items;
    size_t count, room;
} List;

int add(List *list, int value)
{
    if (list->count == list->room) {
        size_t room = list->room * 2;
        int *items = realloc(list->items, room * sizeof *items);
        if (items == NULL) return 0;
        list->items = items;
        list->room = room;
    }
    list->items[list->count++] = value;
    return 1;
}

int main(void)
{
    List list = {malloc(4 * sizeof(int)), 0, 4};
    if (list.items == NULL) return 1;
    for (int i = 0; i < 10; i++) {
        if (!add(&list, i * i)) {
            free(list.items);
            return 1;
        }
    }
    int total = 0;
    for (size_t i = 0; i < list.count; i++) {
        printf(i == 0 ? "%d" : " %d", list.items[i]);
        total += list.items[i];
    }
    printf("\ntotal %d\n", total);
    free(list.items);
    return 0;
}`,
      },
    ],
    [
      {
        exercise: "hunt-3",
        task: "Hunt 3. The sanitizers say nothing about this one. It should say whether a year has 366 days: those that divide by 4, but not those that divide by 100, unless they divide by 400. Repair it.",
        expected: ["Year? {2023}", "365 days"],
        also: [
          { expected: ["Year? {1900}", "365 days"], why: "1900 divides by 100, but not by 400.", whyPt: "1900 divide por 100, mas não por 400." },
          { expected: ["Year? {2000}", "366 days"], why: "2000 divides by 400.", whyPt: "2000 divide por 400." },
          { expected: ["Year? {2024}", "366 days"] },
        ],
        sanitize: true,
        buggy: true,
        starter: String.raw`#include <stdio.h>

int is_long(int year)
{
    if (year % 4 == 0) {
        return 1;
    }
    if (year % 100 == 0) {
        return 0;
    }
    if (year % 400 == 0) {
        return 1;
    }
    return 0;
}

int main(void)
{
    int year;
    printf("Year? ");
    scanf("%d", &year);
    if (is_long(year)); {
        year = 366;
    }
    if (year != 366) {
        year = 365;
    }
    printf("%d days\n", year);
    return 0;
}`,
        hints: ["Follow 1900 through is_long by hand. Which return does it reach?", "Look closely at the line with if (is_long(year)). What does the ; do there?", "Ask the most special question first: 400, then 100, then 4."],
        solution: String.raw`#include <stdio.h>

int is_long(int year)
{
    if (year % 400 == 0) {
        return 1;
    }
    if (year % 100 == 0) {
        return 0;
    }
    return year % 4 == 0;
}

int main(void)
{
    int year;
    printf("Year? ");
    scanf("%d", &year);
    printf("%d days\n", is_long(year) ? 366 : 365);
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "Compare what you expected with what came out, before touching the code.",
    "Say in one sentence what is wrong; then fix that.",
    "The sanitizers find memory errors, not wrong logic.",
    "A bug that vanishes when you add a printf is still there.",
  ],
  recapPt: [
    "Compara o que esperavas com o que saiu, antes de mexer no código.",
    "Diz numa frase o que está errado; só depois corrige.",
    "Os sanitizers encontram erros de memória, não lógica errada.",
    "Um erro que desaparece quando juntas um printf continua lá.",
  ],
  remember: {
    questions: [
      { concept: "copying a pointer", conceptPt: "copiar um ponteiro", q: "best = word; and then word changes. What happens to best?", qPt: "best = word; e depois word muda. O que acontece a best?", a: "It changes too: only the address was copied.", aPt: "Muda também: só foi copiado o endereço." },
      { concept: "stray semicolon", conceptPt: "ponto e vírgula a mais", q: "What does if (ready); { go(); } do?", qPt: "O que faz if (ready); { go(); }?", a: "It always runs go(): the ; ends the if.", aPt: "Corre sempre go(): o ; acaba o if." },
    ],
    example: {
      code: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    char word[10] = "one";
    char *same = word;
    char copy[10];
    strcpy(copy, word);
    strcpy(word, "two");
    printf("%s %s\n", same, copy);
    return 0;
}`,
    },
    trap: "A change that makes it work is not a fix until you can say what was wrong.",
    trapPt: "Uma mudança que resolve não é uma correção enquanto não souberes o que estava errado.",
  },
};
