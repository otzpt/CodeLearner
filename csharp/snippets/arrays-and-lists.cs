int[] a = { 4, 8, 15 };                     // the size never changes
a[0] = 5;
Console.WriteLine($"{a[0]} of {a.Length}");

var fruit = new List<string> { "pear" };    // grows
fruit.Add("fig");
fruit[0] = "apple";                         // replaces
Console.WriteLine($"{fruit[0]} of {fruit.Count}");

foreach (string name in fruit)              // every value
{
    Console.WriteLine(name);
}
Console.WriteLine(fruit.Contains("fig"));
fruit.Remove("fig");

var n = new List<int> { 3, 1, 2 };
n.Sort();
Console.WriteLine(string.Join(" ", n));

var ages = new Dictionary<string, int> { ["Ana"] = 17 };    // by name
ages["Rui"] = 20;
Console.WriteLine(ages["Rui"]);
