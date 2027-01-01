module.exports = {
  id: "kernel-style",
  title: "Towards the kernel: its C and its habits",
  titlePt: "A caminho do kernel: o seu C e os seus hábitos",
  needs: ["posix"],
  screens: [
    [
      "The Linux kernel is written in C, but it looks strange at first. This lesson and the next show the habits that appear in almost every file, in ordinary programs that you can run. The kernel has no printf, no malloc and no main: it has printk, kmalloc, and functions that are called when something happens.",
      "The first habit: a function gives 0 when it worked, and a negative error number when it did not. The numbers are the ones in errno.h:",
      {
        code: String.raw`#include <errno.h>
#include <stdio.h>
#include <string.h>

static int set_speed(int *speed, int value)
{
	if (value < 0 || value > 100)
		return -EINVAL;
	*speed = value;
	return 0;
}

int main(void)
{
	int speed = 0;
	int err = set_speed(&speed, 500);

	if (err)
		printf("failed: %s\n", strerror(-err));
	printf("speed %d\n", speed);
	return 0;
}`,
      },
      "Notice the look too: one tab per level, 8 wide; { on its own line only for functions; no { } around a single line. It is written down in the kernel's coding-style document, and patches that ignore it are sent back.",
    ],
    [
      "A function that takes three things must give back exactly those it took, if it fails halfway. The kernel does it with goto, and labels in the reverse order. This is the one place where goto is the clear way:",
      {
        code: String.raw`#include <errno.h>
#include <stdio.h>
#include <stdlib.h>

static int start(int fail)
{
	int err = -ENOMEM;
	char *name, *buffer;

	name = malloc(16);
	if (!name)
		goto out;
	buffer = malloc(64);
	if (!buffer)
		goto free_name;
	if (fail) {
		err = -EIO;
		goto free_buffer;
	}
	err = 0;
	printf("started\n");

free_buffer:
	free(buffer);
free_name:
	free(name);
out:
	return err;
}

int main(void)
{
	printf("%d\n", start(0));
	printf("%d\n", start(1) == -EIO);
	return 0;
}`,
        flags: ["-g", "-fsanitize=address"],
      },
      "Here the memory is only needed inside start, so the good way out goes through the labels as well. A function that keeps what it took has a return 0 before the first label. !name is the same as name == NULL.",
    ],
    [
      "The kernel uses extras that GCC and Clang add to C, the GNU extensions. typeof(x) is the type of x. And ({ ... }) is a block that has a value, that of its last line. Together they make a macro without the trap of lesson 20:",
      {
        code: String.raw`#include <stdio.h>

#define bigger(a, b) ({			\
	typeof(a) _a = (a);		\
	typeof(b) _b = (b);		\
	_a > _b ? _a : _b;		\
})

int main(void)
{
	int i = 5;
	int result = bigger(i++, 3);

	printf("%d, i is %d\n", result, i);
	return 0;
}`,
      },
      "i++ happened once. A \\ at the end of a line joins it to the next, since a macro is one line.",
    ],
    [
      "Attributes tell the compiler something about a type or a function. packed removes the unused bytes between members, for data whose layout is fixed by hardware or by a file:",
      {
        code: String.raw`#include <stdint.h>
#include <stdio.h>

struct loose {
	uint8_t kind;
	uint32_t size;
};

struct tight {
	uint8_t kind;
	uint32_t size;
} __attribute__((packed));

int main(void)
{
	printf("%zu %zu\n", sizeof(struct loose), sizeof(struct tight));
	return 0;
}`,
      },
      "The kernel writes it as __packed. Others you will see: __init (memory that can be thrown away after starting), and likely(x) and unlikely(x), which say what an if usually does.",
      { quiz: "What does return -EINVAL; mean in kernel code?", choices: ["the answer is a negative number", "it failed: a value was not valid", "it worked"], answer: 2, why: "0 is success; a negative errno number is the reason it failed." },
      { tip: "0 or -ERROR. Undo in reverse order with goto. Tabs of 8." },
    ],
    [
      "This is what a module looks like, code that is loaded into a running kernel. The course only shows it: building it needs the kernel's headers, and loading it needs root. A mistake there can stop the whole machine, so use a virtual machine.",
      {
        code: String.raw`#include <linux/init.h>
#include <linux/module.h>

static int __init hello_init(void)
{
	pr_info("hello\n");
	return 0;
}

static void __exit hello_exit(void)
{
	pr_info("bye\n");
}

module_init(hello_init);
module_exit(hello_exit);
MODULE_LICENSE("GPL");`,
        run: false,
      },
      "There is no main: hello_init runs when it is loaded, and 0 says that it worked.",
    ],
    [
      {
        exercise: "undo",
        task: "The file has three pairs, take_x and give_back_x, for a, b and c. Write int setup(int fail_at) in the kernel's way: take a, b and c in order. If one fails, give back only those already taken, in reverse order, and return its error. If all work, return 0 and keep them. Do not change main.",
        expected: ["+a +b +c = 0", "= -5", "+a -a = -5", "+a +b -b -a = -5"],
        sanitize: true,
        starter: String.raw`#include <errno.h>
#include <stdio.h>

static int take(char name, int fail)
{
	if (fail)
		return -EIO;
	printf("+%c ", name);
	return 0;
}

static void give_back(char name)
{
	printf("-%c ", name);
}

/* take('a', fail_at == 1), then 'b' with 2 and 'c' with 3 */
static int setup(int fail_at)
{
	(void)fail_at;
	(void)take;
	(void)give_back;
	return 0;
}

int main(void)
{
	for (int fail_at = 0; fail_at <= 3; fail_at++) {
		int err = setup(fail_at);

		printf("= %d\n", err);
	}
	return 0;
}`,
        hints: ["Two labels are enough: when a fails there is nothing to give back."],
        solution: String.raw`#include <errno.h>
#include <stdio.h>

static int take(char name, int fail)
{
	if (fail)
		return -EIO;
	printf("+%c ", name);
	return 0;
}

static void give_back(char name)
{
	printf("-%c ", name);
}

/* take('a', fail_at == 1), then 'b' with 2 and 'c' with 3 */
static int setup(int fail_at)
{
	int err;

	err = take('a', fail_at == 1);
	if (err)
		return err;
	err = take('b', fail_at == 2);
	if (err)
		goto give_back_a;
	err = take('c', fail_at == 3);
	if (err)
		goto give_back_b;
	return 0;

give_back_b:
	give_back('b');
give_back_a:
	give_back('a');
	return err;
}

int main(void)
{
	for (int fail_at = 0; fail_at <= 3; fail_at++) {
		int err = setup(fail_at);

		printf("= %d\n", err);
	}
	return 0;
}`,
      },
    ],
  ],
  recap: [
    "Kernel functions give 0 for success and a negative errno number for failure.",
    "goto with labels in reverse order gives back what was already taken.",
    "typeof and ({ ... }) are GNU extensions; they make safe macros.",
    "packed removes the unused bytes from a struct.",
  ],
  recapPt: [
    "As funções do kernel dão 0 se correu bem e um errno negativo se falhou.",
    "goto com etiquetas pela ordem inversa devolve o que já se tinha pedido.",
    "typeof e ({ ... }) são extensões GNU; fazem macros seguras.",
    "packed tira os bytes sem uso de uma struct.",
  ],
  remember: {
    questions: [
      { concept: "kernel error codes", conceptPt: "códigos de erro do kernel", q: "How does a kernel function say that there was no memory?", qPt: "Como diz uma função do kernel que não havia memória?", a: "return -ENOMEM;", aPt: "return -ENOMEM;" },
      { concept: "goto cleanup", conceptPt: "limpeza com goto", q: "In what order do the cleanup labels come?", qPt: "Por que ordem vêm as etiquetas de limpeza?", a: "The reverse of the order in which things were taken.", aPt: "A inversa da ordem em que as coisas foram pedidas." },
    ],
    example: {
      code: String.raw`#include <errno.h>
#include <stdio.h>

static int half(int n, int *out)
{
	if (n % 2)
		return -EINVAL;
	*out = n / 2;
	return 0;
}

int main(void)
{
	int out = 0;

	printf("%d\n", half(10, &out));
	printf("%d\n", out);
	printf("%d\n", half(7, &out) == -EINVAL);
	return 0;
}`,
    },
    trap: "A label too early or too late leaks something, or frees what was never taken.",
    trapPt: "Uma etiqueta no sítio errado deixa fugir algo, ou liberta o que nunca foi pedido.",
  },
};
