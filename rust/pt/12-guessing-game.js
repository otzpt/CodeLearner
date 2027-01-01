module.exports = {
  source: "c26ea105f871",
  texts: [
    "É altura de juntar tudo num programa a sério: um jogo de adivinhar o número.",
    "O programa pensa num número secreto. O jogador tenta adivinhar; o programa diz \"Too low\" (baixo de mais) ou \"Too high\" (alto de mais) até acertar, e depois diz quantas tentativas foram precisas.",
    "Planeia primeiro:\n1. Guarda o número secreto e um contador de tentativas.\n2. Repete até acertar: pergunta, conta, diz se é baixo ou alto.\n3. Diz Correct e o número de tentativas.",
    "loop repete para sempre e break sai dele. read_line devolve quantos bytes leu; 0 quer dizer que não há mais nada para ler, por isso para também nesse caso:",
    "Podes comparar dois números com match em a.cmp(&b), que dá Less, Greater ou Equal, de std::cmp::Ordering.",
    "Escreve o jogo com o número secreto 42, para o verificador saber a resposta. Pergunta com \"Guess: \". Mostra Too low, Too high, ou, no fim, Correct! It took N guesses.",
    "let mut guesses = 0; loop { ... }",
    "print!(\"Guess: \"); flush; let mut text = String::new(); if io::stdin().read_line(&mut text).unwrap() == 0 { break; }",
    "let guess: i32 = text.trim().parse().unwrap(); guesses += 1; e depois if/else if/else.",
    "Quando passar, faz dele um jogo a sério. A biblioteca padrão do Rust não tem números ao acaso; os projetos a sério juntam um pacote para isso com o cargo. Sem um, a hora atual em nanossegundos serve:",
    "Compila-o e joga. O verificador não consegue testar esta versão, porque não saberia o segredo.",
  ],
};
