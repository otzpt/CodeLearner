module.exports = {
  source: "54c9d0bef0fb",
  texts: [
    "É altura de juntar tudo: um semáforo com três LEDs, nos pinos 10 (vermelho), 11 (amarelo) e 12 (verde).",
    "Planeia-o como estados. O semáforo está sempre num estado, e passa ao seguinte quando o seu tempo acaba:\n1. GREEN durante 3000 ms, depois\n2. YELLOW durante 1000 ms, depois\n3. RED durante 3000 ms, e volta a GREEN.",
    "Uma variável guarda o estado atual, e cada loop vê se o seu tempo acabou, com millis(), como na lição 6. Este padrão, chamado máquina de estados, faz funcionar a maioria dos aparelhos.",
    "Um enum dá nomes aos estados, para o código dizer GREEN em vez de um número que tens de decorar:",
    "Escreve o semáforo. Faz dos pinos 10, 11 e 12 saídas. Começa em GREEN no tempo 0. No loop, quando o tempo do estado atual tiver passado, passa ao estado seguinte, atualiza os LEDs (só o atual HIGH), e mostra o tempo, um espaço e o nome do estado. Mostra o estado inicial no setup. Acaba loop() com delay(1000). Neste exercício, loop corre 9 vezes, dos 0 aos 8000 ms.",
    "Guarda unsigned long changedAt = 0 e uma duração para o estado atual (3000 para GREEN).",
    "Uma função show(state) que faz os três digitalWrite e mostra a linha mantém o loop curto.",
  ],
};
