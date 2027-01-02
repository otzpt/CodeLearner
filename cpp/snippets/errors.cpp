#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

int half(int n)
{
    if (n % 2 != 0) {
        throw std::invalid_argument(std::to_string(n) + " is odd");
    }
    return n / 2;
}

int main()
{
    try {
        std::cout << half(10) << "\n";
        std::cout << half(7) << "\n";
        std::cout << "never gets here\n";
    } catch (const std::invalid_argument &e) {  // the one you expect
        std::cout << "problem: " << e.what() << "\n";
    }

    std::vector<int> v = {1, 2};
    try {
        v.at(5) = 0;                            // v[5] would not say a word
    } catch (const std::exception &e) {         // any standard one
        std::cout << "no position 5\n";
    }
    return 0;
}
