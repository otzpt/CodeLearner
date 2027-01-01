module.exports = {
  source: "62a5e77a80b1",
  texts: [
    "É altura de juntar tudo num programa a sério: um jogo de adivinhar o número.",
    "O programa pensa num número secreto. O jogador tenta adivinhar; o programa diz \"Too low\" (baixo de mais) ou \"Too high\" (alto de mais) até acertar, e depois diz quantas tentativas foram precisas.",
    "Planeia primeiro:\n1. Guarda o número secreto e um contador de tentativas.\n2. Repete até acertar: pergunta, conta, diz se é baixo ou alto.\n3. Diz Correct e o número de tentativas.",
    "Não podes saber à partida quantas tentativas vão ser, por isso repete com while (true) e sai com break. Para também se a leitura de um número falhar, senão o ciclo nunca acabava:",
    "Escreve o jogo com o número secreto 42, para o verificador saber a resposta. Pergunta com \"Guess: \". Mostra Too low, Too high, ou, no fim, Correct! It took N guesses.",
    "int secret = 42, guess, guesses = 0; e depois while (true) { ... }",
    "Lá dentro: std::cout << \"Guess: \"; if (!(std::cin >> guess)) break; guesses++;",
    "if (guess < secret) Too low, else if (guess > secret) Too high, senão Correct e break.",
    "Quando passar, faz dele um jogo a sério. <random> faz números ao acaso: um std::random_device dá o ponto de partida a um gerador, e uma distribuição escolhe de 1 a 100:",
    "Compila-o e joga. O verificador não consegue testar esta versão, porque não saberia o segredo.",
  ],
};
