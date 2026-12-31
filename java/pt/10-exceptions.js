module.exports = {
  source: "5bfe90e4d848",
  texts: [
    "Quando algo corre mal durante a execução, o Java lança uma exceção. Se nada a apanhar, o programa para e mostra o tipo, uma mensagem e a linha:",
    "Lê a primeira linha para saberes o que aconteceu, e a linha \"at Main.main(...)\" para saberes onde.",
    "try corre código; se ele lançar uma exceção, catch recebe-a e corre em vez dele, e o programa continua. getMessage() dá a descrição:",
    "Assim que algo lança uma exceção dentro do try, o Java salta logo para o catch, sem fazer o resto do try.",
    "Acontece uma exceção na segunda de quatro linhas de um try. As linhas 3 e 4 correm?",
    "sim",
    "não",
    "Salta logo para o catch.",
    "Os teus métodos também podem lançar exceções, com throw, para recusar algo que não faz sentido. IllegalArgumentException é a habitual para um valor errado:",
    "throw new ...Exception(\"message\") para recusar; try/catch para tratar.",
    "Escreve static double divide(double a, double b), que lança new IllegalArgumentException(\"cannot divide by 0\") quando b é 0, e senão devolve a / b. Dentro de um só try, mostra divide(10, 4) e depois divide(1, 0). No catch, mostra \"Error: \" e a mensagem. Depois mostra \"done\".",
    "if (b == 0) throw new IllegalArgumentException(\"cannot divide by 0\");",
    "catch (IllegalArgumentException e) { System.out.println(\"Error: \" + e.getMessage()); }",
  ],
};
