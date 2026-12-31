module.exports = {
  id: "binary-tree",
  title: "Binary search trees",
  titlePt: "Árvores binárias de pesquisa",
  screens: [
    [
      "In a binary search tree each node has two pointers. Everything smaller is on the left, everything bigger on the right:",
      "        50\n       /  \\\n     30    70\n    /  \\\n  20    40",
      "To find 40: it is less than 50, go left; more than 30, go right; there it is. Each step throws away one side. It needs recursion (lesson 22), because each side is a tree too.",
      { quiz: "Where would 60 go in this tree?", choices: ["right of 40", "left of 70", "right of 70"], answer: 2, why: "More than 50, so right; less than 70, so left of it." },
    ],
    [
      "insert goes down until it finds an empty place, NULL, and puts the node there. Printing left, then the node, then right gives the values in order:",
      {
        code: String.raw`#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int value;
    struct Node *left, *right;
} Node;

Node *insert(Node *tree, int value)
{
    if (tree == NULL) {
        Node *node = calloc(1, sizeof *node);
        if (node != NULL) node->value = value;
        return node;
    }
    if (value < tree->value) {
        tree->left = insert(tree->left, value);
    } else if (value > tree->value) {
        tree->right = insert(tree->right, value);
    }
    return tree;
}

void print(const Node *tree)
{
    if (tree == NULL) return;
    print(tree->left);
    printf("%d ", tree->value);
    print(tree->right);
}

int main(void)
{
    int values[] = {50, 30, 70, 20, 40, 30};
    Node *tree = NULL;
    for (int i = 0; i < 6; i++) tree = insert(tree, values[i]);
    print(tree);
    printf("\n");
    return 0;   /* the memory is never freed: next screen */
}`,
      },
      "calloc is malloc that also sets every byte to 0, so left and right start as NULL. A value that is already there is not added again.",
    ],
    [
      "To free a tree, free both sides before the node itself, or you lose the way to them. height counts the levels:",
      {
        setup: String.raw`#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int value; struct Node *left, *right; } Node;

Node *insert(Node *tree, int value)
{
    if (tree == NULL) {
        Node *node = calloc(1, sizeof *node);
        if (node != NULL) node->value = value;
        return node;
    }
    if (value < tree->value) tree->left = insert(tree->left, value);
    else if (value > tree->value) tree->right = insert(tree->right, value);
    return tree;
}`,
        code: String.raw`void free_tree(Node *tree)
{
    if (tree == NULL) return;
    free_tree(tree->left);
    free_tree(tree->right);
    free(tree);
}

int height(const Node *tree)
{
    if (tree == NULL) return 0;
    int l = height(tree->left), r = height(tree->right);
    return 1 + (l > r ? l : r);
}

int main(void)
{
    int mixed[] = {4, 2, 6, 1, 3, 5, 7};
    Node *a = NULL, *b = NULL;
    for (int i = 0; i < 7; i++) {
        a = insert(a, mixed[i]);
        b = insert(b, i + 1);
    }
    printf("mixed order: %d levels\n", height(a));
    printf("1 to 7: %d levels\n", height(b));
    free_tree(a);
    free_tree(b);
    return 0;
}`,
        flags: ["-g", "-fsanitize=address"],
      },
      "This is the trap. Values that arrive already sorted all go to the right, and the tree becomes a list: 7 levels for 7 values. Real programs use trees that rebalance themselves; a red-black tree is one.",
      { tip: "Smaller left, bigger right. Left, node, right is sorted order. Free the sides first." },
    ],
    [
      {
        exercise: "tree",
        task: 'Read whole numbers until 0 and put them in a binary search tree. Print them in order on one line with a space after each, then the smallest, the biggest and how many different ones there are. Free the tree. If there are none, print only "empty".',
        expected: ["{50}", "{20}", "{70}", "{20}", "{60}", "{0}", "20 50 60 70", "smallest 20", "biggest 70", "different 4"],
        also: [
          { expected: ["{0}", "empty"], why: "The tree is NULL, so there is no smallest.", whyPt: "A árvore é NULL, por isso não há menor." },
          { expected: ["{5}", "{0}", "5", "smallest 5", "biggest 5", "different 1"] },
          { expected: ["{-3}", "{-1}", "{-2}", "{0}", "-3 -2 -1", "smallest -3", "biggest -1", "different 3"], why: "All the numbers are negative.", whyPt: "Todos os números são negativos." },
        ],
        sanitize: true,
        hints: ["The smallest is all the way to the left; the biggest, all the way to the right.", "count(tree) is 0 for NULL, else 1 + count(left) + count(right)."],
        solution: String.raw`#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int value;
    struct Node *left, *right;
} Node;

Node *insert(Node *tree, int value)
{
    if (tree == NULL) {
        Node *node = calloc(1, sizeof *node);
        if (node != NULL) {
            node->value = value;
        }
        return node;
    }
    if (value < tree->value) {
        tree->left = insert(tree->left, value);
    } else if (value > tree->value) {
        tree->right = insert(tree->right, value);
    }
    return tree;
}

void print(const Node *tree)
{
    if (tree == NULL) return;
    print(tree->left);
    printf("%d ", tree->value);
    print(tree->right);
}

int count(const Node *tree)
{
    return tree == NULL ? 0 : 1 + count(tree->left) + count(tree->right);
}

void free_tree(Node *tree)
{
    if (tree == NULL) return;
    free_tree(tree->left);
    free_tree(tree->right);
    free(tree);
}

int main(void)
{
    Node *tree = NULL;
    int value;
    while (scanf("%d", &value) == 1 && value != 0) {
        tree = insert(tree, value);
    }
    if (tree == NULL) {
        printf("empty\n");
        return 0;
    }
    print(tree);
    printf("\n");
    const Node *n = tree;
    while (n->left != NULL) n = n->left;
    printf("smallest %d\n", n->value);
    n = tree;
    while (n->right != NULL) n = n->right;
    printf("biggest %d\n", n->value);
    printf("different %d\n", count(tree));
    free_tree(tree);
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "Each node has a left side with smaller values and a right side with bigger ones.",
    "Left, node, right visits the values in order.",
    "Free both sides before the node.",
    "Values that arrive sorted make a tree as deep as a list, and as slow.",
  ],
  recapPt: [
    "Cada nó tem à esquerda os valores menores e à direita os maiores.",
    "Esquerda, nó, direita visita os valores por ordem.",
    "Liberta os dois lados antes do nó.",
    "Valores que chegam já ordenados fazem uma árvore tão funda como uma lista, e tão lenta.",
  ],
  remember: {
    questions: [
      { concept: "tree order", conceptPt: "ordem numa árvore", q: "In what order do you visit a search tree to get sorted values?", qPt: "Por que ordem visitas uma árvore de pesquisa para teres os valores ordenados?", a: "Left side, the node, right side.", aPt: "Lado esquerdo, o nó, lado direito." },
      { concept: "unbalanced tree", conceptPt: "árvore desequilibrada", q: "What goes wrong when you insert 1, 2, 3, 4, 5 in that order?", qPt: "O que corre mal quando inseres 1, 2, 3, 4, 5 por esta ordem?", a: "Each goes to the right of the last: the tree is a list.", aPt: "Cada um vai para a direita do anterior: a árvore é uma lista." },
    ],
    example: {
      code: String.raw`#include <stdio.h>

typedef struct Node { int value; struct Node *left, *right; } Node;

void print(const Node *t)
{
    if (t == NULL) return;
    print(t->left);
    printf("%d\n", t->value);
    print(t->right);
}

int main(void)
{
    Node small = {1, NULL, NULL}, big = {9, NULL, NULL};
    Node top = {5, &small, &big};
    print(&top);
    return 0;
}`,
    },
    trap: "Free the two sides before the node, or you lose the way to them.",
    trapPt: "Liberta os dois lados antes do nó, ou perdes o caminho até eles.",
  },
};
