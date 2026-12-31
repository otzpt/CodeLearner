module.exports = {
  source: "b465e8a067ac",
  texts: [
    "O MicroPython é uma versão pequena do Python que corre em placas como a Raspberry Pi Pico, feita para controlar luzes, motores e sensores. Copias para a placa um ficheiro chamado main.py, e ele corre sempre que a placa liga.",
    "Este curso corre o teu código no teu PC com um substituto da placa: não precisas de hardware. Os pinos passam a variáveis, e o tempo é simulado, por isso uma espera de um segundo não demora tempo nenhum. Tudo o que vem de um módulo chamado sim existe só no PC, e está assinalado.",
    "Os pinos são as pernas de metal com que uma placa fala com o mundo. O módulo machine controla-os. Pin(number, Pin.OUT) faz de um pino uma saída; on() e off() ligam-no e desligam-no; value() lê-o. Numa Pico, o pino 25 é a luz da placa:",
    "1 quer dizer ligado (tensão alta), 0 quer dizer desligado. Numa placa, o LED acendia e apagava.",
    "toggle() troca o estado de um pino, e value(1) ou value(0) define-o diretamente. print funciona como em qualquer Python, e o seu texto aparece no computador a que a placa está ligada:",
    "O que faz Pin(15, Pin.OUT)?",
    "lê o pino 15",
    "faz do pino 15 uma saída que podes ligar e desligar",
    "Pin.OUT fá-lo comandar algo; Pin.IN servia para o ler.",
    "Faz do pino 14 uma saída. Liga-o e mostra o seu valor, depois usa toggle e mostra o valor outra vez.",
    "from machine import Pin, e depois light = Pin(14, Pin.OUT)",
    "light.on(), print(light.value()), light.toggle(), print(light.value())",
  ],
};
