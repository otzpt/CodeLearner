module.exports = {
  id: "threads",
  title: "Threads and race conditions",
  titlePt: "Threads e condições de corrida",
  needs: ["posix"],
  screens: [
    [
      "A process can do several things at once with threads. After fork, each process has its own variables; threads share all of them. pthread_create starts a function in a new thread, and pthread_join waits for it to end. Build with -pthread:",
      {
        code: String.raw`#include <pthread.h>
#include <stdio.h>

static void *square(void *data)
{
    int *n = data;
    *n = *n * *n;
    return NULL;
}

int main(void)
{
    int a = 5, b = 9;
    pthread_t one, two;
    if (pthread_create(&one, NULL, square, &a) != 0) return 1;
    if (pthread_create(&two, NULL, square, &b) != 0) return 1;
    pthread_join(one, NULL);
    pthread_join(two, NULL);
    printf("%d %d\n", a, b);
    return 0;
}`,
        flags: ["-pthread"],
      },
      "The function takes and gives a void *, so any address can be passed. Each thread here has its own number, so nothing goes wrong.",
    ],
    [
      "The trap: two threads changing the same variable. total++ is really three steps: read it, add 1, write it back. If both read 5, both write 6, and one is lost. This is a race condition:",
      {
        code: String.raw`#include <pthread.h>
#include <stdio.h>

static volatile long total = 0;

static void *work(void *data)
{
    (void)data;
    for (int i = 0; i < 1000000; i++) {
        total++;
    }
    return NULL;
}

int main(void)
{
    pthread_t one, two;
    if (pthread_create(&one, NULL, work, NULL) != 0) return 1;
    if (pthread_create(&two, NULL, work, NULL) != 0) return 1;
    pthread_join(one, NULL);
    pthread_join(two, NULL);
    printf("%ld of 2000000\n", total);
    return 0;
}`,
        flags: ["-pthread"],
      },
      "Go back and forward to run it again: the number changes. It can even be right by luck, which is why these bugs reach real users. volatile does not help; it only stops the compiler from hiding the problem here.",
    ],
    [
      "You cannot test a race away by running it often. -fsanitize=thread finds it even in a run that happened to go well. (It cannot be used together with -fsanitize=address.)",
      {
        code: String.raw`#include <pthread.h>
#include <stdio.h>

static int total = 0;

static void *work(void *data)
{
    (void)data;
    total++;
    return NULL;
}

int main(void)
{
    pthread_t one, two;
    if (pthread_create(&one, NULL, work, NULL) != 0) return 1;
    if (pthread_create(&two, NULL, work, NULL) != 0) return 1;
    pthread_join(one, NULL);
    pthread_join(two, NULL);
    printf("%d\n", total);
    return 0;
}`,
        flags: ["-g", "-pthread", "-fsanitize=thread"],
        error: true,
      },
    ],
    [
      "A mutex is a lock that one thread at a time can hold. The others wait at pthread_mutex_lock until it is unlocked. Every use of the shared variable goes between lock and unlock:",
      {
        code: String.raw`#include <pthread.h>
#include <stdio.h>

static long total = 0;
static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;

static void *work(void *data)
{
    (void)data;
    for (int i = 0; i < 100000; i++) {
        pthread_mutex_lock(&lock);
        total++;
        pthread_mutex_unlock(&lock);
    }
    return NULL;
}

int main(void)
{
    pthread_t one, two;
    if (pthread_create(&one, NULL, work, NULL) != 0) return 1;
    if (pthread_create(&two, NULL, work, NULL) != 0) return 1;
    pthread_join(one, NULL);
    pthread_join(two, NULL);
    printf("%ld of 200000\n", total);
    return 0;
}`,
        flags: ["-pthread"],
      },
      "Locking costs time. Better still: let each thread count in its own variable, and add them up after the join. A return between lock and unlock leaves it locked, and the next thread waits forever: a deadlock.",
      { quiz: "Two threads only read the same array. Do they need a lock?", choices: ["yes, always", "no, if nobody changes it", "only for big arrays"], answer: 2, why: "A race needs at least one thread that writes." },
      { tip: "Shared, and at least one writes: lock every use, or do not share it." },
    ],
    [
      {
        exercise: "race",
        task: "This program has a race. Four threads add up a part of 1 to 1000 each, and the answer must be 500500. The checker builds with -fsanitize=thread. Repair it so that it stays a program with four threads.",
        expected: ["500500"],
        flags: ["-g", "-pthread", "-fsanitize=thread"],
        buggy: true,
        starter: String.raw`#include <pthread.h>
#include <stdio.h>

static long total = 0;

static void *add_part(void *data)
{
    int part = *(int *)data;
    for (int i = part * 250 + 1; i <= part * 250 + 250; i++) {
        total += i;
    }
    return NULL;
}

int main(void)
{
    pthread_t threads[4];
    for (int i = 0; i < 4; i++) {
        if (pthread_create(&threads[i], NULL, add_part, &i) != 0) {
            return 1;
        }
    }
    for (int i = 0; i < 4; i++) {
        pthread_join(threads[i], NULL);
    }
    printf("%ld\n", total);
    return 0;
}`,
        hints: ["There are two shared variables. One is total. What is the other one, that main keeps changing while the threads read it?", "Give each thread the address of its own number, from an array int parts[4]."],
        solution: String.raw`#include <pthread.h>
#include <stdio.h>

static long total = 0;
static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;

static void *add_part(void *data)
{
    int part = *(int *)data;
    long sum = 0;
    for (int i = part * 250 + 1; i <= part * 250 + 250; i++) {
        sum += i;
    }
    pthread_mutex_lock(&lock);
    total += sum;
    pthread_mutex_unlock(&lock);
    return NULL;
}

int main(void)
{
    pthread_t threads[4];
    int parts[4];
    for (int i = 0; i < 4; i++) {
        parts[i] = i;
        if (pthread_create(&threads[i], NULL, add_part, &parts[i]) != 0) {
            return 1;
        }
    }
    for (int i = 0; i < 4; i++) {
        pthread_join(threads[i], NULL);
    }
    printf("%ld\n", total);
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "pthread_create starts a thread, pthread_join waits for it; build with -pthread.",
    "Threads share variables. Two using one, with one writing, is a race.",
    "-fsanitize=thread finds races, also when the result was right.",
    "Put every use of a shared variable between lock and unlock.",
  ],
  recapPt: [
    "pthread_create começa uma thread, pthread_join espera por ela; compila com -pthread.",
    "As threads partilham variáveis. Duas a usar uma, com uma a escrever, é uma corrida.",
    "-fsanitize=thread encontra corridas, mesmo quando o resultado saiu certo.",
    "Põe cada uso de uma variável partilhada entre lock e unlock.",
  ],
  remember: {
    questions: [
      { concept: "race condition", conceptPt: "condição de corrida", q: "Why can total++ in two threads lose a count?", qPt: "Porque pode total++ em duas threads perder uma contagem?", a: "It is read, add, write: both can read the same old value.", aPt: "É ler, somar, escrever: as duas podem ler o mesmo valor antigo." },
      { concept: "mutex", conceptPt: "mutex", q: "What does pthread_mutex_lock do when another thread has the lock?", qPt: "O que faz pthread_mutex_lock quando outra thread tem o lock?", a: "It waits until that thread unlocks it.", aPt: "Espera até essa thread o soltar." },
    ],
    example: {
      code: String.raw`#include <pthread.h>
#include <stdio.h>

static void *hello(void *data)
{
    printf("hello from a thread, %s\n", (char *)data);
    return NULL;
}

int main(void)
{
    pthread_t t;
    if (pthread_create(&t, NULL, hello, "ana") != 0) return 1;
    pthread_join(t, NULL);
    return 0;
}`,
      flags: ["-pthread"],
    },
    trap: "A race can give the right answer many times. That does not mean it is right.",
    trapPt: "Uma corrida pode dar a resposta certa muitas vezes. Isso não quer dizer que esteja certa.",
  },
};
