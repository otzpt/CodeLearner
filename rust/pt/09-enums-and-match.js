module.exports = {
  source: "64cdea0c442e",
  texts: [
    "Um enum é um tipo que é exatamente uma de uma lista fixa de escolhas. match olha para um valor e corre o ramo da escolha que ele é:",
    "&'static str é o tipo do texto escrito diretamente no programa. match tem de cobrir todas as escolhas; se te esqueceres de uma, o compilador recusa.",
    "O Rust não tem null, um valor \"nada\" que se pode meter em qualquer lado. Em vez disso, um valor que pode faltar é uma Option: ou Some(value) ou None. .get(i) num vector dá uma:",
    "Some(s) => ... corre com s a valer o que está lá dentro. O compilador obriga-te a tratar o None, por isso um valor em falta não pode ficar esquecido.",
    "O que dá vec![1, 2].get(7)?",
    "um erro",
    "None",
    "0",
    ".get dá None para uma posição que não existe.",
    "if let é um match curto, para quando só uma escolha interessa:",
    "match tem de cobrir todas as escolhas. Option é Some(value) ou None; trata os dois.",
    "Escreve fn grade(points: i32) -> &'static str usando match com intervalos: 90..=100 dá \"A\", 50..=89 dá \"pass\", tudo o resto (_) dá \"fail\". Mostra grade(95), grade(64) e grade(12).",
    "match points { 90..=100 => \"A\", 50..=89 => \"pass\", _ => \"fail\" }",
    "_ apanha tudo o que não foi apanhado acima.",
  ],
};
