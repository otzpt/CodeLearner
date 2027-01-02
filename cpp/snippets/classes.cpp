#include <iostream>
#include <string>

class Account {
public:                                    // anyone can use these
    Account(const std::string &owner, int money)
        : owner(owner), money(money) {}    // gives the members their values

    void deposit(int amount)
    {
        if (amount > 0) money += amount;
    }
    int balance() const { return money; }  // const: does not change it
    const std::string &name() const { return owner; }

private:                                   // only the class itself
    std::string owner;
    int money;
};

int main()
{
    Account a("Ana", 10);
    a.deposit(5);
    a.deposit(-100);                       // refused
    std::cout << a.name() << ": " << a.balance() << "\n";
    return 0;
}
