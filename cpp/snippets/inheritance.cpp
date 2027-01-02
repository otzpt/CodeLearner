#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Animal {
public:
    Animal(const std::string &name) : name(name) {}
    virtual ~Animal() = default;          // needed with virtual methods
    virtual std::string speak() const { return name + " makes a sound"; }

protected:                                // the children can use it
    std::string name;
};

class Dog : public Animal {               // has everything Animal has
public:
    Dog(const std::string &name) : Animal(name) {}
    std::string speak() const override { return name + " barks"; }
};

int main()
{
    // unique_ptr frees the object by itself: no delete.
    std::vector<std::unique_ptr<Animal>> all;
    all.push_back(std::make_unique<Animal>("Cat"));
    all.push_back(std::make_unique<Dog>("Rex"));
    for (const auto &a : all) {
        std::cout << a->speak() << "\n";  // the real object decides
    }
    return 0;
}
