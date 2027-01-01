module.exports = {
  source: "69991a3b455a",
  texts: [
    "É altura de juntar tudo num programa a sério: um jogo de adivinhar o número.",
    "O programa pensa num número secreto. O jogador tenta adivinhar; o programa diz \"Too low\" (baixo de mais) ou \"Too high\" (alto de mais) até acertar, e depois diz quantas tentativas foram precisas.",
    "Planeia primeiro:\n1. Guarda o número secreto e um contador de tentativas.\n2. Repete até acertar: pergunta, conta, diz se é baixo ou alto.\n3. Diz Correct e o número de tentativas.",
    "Não podes saber à partida quantas tentativas vão ser, por isso repete com while (true) e sai com break. ReadLine dá null quando não há mais nada para ler; para também nesse caso, senão o ciclo nunca acabava:",
    "Escreve o jogo com o número secreto 42, para o verificador saber a resposta. Pergunta com \"Guess: \". Mostra Too low, Too high, ou, no fim, Correct! It took N guesses.",
    "int guesses = 0; while (true) { ... }",
    "Console.Write(\"Guess: \"); string? text = Console.ReadLine(); if (text == null) break; int guess = int.Parse(text); guesses++;",
    "if (guess < secret) Too low, else if (guess > secret) Too high, senão Correct e break.",
    "Quando passar, faz dele um jogo a sério, com um segredo ao acaso. Random.Shared.Next(1, 101) dá de 1 a 100: o segundo número não está incluído:",
    "Corre-o e joga. O verificador não consegue testar esta versão, porque não saberia o segredo.",
  ],
};
