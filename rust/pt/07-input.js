module.exports = {
  source: "1aa980f67bb5",
  texts: [
    "std::io::stdin().read_line junta a uma String a linha que o utilizador escreve, incluindo o ENTER do fim. trim() tira-o. print! (sem ln) não acaba a linha, e flush faz com que ela apareça antes de esperar:",
    "A parte a negrito é o que foi escrito. use, no topo, traz io e Write para o ficheiro. .unwrap() quer dizer \"para se isto falhou\"; a lição 10 mostra formas mais suaves.",
    "O que lês é sempre texto. .parse() faz dele um número, e o tipo vai na variável para o Rust saber que tipo de número é:",
    "Se o texto não for um número, parse falha, e unwrap para o programa:",
    "Porquê chamar .trim() antes de .parse()?",
    "para ser mais rápido",
    "para tirar o ENTER do fim da linha, que não é um algarismo",
    "read_line guarda a linha nova, e \"20\\n\" não é um número.",
    "Pergunta \"Width? \" e \"Height? \" (números inteiros) e mostra: Area: W*H",
    "Para cada um: print!, flush, read_line para uma String nova, e depois trim().parse().unwrap() para um i32.",
    "println!(\"Area: {}\", width * height);",
  ],
};
