module.exports = {
  source: "c933a38c9c04",
  texts: [
    "É altura de juntar tudo num programa a sério: um jogo de adivinhar o número.",
    "O programa pensa num número secreto. O jogador tenta adivinhar; o programa diz \"Too low\" (baixo de mais) ou \"Too high\" (alto de mais) até acertar, e depois diz quantas tentativas foram precisas.",
    "Usa variáveis (2), scanf (3), if (4) e um ciclo (5).",
    "Planeia em palavras simples antes de escrever código. Os programadores fazem isto a toda a hora:",
    "1. Guarda o número secreto e um contador de tentativas.\n2. Repete até acertar:\n   - pede um número\n   - soma 1 ao contador\n   - diz Too low ou Too high\n3. Diz Correct e o número de tentativas.",
    "Um ciclo que só para por dentro serve para o passo 2. while (1) repete para sempre, e break sai dele. Para também se o scanf não conseguiu ler um número, senão um texto deixava o ciclo a girar para sempre:",
    "Escreve o jogo com o número secreto 42, para o verificador saber a resposta. Pergunta com \"Guess: \". Mostra Too low, Too high, ou, no fim, Correct! It took N guesses.",
    "int secret = 42, guess, guesses = 0; e depois while (1) { ... }",
    "Lá dentro: printf(\"Guess: \"); if (scanf(\"%d\", &guess) != 1) break; guesses++;",
    "if (guess < secret) Too low, else if (guess > secret) Too high, senão mostra Correct e faz break.",
    "Quando passar, faz dele um jogo a sério, com um segredo ao acaso. rand(), de stdlib.h, dá um número grande ao acaso; % 100 + 1 transforma-o num de 1 a 100. srand(time(NULL)), com time.h, faz com que seja diferente de cada vez que corre:",
    "Compila-o e joga. O verificador não consegue testar esta versão, porque não saberia o segredo.",
  ],
};
