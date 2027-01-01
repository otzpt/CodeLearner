module.exports = {
  id: "recursion",
  title: "Functions that call themselves",
  titlePt: "Funções que se chamam a si próprias",
  screens: [
    [
      "A function can call itself, with a smaller version of the same problem. This is recursion. It needs a case that stops, called the base case:",
      {
        code: String.raw`#include <stdio.h>

int sum_to(int n)
{
    if (n == 0) {
        return 0;
    }
    return n + sum_to(n - 1);
}

int main(void)
{
    printf("%d\n", sum_to(4));
    return 0;
}`,
      },
      "sum_to(4) is 4 + sum_to(3), which is 4 + 3 + sum_to(2), down to sum_to(0), which is 0. Each call has its own n.",
    ],
    [
      "To see the calls, print on the way in and on the way out. The printf after the call only runs once the inner call has finished:",
      {
        code: String.raw`#include <stdio.h>

void visit(int n)
{
    if (n == 0) {
        return;
    }
    printf("in %d\n", n);
    visit(n - 1);
    printf("out %d\n", n);
}

int main(void)
{
    visit(3);
    return 0;
}`,
      },
      "The calls wait on top of each other, and the last one in is the first one out. The memory where they wait is called the stack.",
    ],
    [
      "The stack is small, often 8 MB. If the base case is never reached, the calls pile up until it is full, and the program crashes. Here n goes 5, 3, 1, -1 and jumps over 0:",
      {
        code: String.raw`#include <stdio.h>

int steps(int n)
{
    if (n == 0) {
        return 0;
    }
    return 1 + steps(n - 2);
}

int main(void)
{
    printf("%d\n", steps(5));
    return 0;
}`,
        flags: ["-g", "-fsanitize=address"], needs: ["posix"],
        error: true,
      },
      "if (n <= 0) stops for every number. Ask about each recursive function: does every start reach the base case?",
      { quiz: "What must every recursive function have?", choices: ["a loop", "a case where it does not call itself", "a global variable"], answer: 2, why: "Without it, the calls never stop." },
    ],
    [
      "For a sum, a loop is simpler and uses less memory. Recursion is worth it when a problem splits into smaller ones of the same kind. Here, x to the power n is the square of x to the power n / 2, so 2 to the 30 takes 6 calls instead of 30:",
      {
        code: String.raw`#include <stdio.h>

int calls = 0;

long long power(long long x, int n)
{
    calls++;
    if (n == 0) {
        return 1;
    }
    long long half = power(x, n / 2);
    if (n % 2 == 0) {
        return half * half;
    }
    return half * half * x;
}

int main(void)
{
    long long result = power(2, 30);
    printf("%lld in %d calls\n", result, calls);
    return 0;
}`,
      },
      "long long is a whole number of at least 64 bits, printed with %lld.",
      { tip: "Base case first. Every call must get closer to it." },
    ],
    [
      {
        exercise: "digits",
        task: 'Without any loop: write void print_binary(unsigned int n) that prints n in binary, with no zeros in front, and int digit_sum(unsigned int n) that adds the decimal digits. Ask "Number? " and print both.',
        expected: ["Number? {13}", "binary 1101", "digits 4"],
        also: [
          { expected: ["Number? {0}", "binary 0", "digits 0"], why: "0 still has one digit to print.", whyPt: "0 ainda tem um dígito para mostrar." },
          { expected: ["Number? {1023}", "binary 1111111111", "digits 6"] },
        ],
        sanitize: true,
        hints: ["The last binary digit is n % 2; the ones before it are those of n / 2. Print the ones before first.", "Call yourself only if n > 1, then print n % 2. That also gets 0 right."],
        solution: String.raw`#include <stdio.h>

void print_binary(unsigned int n)
{
    if (n > 1) {
        print_binary(n / 2);
    }
    printf("%u", n % 2);
}

int digit_sum(unsigned int n)
{
    if (n == 0) {
        return 0;
    }
    return (int)(n % 10) + digit_sum(n / 10);
}

int main(void)
{
    unsigned int n;
    printf("Number? ");
    scanf("%u", &n);
    printf("binary ");
    print_binary(n);
    printf("\ndigits %d\n", digit_sum(n));
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "A recursive function calls itself with a smaller problem.",
    "The base case returns without calling again; every start must reach it.",
    "Calls wait on the stack: the last one in is the first one out.",
    "Too many waiting calls fill the stack and the program crashes.",
  ],
  recapPt: [
    "Uma função recursiva chama-se a si própria com um problema mais pequeno.",
    "O caso base devolve sem chamar outra vez; todos os inícios têm de lá chegar.",
    "As chamadas esperam na stack: a última a entrar é a primeira a sair.",
    "Chamadas a mais à espera enchem a stack e o programa rebenta.",
  ],
  remember: {
    questions: [
      { concept: "base case", conceptPt: "caso base", q: "What happens to a recursive function that never reaches its base case?", qPt: "O que acontece a uma função recursiva que nunca chega ao caso base?", a: "The calls fill the stack and the program crashes.", aPt: "As chamadas enchem a stack e o programa rebenta." },
      { concept: "order of calls", conceptPt: "ordem das chamadas", q: "When does code written after the recursive call run?", qPt: "Quando corre o código escrito depois da chamada recursiva?", a: "After the inner call has finished, so on the way back.", aPt: "Depois de a chamada de dentro acabar, ou seja, no regresso." },
    ],
    example: {
      code: String.raw`#include <stdio.h>

int length(const char *text)
{
    if (*text == '\0') {
        return 0;
    }
    return 1 + length(text + 1);
}

int main(void)
{
    printf("%d\n", length("hello"));
    return 0;
}`,
    },
    trap: "A base case of n == 0 can be jumped over. n <= 0 cannot.",
    trapPt: "Um caso base n == 0 pode ser saltado. n <= 0 não.",
  },
};
