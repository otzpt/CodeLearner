module.exports = {
  id: "sorting-and-searching",
  title: "Sorting and searching",
  titlePt: "Ordenar e procurar",
  screens: [
    [
      "qsort sorts for you. Writing a sort yourself shows why some ways are fast and others slow. Insertion sort works like sorting cards in your hand: take the next one and slide it left past the bigger ones:",
      {
        code: String.raw`#include <stdio.h>

void insertion_sort(int a[], int count)
{
    for (int i = 1; i < count; i++) {
        int card = a[i];
        int place = i;
        while (place > 0 && a[place - 1] > card) {
            a[place] = a[place - 1];
            place--;
        }
        a[place] = card;
    }
}

int main(void)
{
    int a[] = {5, 2, 8, 1};
    insertion_sort(a, 4);
    printf("%d %d %d %d\n", a[0], a[1], a[2], a[3]);
    return 0;
}`,
      },
      "place > 0 must come before a[place - 1]: && stops at the first false, so a[-1] is never read.",
    ],
    [
      "Merge sort splits the array in two, sorts each half by calling itself, and then merges them, always taking the smaller of the two front values. This counts the comparisons of both:",
      {
        code: String.raw`#include <stdio.h>
#include <string.h>

long compared = 0;

void merge_sort(int a[], int spare[], int count)
{
    if (count < 2) return;
    int half = count / 2;
    merge_sort(a, spare, half);
    merge_sort(a + half, spare, count - half);
    int i = 0, j = half, k = 0;
    while (i < half && j < count) {
        compared++;
        spare[k++] = a[j] < a[i] ? a[j++] : a[i++];
    }
    while (i < half) spare[k++] = a[i++];
    while (j < count) spare[k++] = a[j++];
    memcpy(a, spare, count * sizeof a[0]);
}

int main(void)
{
    static int a[1000], spare[1000];
    long insertion = 0;
    for (int i = 0; i < 1000; i++) a[i] = 1000 - i;
    for (int i = 1; i < 1000; i++) insertion += i;
    merge_sort(a, spare, 1000);
    printf("sorted: %d ... %d\n", a[0], a[999]);
    printf("merge %ld, insertion %ld\n", compared, insertion);
    return 0;
}`,
      },
      "The numbers start in reverse order, the worst case for insertion sort: it compares each value with every one before it. a + half is the address of the second half. static in front of a variable inside a function keeps it for the whole program and off the stack, which is right for big arrays.",
    ],
    [
      "People write this growth as O(...), \"big O\". It says what happens to the work when the number of values, n, grows:",
      "O(1)        the same work, always: a[5]\nO(log n)    one more step when n doubles\nO(n)        twice the values, twice the work\nO(n log n)  merge sort, and good sorts in general\nO(n * n)    twice the values, four times the work",
      "Insertion sort is O(n * n) and merge sort O(n log n). For ten values, nobody notices. For a million, it is less than a second against minutes.",
      { quiz: "An O(n * n) sort takes 1 second for 10000 values. About how long for 100000?", choices: ["10 seconds", "100 seconds", "2 seconds"], answer: 2, why: "Ten times the values is 10 * 10 times the work." },
    ],
    [
      "In a sorted array, binary search looks at the middle and throws away half each time. A million values take about 20 steps:",
      {
        code: String.raw`#include <stdio.h>

int find(const int a[], int count, int wanted)
{
    int low = 0;
    int high = count - 1;
    while (low <= high) {
        int middle = low + (high - low) / 2;
        if (a[middle] == wanted) return middle;
        if (a[middle] < wanted) low = middle + 1;
        else high = middle - 1;
    }
    return -1;
}

int main(void)
{
    int a[] = {2, 5, 8, 12, 16, 23, 38};
    printf("%d\n", find(a, 7, 23));
    printf("%d\n", find(a, 7, 9));
    return 0;
}`,
      },
      "Three easy mistakes: low < high misses the last value; low = middle can loop forever; and (low + high) / 2 can be too big for an int in a huge array.",
      { tip: "Binary search only works on sorted values. On others it gives wrong answers, without any error." },
    ],
    [
      {
        exercise: "first-place",
        task: 'With int a[] = {1, 3, 3, 3, 7, 9}, ask "Find? " and print the first position of that number, using binary search: when you find it, do not stop, but keep looking on the left. Print "not found" if it is not there.',
        expected: ["Find? {3}", "position 1"],
        also: [
          { expected: ["Find? {9}", "position 5"], why: "This is the last value.", whyPt: "É o último valor." },
          { expected: ["Find? {1}", "position 0"] },
          { expected: ["Find? {4}", "not found"] },
          { expected: ["Find? {100}", "not found"], why: "It is bigger than all of them.", whyPt: "É maior do que todos." },
        ],
        sanitize: true,
        hints: ["Keep the answer in a variable that starts at -1.", "When a[middle] == wanted: found = middle; high = middle - 1;"],
        solution: String.raw`#include <stdio.h>

int main(void)
{
    int a[] = {1, 3, 3, 3, 7, 9};
    int low = 0;
    int high = 5;
    int found = -1;
    int wanted;
    printf("Find? ");
    scanf("%d", &wanted);
    while (low <= high) {
        int middle = low + (high - low) / 2;
        if (a[middle] < wanted) {
            low = middle + 1;
        } else {
            if (a[middle] == wanted) {
                found = middle;
            }
            high = middle - 1;
        }
    }
    if (found >= 0) {
        printf("position %d\n", found);
    } else {
        printf("not found\n");
    }
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "Insertion sort is short and fine for few values: O(n * n).",
    "Merge sort splits, sorts each half and merges: O(n log n).",
    "Binary search halves a sorted array each step: O(log n).",
    "Binary search on unsorted values gives wrong answers without an error.",
  ],
  recapPt: [
    "A ordenação por inserção é curta e serve para poucos valores: O(n * n).",
    "O merge sort divide, ordena cada metade e junta: O(n log n).",
    "A pesquisa binária corta um array ordenado ao meio em cada passo: O(log n).",
    "A pesquisa binária em valores não ordenados dá respostas erradas sem erro nenhum.",
  ],
  remember: {
    questions: [
      { concept: "binary search", conceptPt: "pesquisa binária", q: "What must be true of an array before you use binary search on it?", qPt: "O que tem de ser verdade num array antes de usares pesquisa binária?", a: "It must be sorted.", aPt: "Tem de estar ordenado." },
      { concept: "big O", conceptPt: "O grande", q: "The values double. What happens to the work of an O(n * n) sort?", qPt: "Os valores duplicam. O que acontece ao trabalho de uma ordenação O(n * n)?", a: "It becomes four times as much.", aPt: "Passa a quatro vezes mais." },
    ],
    example: {
      code: String.raw`#include <stdio.h>

int main(void)
{
    int steps = 0;
    for (int left = 1000000; left > 0; left /= 2) {
        steps++;
    }
    printf("%d steps for a million\n", steps);
    return 0;
}`,
    },
    trap: "while (low < high) misses the last value. Use <=.",
    trapPt: "while (low < high) falha o último valor. Usa <=.",
  },
};
