module.exports = {
  source: "05bc2013ff4e",
  texts: [
    "Os pinos são as pernas de metal com que uma placa fala com o mundo. Um pino digital está HIGH (ligado, com tensão) ou LOW (desligado). pinMode(pin, OUTPUT) faz um pino comandar algo; digitalWrite dá-lhe o valor. LED_BUILTIN é a luz da própria placa, o pino 13 numa Uno:",
    "Numa placa, o LED acende. Aqui, digitalRead mostra o estado do pino: 1 para HIGH.",
    "O primeiro sketch clássico: piscar. delay(ms) espera esse número de milissegundos; millis() é o tempo desde que a placa ligou:",
    "Aqui as esperas são simuladas, por isso os tempos são exatos. Numa placa são verdadeiras, e delay congela tudo o resto enquanto espera; a lição 6 mostra como evitar isso.",
    "Esquecer o pinMode é um erro clássico: o pino continua a ser uma entrada, e escrever nele não comanda o LED numa placa verdadeira.",
    "O que tem de acontecer antes de digitalWrite poder acender um LED?",
    "Serial.begin",
    "pinMode(pin, OUTPUT)",
    "Os pinos começam como entradas; pinMode faz deles saídas.",
    "Faz do pino 8 uma saída. Em cada loop, põe-no HIGH, mostra \"on at \" e millis(), espera 200 ms, põe-no LOW, espera 800 ms.",
    "pinMode(8, OUTPUT); no setup.",
    "Serial.print(\"on at \"); Serial.println(millis()); e depois os dois delays.",
  ],
};
