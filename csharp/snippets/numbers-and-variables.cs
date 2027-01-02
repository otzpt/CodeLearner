int age = 25;                      // whole number
double price = 4.5;                // with decimals
const int Max = 10;                // never changes
var city = "Porto";                // the type comes from the value: string
age += 1;                          // age = age + 1
Console.WriteLine($"{age} {Max} {city}");

Console.WriteLine(7 / 2);          // 3: int / int drops the decimals
Console.WriteLine(7 / 2 * price);  // and here it is already too late
Console.WriteLine(7 % 2);          // 1: what is left over

int whole = (int)4.9;              // you have to ask: it drops the .9
Console.WriteLine(whole);
