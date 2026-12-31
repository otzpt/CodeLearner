module.exports = {
  source: "d7b9c5dbfdd4",
  texts: [
    "sleep para o programa todo. Enquanto espera, não acontece mais nada: um toque num botão durante um sleep(1) perde-se. A solução: nunca esperar muito. Em cada volta do ciclo, vê o relógio e age só quando já passou tempo suficiente:",
    "O ciclo podia ler botões e sensores entre as piscadelas, porque nada espera mais do que um momento.",
    "\"on\" if on else \"off\" escolhe o primeiro valor quando on é True, e o segundo se não. not troca True e False.",
    "Porquê evitar sleeps compridos num programa que também lê um botão?",
    "sleep gasta a placa",
    "o programa não faz mais nada enquanto dorme",
    "Um toque durante o sleep perde-se.",
    "Guarda o momento em que agiste pela última vez; age outra vez quando ticks_diff(now, last) >= intervalo.",
    "Corre 6 passos de 1000 ms cada (usa time.sleep_ms(1000) no fim de cada passo). Mostra \"beep at\" e o tempo sempre que tenham passado pelo menos 2500 ms desde o último beep, começando com last = o tempo antes do primeiro passo.",
    "last = time.ticks_ms() antes do ciclo.",
    "if time.ticks_diff(now, last) >= 2500: last = now; print(...)",
  ],
};
