Console.WriteLine(Add(2, 3));
Console.WriteLine(IsEven(4));

int x = 5;
AddOne(ref x);                      // ref here too
Console.WriteLine(x);

Greet("Ana");
Greet("Rui", "Hello");

int Add(int a, int b)               // gives back an int, takes two
{
    return a + b;
}

bool IsEven(int n) => n % 2 == 0;   // a method in one line

void AddOne(ref int n)              // ref: the variable itself, no copy
{
    n++;
}

void Greet(string name, string hi = "Hi")  // "Hi" when you do not give one
{
    Console.WriteLine($"{hi}, {name}");
}
