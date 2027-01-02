#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int value;
    struct Node *next;              // NULL in the last one
} Node;

Node *add_front(Node *list, int value)
{
    Node *node = malloc(sizeof *node);
    if (node == NULL) return list;
    node->value = value;
    node->next = list;              // the old first one comes after it
    return node;                    // this is the first one now
}

int main(void)
{
    Node *list = NULL;              // an empty list
    list = add_front(list, 2);
    list = add_front(list, 1);

    for (Node *n = list; n != NULL; n = n->next) {
        printf("%d\n", n->value);
    }

    while (list != NULL) {
        Node *next = list->next;    // save it: after free it is gone
        free(list);
        list = next;
    }
    return 0;
}
