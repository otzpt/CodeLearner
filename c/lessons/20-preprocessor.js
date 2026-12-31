module.exports = {
  id: "preprocessor",
  title: "Lines that start with #",
  titlePt: "Linhas que começam por #",
  screens: [
    [
      "Before compiling, a first step called the preprocessor goes through your file and handles the lines that start with #. #include puts another file's text there. #define gives a piece of text a name, called a macro:",
      {
        code: String.raw`#include <stdio.h>

#define MAX_PLAYERS 4

int main(void)
{
    int points[MAX_PLAYERS] = {0};
    for (int i = 0; i < MAX_PLAYERS; i++) {
        points[i] = i * 10;
    }
    printf("%d\n", points[MAX_PLAYERS - 1]);
    return 0;
}`,
      },
      "Wherever MAX_PLAYERS appears, the text 4 is put in its place. There is no = and no ; in the line. Names in capitals tell the reader it is a macro.",
    ],
    [
      "A macro can take values, and looks like a function. But it only swaps text. That is the trap:",
      {
        code: String.raw`#include <stdio.h>

#define DOUBLE(x) x + x
#define TWICE(x) ((x) + (x))

int main(void)
{
    printf("%d\n", 10 * DOUBLE(3));
    printf("%d\n", 10 * TWICE(3));
    return 0;
}`,
      },
      "10 * DOUBLE(3) becomes 10 * 3 + 3, which is 33. Put brackets around every value and around the whole thing.",
    ],
    [
      "Brackets do not fix everything. The text of x appears twice, so whatever x does happens twice:",
      {
        code: String.raw`#include <stdio.h>

#define TWICE(x) ((x) + (x))

int calls = 0;

int next(void)
{
    calls++;
    return 5;
}

int main(void)
{
    int result = TWICE(next());
    printf("%d, after %d calls\n", result, calls);
    return 0;
}`,
      },
      "Prefer a real function: it works out each value once and checks its type. Keep macros for names and for what a function cannot do.",
    ],
    [
      "#ifdef keeps a piece of code only if a name is defined. You can define one when you build, with -D:",
      {
        code: String.raw`#include <stdio.h>

int main(void)
{
#ifdef DEBUG
    printf("debug: starting\n");
#endif
    printf("hello\n");
    return 0;
}`,
        flags: ["-DDEBUG"],
      },
      "Built with cc -DDEBUG main.c. Without -DDEBUG, the first printf is not in the program at all.",
      "Your own header files (.h) use the same idea, so that including one twice does no harm. It is called an include guard:",
      "#ifndef SHAPES_H\n#define SHAPES_H\n   ... declarations ...\n#endif",
      { quiz: "What does 10 * DOUBLE(3) become when DOUBLE(x) is x + x?", choices: ["10 * 6", "10 * 3 + 3", "an error"], answer: 2, why: "Only text is swapped, and * goes before +." },
      { tip: "A macro swaps text. Brackets everywhere, and never pass it something like i++." },
    ],
    [
      {
        exercise: "macros",
        task: "Write a macro COUNT(a) that gives how many values an array has, and a macro BIGGER(a, b) that gives the bigger of two values, with ? : (cond ? x : y is x when cond is true, else y). With int n[] = {3, 9, 4, 7, 1}, print COUNT(n), then BIGGER(n[0], n[3]), then 100 - BIGGER(2, 5) and COUNT(n) * 2.",
        expected: ["5", "7", "95", "10"],
        hints: ["COUNT is sizeof the array divided by sizeof its first value.", "Put the whole result in brackets, or 100 - BIGGER(2, 5) goes wrong."],
        solution: String.raw`#include <stdio.h>

#define COUNT(a) (sizeof(a) / sizeof((a)[0]))
#define BIGGER(a, b) ((a) > (b) ? (a) : (b))

int main(void)
{
    int n[] = {3, 9, 4, 7, 1};
    printf("%d\n", (int)COUNT(n));
    printf("%d\n", BIGGER(n[0], n[3]));
    printf("%d\n", 100 - BIGGER(2, 5));
    printf("%d\n", (int)COUNT(n) * 2);
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "#define NAME 4 puts the text 4 wherever NAME appears; no = and no ;",
    "A macro with values only swaps text: brackets around each value and the whole.",
    "A value used twice in a macro is worked out twice. Prefer a function.",
    "#ifdef NAME ... #endif keeps code only when NAME is defined (cc -DNAME).",
  ],
  recapPt: [
    "#define NAME 4 põe o texto 4 onde aparece NAME; sem = e sem ;",
    "Uma macro com valores só troca texto: parênteses em cada valor e no todo.",
    "Um valor usado duas vezes na macro é calculado duas vezes. Prefere uma função.",
    "#ifdef NAME ... #endif só mantém o código se NAME existir (cc -DNAME).",
  ],
  remember: {
    questions: [
      { concept: "macros", conceptPt: "macros", q: "Why does #define DOUBLE(x) x + x need brackets?", qPt: "Porque é que #define DOUBLE(x) x + x precisa de parênteses?", a: "It only swaps text: 10 * DOUBLE(3) becomes 10 * 3 + 3.", aPt: "Só troca texto: 10 * DOUBLE(3) passa a 10 * 3 + 3." },
      { concept: "#ifdef", conceptPt: "#ifdef", q: "What does -DDEBUG do when you build?", qPt: "O que faz -DDEBUG quando compilas?", a: "It defines DEBUG, so code inside #ifdef DEBUG is kept.", aPt: "Define DEBUG, por isso o código dentro de #ifdef DEBUG fica." },
    ],
    example: {
      code: String.raw`#include <stdio.h>

#define SQUARE(x) ((x) * (x))

int main(void)
{
    printf("%d\n", SQUARE(2 + 1));
    return 0;
}`,
    },
    trap: "A macro swaps text. SQUARE(i++) would change i twice.",
    trapPt: "Uma macro troca texto. SQUARE(i++) mudaria o i duas vezes.",
  },
};
