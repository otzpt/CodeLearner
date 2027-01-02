#include <stdio.h>
#include <string.h>

#define PLACES 8

typedef struct Entry {
    const char *name;
    int age;
    struct Entry *next;             // others that got the same place
} Entry;

// The same text always gives the same number.
unsigned int hash(const char *text)
{
    unsigned int h = 5381;
    for (; *text != '\0'; text++) {
        h = h * 33 + (unsigned char)*text;
    }
    return h;
}

Entry *find(Entry *table[], const char *name)
{
    Entry *e = table[hash(name) % PLACES];   // look in one place only
    while (e != NULL && strcmp(e->name, name) != 0) {
        e = e->next;
    }
    return e;                                // NULL: not there
}

int main(void)
{
    Entry *table[PLACES] = {0};
    Entry ana = {"ana", 17, NULL};

    unsigned int place = hash(ana.name) % PLACES;
    ana.next = table[place];                 // in front of who is there
    table[place] = &ana;

    printf("%d\n", find(table, "ana")->age);
    printf("%s\n", find(table, "rui") == NULL ? "no rui" : "rui");
    return 0;
}
