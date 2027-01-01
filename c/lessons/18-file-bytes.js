module.exports = {
  id: "file-bytes",
  title: "Files as bytes: fread, fwrite and fseek",
  titlePt: "Ficheiros em bytes: fread, fwrite e fseek",
  screens: [
    [
      "fprintf writes a number as text: 1000000 takes 7 characters. fwrite writes the bytes of the value as they are in memory. \"wb\" and \"rb\" open a file for bytes (on Windows, without the b some bytes would be changed):",
      {
        code: String.raw`#include <stdio.h>

int main(void)
{
    int scores[3] = {120, 95, 1000000};
    FILE *f = fopen("scores.bin", "wb");
    if (f == NULL) return 1;
    size_t written = fwrite(scores, sizeof(int), 3, f);
    fclose(f);
    printf("%d values\n", (int)written);
    return 0;
}`,
      },
      "fwrite takes the address, the size of one value, how many, and the file. It gives back how many it wrote; fewer means something failed, such as a full disk.",
    ],
    [
      "fread is the reverse. It gives back how many values it really read, which can be fewer than you asked for:",
      {
        code: String.raw`#include <stdio.h>

int main(void)
{
    int out[3] = {5, 6, 7};
    FILE *f = fopen("three.bin", "wb");
    if (f == NULL) return 1;
    fwrite(out, sizeof(int), 3, f);
    fclose(f);

    int in[10];
    f = fopen("three.bin", "rb");
    if (f == NULL) return 1;
    size_t count = fread(in, sizeof(int), 10, f);
    fclose(f);
    printf("asked for 10, got %d\n", (int)count);
    printf("last one: %d\n", in[count - 1]);
    return 0;
}`,
      },
      "Only the first count places of in have values. Using in[5] here would read something that was never stored.",
    ],
    [
      "A file has a position: where the next read or write happens. fseek moves it and ftell tells you where it is. Going to the end and asking the position gives the file's size:",
      {
        code: String.raw`#include <stdio.h>

int main(void)
{
    FILE *f = fopen("letters.txt", "wb+");
    if (f == NULL) return 1;
    fprintf(f, "abcdefghij");
    fseek(f, 0, SEEK_END);
    printf("size %ld\n", ftell(f));
    fseek(f, 3, SEEK_SET);
    printf("%c\n", fgetc(f));
    printf("position %ld\n", ftell(f));
    fclose(f);
    return 0;
}`,
      },
      "SEEK_SET counts from the start, SEEK_END from the end, SEEK_CUR from where you are. fgetc reads one character and moves on by one. \"wb+\" makes a new file that can also be read.",
    ],
    [
      "The trap: reading with while (!feof(f)). feof is only true after a read has already failed, so the loop runs once too often:",
      {
        code: String.raw`#include <stdio.h>

int main(void)
{
    int out[2] = {1, 2};
    FILE *f = fopen("two.bin", "wb+");
    if (f == NULL) return 1;
    fwrite(out, sizeof(int), 2, f);
    fseek(f, 0, SEEK_SET);
    int n = 0;
    int rounds = 0;
    while (!feof(f)) {
        fread(&n, sizeof(int), 1, f);
        rounds++;
    }
    fclose(f);
    printf("2 numbers, %d rounds\n", rounds);
    return 0;
}`,
      },
      "Let the read itself decide: while (fread(&n, sizeof(int), 1, f) == 1).",
      { quiz: "Which one is right for reading every int in a file?", choices: ["while (!feof(f))", "while (fread(&n, sizeof(int), 1, f) == 1)", "while (n != 0)"], answer: 2, why: "The loop goes on only while a value was really read." },
      { tip: "Check what fread gives back. That is the only count to trust." },
    ],
    [
      {
        exercise: "records",
        task: 'Make a struct Item with an int id and an int price. Write 1 50, 2 75, 3 20 and 4 90 to items.bin with fwrite. Then open it for reading, ask "Which? ", and use fseek to jump straight to that item and read only it. If there is no such item, print "not found".',
        expected: ["Which? {3}", "item 3 costs 20"],
        also: [
          { expected: ["Which? {1}", "item 1 costs 50"] },
          { expected: ["Which? {5}", "not found"], why: "fseek lets you go past the end; it is fread that then gives 0.", whyPt: "O fseek deixa ir para lá do fim; é o fread que depois dá 0." },
          { expected: ["Which? {0}", "not found"], why: "Item 0 would be before the start of the file.", whyPt: "O item 0 ficaria antes do início do ficheiro." },
        ],
        sanitize: true,
        hints: ["Item n starts at byte (n - 1) * sizeof(Item).", "Check n < 1 first. Then: fseek(f, (n - 1) * (long)sizeof(Item), SEEK_SET) and check that fread gives 1."],
        solution: String.raw`#include <stdio.h>

typedef struct {
    int id;
    int price;
} Item;

int main(void)
{
    Item items[] = {{1, 50}, {2, 75}, {3, 20}, {4, 90}};
    FILE *f = fopen("items.bin", "wb");
    if (f == NULL) return 1;
    fwrite(items, sizeof(Item), 4, f);
    fclose(f);

    int n;
    printf("Which? ");
    scanf("%d", &n);
    f = fopen("items.bin", "rb");
    if (f == NULL) return 1;
    Item item;
    if (n >= 1 &&
        fseek(f, (n - 1) * (long)sizeof(Item), SEEK_SET) == 0 &&
        fread(&item, sizeof(Item), 1, f) == 1) {
        printf("item %d costs %d\n", item.id, item.price);
    } else {
        printf("not found\n");
    }
    fclose(f);
    return 0;
}`,
      },
    ],
  ],
  recap: [
    'fwrite and fread copy bytes between memory and a file opened with "wb" or "rb".',
    "Both give back how many values they handled; check it.",
    "fseek moves the position in the file and ftell tells it.",
    "Do not loop on feof: loop while the read succeeds.",
  ],
  recapPt: [
    'fwrite e fread copiam bytes entre a memória e um ficheiro aberto com "wb" ou "rb".',
    "Os dois devolvem quantos valores trataram; verifica-o.",
    "fseek muda a posição no ficheiro e ftell diz qual é.",
    "Não repitas com feof: repete enquanto a leitura resultar.",
  ],
  remember: {
    questions: [
      { concept: "fread", conceptPt: "fread", q: "What does fread return?", qPt: "O que devolve o fread?", a: "How many values it really read, which can be fewer than asked.", aPt: "Quantos valores leu mesmo, que podem ser menos do que pediste." },
      { concept: "fseek", conceptPt: "fseek", q: "How do you find the size of an open file?", qPt: "Como descobres o tamanho de um ficheiro aberto?", a: "fseek(f, 0, SEEK_END), then ftell(f).", aPt: "fseek(f, 0, SEEK_END) e depois ftell(f)." },
    ],
    example: {
      code: String.raw`#include <stdio.h>

int main(void)
{
    int n = 7, back = 0;
    FILE *f = fopen("n.bin", "wb+");
    if (f == NULL) return 1;
    fwrite(&n, sizeof n, 1, f);
    fseek(f, 0, SEEK_SET);
    if (fread(&back, sizeof back, 1, f) == 1) {
        printf("%d\n", back);
    }
    fclose(f);
    return 0;
}`,
    },
    trap: "while (!feof(f)) runs once too often. Loop on what fread gives back.",
    trapPt: "while (!feof(f)) dá uma volta a mais. Repete com o que o fread devolve.",
  },
};
