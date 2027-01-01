module.exports = {
  id: "c-to-assembly",
  title: "What the compiler makes of your C",
  titlePt: "O que o compilador faz do teu C",
  needs: ["x86-64", "posix", "objdump"],
  screens: [
    [
      "The processor does not run C. The compiler turns it into machine code, and assembly is that code in a form people can read. You do not need to write it to gain from reading it: it shows what your program really does. The Assembly course teaches writing it.",
      "objdump shows the assembly inside a program. This is one function, built with -O1 (some optimisation, which makes it shorter and clearer):",
      {
        code: String.raw`int add(int a, int b)
{
    return a + b;
}

int main(void)
{
    return add(2, 3) - 5;
}`,
        flags: ["-O1", "-fno-inline", "-fcf-protection=none"],
        command: ["objdump", "-d", "-j", ".text", "-M", "intel", "--no-show-raw-insn", "--disassemble=add", "program"],
      },
      "lea is the addition, and ret goes back to the caller. This is for x86-64, the processor of most PCs; a phone or a Raspberry Pi has other instructions. Your compiler's version can change small things.",
    ],
    [
      "edi, esi and eax are registers: a few tiny places inside the processor, much faster than memory. On Linux, everybody agrees on which ones to use for a call. That is the calling convention:",
      "1st value   rdi (edi for an int)\n2nd         rsi (esi)\n3rd         rdx (edx)\n4th, 5th, 6th   rcx, r8, r9\nresult      rax (eax)",
      "The e names are the lower 32 bits of the r ones, enough for an int. So lea eax,[rdi+rsi*1] is: result = first + second.",
      { quiz: "f(10, 20, 30) is called. Where is 30?", choices: ["rdi", "rdx", "rax"], answer: 2, why: "It is the third value: rdi, rsi, rdx." },
    ],
    [
      "An if becomes a comparison, cmp or test, and a jump. A loop is a jump back up. Look for the jump that goes to a smaller address than its own. (do { } while checks after each round, so it always runs once.)",
      {
        code: String.raw`int sum_to(int n)
{
    int total = 0;
    do {
        total += n;
        n--;
    } while (n > 0);
    return total;
}

int main(void)
{
    return sum_to(4) - 10;
}`,
        flags: ["-O1", "-fno-inline", "-fcf-protection=none"],
        command: ["objdump", "-d", "-j", ".text", "-M", "intel", "--no-show-raw-insn", "--disassemble=sum_to", "program"],
      },
      "mov copies, add and sub do sums, test and cmp look at values and remember the result, and the jumps use it: jg if greater, jle if less or equal, jne if not equal, jmp always. total and n are not in memory at all: each lives in a register.",
    ],
    [
      "Without optimisation (-O0, what you get if you say nothing), each variable has a place on the stack, and every line reads it from there and writes it back:",
      {
        code: String.raw`int twice(int n)
{
    int result = n + n;
    return result;
}

int main(void)
{
    return twice(1) - 2;
}`,
        flags: ["-O0", "-fcf-protection=none"],
        command: ["objdump", "-d", "-j", ".text", "-M", "intel", "--no-show-raw-insn", "--disassemble=twice", "program"],
      },
      "rbp marks this call's part of the stack, and [rbp-0x4] is a variable 4 bytes below it. push and pop save and bring back the caller's rbp. This is why gdb works best with -O0: every variable has a place to look at.",
    ],
    [
      "The trap: the compiler may assume that your program never does anything undefined. This check for a number that got too big is not in the result, because an int overflow is not allowed to happen:",
      {
        code: String.raw`int will_overflow(int n)
{
    return n + 1 < n;
}

int main(void)
{
    return will_overflow(5);
}`,
        flags: ["-O2", "-fno-inline", "-fcf-protection=none"],
        command: ["objdump", "-d", "-j", ".text", "-M", "intel", "--no-show-raw-insn", "--disassemble=will_overflow", "program"],
      },
      "xor eax,eax sets the result to 0. Always: no comparison is left. Write n == INT_MAX (from limits.h) instead, which is defined.",
      { tip: "Values come in rdi, rsi, rdx; the result goes in rax. To see for yourself: cc -O1 -S main.c writes main.s." },
    ],
    [
      {
        exercise: "read-assembly",
        task: 'Work out what this function does and write it in C as int mystery(int a, int b). Your program asks "a? " and "b? " and prints the result.\n\n    mystery:\n        mov   eax, edi\n        cmp   edi, esi\n        jge   done\n        mov   eax, esi\n    done:\n        add   eax, eax\n        ret',
        expected: ["a? {3}", "b? {8}", "16"],
        also: [
          { expected: ["a? {9}", "b? {2}", "18"] },
          { expected: ["a? {-5}", "b? {-7}", "-10"], why: "Follow it by hand with these two numbers.", whyPt: "Segue-o à mão com estes dois números." },
          { expected: ["a? {4}", "b? {4}", "8"] },
        ],
        sanitize: true,
        hints: ["jge jumps if the first (a) is greater than or equal to the second (b). What is in eax when it jumps, and when it does not?"],
        solution: String.raw`#include <stdio.h>

int mystery(int a, int b)
{
    int bigger = a >= b ? a : b;
    return bigger + bigger;
}

int main(void)
{
    int a, b;
    printf("a? ");
    scanf("%d", &a);
    printf("b? ");
    scanf("%d", &b);
    printf("%d\n", mystery(a, b));
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "objdump -d program, or cc -S, shows the assembly of your C.",
    "On Linux x86-64: values in rdi, rsi, rdx, rcx, r8, r9; result in rax.",
    "An if is a comparison and a jump; a loop is a jump back.",
    "The compiler assumes nothing undefined happens, and may remove checks for it.",
  ],
  recapPt: [
    "objdump -d program, ou cc -S, mostra o assembly do teu C.",
    "No Linux x86-64: valores em rdi, rsi, rdx, rcx, r8, r9; resultado em rax.",
    "Um if é uma comparação e um salto; um ciclo é um salto para trás.",
    "O compilador assume que nada indefinido acontece, e pode tirar as verificações.",
  ],
  remember: {
    questions: [
      { concept: "calling convention", conceptPt: "convenção de chamada", q: "On Linux x86-64, where are the first two values of a call, and the result?", qPt: "No Linux x86-64, onde estão os dois primeiros valores de uma chamada, e o resultado?", a: "rdi and rsi; the result is in rax.", aPt: "rdi e rsi; o resultado está em rax." },
      { concept: "loops in assembly", conceptPt: "ciclos em assembly", q: "How do you recognise a loop in assembly?", qPt: "Como reconheces um ciclo em assembly?", a: "A jump back to a smaller address.", aPt: "Um salto para trás, para um endereço menor." },
    ],
    example: {
      code: String.raw`int triple(int n)
{
    return n * 3;
}

int main(void)
{
    return triple(0);
}`,
      flags: ["-O1", "-fno-inline", "-fcf-protection=none"],
      command: ["objdump", "-d", "-j", ".text", "-M", "intel", "--no-show-raw-insn", "--disassemble=triple", "program"],
    },
    trap: "if (n + 1 < n) can be removed by the compiler: overflow is undefined.",
    trapPt: "if (n + 1 < n) pode ser tirado pelo compilador: o overflow é indefinido.",
  },
};
