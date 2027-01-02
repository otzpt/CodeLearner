#include <pthread.h>
#include <stdio.h>

static int total;                      // both threads use it
static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;

static void *add(void *data)
{
    int times = *(int *)data;
    for (int i = 0; i < times; i++) {
        pthread_mutex_lock(&lock);     // one thread at a time from here
        total++;
        pthread_mutex_unlock(&lock);   // to here
    }
    return NULL;
}

int main(void)
{
    pthread_t a, b;
    int times = 100000;

    if (pthread_create(&a, NULL, add, &times) != 0) return 1;
    if (pthread_create(&b, NULL, add, &times) != 0) return 1;
    pthread_join(a, NULL);             // waits for it to end
    pthread_join(b, NULL);
    printf("%d\n", total);             // without the lock: often less
    return 0;
}
// Build: cc -pthread main.c        Find races: cc -g -fsanitize=thread main.c
