module.exports = {
  source: "f3b9bf00c42f",
  texts: [
    "É altura de juntar tudo: um semáforo com três LEDs, nos pinos 10 (vermelho), 11 (amarelo) e 12 (verde).",
    "Planeia-o como estados. O semáforo está sempre num estado, e passa ao seguinte quando o seu tempo acaba:\n1. green durante 3000 ms, depois\n2. yellow durante 1000 ms, depois\n3. red durante 3000 ms, e volta a green.",
    "Um dicionário pode guardar o tempo de cada estado e o estado seguinte, para o ciclo ficar curto. Este padrão, chamado máquina de estados, faz funcionar a maioria dos aparelhos:",
    "Escreve o semáforo. Faz dos pinos 10, 11 e 12 saídas. Começa em green no tempo 0 e mostra o tempo e o estado. Depois corre 8 passos de time.sleep_ms(1000); em cada um, quando o tempo do estado atual tiver passado, passa ao estado seguinte, acende só o seu LED, e mostra o tempo e o estado.",
    "Guarda changed = time.ticks_ms() quando o estado muda.",
    "Em cada passo: primeiro o sleep, e depois vê se ticks_diff(now, changed) >= TIMES[state].",
  ],
};
