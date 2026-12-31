const MAP = String.raw`#include <stdio.h>

#define ROOMS 6

/* doors[a][b] is 1 when a door joins room a and room b */
static const int doors[ROOMS][ROOMS] = {
    {0, 1, 1, 0, 0, 0},
    {1, 0, 0, 1, 0, 0},
    {1, 0, 0, 1, 0, 0},
    {0, 1, 1, 0, 1, 0},
    {0, 0, 0, 1, 0, 0},
    {0, 0, 0, 0, 0, 0},
};`;

module.exports = {
  id: "graphs",
  title: "Finding a way: graphs, DFS and BFS",
  titlePt: "Encontrar um caminho: grafos, DFS e BFS",
  screens: [
    [
      "A graph is a set of things with links between some of them: rooms and doors, cities and roads, people and friends. The simplest way to keep one is a table: row a, column b says whether a and b are linked.",
      "    0 --- 1\n    |     |\n    2 --- 3 --- 4       5",
      {
        code: MAP + String.raw`

int main(void)
{
    printf("from room 3:");
    for (int b = 0; b < ROOMS; b++) {
        if (doors[3][b]) printf(" %d", b);
    }
    printf("\n");
    return 0;
}`,
      },
      "Room 5 has no doors. The next screens use this same map. const says the table never changes, and static in front of a name outside any function keeps it private to this file.",
    ],
    [
      "Depth-first search (DFS) goes as far as it can through one door, then comes back and tries the next. Recursion does the coming back. The trap: rooms go in circles, so mark each one you have visited, or it never ends:",
      {
        setup: MAP,
        setupLabel: "(the map from the first screen goes here)",
        code: String.raw`void explore(int room, int visited[])
{
    visited[room] = 1;
    printf("%d ", room);
    for (int b = 0; b < ROOMS; b++) {
        if (doors[room][b] && !visited[b]) {
            explore(b, visited);
        }
    }
}

int main(void)
{
    int visited[ROOMS] = {0};
    explore(0, visited);
    printf("\n5 visited: %d\n", visited[5]);
    return 0;
}`,
      },
      "It answers \"can I get there?\". Room 5 cannot be reached.",
    ],
    [
      "DFS finds a way, not the shortest one. Breadth-first search (BFS) does: first all rooms one door away, then all those two doors away, and so on. It uses a queue (lesson 23):",
      {
        setup: MAP,
        setupLabel: "(the map from the first screen goes here)",
        code: String.raw`int main(void)
{
    int distance[ROOMS];
    int queue[ROOMS];
    int front = 0, back = 0;
    for (int i = 0; i < ROOMS; i++) distance[i] = -1;

    distance[0] = 0;
    queue[back++] = 0;
    while (front < back) {
        int room = queue[front++];
        for (int b = 0; b < ROOMS; b++) {
            if (doors[room][b] && distance[b] == -1) {
                distance[b] = distance[room] + 1;
                queue[back++] = b;
            }
        }
    }
    for (int i = 0; i < ROOMS; i++) {
        printf("room %d: %d\n", i, distance[i]);
    }
    return 0;
}`,
      },
      "-1 means not reached yet, so distance is also the list of visited rooms. Each room enters the queue once at most, so ROOMS places are enough. (Useful in the exercise: continue, inside a loop, goes straight to its next round.)",
      { quiz: "You want the fewest doors from one room to another. Which one?", choices: ["DFS", "BFS", "either"], answer: 2, why: "BFS reaches rooms in order of distance, so the first time it gets there is the shortest." },
      { tip: "Mark as visited when you put a room in the queue, not when you take it out, or it can enter twice." },
    ],
    [
      {
        exercise: "maze",
        task: 'A maze is a graph too: each open square is linked to the ones above, below, left and right of it. The file has a 5 by 5 maze where # is a wall, S the start and E the end. Read the 5 lines and print the fewest steps from S to E, or "no way".',
        expected: ["{S.#..}", "{..#.E}", "{.#..#}", "{....#}", "{#..##}", "9 steps"],
        also: [
          { expected: ["{S#...}", "{##...}", "{.....}", "{.....}", "{....E}", "no way"], why: "The start is closed in.", whyPt: "O início está fechado." },
          { expected: ["{....S}", "{.....}", "{.....}", "{.....}", "{E....}", "8 steps"], why: "Start and end can be anywhere, also at the edges.", whyPt: "O início e o fim podem estar em qualquer sítio, também nas pontas." },
          { expected: ["{SE...}", "{.....}", "{.....}", "{.....}", "{.....}", "1 steps"] },
        ],
        sanitize: true,
        starter: String.raw`#include <stdio.h>

#define SIZE 5

int main(void)
{
    char maze[SIZE][SIZE + 1];
    for (int y = 0; y < SIZE; y++) {
        scanf("%5s", maze[y]);
    }
    // your code here
    return 0;
}`,
        hints: ["Number the squares: square = y * SIZE + x, then y = square / SIZE and x = square % SIZE. The queue holds 25 at most.", "The four directions: int dx[] = {1, -1, 0, 0}, dy[] = {0, 0, 1, -1}; check that x and y stay from 0 to 4 before looking at maze[y][x]."],
        solution: String.raw`#include <stdio.h>

#define SIZE 5

int main(void)
{
    char maze[SIZE][SIZE + 1];
    int distance[SIZE * SIZE];
    int queue[SIZE * SIZE];
    int front = 0, back = 0;
    int end = -1;
    for (int y = 0; y < SIZE; y++) {
        scanf("%5s", maze[y]);
        for (int x = 0; x < SIZE; x++) {
            int square = y * SIZE + x;
            distance[square] = -1;
            if (maze[y][x] == 'S') {
                distance[square] = 0;
                queue[back++] = square;
            } else if (maze[y][x] == 'E') {
                end = square;
            }
        }
    }
    int dx[] = {1, -1, 0, 0};
    int dy[] = {0, 0, 1, -1};
    while (front < back) {
        int square = queue[front++];
        for (int d = 0; d < 4; d++) {
            int x = square % SIZE + dx[d];
            int y = square / SIZE + dy[d];
            if (x < 0 || x >= SIZE || y < 0 || y >= SIZE) continue;
            if (maze[y][x] == '#' || distance[y * SIZE + x] != -1) continue;
            distance[y * SIZE + x] = distance[square] + 1;
            queue[back++] = y * SIZE + x;
        }
    }
    if (end >= 0 && distance[end] >= 0) {
        printf("%d steps\n", distance[end]);
    } else {
        printf("no way\n");
    }
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "A graph is things and links; a table links[a][b] can hold it.",
    "DFS goes deep first, with recursion: can I get there?",
    "BFS goes level by level, with a queue: the fewest steps.",
    "Mark what you visited, or a circle never ends.",
  ],
  recapPt: [
    "Um grafo são coisas e ligações; uma tabela links[a][b] pode guardá-lo.",
    "DFS vai primeiro ao fundo, com recursão: consigo lá chegar?",
    "BFS vai nível a nível, com uma fila: o menor número de passos.",
    "Marca o que visitaste, ou um círculo nunca acaba.",
  ],
  remember: {
    questions: [
      { concept: "BFS", conceptPt: "BFS", q: "Which search finds the fewest steps, and what does it use?", qPt: "Que pesquisa encontra o menor número de passos, e o que usa?", a: "BFS, with a queue.", aPt: "BFS, com uma fila." },
      { concept: "visited", conceptPt: "visitados", q: "Why do you mark visited places in a graph?", qPt: "Porque marcas os sítios visitados num grafo?", a: "Links can go in circles, and the search would never end.", aPt: "As ligações podem fazer círculos, e a pesquisa nunca acabava." },
    ],
    example: {
      code: String.raw`#include <stdio.h>

static const int links[3][3] = {{0, 1, 0}, {1, 0, 1}, {0, 1, 0}};

void explore(int at, int visited[])
{
    visited[at] = 1;
    printf("%d\n", at);
    for (int b = 0; b < 3; b++) {
        if (links[at][b] && !visited[b]) explore(b, visited);
    }
}

int main(void)
{
    int visited[3] = {0};
    explore(0, visited);
    return 0;
}`,
    },
    trap: "DFS finds a way, but not always the shortest one.",
    trapPt: "O DFS encontra um caminho, mas nem sempre o mais curto.",
  },
};
