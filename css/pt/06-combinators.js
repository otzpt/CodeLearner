module.exports = {
  source: "1c44b59c8734",
  texts: [
    "Um espaço entre dois seletores quer dizer \"dentro de\": nav a escolhe os elementos a em qualquer sítio dentro de um nav, por mais fundo que estejam:",
    "A segunda ligação não está dentro de um nav, por isso não fica a negrito.",
    "> quer dizer \"diretamente dentro de\": um filho, não um neto:",
    "Só o li de cima é filho direto de .menu. O li de dentro está noutro ul, por isso não fica navy por esta regra; mas herda navy do li que o contém, porque color passa para dentro.",
    "Qual escolhe só os filhos diretos?",
    "article p",
    "article > p",
    "> são os filhos diretos; um espaço é qualquer profundidade.",
    "Faz com que os p dentro de .card tenham color: gray, mas que um p diretamente dentro de .card > footer tenha font-size: 12px. A página: um div.card com um p \"Body\" e um footer com um p \"Small print\".",
    ".card p { color: gray; }",
    ".card > footer > p { font-size: 12px; }",
  ],
};
