module.exports = {
  source: "60a3662b1676",
  texts: [
    "Uma classe é um molde para objetos com a mesma forma: alguns valores (membros) e funções que trabalham com eles (métodos). A classe acaba com }; . Depois, o nome da classe é um tipo como int:",
    "public: quer dizer que o código fora da classe pode usar o que vem a seguir. const depois de passed() promete que ele não muda o objeto.",
    "Um construtor é um método com o nome da própria classe e sem tipo de retorno. Corre uma vez por cada objeto novo, para o preparar:",
    ": count(start) põe o valor em count antes de o corpo correr. Cada objeto tem o seu próprio count.",
    "Os membros private: só podem ser usados pelos métodos da própria classe. O código de fora tem de passar pelos métodos públicos, para o objeto poder proteger os seus valores:",
    "Onde se pode usar um membro private?",
    "em qualquer lado",
    "só dentro dos métodos da própria classe",
    "só no main",
    "private mantém-no dentro da classe.",
    "Escreve uma classe Account com um construtor que recebe o nome do dono (owner), um balance private a começar em 0, deposit(amount), withdraw(amount), que mostra \"Not enough money\" se amount for mais do que o saldo (e senão subtrai), e report(), que mostra OWNER has BALANCE. Depois: Account a(\"Ana\"); a.deposit(50); a.withdraw(20); a.withdraw(100); a.report();",
    "class Account { public: Account(std::string o) : owner(o) {} ... private: std::string owner; int balance = 0; };",
    "withdraw: if (amount > balance) { ... } else { balance -= amount; }",
  ],
};
