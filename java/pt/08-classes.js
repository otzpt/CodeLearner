module.exports = {
  source: "e17068a62f85",
  texts: [
    "Uma classe é um molde para objetos com a mesma forma: alguns valores (campos) e métodos que trabalham com eles. new faz um objeto a partir dela. Uma segunda classe pode estar no mesmo ficheiro, sem public, abaixo de Main: o java corre a primeira classe do ficheiro, por isso Main vai primeiro:",
    "passed() não tem static: pertence a um objeto e usa o grade desse objeto. Os métodos static, como o main, pertencem à classe e não têm objeto.",
    "Um construtor prepara cada objeto novo. Tem o nome da própria classe e não tem tipo de retorno. this.name quer dizer \"o name deste objeto\", para o distinguir do parâmetro name:",
    "Cada objeto tem o seu próprio count.",
    "Os campos private só podem ser usados pelos métodos da própria classe. O código de fora tem de passar pelos métodos, para o objeto proteger os seus valores:",
    "Num construtor Student(String name) { this.name = name; }, o que é this.name?",
    "o parâmetro",
    "o campo do objeto novo",
    "this.name é o campo do objeto; name sozinho é o parâmetro.",
    "Escreve uma classe Account: um construtor que recebe o nome do dono (owner), um balance private a começar em 0, deposit(amount), withdraw(amount), que mostra \"Not enough money\" se amount for mais do que o saldo (e senão subtrai), e report(), que mostra OWNER has BALANCE. No main: Account a = new Account(\"Ana\"); a.deposit(50); a.withdraw(20); a.withdraw(100); a.report();",
    "class Account { private String owner; private int balance = 0; Account(String owner) { this.owner = owner; } ... }",
    "withdraw: if (amount > balance) { ... } else { balance -= amount; }",
  ],
};
