module.exports = {
  source: "c9a0f1361831",
  texts: [
    "Muitas vezes, duas regras dão um valor à mesma propriedade do mesmo elemento. O browser tem de escolher uma. Se os seletores são igualmente específicos, ganha a regra escrita por último:",
    "É por isso que se chama cascata: as regras de baixo passam por cima das anteriores.",
    "Mas um seletor mais específico ganha, esteja onde estiver escrito. Um id ganha a qualquer número de classes, e uma class ganha a qualquer número de nomes de elementos:",
    "p vem em último, mas perde das duas vezes: #main e .text são mais específicos do que p.",
    "Conta a especificidade como três números: ids, classes, nomes de elementos. #nav a é (1, 0, 1); .menu .item é (0, 2, 0). Compara a partir da esquerda: ganha o id.",
    "Quando um estilo \"não funciona\", normalmente está a ganhar uma regra mais específica noutro sítio. Este curso mostra que regra ganhou; num browser, as ferramentas de programador (F12) fazem o mesmo.",
    "Qual ganha: .card p ou #intro?",
    ".card p",
    "#intro",
    "Um id (1,0,0) ganha a uma class e um elemento (0,1,1).",
    "A página tem um p com id \"promo\" e class \"note\". Escreve três regras: p com color: black, .note com color: blue, #promo com color: gold, por esta ordem. Depois, a seguir a elas, uma segunda regra para p, com color: red. Com que cor fica o p?",
    "Escreve as quatro regras; a ordem só conta entre seletores igualmente específicos.",
    "#promo é o mais específico, por isso ganha, mesmo com p em último.",
  ],
};
