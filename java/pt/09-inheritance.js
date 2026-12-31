module.exports = {
  source: "e708e0be52ce",
  texts: [
    "Uma classe pode construir-se sobre outra com extends: recebe todos os campos e métodos da mãe, e pode substituir métodos. @Override pede ao Java que verifique se a substituição corresponde mesmo a um método da mãe. super(...) corre o construtor da mãe:",
    "a está declarada como Animal mas guarda um Dog, e corre o speak() do Dog. Quem decide é o objeto verdadeiro.",
    "Uma interface é uma lista de métodos que uma classe promete ter, sem os escrever. Classes diferentes podem então ser usadas da mesma forma:",
    "Os métodos que vêm de uma interface escrevem-se com public na classe.",
    "Uma classe que diz implementar uma interface mas deixa um método de fora é recusada:",
    "Animal a = new Dog(\"Rex\"); a.speak(); Que speak() corre?",
    "o de Animal",
    "o de Dog",
    "O objeto é um Dog, por isso corre a versão dele.",
    "Escreve a interface Shape com double area(). Escreve Square (um lado) e Circle (um raio, área 3.14 * r * r) a implementá-la. Põe um Square de lado 2 e um Circle de raio 1 num array Shape[] e mostra cada área.",
    "class Circle implements Shape { double r; Circle(double r) { this.r = r; } public double area() { return 3.14 * r * r; } }",
    "Shape[] shapes = { new Square(2), new Circle(1) }; e depois for (Shape s : shapes).",
  ],
};
