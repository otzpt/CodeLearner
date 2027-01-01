module.exports = {
  source: "534199d168a9",
  texts: [
    "time.sleep(seconds) espera; time.sleep_ms(ms) espera em milissegundos. time.ticks_ms() é um relógio em milissegundos. O primeiro programa clássico, piscar:",
    "Numa placa as esperas são verdadeiras. Aqui o relógio é simulado, por isso os tempos são exatos e o exemplo acaba logo.",
    "Um programa verdadeiro numa placa nunca acaba: repete para sempre com while True. Para o parares, desligas a placa, ou usas Ctrl+C num editor como o Thonny. Os exemplos deste curso contam as voltas, para acabarem.",
    "ticks_ms() volta a 0 ao fim de algum tempo. Para medires o tempo entre dois momentos, usa time.ticks_diff(later, earlier), que continua certo quando ele dá a volta:",
    "Como medes quanto tempo demorou algo?",
    "ticks_ms() - start",
    "time.ticks_diff(ticks_ms(), start)",
    "ticks_diff continua certo quando o relógio dá a volta.",
    "Faz do pino 25 uma saída. Quatro vezes: liga-o, mostra \"on at\" e time.ticks_ms(), espera 200 ms, desliga-o, espera 300 ms.",
    "for i in range(4):",
    "print(\"on at\", time.ticks_ms()), depois sleep_ms(200), off, sleep_ms(300).",
  ],
};
