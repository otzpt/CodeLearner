#include <iostream>
#include <string>

int main()
{
    std::string word = "Hello";

    word += " you";                             // joins
    std::cout << word << " " << word.size() << "\n";
    std::cout << word[0] << "\n";               // one character
    std::cout << word.substr(0, 4) << "\n";     // from 0, 4 characters

    if (word == "Hello you") {                  // compares the text
        std::cout << "same text\n";
    }
    if (word.find("you") != std::string::npos) {    // npos: not found
        std::cout << "at " << word.find("you") << "\n";
    }

    int n = std::stoi("42");                    // text to number
    std::cout << "n" + std::to_string(n + 1) << "\n";  // number to text
    return 0;
}
