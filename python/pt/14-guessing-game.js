module.exports = {
  source: "f97817ba2b23",
  texts: [
    "É altura de juntar tudo num programa a sério: um jogo de adivinhar o número.",
    "O programa pensa num número secreto. O jogador tenta adivinhar; o programa diz \"Too low\" (baixo de mais) ou \"Too high\" (alto de mais) até acertar, e depois diz quantas tentativas foram precisas.",
    "Usa quase todas as lições: variáveis (3), if (5), um ciclo while (6) e input com int (11).",
    "Planeia em palavras simples antes de escrever código. Os programadores fazem isto a toda a hora:",
    "1. Guarda o número secreto e um contador de tentativas.\n2. Repete até acertar:\n   - pede um palpite e transforma-o num número\n   - soma 1 ao contador\n   - diz Too low ou Too high\n3. Diz Correct e o número de tentativas.",
    "Um ciclo while serve para o passo 2, porque não podes saber à partida quantas tentativas vão ser. Um truque comum é while True, um ciclo que só acaba quando o código lá dentro faz break:",
    "Escreve o jogo com o número secreto 42, para o verificador saber a resposta. Pergunta com \"Guess: \". Mostra Too low, Too high, ou, no fim, Correct! It took N guesses.",
    "guesses = 0, e depois while True:",
    "Dentro do ciclo: guess = int(input(\"Guess: \")) e guesses += 1",
    "if guess < secret: Too low, elif guess > secret: Too high, else: mostra Correct e faz break.",
    "Quando passar, faz dele um jogo a sério: troca o 42 por um número ao acaso de 1 a 100. random vem com o Python; import torna-o disponível:",
    "random.randint(1, 100) inclui as duas pontas. Corre-o com python3 e joga. O verificador não consegue testar esta versão, porque não saberia o segredo.",
  ],
};
