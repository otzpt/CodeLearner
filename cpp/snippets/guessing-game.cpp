#include <iostream>
#include <random>

int main()
{
    std::mt19937 generator(std::random_device{}());
    std::uniform_int_distribution<int> pick(1, 100);    // both included
    int secret = pick(generator);
    secret = 42;                     // fixed here, so you can follow it
    int guess, tries = 0;

    while (true) {
        std::cout << "Guess: ";
        if (!(std::cin >> guess)) break;    // not a number: stop
        tries++;
        if (guess == secret) {
            std::cout << "Yes! " << tries << " tries\n";
            break;
        }
        std::cout << (guess < secret ? "higher\n" : "lower\n");
    }
    return 0;
}
