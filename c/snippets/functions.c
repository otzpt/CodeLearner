#include <stdio.h>

void greet(const char *name);  // declared here, written further down

// gives back an int, and takes an int
int twice(int n)
{
    n = n * 2;                 // n is a copy: the caller keeps its value
    return n;
}

int main(void)
{
    int x = 5;

    printf("%d\n", twice(x));  // 10
    printf("%d\n", x);         // still 5
    greet("Ana");
    return 0;
}

void greet(const char *name)   // void: gives nothing back
{
    printf("Hi, %s\n", name);
}
