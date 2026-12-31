module.exports = {
  source: "aab98679ff42",
  texts: [
    "Uma classe pode construir-se sobre outra: recebe tudo o que a classe mãe tem, e pode juntar mais. Escreve : public Parent depois do nome da classe nova:",
    ": Animal(n) corre primeiro o construtor da mãe. Dog tem um name porque Animal tem.",
    "Para deixar uma classe filha substituir um método, marca-o com virtual na mãe e com override na filha. Assim, chamá-lo através de uma referência à mãe corre na mesma a versão da filha:",
    "A linha virtual ~Animal() faz com que a limpeza corra bem nas classes filhas; uma classe com métodos virtual deve tê-la sempre.",
    "override pede ao compilador que verifique se o método substitui mesmo um da mãe. Um erro no nome, ou um const em falta, passa a ser um erro em vez de um método novo sem ninguém dar por isso:",
    "Sem virtual no speak() da mãe, que versão corre make_it_speak(rex)?",
    "a de Dog",
    "a de Animal",
    "Só os métodos virtual escolhem a versão pelo objeto verdadeiro.",
    "Escreve uma classe Shape com virtual double area() const a devolver 0, e um destrutor virtual. Escreve Square (um lado) e Circle (um raio, área 3.14 * r * r), cada uma com o seu override de area(). Passa um Square de lado 2 e um Circle de raio 1 a uma função print_area(const Shape& s) que mostra s.area().",
    "class Square : public Shape { public: Square(double s) : side(s) {} double area() const override { return side * side; } private: double side; };",
    "void print_area(const Shape& s) { std::cout << s.area() << \"\\n\"; }",
  ],
};
