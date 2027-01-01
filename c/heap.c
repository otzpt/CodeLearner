/*
 * Linked into a program that memory.py follows, with ld's --wrap: the
 * program's own calls to malloc and free come here first, and the blocks are
 * listed in codelearner_heap, where memory.py reads them. Calls made inside
 * the C library are not wrapped, so the list has only the program's blocks.
 */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* SIMPLIFICATION: the list is searched from the start and holds 256 blocks;
 * later ones are not shown. A diagram with more would not be readable. */
enum { MAX_BLOCKS = 256 };

/* Fixed-size members: memory.py reads this array as raw bytes. */
struct Block {
    unsigned long long address, size, in_use;
};

struct Block codelearner_heap[MAX_BLOCKS];

void *__real_malloc(size_t size);
void *__real_calloc(size_t count, size_t size);
void *__real_realloc(void *old, size_t size);
void __real_free(void *pointer);

/* All output appears at once, so each step shows what was printed so far. */
__attribute__((constructor)) static void show_output_at_once(void)
{
    setvbuf(stdout, NULL, _IONBF, 0);
}

static struct Block *find(void *pointer)
{
    for (int i = 0; i < MAX_BLOCKS && codelearner_heap[i].address != 0; i++) {
        if (codelearner_heap[i].address == (unsigned long long)pointer) {
            return &codelearner_heap[i];
        }
    }
    return NULL;
}

static void *add(void *pointer, size_t size)
{
    if (pointer == NULL) {
        return NULL;
    }
    struct Block *block = find(pointer);
    for (int i = 0; block == NULL && i < MAX_BLOCKS; i++) {
        if (codelearner_heap[i].address == 0) {
            block = &codelearner_heap[i];
        }
    }
    if (block != NULL) {
        *block = (struct Block){ (unsigned long long)pointer, size, 1 };
    }
    return pointer;
}

void *__wrap_malloc(size_t size)
{
    return add(__real_malloc(size), size);
}

void *__wrap_calloc(size_t count, size_t size)
{
    return add(__real_calloc(count, size), count * size);
}

void *__wrap_realloc(void *old, size_t size)
{
    struct Block *block = old != NULL ? find(old) : NULL;
    void *moved = __real_realloc(old, size);

    if (moved != NULL && block != NULL) {
        block->in_use = 0;
    }
    return add(moved, size);
}

char *__wrap_strdup(const char *text)
{
    size_t size = strlen(text) + 1;
    char *copy = __wrap_malloc(size);

    return copy != NULL ? memcpy(copy, text, size) : NULL;
}

void __wrap_free(void *pointer)
{
    struct Block *block = pointer != NULL ? find(pointer) : NULL;

    if (block != NULL) {
        block->in_use = 0;
    }
    __real_free(pointer);
}
