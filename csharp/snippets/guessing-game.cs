int secret = Random.Shared.Next(1, 101);  // 1 to 100: the end is left out
secret = 42;                              // fixed here, so you can follow it
int tries = 0;

while (true)
{
    Console.Write("Guess: ");
    string? line = Console.ReadLine();
    if (line == null) break;              // nothing more to read
    if (!int.TryParse(line, out int guess)) continue;   // ask again
    tries++;
    if (guess == secret)
    {
        Console.WriteLine($"Yes! {tries} tries");
        break;
    }
    Console.WriteLine(guess < secret ? "higher" : "lower");
}
