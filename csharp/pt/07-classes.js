module.exports = {
  source: "1aacd5be9f24",
  texts: [
    "Uma classe é um molde para objetos com a mesma forma: alguns valores (propriedades) e métodos que trabalham com eles. new faz um objeto a partir dela. Num ficheiro como este, a classe vai depois do código que a usa:",
    "O método com o nome da própria classe e sem tipo de retorno é o construtor: corre uma vez por cada objeto novo. public quer dizer que o código fora da classe o pode usar.",
    "Cada objeto guarda os seus próprios valores:",
    "{ get; private set; } faz com que todos possam ler Count, mas só a própria classe o possa mudar.",
    "Os membros são private, a não ser que tenham public: só o código da própria classe os pode usar. O código de fora tem de passar pelos métodos públicos, para o objeto proteger os seus valores:",
    "Um membro de uma classe não tem escrito public nem private. Quem o pode usar?",
    "toda a gente",
    "só o código da própria classe",
    "Os membros são private, a não ser que tenham public.",
    "Escreve uma classe Account: um construtor que recebe o nome do dono (owner), um balance private a começar em 0, Deposit(amount), Withdraw(amount), que mostra \"Not enough money\" se amount for mais do que o saldo (e senão subtrai), e Report(), que mostra OWNER has BALANCE. Depois: var a = new Account(\"Ana\"); a.Deposit(50); a.Withdraw(20); a.Withdraw(100); a.Report();",
    "class Account { string owner; int balance = 0; public Account(string owner) { this.owner = owner; } ... }",
    "Withdraw: if (amount > balance) { ... } else { balance -= amount; }",
  ],
};
