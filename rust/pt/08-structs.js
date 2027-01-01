module.exports = {
  source: "b51ddd888ca6",
  texts: [
    "Uma struct junta vários valores com nome, chamados campos, num tipo novo. Fazes uma dando um valor a cada campo, e lê-los com um ponto:",
    "impl junta métodos a uma struct. O primeiro parâmetro de um método é &self, a struct em que foi chamado; &mut self deixa-o mudar a struct. Uma função em impl sem self, muitas vezes chamada new, faz uma:",
    "Counter::new(10) chama a função que pertence a Counter. a tem de ser let mut, porque add o muda.",
    "Em fn value(&self), o que é self?",
    "o tipo da struct",
    "o valor em que o método foi chamado",
    "Em a.value(), self é a.",
    "#[derive(Debug)] por cima de uma struct deixa {:?} mostrá-la toda, o que ajuda enquanto testas:",
    "struct para os campos, impl para os métodos; &self lê, &mut self muda.",
    "Escreve struct Account { owner: String, balance: i32 } com fn new(owner: &str) -> Account (balance 0), deposit(&mut self, amount: i32), withdraw(&mut self, amount: i32), que mostra \"Not enough money\" se amount for mais do que o saldo (e senão subtrai), e report(&self), que mostra OWNER has BALANCE. Depois: new(\"Ana\"), deposit 50, withdraw 20, withdraw 100, report.",
    "fn new(owner: &str) -> Account { Account { owner: owner.to_string(), balance: 0 } }",
    "withdraw: if amount > self.balance { ... } else { self.balance -= amount; }",
  ],
};
