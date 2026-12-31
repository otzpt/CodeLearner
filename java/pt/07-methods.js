module.exports = {
  source: "7487a997a00a",
  texts: [
    "Um método é um bloco de código com um nome, escrito dentro da classe ao lado do main. Por agora, começa cada um com static. O tipo antes do nome é o que ele devolve com return; void quer dizer nada:",
    "Escrever o método não o corre. Só area(3, 4) o corre. A lição 8 explica o que quer dizer static.",
    "Um método recebe cópias dos números que lhe dás, por isso mudar um parâmetro não muda a variável de quem o chamou. Um array ou um objeto é diferente: o método tem acesso ao mesmo, e pode mudar o que está lá dentro:",
    "Depois de addOne(x) acima, quanto vale x?",
    "5",
    "6",
    "addOne mudou a sua própria cópia do número.",
    "Podes chamar um método que devolve um valor sem usar esse valor, mas ele perde-se. Chamar um método void onde é preciso um valor é recusado:",
    "return devolve um valor; void não devolve nada. Os números são passados como cópias.",
    "Escreve static boolean isEven(int n) e static int largest(int[] values). Mostra isEven(7), isEven(10), e largest de {4, 9, 2}, um por linha.",
    "return n % 2 == 0;",
    "Começa best com values[0]; for (int v : values) fica com o maior.",
  ],
};
