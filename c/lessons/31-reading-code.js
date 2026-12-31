const TYPES = String.raw`#include <stdio.h>
#include <string.h>

typedef struct {
    int items[16];
    int count;
} Stack;

typedef struct {
    const char *name;
    int needs;
    int (*run)(Stack *s);
} Command;`;

const COMMANDS = String.raw`static int do_add(Stack *s)
{
    int b = s->items[--s->count];
    s->items[s->count - 1] += b;
    return 1;
}

static int do_copy(Stack *s)
{
    if (s->count == 16) return 0;
    s->items[s->count] = s->items[s->count - 1];
    s->count++;
    return 1;
}

static int do_show(Stack *s)
{
    printf("%d\n", s->items[s->count - 1]);
    return 1;
}

static const Command COMMANDS[] = {
    {"add", 2, do_add},
    {"copy", 1, do_copy},
    {"show", 1, do_show},
};`;

const MAIN = String.raw`static int run_word(Stack *s, const char *word)
{
    int number;
    char extra;
    size_t many = sizeof COMMANDS / sizeof COMMANDS[0];
    for (size_t i = 0; i < many; i++) {
        if (strcmp(COMMANDS[i].name, word) == 0) {
            if (s->count < COMMANDS[i].needs) return 0;
            return COMMANDS[i].run(s);
        }
    }
    if (sscanf(word, "%d%c", &number, &extra) != 1) return 0;
    if (s->count == 16) return 0;
    s->items[s->count++] = number;
    return 1;
}

int main(void)
{
    Stack s = {0};
    char word[32];
    while (scanf("%31s", word) == 1) {
        if (!run_word(&s, word)) {
            printf("cannot do: %s\n", word);
            return 0;
        }
    }
    return 0;
}`;

const PROGRAM = [TYPES, COMMANDS, MAIN].join("\n\n");

module.exports = {
  id: "reading-code",
  title: "Reading code you did not write",
  titlePt: "Ler código que não escreveste",
  screens: [
    [
      "Most programming is changing programs somebody else wrote. Do not read them from top to bottom like a book. Look for the shape first: which types are there, and what does main do?",
      "The program in this lesson has no explanation on purpose. These are its types:",
      { code: TYPES, run: false },
      "Before going on, say to yourself what each member might be for. run is a pointer to a function (lesson 17). needs is a guess for now.",
    ],
    [
      "Now the bottom of the file. Start at main and follow one word through it:",
      { code: MAIN, run: false },
      'sscanf reads like scanf, but from a string. "%d%c" gives 1 only when a number was all there was: "12x" gives 2.',
      { quiz: 'What happens to the word "7"?', choices: ["it is a command", "it is not in COMMANDS, so it goes on the stack", "the program stops"], answer: 2, why: "The loop finds no command with that name, sscanf reads 7, and it is pushed." },
    ],
    [
      "Last, the middle: the commands themselves.",
      { code: COMMANDS, run: false },
      { quiz: "Why is it safe for do_add not to check that there are two values?", choices: ["it is not safe", "run_word checked needs first", "the stack is never empty"], answer: 2, why: "add needs 2, and run_word refuses to call it with fewer. Every call goes through there." },
    ],
    [
      "Reading gives you a guess. Running it tells you whether you were right. Here is the whole program with some input. Work out what it prints before you look:",
      {
        setup: [TYPES, COMMANDS].join("\n\n"),
        setupLabel: "(the types and the commands go here)",
        code: MAIN,
        output: ["{3 4 add show}", "7", "{copy add show}", "14", "{add}", "cannot do: add"],
      },
      "It is a small calculator: numbers go on a stack, and commands work on the top of it. After the last show there is one value left, so add cannot run.",
      { tip: "Types, then main, then the rest. Follow one real input all the way." },
    ],
    [
      {
        exercise: "extend",
        task: 'The file has that program. Add three commands in its own style: "sub" (the one below minus the top one), "swap" (exchange the top two) and "drop" (throw the top one away). Change nothing in run_word or main.',
        expected: ["{10 3 sub show}", "7", "{1 swap sub show}", "-6"],
        also: [
          { expected: ["{5 swap}", "cannot do: swap"], why: "swap needs two values.", whyPt: "swap precisa de dois valores." },
          { expected: ["{1 2 drop show}", "1", "{drop drop}", "cannot do: drop"] },
          { expected: ["{2 3 add show 4x}", "5", "cannot do: 4x"], why: "The old behaviour must stay the same.", whyPt: "O que já funcionava tem de continuar igual." },
        ],
        sanitize: true,
        starter: PROGRAM,
        hints: ["Copy the shape of do_add. Each new function also needs a line in COMMANDS, with how many values it needs."],
        solution: [
          TYPES,
          COMMANDS.replace(
            "static const Command",
            String.raw`static int do_sub(Stack *s)
{
    int b = s->items[--s->count];
    s->items[s->count - 1] -= b;
    return 1;
}

static int do_swap(Stack *s)
{
    int top = s->items[s->count - 1];
    s->items[s->count - 1] = s->items[s->count - 2];
    s->items[s->count - 2] = top;
    return 1;
}

static int do_drop(Stack *s)
{
    s->count--;
    return 1;
}

static const Command`,
          ).replace(
            '    {"show", 1, do_show},',
            '    {"show", 1, do_show},\n    {"sub", 2, do_sub},\n    {"swap", 2, do_swap},\n    {"drop", 1, do_drop},',
          ),
          MAIN,
        ].join("\n\n"),
      },
    ],
  ],
  recap: [
    "Start with the types and main; leave the details for later.",
    "Follow one real input through the program.",
    "Guess what it does, then run it to check.",
    "When you add to a program, follow the style it already has.",
  ],
  recapPt: [
    "Começa pelos tipos e pelo main; deixa os pormenores para depois.",
    "Segue uma entrada real pelo programa.",
    "Adivinha o que faz e depois corre-o para confirmar.",
    "Quando acrescentas a um programa, segue o estilo que ele já tem.",
  ],
  remember: {
    questions: [
      { concept: "reading order", conceptPt: "ordem de leitura", q: "Where do you start in a program you have never seen?", qPt: "Por onde começas num programa que nunca viste?", a: "The types and main, then one real input followed through.", aPt: "Pelos tipos e pelo main, e depois segues uma entrada real." },
      { concept: "command tables", conceptPt: "tabelas de comandos", q: "What does a table of names and function pointers save you?", qPt: "O que te poupa uma tabela de nomes e ponteiros para funções?", a: "A long chain of if: a new command is one function and one line.", aPt: "Uma longa cadeia de if: um comando novo é uma função e uma linha." },
    ],
    example: {
      code: String.raw`#include <stdio.h>

int main(void)
{
    int n;
    char extra;
    printf("%d\n", sscanf("12", "%d%c", &n, &extra));
    printf("%d\n", sscanf("12x", "%d%c", &n, &extra));
    return 0;
}`,
    },
    trap: "Reading only gives a guess. Run it to know.",
    trapPt: "Ler só dá um palpite. Corre-o para teres a certeza.",
  },
};
