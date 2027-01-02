#include <iostream>
#include <string>

int twice(int n)                        // a copy of the value
{
    return n * 2;
}

void add_one(int &n)                    // the caller's variable itself
{
    n++;
}

// No copy, and a promise not to change it: good for big things.
void greet(const std::string &name, const std::string &hi = "Hi")
{
    std::cout << hi << ", " << name << "\n";
}

int main()
{
    int x = 5;
    std::cout << twice(x) << " " << x << "\n";
    add_one(x);
    std::cout << x << "\n";
    greet("Ana");
    greet("Rui", "Hello");
    return 0;
}
