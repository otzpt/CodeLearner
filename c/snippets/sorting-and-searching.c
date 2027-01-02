#include <stdio.h>

// Insertion sort: take each value and slide it back to its place.
void sort(int a[], int count)
{
    for (int i = 1; i < count; i++) {
        int value = a[i], j = i;
        while (j > 0 && a[j - 1] > value) {
            a[j] = a[j - 1];                // make room
            j--;
        }
        a[j] = value;
    }
}

// Binary search: only works when the array is sorted.
int find(const int a[], int count, int wanted)
{
    int low = 0, high = count - 1;
    while (low <= high) {
        int middle = low + (high - low) / 2;
        if (a[middle] == wanted) return middle;
        if (a[middle] < wanted) low = middle + 1;  // drop the left half
        else high = middle - 1;                    // drop the right half
    }
    return -1;                                     // not there
}

int main(void)
{
    int a[] = {7, 2, 9, 4};
    sort(a, 4);
    printf("%d %d %d %d\n", a[0], a[1], a[2], a[3]);
    printf("9 is at %d, 5 at %d\n", find(a, 4, 9), find(a, 4, 5));
    return 0;
}
