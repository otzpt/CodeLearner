#include <algorithm>
#include <iostream>
#include <vector>

int main()
{
    std::vector<int> v = {3, 1, 2};

    v.push_back(9);                     // adds to the end
    v[0] = 5;                           // does not check the position
    std::cout << v.at(0) << " of " << v.size() << "\n";  // at() checks it

    std::sort(v.begin(), v.end());
    for (int n : v) {                   // every value
        std::cout << n << " ";
    }
    std::cout << "\n";

    for (int &n : v) n *= 2;            // & to change them
    v.pop_back();                       // takes out the last one
    std::cout << v.back() << "\n";

    bool found = std::find(v.begin(), v.end(), 4) != v.end();
    std::cout << (found ? "has 4" : "no 4") << "\n";
    return 0;
}
