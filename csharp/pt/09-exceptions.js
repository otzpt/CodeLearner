module.exports = {
  source: "261b3c0040ce",
  texts: [
    "Quando algo corre mal durante a execução, o C# lança uma exceção. Se nada a apanhar, o programa para e mostra o tipo, uma mensagem e a linha:",
    "try corre código; se ele lançar uma exceção, catch recebe-a e corre em vez dele, e o programa continua. .Message dá a descrição:",
    "Assim que algo lança uma exceção dentro do try, o C# salta logo para o catch, sem fazer o resto do try.",
    "Acontece uma exceção na segunda de quatro linhas de um try. As linhas 3 e 4 correm?",
    "sim",
    "não",
    "Salta logo para o catch.",
    "Para números escritos pelo utilizador, int.TryParse evita a exceção: devolve true ou false, e põe o número numa variável out:",
    "O teu próprio código lança uma com throw new ArgumentException(\"message\"), para recusar um valor errado.",
    "throw para recusar; try/catch para tratar; TryParse para verificar números escritos.",
    "Escreve double Divide(double a, double b), que lança new ArgumentException(\"cannot divide by 0\") quando b é 0, e senão devolve a / b. Dentro de um só try, mostra Divide(10, 4) e depois Divide(1, 0). No catch, mostra \"Error: \" e a mensagem. Depois mostra \"done\".",
    "if (b == 0) throw new ArgumentException(\"cannot divide by 0\");",
    "catch (ArgumentException e) { Console.WriteLine(\"Error: \" + e.Message); }",
  ],
};
