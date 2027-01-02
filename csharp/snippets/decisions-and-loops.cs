int points = 64;

if (points >= 80)
{
    Console.WriteLine("great");
}
else if (points >= 50 && points < 80)       // && and, || or, ! not
{
    Console.WriteLine("good");
}
else
{
    Console.WriteLine("try again");
}
Console.WriteLine(points >= 50 ? "pass" : "fail");

// start; keep going while this is true; after every lap
for (int i = 0; i < 3; i++)
{
    Console.WriteLine(i);                   // 0, 1, 2
}

int money = 10;
while (money > 0)
{
    if (money == 4) break;                  // leaves the loop
    money -= 3;
}
Console.WriteLine(money);
