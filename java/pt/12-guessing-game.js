module.exports = {
  source: "7d6a4ec2357e",
  texts: [
    "É altura de juntar tudo num programa a sério: um jogo de adivinhar o número.",
    "O programa pensa num número secreto. O jogador tenta adivinhar; o programa diz \"Too low\" (baixo de mais) ou \"Too high\" (alto de mais) até acertar, e depois diz quantas tentativas foram precisas.",
    "Planeia primeiro:\n1. Guarda o número secreto e um contador de tentativas.\n2. Repete até acertar: pergunta, conta, diz se é baixo ou alto.\n3. Diz Correct e o número de tentativas.",
    "Não podes saber à partida quantas tentativas vão ser, por isso repete com while (true) e sai com break. Para também quando não houver mais nada para ler, senão o ciclo nunca acabava:",
    "Escreve o jogo com o número secreto 42, para o verificador saber a resposta. Pergunta com \"Guess: \". Mostra Too low, Too high, ou, no fim, Correct! It took N guesses.",
    "Scanner in = new Scanner(System.in); int secret = 42, guesses = 0; while (true) { ... }",
    "System.out.print(\"Guess: \"); if (!in.hasNextInt()) break; int guess = in.nextInt(); guesses++;",
    "if (guess < secret) Too low, else if (guess > secret) Too high, senão Correct e break.",
    "Quando passar, faz dele um jogo a sério, com um segredo ao acaso. nextInt(100), de java.util.Random, dá de 0 a 99, por isso + 1 torna-o de 1 a 100:",
    "Corre-o e joga. O verificador não consegue testar esta versão, porque não saberia o segredo.",
  ],
};
