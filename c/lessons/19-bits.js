module.exports = {
  id: "bits",
  title: "Bits: switches inside a number",
  titlePt: "Bits: interruptores dentro de um número",
  screens: [
    [
      "A number is stored as bits, each 0 or 1. From the right, they are worth 1, 2, 4, 8 and so on: 1101 is 8 + 4 + 1, so 13. This prints a number's lowest 8 bits:",
      {
        code: String.raw`#include <stdio.h>

int main(void)
{
    unsigned int n = 13;
    for (int bit = 7; bit >= 0; bit--) {
        printf("%u", (n >> bit) & 1u);
    }
    printf("\n");
    return 0;
}`,
      },
      "n >> bit moves all the bits that many places to the right. & 1 keeps only the last one. Bits are counted from 0, starting at the right. 1u is an unsigned 1: use unsigned numbers for bits.",
    ],
    [
      "Four operators work on each pair of bits:",
      "a & b   1 where both are 1\na | b   1 where at least one is 1\na ^ b   1 where they are different\n~a      every bit flipped",
      {
        code: String.raw`#include <stdio.h>

int main(void)
{
    unsigned int a = 12;   /* 1100 */
    unsigned int b = 10;   /* 1010 */
    printf("%u\n", a & b); /* 1000 */
    printf("%u\n", a | b); /* 1110 */
    printf("%u\n", a ^ b); /* 0110 */
    return 0;
}`,
      },
      "They are not && and ||. 12 && 10 is just 1, true. Text between /* and */ is a comment, like after //.",
    ],
    [
      "One number can hold many on/off switches, called flags. 1u << 2 is a 1 moved two places left: a number with only bit 2 on. An enum gives such numbers names:",
      {
        code: String.raw`#include <stdio.h>

enum {
    CAN_READ  = 1u << 0,
    CAN_WRITE = 1u << 1,
    CAN_RUN   = 1u << 2
};

int main(void)
{
    unsigned int file = 0;
    file |= CAN_READ;                /* on */
    file |= CAN_RUN;
    file &= ~(unsigned)CAN_READ;     /* off */
    file ^= CAN_WRITE;               /* the other way */
    printf("%u\n", file);
    printf("%d\n", (file & CAN_RUN) != 0);
    return 0;
}`,
      },
      "|= turns a flag on, &= ~ turns it off, ^= flips it, and & checks it. The others stay as they were.",
    ],
    [
      "The trap: == is worked out before &. So flags & 4 == 4 means flags & (4 == 4), which is flags & 1:",
      {
        code: String.raw`#include <stdio.h>

int main(void)
{
    unsigned int flags = 4;
    if (flags & 4 == 4) {
        printf("on\n");
    } else {
        printf("off?\n");
    }
    if ((flags & 4) == 4) {
        printf("on\n");
    }
    return 0;
}`,
        warning: true,
      },
      "Bit 2 is on, yet the first if says it is not. Always put & | and ^ inside brackets. The compiler warned.",
      { quiz: "Which one turns bit 3 of n off?", choices: ["n |= 1u << 3;", "n &= ~(1u << 3);", "n &= 1u << 3;"], answer: 2, why: "~(1u << 3) is every bit on except bit 3, so & keeps all the others." },
      { tip: "On: |= . Off: &= ~ . Flip: ^= . Check: (n & flag) != 0." },
    ],
    [
      {
        exercise: "bits",
        task: 'Ask "Number? " and read an unsigned number with %u. Print its lowest 8 bits, then how many of all its bits are 1, then the number with bit 0 turned off.',
        expected: ["Number? {13}", "00001101", "3 bits on", "12"],
        also: [
          { expected: ["Number? {0}", "00000000", "0 bits on", "0"], why: "With 0, no bit is on.", whyPt: "Com 0, nenhum bit está ligado." },
          { expected: ["Number? {4294967295}", "11111111", "32 bits on", "4294967294"], why: "This is the biggest unsigned int: all 32 bits are on.", whyPt: "Este é o maior unsigned int: os 32 bits estão ligados." },
        ],
        sanitize: true,
        hints: ["Count with a loop: add n & 1u, then n >>= 1, until the number is 0. Work on a copy.", "Bit 0 off: n & ~1u"],
        solution: String.raw`#include <stdio.h>

int main(void)
{
    unsigned int n;
    printf("Number? ");
    scanf("%u", &n);
    for (int bit = 7; bit >= 0; bit--) {
        printf("%u", (n >> bit) & 1u);
    }
    printf("\n");
    unsigned int count = 0;
    for (unsigned int rest = n; rest != 0; rest >>= 1) {
        count += rest & 1u;
    }
    printf("%u bits on\n", count);
    printf("%u\n", n & ~1u);
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "(n >> bit) & 1u reads one bit; bits are counted from 0, from the right.",
    "& both, | at least one, ^ different, ~ flips every bit.",
    "Flag on: |= flag. Off: &= ~flag. Flip: ^= flag. Check: (n & flag) != 0.",
    "== goes before &, so put the & in brackets.",
  ],
  recapPt: [
    "(n >> bit) & 1u lê um bit; contam-se a partir de 0, da direita.",
    "& os dois, | pelo menos um, ^ diferentes, ~ inverte todos.",
    "Ligar: |= flag. Desligar: &= ~flag. Trocar: ^= flag. Ver: (n & flag) != 0.",
    "== é feito antes do &, por isso põe o & entre parênteses.",
  ],
  remember: {
    questions: [
      { concept: "setting and clearing flags", conceptPt: "ligar e desligar flags", q: "How do you turn a flag on, and how do you turn it off?", qPt: "Como ligas uma flag, e como a desligas?", a: "On: n |= flag. Off: n &= ~flag.", aPt: "Ligar: n |= flag. Desligar: n &= ~flag." },
      { concept: "shifts", conceptPt: "deslocamentos", q: "What number is 1u << 4?", qPt: "Que número é 1u << 4?", a: "16: a 1 moved four places left.", aPt: "16: um 1 deslocado quatro casas para a esquerda." },
    ],
    example: {
      code: String.raw`#include <stdio.h>

int main(void)
{
    unsigned int n = 0;
    n |= 1u << 3;
    n |= 1u << 0;
    printf("%u\n", n);
    n &= ~(1u << 3);
    printf("%u\n", n);
    return 0;
}`,
    },
    trap: "n & 4 == 4 means n & (4 == 4). Write (n & 4) == 4.",
    trapPt: "n & 4 == 4 quer dizer n & (4 == 4). Escreve (n & 4) == 4.",
  },
};
