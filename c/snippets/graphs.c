#include <stdio.h>

#define N 4

// links[a][b] is 1 when you can go from a to b:  0 - 1 - 2 - 3, and 0 - 2
static const int links[N][N] = {
    {0, 1, 1, 0}, {1, 0, 1, 0}, {1, 1, 0, 1}, {0, 0, 1, 0},
};

// Depth first: goes as far as it can, then comes back.
void explore(int at, int visited[])
{
    visited[at] = 1;                        // or a circle never ends
    printf("%d ", at);
    for (int b = 0; b < N; b++) {
        if (links[at][b] && !visited[b]) explore(b, visited);
    }
}

// Breadth first: near ones first, so it finds the fewest steps.
int steps(int from, int to)
{
    int queue[N], front = 0, back = 0, distance[N];
    for (int i = 0; i < N; i++) distance[i] = -1;       // not seen yet
    distance[from] = 0;
    queue[back++] = from;
    while (front < back) {
        int at = queue[front++];
        for (int b = 0; b < N; b++) {
            if (links[at][b] && distance[b] == -1) {
                distance[b] = distance[at] + 1;
                queue[back++] = b;
            }
        }
    }
    return distance[to];
}

int main(void)
{
    int visited[N] = {0};
    explore(0, visited);
    printf("\nfrom 0 to 3: %d steps\n", steps(0, 3));
    return 0;
}
