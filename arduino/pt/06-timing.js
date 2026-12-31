module.exports = {
  source: "c43518564b58",
  texts: [
    "delay para a placa toda. Enquanto espera, não acontece mais nada: um toque num botão durante um delay(1000) perde-se. A solução é nunca esperar. Em cada loop, vê o relógio, e age só quando já passou tempo suficiente:",
    "O delay(400), aqui, só faz avançar o relógio simulado entre voltas; um sketch verdadeiro estaria ocupado com outras verificações.",
    "Porquê millis() - lastBlink, e não millis() >= lastBlink + 1000? millis() é um unsigned long que volta a 0 ao fim de cerca de 49 dias. A subtração continua a dar a resposta certa quando ele dá a volta; a soma não.",
    "on ? \" on\" : \" off\" escolhe o primeiro valor se on for true, e o segundo se não. !on troca true e false.",
    "Porquê evitar delay num sketch que também lê um botão?",
    "delay é lento a compilar",
    "a placa não faz mais nada enquanto delay espera",
    "Um toque durante a espera perde-se.",
    "Guarda o momento em que agiste pela última vez; age outra vez quando millis() - last >= intervalo.",
    "Com unsigned long last = 0, mostra \"beep at \" e millis() sempre que tenham passado pelo menos 1500 ms desde o último beep (e atualiza last). Acaba loop() com delay(1000) para avançar o relógio do PC. Aqui loop corre 3 vezes: aos 0, 1000 e 2000 ms.",
    "if (millis() - last >= 1500) { last = millis(); ... }",
    "Aos 0 e aos 1000 ms ainda não passou tempo suficiente; aos 2000, já.",
  ],
};
