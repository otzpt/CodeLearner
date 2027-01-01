module.exports = {
  source: "424352f1e2cb",
  texts: [
    "Uma classe pode construir-se sobre outra com : Parent. Recebe tudo o que a mãe tem. Para substituir um método, a mãe marca-o com virtual e a filha escreve override. base(...) corre o construtor da mãe:",
    "a está declarada como Animal mas guarda um Dog, e corre o Speak do Dog. Quem decide é o objeto verdadeiro.",
    "Uma interface é uma lista de métodos que uma classe promete ter, sem os escrever. Por costume, os nomes das interfaces começam por I. Classes diferentes podem então ser usadas da mesma forma:",
    "Uma classe que promete uma interface mas deixa um método de fora é recusada:",
    "Animal a = new Dog(\"Rex\"); a.Speak(); com Speak virtual em Animal e override em Dog. Qual corre?",
    "o de Animal",
    "o de Dog",
    "O objeto é um Dog, e Speak é virtual.",
    "Escreve a interface IShape com double Area(). Escreve Square (um lado) e Circle (um raio, área 3.14 * r * r) a implementá-la. Põe um Square de lado 2 e um Circle de raio 1 num array IShape[] e mostra cada área.",
    "class Circle : IShape { double r; public Circle(double r) { this.r = r; } public double Area() => 3.14 * r * r; }",
    "IShape[] shapes = { new Square(2), new Circle(1) }; e depois foreach.",
  ],
};
