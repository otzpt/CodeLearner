#include <errno.h>
#include <stdio.h>
#include <stdlib.h>

/* Kernel habits: tabs, 0 for success, a negative errno for failure. */
static int setup(size_t size, int fail)
{
	int err = 0;
	char *a, *b;

	a = malloc(size);
	if (!a)
		return -ENOMEM;

	b = malloc(size);
	if (!b) {
		err = -ENOMEM;
		goto free_a;
	}

	if (fail)
		err = -EINVAL;

	free(b);
free_a:				/* undo in the reverse order */
	free(a);
	return err;
}

/* packed: no unused bytes between the members */
struct __attribute__((packed)) header {
	char kind;
	int size;
};

int main(void)
{
	printf("%d\n", setup(16, 0));
	printf("%d\n", setup(16, 1) == -EINVAL);
	printf("%zu bytes\n", sizeof(struct header));
	return 0;
}
