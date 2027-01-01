module.exports = {
  source: "b7b4eabb2fc1",
  texts: [
    "Serial funciona nos dois sentidos: o computador pode mandar texto para a placa. Serial.available() diz quantos carateres estão à espera; Serial.parseInt() lê deles um número inteiro:",
    "A parte a negrito é o que foi escrito. Com uma placa, escrevias no Serial Monitor do Arduino IDE.",
    "Serial.readStringUntil('\\n') lê uma linha inteira de texto, como uma String. trim() tira a linha nova e os espaços à volta, e == compara Strings:",
    "O que te diz Serial.available()?",
    "se a placa está ligada",
    "quantos carateres estão à espera de serem lidos",
    "Lê só quando for mais do que 0.",
    "No setup, mostra \"Seconds? \" (sem linha nova). No loop, quando houver carateres à espera, lê um número com parseInt e mostra-o vezes 1000, seguido de \" ms\".",
    "Serial.print(\"Seconds? \");",
    "if (Serial.available() > 0) { long s = Serial.parseInt(); Serial.print(s * 1000); Serial.println(\" ms\"); }",
  ],
};
