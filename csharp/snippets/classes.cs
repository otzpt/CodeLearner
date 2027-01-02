var a = new Account("Ana", 10);
a.Deposit(5);
Console.WriteLine($"{a.Owner}: {a.Money}");
Console.WriteLine(a);
// a.Money = 1000;  refused: only the class can set it

class Account                                // below the program itself
{
    public string Owner { get; }             // set once, in the constructor
    public int Money { get; private set; }   // read by all, set in here

    public Account(string owner, int money)  // runs for every new object
    {
        Owner = owner;
        Money = money;
    }

    public void Deposit(int amount)
    {
        if (amount > 0) Money += amount;
    }

    public override string ToString() => $"Account of {Owner}";
}
