#include <iostream>

int main()
{
    int age = 25;                  // whole number
    double price = 4.5;            // with decimals
    const int MAX = 10;            // cannot change
    auto city = 'P';               // the type comes from the value: char

    age += 5;                      // age = age + 5
    age++;                         // adds 1
    std::cout << age << " " << price << " " << MAX << " " << city << "\n";

    std::cout << 7 / 2 << "\n";    // 3: int / int drops the decimals
    std::cout << 7.0 / 2 << "\n";  // 3.5
    std::cout << 7 % 2 << "\n";    // 1: what is left over
    return 0;
}
