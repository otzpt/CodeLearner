module.exports = {
  source: "c6735be1d8ac",
  texts: [
    "Uma função é um bloco de código com um nome. Escreve-a por cima do main. O tipo antes do nome é o que ela devolve com return; void quer dizer nada. Cada parâmetro tem um tipo:",
    "Escrever a função não a corre. Só area(3, 4) a corre.",
    "Uma função recebe cópias dos valores que lhe dás. Mudar um parâmetro não muda a variável de quem a chamou:",
    "Depois de add_one(x) acima, quanto vale x?",
    "5",
    "6",
    "add_one mudou a sua própria cópia.",
    "Uma referência é um segundo nome para uma variável que já existe, escrita com & depois do tipo. Um parâmetro por referência não é uma cópia: mudá-lo muda a variável de quem chamou:",
    "const std::string& quer dizer \"uma referência que só podes ler\": sem cópia e sem mudanças. É a forma habitual de passar strings e vectors a uma função.",
    "Parâmetro simples: uma cópia. type& : a própria variável de quem chamou. const type& : lê-a sem copiar.",
    "Escreve int largest(const std::vector<int>& v), que devolve o maior valor, e void double_all(std::vector<int>& v), que duplica todos os valores. Para {4, 9, 2}: mostra largest, chama double_all, e depois mostra os valores numa linha, separados por espaços.",
    "largest: começa com v[0], percorre os outros, fica com o maior.",
    "double_all: for (int& n : v) n *= 2; o & deixa o ciclo mudar cada valor.",
  ],
};
