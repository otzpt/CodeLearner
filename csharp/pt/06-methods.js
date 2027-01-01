module.exports = {
  source: "9fedebe40579",
  texts: [
    "Um método é um bloco de código com um nome. O tipo antes do nome é o que ele devolve com return; void quer dizer nada. Cada parâmetro tem um tipo:",
    "Escrever o método não o corre. Só Area(3, 4) o corre. Por costume, os nomes dos métodos começam com maiúscula.",
    "Um método recebe cópias dos números que lhe dás, por isso mudar um parâmetro não muda a variável de quem o chamou. ref passa a própria variável:",
    "ref escreve-se no método e também na chamada, para se ver sempre que x pode mudar.",
    "Depois de AddOne(x) acima, quanto vale x?",
    "5",
    "6",
    "AddOne mudou a sua própria cópia.",
    "Um método que devolve um valor pode escrever-se numa só linha com =>:",
    "return devolve um valor; void não devolve nada. Os números são cópias, a não ser que os passes com ref.",
    "Escreve bool IsEven(int n) e int Largest(int[] values). Mostra IsEven(7), IsEven(10), e Largest de { 4, 9, 2 }, um por linha.",
    "bool IsEven(int n) => n % 2 == 0;",
    "Começa best com values[0]; foreach (int v in values) fica com o maior.",
  ],
};
