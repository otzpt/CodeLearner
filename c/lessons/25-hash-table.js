module.exports = {
  id: "hash-table",
  title: "Hash tables: finding by name",
  titlePt: "Tabelas de hash: procurar pelo nome",
  screens: [
    [
      "To find a name in an array you may have to look at every one. A hash table goes almost straight to it. It turns the text into a number, the hash, and the number into a place in an array:",
      {
        code: String.raw`#include <stdio.h>

unsigned int hash(const char *text)
{
    unsigned int h = 5381;
    for (int i = 0; text[i] != '\0'; i++) {
        h = h * 33 + (unsigned char)text[i];
    }
    return h;
}

int main(void)
{
    printf("%u\n", hash("ana") % 8);
    printf("%u\n", hash("ines") % 8);
    printf("%u\n", hash("ana") % 8);
    return 0;
}`,
      },
      "The same text always gives the same number, so you look in the same place where you stored it. 5381 and 33 are a well-known choice that spreads names well.",
    ],
    [
      "The trap: two different names can land in the same place, a collision. It is not rare, and no hash avoids it. So each place holds a linked list, and you compare the names in it:",
      {
        code: String.raw`#include <stdio.h>

unsigned int hash(const char *text)
{
    unsigned int h = 5381;
    for (int i = 0; text[i] != '\0'; i++) {
        h = h * 33 + (unsigned char)text[i];
    }
    return h;
}

int main(void)
{
    const char *names[] = {"ana", "ines", "eva", "joao", "marta"};
    int used[4] = {0};
    for (int i = 0; i < 5; i++) {
        used[hash(names[i]) % 4]++;
    }
    for (int i = 0; i < 4; i++) {
        printf("place %d: %d names\n", i, used[i]);
    }
    return 0;
}`,
      },
      "Five names in four places: at least two must share.",
    ],
    [
      "The whole table: an array of lists. find walks one short list. put changes the value if the name is there, and adds a node if not:",
      {
        setup: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

unsigned int hash(const char *text)
{
    unsigned int h = 5381;
    for (int i = 0; text[i] != '\0'; i++) {
        h = h * 33 + (unsigned char)text[i];
    }
    return h;
}`,
        code: String.raw`#define PLACES 64

typedef struct Entry {
    char key[32];
    int value;
    struct Entry *next;
} Entry;

Entry *find(Entry *table[], const char *key)
{
    Entry *e = table[hash(key) % PLACES];
    while (e != NULL && strcmp(e->key, key) != 0) {
        e = e->next;
    }
    return e;
}

int put(Entry *table[], const char *key, int value)
{
    Entry *e = find(table, key);
    if (e == NULL) {
        e = malloc(sizeof *e);
        if (e == NULL) return 0;
        snprintf(e->key, sizeof e->key, "%s", key);
        unsigned int place = hash(key) % PLACES;
        e->next = table[place];
        table[place] = e;
    }
    e->value = value;
    return 1;
}

int main(void)
{
    Entry *table[PLACES] = {NULL};
    put(table, "ana", 25);
    put(table, "rui", 30);
    put(table, "ana", 26);
    printf("%d\n", find(table, "ana")->value);
    printf("%d\n", find(table, "eva") == NULL);
    free(find(table, "ana"));
    free(find(table, "rui"));
    return 0;
}`,
      },
      "main frees the two entries it made; the exercise frees a whole table with a loop.",
    ],
    [
      "How fast is it? With few names per place, a search looks at one or two, however many names there are in total. When the table gets full, the lists get long and it slows down. Real tables then make a bigger array and put everything in again.",
      "What it does not give you is order: walking the table gives the names in a jumbled order. If you need them sorted, collect them and use qsort.",
      { quiz: "Two names have the same hash. What does a correct table do?", choices: ["replaces the first", "keeps both and compares the names", "stops with an error"], answer: 2, why: "The hash says where to look; strcmp says whether it is the right name." },
      { tip: "The hash finds the place, strcmp confirms the name. A table has no order." },
    ],
    [
      {
        exercise: "count-words",
        task: "Read words until the word \"end\", and count how often each one appears, with a hash table. Then read one more word and print how many times it appeared. Free the whole table before the program ends.",
        expected: ["{red}", "{blue}", "{red}", "{end}", "{red}", "red: 2"],
        also: [
          { expected: ["{red}", "{end}", "{green}", "green: 0"], why: "This word was never added, so find gives NULL.", whyPt: "Esta palavra nunca foi posta, por isso find dá NULL." },
          { expected: ["{end}", "{x}", "x: 0"], why: "The table is empty.", whyPt: "A tabela está vazia." },
          { expected: ["{Ab}", "{BA}", "{Ab}", "{end}", "{BA}", "BA: 1"], why: "Ab and BA have the same hash in this lesson. Compare the names too.", whyPt: "Ab e BA têm aqui o mesmo hash. Compara também os nomes." },
        ],
        sanitize: true,
        hints: ["find(table, word): if it is there, add 1 to its value; if not, put(table, word, 1).", "To free: for each place, walk its list, saving next before free."],
        solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define PLACES 64

typedef struct Entry {
    char key[32];
    int value;
    struct Entry *next;
} Entry;

unsigned int hash(const char *text)
{
    unsigned int h = 5381;
    for (int i = 0; text[i] != '\0'; i++) {
        h = h * 33 + (unsigned char)text[i];
    }
    return h;
}

Entry *find(Entry *table[], const char *key)
{
    Entry *e = table[hash(key) % PLACES];
    while (e != NULL && strcmp(e->key, key) != 0) {
        e = e->next;
    }
    return e;
}

int put(Entry *table[], const char *key, int value)
{
    Entry *e = find(table, key);
    if (e == NULL) {
        e = malloc(sizeof *e);
        if (e == NULL) return 0;
        snprintf(e->key, sizeof e->key, "%s", key);
        unsigned int place = hash(key) % PLACES;
        e->next = table[place];
        table[place] = e;
    }
    e->value = value;
    return 1;
}

int main(void)
{
    Entry *table[PLACES] = {NULL};
    char word[32];
    while (scanf("%31s", word) == 1 && strcmp(word, "end") != 0) {
        Entry *e = find(table, word);
        if (!put(table, word, e == NULL ? 1 : e->value + 1)) {
            return 1;
        }
    }
    if (scanf("%31s", word) == 1) {
        Entry *e = find(table, word);
        printf("%s: %d\n", word, e == NULL ? 0 : e->value);
    }
    for (int i = 0; i < PLACES; i++) {
        while (table[i] != NULL) {
            Entry *next = table[i]->next;
            free(table[i]);
            table[i] = next;
        }
    }
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "hash(text) % places gives the place where a name is stored and looked for.",
    "Different names can share a place, so each place holds a list.",
    "strcmp decides whether it is the right name; the hash alone does not.",
    "Searching stays fast while the lists are short. There is no order.",
  ],
  recapPt: [
    "hash(texto) % lugares dá o lugar onde um nome se guarda e se procura.",
    "Nomes diferentes podem partilhar um lugar, por isso cada lugar tem uma lista.",
    "É o strcmp que decide se é o nome certo; o hash sozinho não.",
    "Procurar é rápido enquanto as listas são curtas. Não há ordem.",
  ],
  remember: {
    questions: [
      { concept: "collisions", conceptPt: "colisões", q: "What is a collision in a hash table?", qPt: "O que é uma colisão numa tabela de hash?", a: "Two different keys that land in the same place.", aPt: "Duas chaves diferentes que calham no mesmo lugar." },
      { concept: "hash lookup", conceptPt: "procurar com hash", q: "After finding the right place, why do you still need strcmp?", qPt: "Depois de encontrar o lugar certo, porque ainda precisas do strcmp?", a: "Other names can be in the same place.", aPt: "Pode haver outros nomes no mesmo lugar." },
    ],
    example: {
      code: String.raw`#include <stdio.h>

int main(void)
{
    const char *text = "ana";
    unsigned int h = 5381;
    for (int i = 0; text[i] != '\0'; i++) {
        h = h * 33 + (unsigned char)text[i];
    }
    printf("place %u of 64\n", h % 64);
    return 0;
}`,
    },
    trap: "Two names can have the same hash. Always compare the names too.",
    trapPt: "Dois nomes podem ter o mesmo hash. Compara sempre os nomes.",
  },
};
