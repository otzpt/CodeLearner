module.exports = {
  id: "escape-codes",
  title: "Drawing in the terminal: escape codes",
  titlePt: "Desenhar no terminal: códigos de escape",
  needs: ["posix"],
  screens: [
    [
      "A terminal prints the characters you send it. Some sequences are not printed but obeyed: they start with the character 27, called ESC, written \\x1b in C. This one makes the text green, and the last one goes back to normal:",
      {
        code: String.raw`#include <stdio.h>

int main(void)
{
    printf("\x1b[32mpassed\x1b[0m and \x1b[31mfailed\x1b[0m\n");
    printf("normal again\n");
    return 0;
}`,
        tty: {},
      },
      "In this lesson the course runs programs in a small terminal of its own and shows colours as [green]text[/], so you can see where they start and end. Colours go from 30 to 37: black, red, green, yellow, blue, magenta, cyan, white. If you forget \\x1b[0m, everything after stays coloured, even the shell.",
      "The same codes work in Windows Terminal. The waiting function there is Sleep(300), from windows.h, in place of usleep.",
    ],
    [
      "Others move the cursor, the place where the next character goes. Rows and columns are counted from 1:",
      "\\x1b[2J     clear the screen\n\\x1b[H      go to the top left\n\\x1b[3;5H   go to row 3, column 5\n\\x1b[K      clear from here to the end of the line\n\\x1b[2A     up 2 (B down, C right, D left)",
      {
        code: String.raw`#include <stdio.h>

int main(void)
{
    printf("\x1b[2J\x1b[H");
    printf("name: ana");
    printf("\x1b[3;5Hhere");
    printf("\x1b[1;7Heva\n");
    printf("\x1b[4;1H");
    return 0;
}`,
        tty: {},
      },
      "eva was written on top of ana. Clearing does not move the cursor, so \\x1b[2J and \\x1b[H usually go together.",
    ],
    [
      "\\r takes the cursor to the start of the line without going down. Print over the same line, and it seems to change. This one waits a third of a second between numbers; the course shows the screen each time it stops changing:",
      {
        code: String.raw`#include <stdio.h>
#include <unistd.h>

int main(void)
{
    for (int i = 3; i > 0; i--) {
        printf("\rstarting in %d", i);
        fflush(stdout);
        usleep(300000);
    }
    printf("\rgo!\x1b[K\n");
    return 0;
}`,
        tty: { frames: true },
      },
      "Without \\x1b[K, the end of the longer text would stay: \"go!rting in 1\". usleep, from unistd.h, waits; 1000000 is one second.",
    ],
    [
      "The trap: the same program without fflush. printf to a terminal waits for a \\n before writing, and \\r is not one:",
      {
        code: String.raw`#include <stdio.h>
#include <unistd.h>

int main(void)
{
    for (int i = 3; i > 0; i--) {
        printf("\rstarting in %d", i);
        usleep(300000);
    }
    printf("\rgo!\x1b[K\n");
    return 0;
}`,
        tty: { frames: true },
      },
      "Nothing for a second, and then the end. The numbers were all written at once, one over the other.",
      { quiz: "Your progress bar only appears when it is full. What is missing?", choices: ["\\x1b[2J", "fflush(stdout)", "a longer usleep"], answer: 2, why: "The text was waiting inside printf." },
      { tip: "\\r to rewrite a line, \\x1b[K to clear what is left, fflush to show it, \\x1b[0m to end a colour." },
    ],
    [
      {
        exercise: "progress-bar",
        task: "Draw a progress bar on one line, 20 characters wide between [ and ], that goes from 0 to 100% in steps of 25, waiting 0.3 seconds after each. The full part is green #, the rest is spaces. After the ] comes a space and the percentage. At the end, go to a new line and print \"done\" in the normal colour. The checker looks at the screen after each step.",
        expected: [
          "[" + " ".repeat(20) + "] 0%",
          "[[green]" + "#".repeat(5) + "[/]" + " ".repeat(15) + "] 25%",
          "[[green]" + "#".repeat(10) + "[/]" + " ".repeat(10) + "] 50%",
          "[[green]" + "#".repeat(15) + "[/]" + " ".repeat(5) + "] 75%",
          "[[green]" + "#".repeat(20) + "[/]] 100%",
          "[[green]" + "#".repeat(20) + "[/]] 100%",
          "done",
        ],
        tty: { frames: true },
        hints: ['Each step: printf("\\r[\\x1b[32m"), the #, printf("\\x1b[0m"), the spaces, then "] %d%%". %% prints one %.', "fflush(stdout) before usleep(300000)."],
        solution: String.raw`#include <stdio.h>
#include <unistd.h>

int main(void)
{
    for (int percent = 0; percent <= 100; percent += 25) {
        int full = percent / 5;
        printf("\r[\x1b[32m");
        for (int i = 0; i < full; i++) {
            printf("#");
        }
        printf("\x1b[0m");
        for (int i = full; i < 20; i++) {
            printf(" ");
        }
        printf("] %d%%", percent);
        fflush(stdout);
        usleep(300000);
    }
    printf("\ndone\n");
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "Escape codes start with \\x1b[ and are obeyed, not printed.",
    "\\x1b[32m is green and \\x1b[0m back to normal; always end a colour.",
    "\\x1b[2J clears, \\x1b[H goes to the top left, \\x1b[r;cH to a row and column.",
    "\\r goes back to the start of the line; fflush makes it show now.",
  ],
  recapPt: [
    "Os códigos de escape começam por \\x1b[ e são obedecidos, não mostrados.",
    "\\x1b[32m é verde e \\x1b[0m volta ao normal; acaba sempre a cor.",
    "\\x1b[2J limpa, \\x1b[H vai ao canto superior esquerdo, \\x1b[l;cH a uma linha e coluna.",
    "\\r volta ao início da linha; fflush faz com que apareça já.",
  ],
  remember: {
    questions: [
      { concept: "colours", conceptPt: "cores", q: "What do you print to go back to the normal colour?", qPt: "O que escreves para voltar à cor normal?", a: "\\x1b[0m", aPt: "\\x1b[0m" },
      { concept: "rewriting a line", conceptPt: "reescrever uma linha", q: "A countdown with \\r shows nothing until the end. Why?", qPt: "Uma contagem com \\r não mostra nada até ao fim. Porquê?", a: "printf keeps the text until a \\n. Call fflush(stdout).", aPt: "O printf guarda o texto até um \\n. Chama fflush(stdout)." },
    ],
    example: {
      code: String.raw`#include <stdio.h>

int main(void)
{
    printf("loading...");
    printf("\r\x1b[Kready\n");
    return 0;
}`,
      tty: {},
    },
    trap: "Without fflush(stdout), text that ends in \\r stays inside printf.",
    trapPt: "Sem fflush(stdout), o texto que acaba em \\r fica dentro do printf.",
  },
};
