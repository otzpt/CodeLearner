ISpeaker[] all = { new Animal("Cat"), new Dog("Rex") };
foreach (ISpeaker one in all)
{
    Console.WriteLine(one.Speak());           // the real object decides
}

interface ISpeaker                            // a promise: has this method
{
    string Speak();
}

class Animal : ISpeaker
{
    protected string Name;                    // the children can use it
    public Animal(string name) { Name = name; }
    public virtual string Speak() => $"{Name} makes a sound";  // replaceable
}

class Dog : Animal                            // has everything Animal has
{
    public Dog(string name) : base(name) { }  // runs Animal's constructor
    public override string Speak() => $"{Name} barks";
}
