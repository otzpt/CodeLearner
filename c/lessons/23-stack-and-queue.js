module.exports = {
  id: "stack-and-queue",
  title: "A stack and a queue",
  titlePt: "Uma pilha e uma fila",
  screens: [
    [
      "A stack is a pile: you put values on top (push) and take them from the top (pop). The last one in is the first one out. An array and a count are enough:",
      {
        code: String.raw`#include <stdio.h>

typedef struct {
    int items[10];
    int count;
} Stack;

int push(Stack *s, int value)
{
    if (s->count == 10) return 0;
    s->items[s->count++] = value;
    return 1;
}

int pop(Stack *s, int *value)
{
    if (s->count == 0) return 0;
    *value = s->items[--s->count];
    return 1;
}

int main(void)
{
    Stack s = {0};
    push(&s, 1);
    push(&s, 2);
    push(&s, 3);
    int value;
    while (pop(&s, &value)) {
        printf("%d ", value);
    }
    printf("\n");
    return 0;
}`,
      },
    ],
    [
      "count++ gives the old value and then adds 1, so push stores at the first free place. --count takes 1 away first, so pop reads the last used place.",
      "Both functions give back 1 when they worked and 0 when they could not: a full stack, or an empty one. The value itself comes back through a pointer. Without those checks, popping an empty stack would read items[-1].",
      "Stacks are used for undo, for the back button, and for checking that brackets match: push each opening one, and pop when a closing one comes.",
      { quiz: "You push 5, 6, 7 and then pop twice. What was the second value?", choices: ["5", "6", "7"], answer: 2, why: "7 comes out first, then 6." },
    ],
    [
      "A queue is a line of people: the first one in is the first one out. The obvious way, moving everyone along after each one leaves, is slow for long lines. Instead, remember where the front is and let it move, going round to the start of the array at the end:",
      {
        code: String.raw`#include <stdio.h>

typedef struct {
    int items[4];
    int front;
    int count;
} Queue;

int add(Queue *q, int value)
{
    if (q->count == 4) return 0;
    q->items[(q->front + q->count) % 4] = value;
    q->count++;
    return 1;
}

int take(Queue *q, int *value)
{
    if (q->count == 0) return 0;
    *value = q->items[q->front];
    q->front = (q->front + 1) % 4;
    q->count--;
    return 1;
}

int main(void)
{
    Queue q = {0};
    int value;
    for (int i = 1; i <= 6; i++) {
        add(&q, i * 10);
        if (take(&q, &value)) printf("%d ", value);
    }
    printf("\n");
    return 0;
}`,
      },
      "% 4 turns position 4 back into 0. Six values went through an array of four places.",
    ],
    [
      "When you do not know how many values will come, keep the array in memory from malloc and make it bigger when it is full. Double it each time, so it rarely has to grow:",
      {
        code: String.raw`#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    int *items = NULL;
    size_t count = 0, room = 0;
    for (int i = 0; i < 100; i++) {
        if (count == room) {
            size_t more = room == 0 ? 4 : room * 2;
            int *bigger = realloc(items, more * sizeof *bigger);
            if (bigger == NULL) { free(items); return 1; }
            items = bigger;
            room = more;
            printf("room for %zu\n", room);
        }
        items[count++] = i;
    }
    printf("%zu values, last %d\n", count, items[count - 1]);
    free(items);
    return 0;
}`,
      },
      "realloc(NULL, size) works like malloc. %zu prints a size_t. sizeof *bigger is the size of what bigger points to, an int.",
      { tip: "Stack: last in, first out. Queue: first in, first out. Check for empty before taking." },
    ],
    [
      {
        exercise: "brackets",
        task: 'Ask "Text? " and read one word (up to 99 characters). Use a stack to check that the brackets ( ) [ ] { } match and close in the right order. Print "balanced" or "not balanced". Ignore other characters.',
        expected: ["Text? {(a[1]+b)}", "balanced"],
        also: [
          { expected: ["Text? {(a[1)]}", "not balanced"], why: "Every bracket has a partner, but they close in the wrong order.", whyPt: "Todos têm par, mas fecham pela ordem errada." },
          { expected: ["Text? {((x)}", "not balanced"], why: "At the end, one bracket is still open.", whyPt: "No fim, ainda há um por fechar." },
          { expected: ["Text? {)(}", "not balanced"], why: "It starts by closing something never opened: the stack is empty.", whyPt: "Começa por fechar algo que nunca abriu: a pilha está vazia." },
          { expected: ["Text? {hello}", "balanced"] },
        ],
        sanitize: true,
        hints: ["Push each opening bracket. At a closing one, pop, and check that the two are partners.", "Two ways to fail in the middle: nothing to pop, or the wrong partner. One way at the end: the stack is not empty."],
        solution: String.raw`#include <stdio.h>

int main(void)
{
    char text[100];
    char open[100];
    int count = 0;
    int good = 1;
    printf("Text? ");
    scanf("%99s", text);
    for (int i = 0; text[i] != '\0' && good; i++) {
        char c = text[i];
        if (c == '(' || c == '[' || c == '{') {
            open[count++] = c;
        } else if (c == ')' || c == ']' || c == '}') {
            char wanted = c == ')' ? '(' : c == ']' ? '[' : '{';
            if (count == 0 || open[--count] != wanted) {
                good = 0;
            }
        }
    }
    if (good && count == 0) {
        printf("balanced\n");
    } else {
        printf("not balanced\n");
    }
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "Stack: push on top, pop from the top. Last in, first out.",
    "Queue: add at the back, take from the front. First in, first out.",
    "(front + count) % size makes a queue go round inside one array.",
    "An array that grows doubles its room with realloc when it is full.",
  ],
  recapPt: [
    "Pilha: push em cima, pop de cima. O último a entrar é o primeiro a sair.",
    "Fila: entra atrás, sai da frente. O primeiro a entrar é o primeiro a sair.",
    "(front + count) % tamanho faz a fila dar a volta dentro do array.",
    "Um array que cresce duplica o espaço com realloc quando está cheio.",
  ],
  remember: {
    questions: [
      { concept: "stack", conceptPt: "pilha", q: "You push 1, 2, 3. In what order do they come out?", qPt: "Fazes push de 1, 2, 3. Por que ordem saem?", a: "3, 2, 1: the last one in is the first one out.", aPt: "3, 2, 1: o último a entrar é o primeiro a sair." },
      { concept: "queue", conceptPt: "fila", q: "What does % size do in a queue kept in an array?", qPt: "O que faz % tamanho numa fila guardada num array?", a: "It takes the position back to 0 after the last place.", aPt: "Leva a posição de volta a 0 depois do último lugar." },
    ],
    example: {
      code: String.raw`#include <stdio.h>

int main(void)
{
    int stack[10];
    int count = 0;
    stack[count++] = 5;
    stack[count++] = 8;
    while (count > 0) {
        printf("%d\n", stack[--count]);
    }
    return 0;
}`,
    },
    trap: "Popping an empty stack reads items[-1]. Check the count first.",
    trapPt: "Fazer pop a uma pilha vazia lê items[-1]. Vê primeiro a contagem.",
  },
};
