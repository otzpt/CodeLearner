const RAW = String.raw`#include <stdio.h>
#include <stdlib.h>
#include <termios.h>
#include <unistd.h>

static struct termios saved;

static void restore(void)
{
    tcsetattr(0, TCSANOW, &saved);
}

static void one_key_at_a_time(void)
{
    if (tcgetattr(0, &saved) != 0) {
        perror("this needs a terminal");
        exit(1);
    }
    atexit(restore);
    struct termios now = saved;
    now.c_lflag &= ~(tcflag_t)(ICANON | ECHO);
    tcsetattr(0, TCSANOW, &now);
}`;

module.exports = {
  id: "termios",
  title: "Reading a key the moment it is pressed",
  titlePt: "Ler uma tecla no momento em que é premida",
  needs: ["posix"],
  screens: [
    [
      "Normally the terminal keeps what you type until Enter, so that you can correct it, and shows it on the screen. A game or an editor wants neither. termios.h changes it: get the settings, turn two flags off, and put them back. ICANON is waiting for Enter, and ECHO is showing the keys:",
      {
        code: String.raw`#include <stdio.h>
#include <termios.h>
#include <unistd.h>

int main(void)
{
    struct termios saved, now;
    if (tcgetattr(0, &saved) != 0) return 1;
    now = saved;
    now.c_lflag &= ~(tcflag_t)(ICANON | ECHO);
    tcsetattr(0, TCSANOW, &now);

    char key;
    printf("press a key\n");
    if (read(0, &key, 1) == 1) {
        printf("you pressed %c\n", key);
    }
    tcsetattr(0, TCSANOW, &saved);
    return 0;
}`,
        tty: { keys: ["k"] },
      },
      "The course pressed k, without Enter. The flags are bits (lesson 19), which is why they are turned off with &= ~. termios is not on Windows; its own way is _getch, from conio.h.",
    ],
    [
      "The settings belong to the terminal, not to your program. The trap: if the program ends without putting them back, the shell is left with them:",
      {
        code: String.raw`#include <stdio.h>
#include <termios.h>
#include <unistd.h>

int main(void)
{
    struct termios now;
    if (tcgetattr(0, &now) != 0) return 1;
    now.c_lflag &= ~(tcflag_t)(ICANON | ECHO);
    tcsetattr(0, TCSANOW, &now);
    printf("bye\n");
    return 0;
}`,
        tty: {},
      },
      "You type and see nothing. If it happens to you, type reset and press Enter: it works even though you do not see it.",
    ],
    [
      "So save the settings, and use atexit to name a function that runs whenever the program ends, by return from main or by exit, which ends the program from inside any function:",
      {
        code: RAW + String.raw`

int main(void)
{
    one_key_at_a_time();
    printf("ready\n");
    exit(0);
}`,
        tty: {},
      },
      "The next screens use one_key_at_a_time from here.",
    ],
    [
      "atexit does not cover everything. A signal such as Ctrl+C ends the program without running it:",
      {
        setup: RAW,
        setupLabel: "(one_key_at_a_time goes here)",
        code: String.raw`int main(void)
{
    one_key_at_a_time();
    printf("waiting\n");
    char key;
    while (read(0, &key, 1) == 1) {
        printf("%c\n", key);
    }
    return 0;
}`,
        tty: { keys: ["a", "\x03"] },
      },
      "Two ways out. Catch SIGINT with a handler that sets a flag (lesson 34), and leave the loop normally. Or turn off ISIG together with the other two flags: then Ctrl+C is an ordinary key, number 3, and your program decides.",
    ],
    [
      "An arrow key is not one byte. The terminal sends three, an escape sequence: ESC, [ and a letter. A for up, B down, C right, D left. Read up to a few bytes at once and look at them:",
      {
        setup: RAW,
        setupLabel: "(one_key_at_a_time goes here)",
        code: String.raw`int main(void)
{
    one_key_at_a_time();
    printf("press something\n");
    char keys[8];
    ssize_t n = read(0, keys, sizeof keys);
    for (ssize_t i = 0; i < n; i++) {
        printf("%d ", keys[i]);
    }
    printf("\n");
    return 0;
}`,
        tty: { keys: ["\x1b[A"] },
      },
      "The course pressed Up: 27 is ESC, 91 is [ and 65 is A.",
      { quiz: "The terminal shows nothing you type after your program crashed. What do you do?", choices: ["restart the computer", "type reset and press Enter", "reinstall the terminal"], answer: 2, why: "reset puts the terminal's settings back to normal." },
      { tip: "Save, change, and put back on every way out. Arrow keys are 27 91 and a letter." },
    ],
    [
      {
        exercise: "key-names",
        task: 'Print the name of each key the moment it is pressed, one per line: Up, Down, Left, Right, Enter, Space, or the character itself. Stop at q, without printing it, and say "bye". The terminal must be left as it was: also when Ctrl+C is pressed, which must end it the same way as q.',
        expected: ["ready", "a", "Up", "Space", "Left", "Enter", "bye"],
        tty: { keys: ["a", "\x1b[A", " ", "\x1b[D", "\n", "q"] },
        also: [
          { expected: ["ready", "z", "bye"], tty: { keys: ["z", "\x03"] }, why: "Ctrl+C must end it cleanly too.", whyPt: "O Ctrl+C também tem de o acabar bem." },
        ],
        hints: ["Start from the code in this lesson. Print \"ready\" once the settings are changed.", "Turn off ISIG too. Then Ctrl+C arrives as the byte 3."],
        solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <termios.h>
#include <unistd.h>

static struct termios saved;

static void restore(void)
{
    tcsetattr(0, TCSANOW, &saved);
}

int main(void)
{
    if (tcgetattr(0, &saved) != 0) {
        perror("this needs a terminal");
        return 1;
    }
    atexit(restore);
    struct termios now = saved;
    now.c_lflag &= ~(tcflag_t)(ICANON | ECHO | ISIG);
    tcsetattr(0, TCSANOW, &now);
    printf("ready\n");

    char k[8];
    ssize_t n;
    while ((n = read(0, k, sizeof k)) > 0) {
        if (k[0] == 'q' || k[0] == 3) {
            break;
        }
        if (n == 3 && k[0] == 27 && k[1] == '[') {
            if (k[2] == 'A') printf("Up\n");
            if (k[2] == 'B') printf("Down\n");
            if (k[2] == 'C') printf("Right\n");
            if (k[2] == 'D') printf("Left\n");
        } else if (k[0] == '\n') {
            printf("Enter\n");
        } else if (k[0] == ' ') {
            printf("Space\n");
        } else {
            printf("%c\n", k[0]);
        }
    }
    printf("bye\n");
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "tcgetattr and tcsetattr read and change the terminal's settings.",
    "Turn off ICANON to get keys at once, and ECHO to not show them.",
    "Always put the settings back: atexit for normal ends, and handle Ctrl+C too.",
    "Arrow keys arrive as three bytes: 27, [ and a letter from A to D.",
  ],
  recapPt: [
    "tcgetattr e tcsetattr leem e mudam as definições do terminal.",
    "Desliga ICANON para teres as teclas logo, e ECHO para não aparecerem.",
    "Repõe sempre as definições: atexit nos fins normais, e trata também do Ctrl+C.",
    "As setas chegam em três bytes: 27, [ e uma letra de A a D.",
  ],
  remember: {
    questions: [
      { concept: "termios flags", conceptPt: "flags do termios", q: "What do ICANON and ECHO do in a terminal?", qPt: "O que fazem ICANON e ECHO num terminal?", a: "ICANON waits for Enter; ECHO shows what is typed.", aPt: "ICANON espera pelo Enter; ECHO mostra o que se escreve." },
      { concept: "restoring the terminal", conceptPt: "repor o terminal", q: "When does a function given to atexit not run?", qPt: "Quando é que uma função dada ao atexit não corre?", a: "When a signal ends the program, such as Ctrl+C or a crash.", aPt: "Quando um sinal acaba o programa, como Ctrl+C ou um crash." },
    ],
    example: {
      code: String.raw`#include <stdio.h>
#include <termios.h>
#include <unistd.h>

int main(void)
{
    struct termios saved, now;
    if (tcgetattr(0, &saved) != 0) return 1;
    now = saved;
    now.c_lflag &= ~(tcflag_t)(ICANON | ECHO);
    tcsetattr(0, TCSANOW, &now);
    printf("one key\n");
    char key;
    if (read(0, &key, 1) == 1) printf("%d\n", key);
    tcsetattr(0, TCSANOW, &saved);
    return 0;
}`,
      tty: { keys: ["A"] },
    },
    trap: "Without putting the settings back, the shell stays without echo. Type reset.",
    trapPt: "Se não repuseres as definições, a shell fica sem mostrar o que escreves. Escreve reset.",
  },
};
