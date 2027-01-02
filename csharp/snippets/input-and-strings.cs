Console.Write("Name? ");
string name = Console.ReadLine() ?? "";    // always text; "" if nothing

Console.Write("Age? ");
if (int.TryParse(Console.ReadLine(), out int age))   // false: not a number
{
    Console.WriteLine($"{name} will be {age + 1}");  // $ fills in the { }
}
else
{
    Console.WriteLine("A number, please.");
}

string word = "Hello";
Console.WriteLine(word.Length);
Console.WriteLine($"{word[0]} {word[^1]}");     // first, last
Console.WriteLine(word.Substring(1, 3));        // from 1, 3 characters
Console.WriteLine(word.ToUpper() == "HELLO");   // == compares the text
Console.WriteLine(string.Join("-", "a,b,c".Split(',')));
