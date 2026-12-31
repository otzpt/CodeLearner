module.exports = {
  id: "linked-list",
  title: "Linked lists",
  titlePt: "Listas ligadas",
  screens: [
    [
      "In an array, putting a value at the start means moving all the others. A linked list avoids that. Each value sits in its own piece of memory, a node, together with a pointer to the next node. The last one points to NULL:",
      {
        code: String.raw`#include <stdio.h>

typedef struct Node {
    int value;
    struct Node *next;
} Node;

int main(void)
{
    Node c = {30, NULL};
    Node b = {20, &c};
    Node a = {10, &b};
    for (Node *n = &a; n != NULL; n = n->next) {
        printf("%d\n", n->value);
    }
    return 0;
}`,
      },
      "Inside the struct, the name Node does not exist yet, so it is written struct Node. n = n->next steps to the next node.",
    ],
    [
      "Normally each node comes from malloc. Adding at the front takes two steps: the new node points to the old first one, and then becomes the first:",
      {
        code: String.raw`#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int value; struct Node *next; } Node;

Node *add_front(Node *first, int value)
{
    Node *node = malloc(sizeof *node);
    if (node == NULL) return first;
    node->value = value;
    node->next = first;
    return node;
}

int main(void)
{
    Node *list = NULL;
    list = add_front(list, 1);
    list = add_front(list, 2);
    list = add_front(list, 3);
    printf("%d %d\n", list->value, list->next->value);
    while (list != NULL) {
        Node *next = list->next;
        free(list);
        list = next;
    }
    return 0;
}`,
      },
      "An empty list is just NULL. add_front gives back the new first node, and the caller must keep it.",
    ],
    [
      "Look at how it is freed: next is saved before free. The trap is the short version, which reads a node that has just been given back:",
      {
        code: String.raw`#include <stdlib.h>

typedef struct Node { int value; struct Node *next; } Node;

int main(void)
{
    Node *a = malloc(sizeof *a);
    Node *b = malloc(sizeof *b);
    if (a == NULL || b == NULL) return 1;
    a->next = b;
    b->next = NULL;
    for (Node *n = a; n != NULL; n = n->next) {
        free(n);
    }
    return 0;
}`,
        flags: ["-g", "-fsanitize=address", "-Wno-use-after-free"], needs: ["posix"],
        error: true,
      },
      "n = n->next runs after free(n). Without the sanitizer it often seems to work, until one day it does not.",
    ],
    [
      "Removing a node means making the one before it skip it. The first node has none before it, so it looks like a special case. A pointer to the pointer that leads to the node covers both:",
      {
        setup: String.raw`#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int value; struct Node *next; } Node;

Node *add_front(Node *first, int value)
{
    Node *node = malloc(sizeof *node);
    if (node == NULL) return first;
    node->value = value;
    node->next = first;
    return node;
}`,
        code: String.raw`void remove_value(Node **link, int value)
{
    while (*link != NULL) {
        Node *node = *link;
        if (node->value == value) {
            *link = node->next;
            free(node);
            return;
        }
        link = &node->next;
    }
}

int main(void)
{
    Node *list = add_front(add_front(NULL, 2), 1);
    remove_value(&list, 1);
    printf("%d\n", list->value);
    remove_value(&list, 2);
    printf("%d\n", list == NULL);
    return 0;
}`,
      },
      "link first points to list itself, then to the next of each node. *link = node->next changes whichever one it is.",
      { quiz: "What is slow in a linked list, compared to its strong side?", choices: ["adding at the front", "reaching the 500th value", "removing the first"], answer: 2, why: "There is no [500]: you have to walk through 499 nodes first." },
      { tip: "Save next before free. The end is NULL. Keep the pointer to the first node." },
    ],
    [
      {
        exercise: "sorted-list",
        task: 'Ask "How many? " and read that many numbers. Put each one in a linked list in its right place, so that the list is always sorted from small to big. Print the list on one line, with "->" between the values, then free it. Print "empty" if there are none.',
        expected: ["How many? {4}", "{30}", "{10}", "{20}", "{10}", "10->10->20->30"],
        also: [
          { expected: ["How many? {0}", "empty"], why: "The list is NULL from start to end.", whyPt: "A lista é NULL do princípio ao fim." },
          { expected: ["How many? {3}", "{1}", "{2}", "{3}", "1->2->3"], why: "Each value goes at the end.", whyPt: "Cada valor vai para o fim." },
          { expected: ["How many? {3}", "{-1}", "{-2}", "{-3}", "-3->-2->-1"], why: "Each value goes at the front.", whyPt: "Cada valor vai para a frente." },
        ],
        sanitize: true,
        hints: ["Use a Node **link that starts at &list. Move it on while *link is not NULL and (*link)->value is smaller than the new value.", "Then: node->next = *link; *link = node;"],
        solution: String.raw`#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int value;
    struct Node *next;
} Node;

int insert(Node **link, int value)
{
    Node *node = malloc(sizeof *node);
    if (node == NULL) {
        return 0;
    }
    while (*link != NULL && (*link)->value < value) {
        link = &(*link)->next;
    }
    node->value = value;
    node->next = *link;
    *link = node;
    return 1;
}

int main(void)
{
    Node *list = NULL;
    int count, value;
    printf("How many? ");
    scanf("%d", &count);
    for (int i = 0; i < count; i++) {
        if (scanf("%d", &value) != 1 || !insert(&list, value)) {
            break;
        }
    }
    if (list == NULL) {
        printf("empty\n");
    }
    while (list != NULL) {
        Node *next = list->next;
        printf(next != NULL ? "%d->" : "%d\n", list->value);
        free(list);
        list = next;
    }
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "A node holds a value and a pointer to the next node; NULL ends the list.",
    "Adding at the front is fast; reaching a value in the middle is slow.",
    "When freeing, save next before free(node).",
    "A Node ** that points to the link itself removes any node, the first too.",
  ],
  recapPt: [
    "Um nó tem um valor e um ponteiro para o nó seguinte; NULL acaba a lista.",
    "Juntar à frente é rápido; chegar a um valor do meio é lento.",
    "Ao libertar, guarda o next antes de free(node).",
    "Um Node ** que aponta para a própria ligação remove qualquer nó, até o primeiro.",
  ],
  remember: {
    questions: [
      { concept: "walking a list", conceptPt: "percorrer uma lista", q: "Write the for loop that visits every node of a list.", qPt: "Escreve o for que visita todos os nós de uma lista.", a: "for (Node *n = list; n != NULL; n = n->next)", aPt: "for (Node *n = list; n != NULL; n = n->next)" },
      { concept: "freeing a list", conceptPt: "libertar uma lista", q: "What must you do before free(node), when freeing a list?", qPt: "O que tens de fazer antes de free(node), ao libertar uma lista?", a: "Save node->next: you cannot read the node after free.", aPt: "Guardar node->next: não podes ler o nó depois do free." },
    ],
    example: {
      code: String.raw`#include <stdio.h>

typedef struct Node { int value; struct Node *next; } Node;

int main(void)
{
    Node b = {2, NULL};
    Node a = {1, &b};
    for (Node *n = &a; n != NULL; n = n->next) {
        printf("%d\n", n->value);
    }
    return 0;
}`,
    },
    trap: "for (...; n = n->next) free(n); reads a node after freeing it.",
    trapPt: "for (...; n = n->next) free(n); lê um nó depois de o libertar.",
  },
};
