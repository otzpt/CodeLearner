#include <iostream>
#include <string>

int main()
{
    std::string name;
    int age;

    std::cout << "Name? ";
    std::getline(std::cin, name);       // a whole line, spaces too

    std::cout << "Age? ";
    if (std::cin >> age) {              // false when it is not a number
        std::cout << name << " will be " << age + 1 << "\n";
    } else {
        std::cout << "A number, please.\n";
    }
    return 0;
}
// After >>, a getline gets the rest of that line: std::cin.ignore(1000, '\n')
