try
{
    Console.WriteLine(Half(10));
    Console.WriteLine(Half(7));
    Console.WriteLine("never gets here");
}
catch (ArgumentException e)                 // the one you expect
{
    Console.WriteLine("problem: " + e.Message);
}
finally
{
    Console.WriteLine("always runs");
}

// For text that may not be a number there is no need to catch anything:
Console.WriteLine(int.TryParse("five", out int n) ? n : "not a number");

int Half(int n)
{
    if (n % 2 != 0) throw new ArgumentException($"{n} is odd");  // refuse it
    return n / 2;
}
