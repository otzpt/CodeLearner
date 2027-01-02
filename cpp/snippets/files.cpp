#include <fstream>
#include <iostream>
#include <string>

int main()
{
    {
        std::ofstream out("notes.txt");         // erases the old one
        out << "first\n" << "second\n";
    }                                           // closed and saved here

    std::ofstream("notes.txt", std::ios::app) << "third\n";     // adds

    std::ifstream in("notes.txt");
    std::string line;
    while (std::getline(in, line)) {            // false at the end
        std::cout << line << "\n";              // without the \n
    }

    std::ifstream missing("missing.txt");
    if (!missing) {
        std::cout << "no such file\n";
    }
    return 0;
}
