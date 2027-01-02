File.WriteAllText("notes.txt", "first\nsecond\n");  // erases the old one
File.AppendAllText("notes.txt", "third\n");         // adds to the end

foreach (string line in File.ReadAllLines("notes.txt"))  // without the \n
{
    Console.WriteLine(line);
}
Console.WriteLine(File.ReadAllText("notes.txt").Length);

if (!File.Exists("missing.txt"))
{
    Console.WriteLine("no such file");
}
try
{
    File.ReadAllText("missing.txt");
}
catch (FileNotFoundException)
{
    Console.WriteLine("and reading it throws");
}
