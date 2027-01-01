module.exports = {
  source: "356ac612f3a0",
  texts: [
    "Quando algo corre mal e o código naquele ponto não o consegue resolver, pode lançar uma exceção, com throw. Se nada a apanhar, o programa para e diz o que foi lançado:",
    "try corre código; se ele lançar uma exceção, catch recebe-a e corre em vez dele, e o programa continua. .what() dá a mensagem:",
    "Assim que algo lança uma exceção dentro do try, o C++ salta logo para o catch, sem fazer o resto do try.",
    "É lançada uma exceção na segunda de quatro linhas de um try. As linhas 3 e 4 correm?",
    "sim",
    "não",
    "Salta logo para o catch.",
    "As tuas funções também podem lançar exceções, para recusar algo que não faz sentido. std::invalid_argument e std::runtime_error, de <stdexcept>, recebem uma mensagem:",
    "catch (const std::exception& e) apanha todas as exceções da biblioteca padrão.",
    "Primeiro os erros de compilação, depois os avisos. throw para recusar; try/catch para tratar.",
    "Escreve double divide(double a, double b), que lança std::invalid_argument(\"cannot divide by 0\") quando b é 0, e senão devolve a / b. Dentro de um só try, mostra divide(10, 4) e depois divide(1, 0). No catch, mostra \"Error: \" e a mensagem. Depois mostra \"done\".",
    "if (b == 0) throw std::invalid_argument(\"cannot divide by 0\");",
    "catch (const std::exception& e) { std::cout << \"Error: \" << e.what() << \"\\n\"; }",
  ],
};
