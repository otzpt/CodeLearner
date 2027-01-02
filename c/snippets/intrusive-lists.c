#include <stddef.h>
#include <stdio.h>

struct link { struct link *next, *prev; };

/* From the address of a member to the struct it is in. */
#define container_of(ptr, type, member) \
	((type *)((char *)(ptr) - offsetof(type, member)))

struct task {
	int id;
	struct link in_list;		/* the link is inside the struct */
};

static void add(struct link *head, struct link *new)
{
	new->next = head->next;
	new->prev = head;
	head->next->prev = new;
	head->next = new;
}

int main(void)
{
	struct link head = {&head, &head};	/* empty: points to itself */
	struct task a = {.id = 1}, b = {.id = 2};

	add(&head, &a.in_list);
	add(&head, &b.in_list);

	/* a circle: stop when it is back at the head */
	for (struct link *l = head.next; l != &head; l = l->next)
		printf("task %d\n", container_of(l, struct task, in_list)->id);
	return 0;
}
