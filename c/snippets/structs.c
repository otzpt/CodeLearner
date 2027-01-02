#include <stdio.h>

typedef struct {
    char name[10];
    int grade;
} Student;                          // a new type, called Student

void raise(Student *s)
{
    s->grade++;                     // -> through a pointer: (*s).grade
}

int main(void)
{
    Student a = {"Ana", 17};

    a.grade = 18;                   // . when you have the struct itself
    raise(&a);
    printf("%s %d\n", a.name, a.grade);

    Student all[] = {{"Rui", 12}, {"Eva", 15}};    // a table of records
    for (int i = 0; i < 2; i++) {
        printf("%s %d\n", all[i].name, all[i].grade);
    }
    return 0;
}
