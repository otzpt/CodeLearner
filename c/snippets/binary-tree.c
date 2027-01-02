#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int value;
    struct Node *left, *right;      // smaller ones, bigger ones
} Node;

Node *add(Node *t, int value)
{
    if (t == NULL) {                // a free place: put it here
        Node *node = calloc(1, sizeof *node);   // calloc: all zeros
        if (node != NULL) node->value = value;
        return node;
    }
    if (value < t->value) t->left = add(t->left, value);
    else if (value > t->value) t->right = add(t->right, value);
    return t;
}

void print(const Node *t)
{
    if (t == NULL) return;
    print(t->left);                 // left, node, right: in order
    printf("%d\n", t->value);
    print(t->right);
}

void clear(Node *t)
{
    if (t == NULL) return;
    clear(t->left);                 // both sides before the node
    clear(t->right);
    free(t);
}

int main(void)
{
    Node *top = NULL;
    int values[] = {5, 1, 9};
    for (int i = 0; i < 3; i++) top = add(top, values[i]);
    print(top);
    clear(top);
    return 0;
}
