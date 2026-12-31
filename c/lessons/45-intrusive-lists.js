const LIST = String.raw`#include <stddef.h>
#include <stdio.h>

struct list_head {
	struct list_head *next, *prev;
};

#define container_of(ptr, type, member) \
	((type *)((char *)(ptr) - offsetof(type, member)))

static void list_init(struct list_head *head)
{
	head->next = head;
	head->prev = head;
}

static void list_add_tail(struct list_head *new, struct list_head *head)
{
	new->prev = head->prev;
	new->next = head;
	head->prev->next = new;
	head->prev = new;
}

static void list_del(struct list_head *entry)
{
	entry->prev->next = entry->next;
	entry->next->prev = entry->prev;
}`;

const TASK = String.raw`struct task {
	int pid;
	const char *name;
	struct list_head node;
};`;

module.exports = {
  id: "intrusive-lists",
  title: "The kernel's lists: the link inside",
  titlePt: "As listas do kernel: a ligação por dentro",
  needs: ["posix"],
  screens: [
    [
      "In lesson 24, the node held the value. The kernel does the reverse: the value holds the node. A struct that wants to be in a list has a small member with only the links. One set of list functions then works for every type, and joining a list needs no malloc:",
      { code: TASK, run: false },
      "The links point to the node member of the next task, not to its start. So how do you get from the node back to the task?",
      "offsetof(type, member), from stddef.h, is how many bytes there are from the start of a struct to a member:",
    ],
    [
      {
        code: String.raw`#include <stddef.h>
#include <stdio.h>

struct pair {
	int first;
	int second;
};

int main(void)
{
	struct pair p = {10, 20};
	int *inside = &p.second;
	char *start = (char *)inside - offsetof(struct pair, second);
	struct pair *back = (struct pair *)start;

	printf("%zu\n", offsetof(struct pair, second));
	printf("%d\n", back->first);
	return 0;
}`,
      },
      "Take the address of the member, go back that many bytes, and you are at the start of the struct. char * is used because it counts in single bytes. The kernel has this as a macro, container_of(pointer, type, member).",
      { quiz: "What does container_of need to know?", choices: ["the size of the list", "the type and which member the pointer points to", "the pid"], answer: 2, why: "From those two, offsetof gives the distance back to the start." },
    ],
    [
      "The list is a circle: the last points back to the head, which is a list_head on its own, with no task around it. An empty list points to itself. So adding and removing never meet a NULL and have no special cases:",
      { code: LIST, run: false },
      "Read list_del slowly: the one before now skips to the one after, and the one after points back. It does not need to know the head, or which list it is in.",
    ],
    [
      "Everything together. Walking the list goes from node to node, and container_of gives the task around each:",
      {
        setup: LIST,
        setupLabel: "(the list functions go here)",
        code: TASK + String.raw`

int main(void)
{
	struct list_head tasks;
	struct task a = {.pid = 1, .name = "init"};
	struct task b = {.pid = 42, .name = "shell"};
	struct task c = {.pid = 77, .name = "editor"};

	list_init(&tasks);
	list_add_tail(&a.node, &tasks);
	list_add_tail(&b.node, &tasks);
	list_add_tail(&c.node, &tasks);
	list_del(&b.node);

	struct list_head *pos;

	for (pos = tasks.next; pos != &tasks; pos = pos->next) {
		struct task *t = container_of(pos, struct task, node);

		printf("%d %s\n", t->pid, t->name);
	}
	return 0;
}`,
      },
      "{.pid = 1, .name = \"init\"} fills the members by name; those not named are 0. The trap: calling container_of on the head itself. There is no task around it, so you get an address of nothing. The loop stops at &tasks, before that happens. And when removing while walking, save pos->next first.",
      { tip: "The struct holds the link. container_of goes from the link back to the struct." },
    ],
    [
      {
        exercise: "two-lists",
        task: "One struct can be in several lists at once, with one link for each. Give struct task an int priority and two links: all, for every task, and ready, for those that can run. Add 1 init 5, 2 shell 1, 3 editor 9 and 4 music 1 to both lists. Take 3 out of ready only. Print the pids of both lists, then keep taking the ready task with the lowest priority number (the first one, if equal) out of ready until it is empty, printing the pids.",
        expected: ["all: 1 2 3 4", "ready: 1 2 4", "run: 2 4 1"],
        sanitize: true,
        starter: LIST + String.raw`

int main(void)
{
	(void)list_init;
	(void)list_add_tail;
	(void)list_del;
	// your code here
	return 0;
}`,
        hints: ["container_of(pos, struct task, ready) for one list and container_of(pos, struct task, all) for the other. With the wrong member, you land in the wrong place."],
        solution: LIST + String.raw`

struct task {
	int pid;
	const char *name;
	int priority;
	struct list_head all;
	struct list_head ready;
};

static struct task *lowest(struct list_head *ready)
{
	struct task *best = NULL;
	struct list_head *pos;

	for (pos = ready->next; pos != ready; pos = pos->next) {
		struct task *t = container_of(pos, struct task, ready);

		if (!best || t->priority < best->priority)
			best = t;
	}
	return best;
}

int main(void)
{
	struct list_head all, ready, *pos;
	struct task *t;
	struct task tasks[] = {
		{.pid = 1, .name = "init", .priority = 5},
		{.pid = 2, .name = "shell", .priority = 1},
		{.pid = 3, .name = "editor", .priority = 9},
		{.pid = 4, .name = "music", .priority = 1},
	};

	list_init(&all);
	list_init(&ready);
	for (int i = 0; i < 4; i++) {
		list_add_tail(&tasks[i].all, &all);
		list_add_tail(&tasks[i].ready, &ready);
	}
	list_del(&tasks[2].ready);

	printf("all:");
	for (pos = all.next; pos != &all; pos = pos->next)
		printf(" %d", container_of(pos, struct task, all)->pid);
	printf("\nready:");
	for (pos = ready.next; pos != &ready; pos = pos->next)
		printf(" %d", container_of(pos, struct task, ready)->pid);
	printf("\nrun:");
	while ((t = lowest(&ready))) {
		list_del(&t->ready);
		printf(" %d", t->pid);
	}
	printf("\n");
	return 0;
}`,
      },
    ],
    [
      "You can now read real kernel code. Good places to start, in the source at kernel.org:",
      "include/linux/list.h        the lists of this lesson\ninclude/linux/bits.h        BIT(n), from lesson 19\nlib/string.c                strlen, memcpy and others\nDocumentation/process/coding-style.rst",
      "Use the way of lesson 31: types first, then one path all the way. When a macro stops you, look for its #define, and write what it becomes on paper.",
    ],
  ],
  recap: [
    "An intrusive list has its links inside the struct, as a member.",
    "container_of(pointer, type, member) goes from the member to the struct.",
    "The list is a circle with a head, so there are no special cases.",
    "One struct can be in several lists, with one link member for each.",
  ],
  recapPt: [
    "Uma lista intrusiva tem as ligações dentro da struct, como membro.",
    "container_of(ponteiro, tipo, membro) vai do membro até à struct.",
    "A lista é um círculo com uma cabeça, por isso não há casos especiais.",
    "Uma struct pode estar em várias listas, com um membro de ligação para cada uma.",
  ],
  remember: {
    questions: [
      { concept: "container_of", conceptPt: "container_of", q: "What does container_of do?", qPt: "O que faz container_of?", a: "From the address of a member, it gives the address of the struct around it.", aPt: "A partir do endereço de um membro, dá o endereço da struct à volta." },
      { concept: "circular lists", conceptPt: "listas circulares", q: "How do you know that a kernel list is empty?", qPt: "Como sabes que uma lista do kernel está vazia?", a: "The head points to itself: head->next == head.", aPt: "A cabeça aponta para si própria: head->next == head." },
    ],
    example: {
      code: String.raw`#include <stddef.h>
#include <stdio.h>

struct box { char label; int weight; };

int main(void)
{
	struct box b = {'x', 12};
	int *w = &b.weight;
	struct box *back = (struct box *)((char *)w - offsetof(struct box, weight));

	printf("%c\n", back->label);
	return 0;
}`,
    },
    trap: "Never use container_of on the head: there is no struct around it.",
    trapPt: "Nunca uses container_of na cabeça: não há struct à volta dela.",
  },
};
