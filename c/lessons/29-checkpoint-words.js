module.exports = {
  id: "checkpoint-words",
  title: "Checkpoint: the most used words",
  titlePt: "Ponto de controlo: as palavras mais usadas",
  screens: [
    [
      "A checkpoint is one bigger program with nothing new in it. It uses text (15), qsort (17), a list or table that grows (23 to 25) and files (12).",
      "The task says what the program must do. How is up to you. Decide on paper first: what do you store for each word, and what happens when a word comes again?",
      "Build it in pieces and run it after each one:",
      "1. Read the words and print them, one per line.\n2. Clean each word: letters only, all small.\n3. Count them.\n4. Sort, then print the first few.",
      "tolower and isalpha, from ctype.h, work on one character. Give them an unsigned char, because a char can be negative:",
      {
        code: String.raw`#include <ctype.h>
#include <stdio.h>

int main(void)
{
    char word[] = "Hello,";
    int used = 0;
    for (int i = 0; word[i] != '\0'; i++) {
        unsigned char c = (unsigned char)word[i];
        if (isalpha(c)) {
            word[used++] = (char)tolower(c);
        }
    }
    word[used] = '\0';
    printf("%s\n", word);
    return 0;
}`,
      },
    ],
    [
      {
        exercise: "words",
        task: "Read words until there are no more (scanf stops giving 1). Keep only letters, in small letters; skip a word that has none left. Print the 3 most used words with their counts, most used first, and by alphabet when equal. If there are fewer than 3, print what there is. Do not set a limit on how many different words there can be. A word is up to 49 letters.",
        expected: ["{The cat saw the dog.}", "{The dog saw a bird!}", "the 3", "dog 2", "saw 2"],
        also: [
          { expected: ["{one two, ONE}", "one 2", "two 1"], why: "Only two different words.", whyPt: "Só duas palavras diferentes." },
          { expected: ["{123 !!! ...}"], why: "No word has any letters, so nothing is printed.", whyPt: "Nenhuma palavra tem letras, por isso não se mostra nada." },
          { expected: ["{" + "abcdefghijklmnopqrstuvwxyz".split("").map((c) => c + " " + c + "b").join(" ") + " z}", "z 2", "a 1", "ab 1"], why: "Here there are 52 different words.", whyPt: "Aqui há 52 palavras diferentes." },
        ],
        sanitize: true,
        hints: ["An array of struct { char text[50]; int count; } that doubles with realloc is enough. A hash table is faster for long texts."],
        solution: String.raw`#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct {
    char text[50];
    int count;
} Word;

void clean(char *word)
{
    int used = 0;
    for (int i = 0; word[i] != '\0'; i++) {
        unsigned char c = (unsigned char)word[i];
        if (isalpha(c)) {
            word[used++] = (char)tolower(c);
        }
    }
    word[used] = '\0';
}

int by_count(const void *a, const void *b)
{
    const Word *p = a;
    const Word *q = b;
    if (p->count != q->count) {
        return p->count > q->count ? -1 : 1;
    }
    return strcmp(p->text, q->text);
}

int main(void)
{
    Word *words = NULL;
    size_t count = 0, room = 0;
    char word[50];
    while (scanf("%49s", word) == 1) {
        clean(word);
        if (word[0] == '\0') {
            continue;
        }
        size_t i = 0;
        while (i < count && strcmp(words[i].text, word) != 0) {
            i++;
        }
        if (i == count) {
            if (count == room) {
                room = room == 0 ? 16 : room * 2;
                Word *bigger = realloc(words, room * sizeof *bigger);
                if (bigger == NULL) {
                    free(words);
                    return 1;
                }
                words = bigger;
            }
            strcpy(words[count].text, word);
            words[count].count = 0;
            count++;
        }
        words[i].count++;
    }
    if (count > 0) {
        qsort(words, count, sizeof words[0], by_count);
    }
    for (size_t i = 0; i < count && i < 3; i++) {
        printf("%s %d\n", words[i].text, words[i].count);
    }
    free(words);
    return 0;
}`,
      },
    ],
    [
      "When it passes, make it useful: read from a file whose name comes from the command line. main can take what was typed after the program's name:",
      {
        code: String.raw`#include <stdio.h>

int main(int argc, char *argv[])
{
    printf("%d\n", argc);
    for (int i = 1; i < argc; i++) {
        printf("%s\n", argv[i]);
    }
    return 0;
}`,
        run: false,
      },
      "argc is how many there are and argv holds the texts; argv[0] is the program's own name. ./program book.txt gives argc 2 and argv[1] \"book.txt\". Then use fscanf(f, ...) in place of scanf(...).",
    ],
  ],
  recap: [
    "Build a bigger program in pieces, and run it after each piece.",
    "isalpha and tolower (ctype.h) work on one unsigned char.",
    "Decide what to store before writing the loop that fills it.",
    "main(int argc, char *argv[]) gets what was typed after the program's name.",
  ],
  recapPt: [
    "Constrói um programa maior por partes, e corre-o depois de cada parte.",
    "isalpha e tolower (ctype.h) trabalham com um unsigned char.",
    "Decide o que guardar antes de escrever o ciclo que o preenche.",
    "main(int argc, char *argv[]) recebe o que foi escrito depois do nome do programa.",
  ],
  remember: {
    questions: [
      { concept: "argv", conceptPt: "argv", q: "In ./program book.txt, what are argc and argv[1]?", qPt: "Em ./program book.txt, o que são argc e argv[1]?", a: '2 and "book.txt". argv[0] is the program\'s name.', aPt: '2 e "book.txt". argv[0] é o nome do programa.' },
      { concept: "ctype.h", conceptPt: "ctype.h", q: "What do isalpha and tolower do?", qPt: "O que fazem isalpha e tolower?", a: "isalpha says whether a character is a letter; tolower gives its small form.", aPt: "isalpha diz se um caráter é uma letra; tolower dá a minúscula." },
    ],
    example: {
      code: String.raw`#include <ctype.h>
#include <stdio.h>

int main(void)
{
    printf("%d\n", isalpha('7') != 0);
    printf("%c\n", tolower('A'));
    return 0;
}`,
    },
    trap: "Give the ctype.h functions an unsigned char: a plain char can be negative.",
    trapPt: "Dá às funções do ctype.h um unsigned char: um char pode ser negativo.",
  },
};
