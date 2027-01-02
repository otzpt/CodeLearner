#include <iostream>

int main()
{
    int points = 64;

    if (points >= 80) {
        std::cout << "great\n";
    } else if (points >= 50 && points < 80) {   // && and, || or, ! not
        std::cout << "good\n";
    } else {
        std::cout << "try again\n";
    }

    // start; keep going while this is true; after every lap
    for (int i = 0; i < 3; i++) {
        std::cout << i << "\n";                 // 0, 1, 2
    }

    int money = 10;
    while (money > 0) {
        if (money == 4) break;                  // == compares, = stores
        money -= 3;
    }
    std::cout << money << "\n";
    return 0;
}
