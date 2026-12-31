module.exports = {
  source: "5beb25708019",
  texts: [
    "É altura de juntar tudo num programa a sério: um jogo de adivinhar o número.",
    "O programa pensa num número secreto. O jogador tenta adivinhar; o programa diz \"Too low\" (baixo de mais) ou \"Too high\" (alto de mais) até acertar, e depois diz quantas tentativas foram precisas.",
    "Usa quase todas as lições: variáveis (3), if (5), um ciclo while (6), uma função (8), ask e Number (11).",
    "Planeia em palavras simples antes de escrever código. Os programadores fazem isto a toda a hora:",
    "1. Guarda o número secreto e um contador de tentativas.\n2. Repete até acertar:\n   - pede um palpite e transforma-o num número\n   - soma 1 ao contador\n   - diz Too low ou Too high\n3. Diz Correct e o número de tentativas.",
    "Um ciclo while serve para o passo 2, porque não podes saber à partida quantas tentativas vão ser. Um truque comum é while (true), um ciclo que só acaba quando o código lá dentro faz break:",
    "Escreve o jogo com o número secreto 42, para o verificador saber a resposta. Pergunta com \"Guess: \". Mostra Too low, Too high, ou, no fim, Correct! It took N guesses.",
    "let guesses = 0; e depois while (true) { ... }",
    "Dentro do ciclo: const guess = Number(await ask(\"Guess: \")); guesses = guesses + 1;",
    "if (guess < secret) Too low, else if (guess > secret) Too high, senão mostra Correct e faz break.",
    "Quando passar, faz dele um jogo a sério: troca o 42 por um número ao acaso de 1 a 100.",
    "Math.random() dá um decimal de 0 até 1 (sem incluir o 1). Vezes 100 fica de 0 a 99.99..., Math.floor corta os decimais, e + 1 torna-o de 1 a 100.",
    "Corre-o com node e joga. O verificador não consegue testar esta versão, porque não saberia o segredo.",
  ],
};
