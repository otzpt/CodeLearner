module.exports = {
  source: "23cd9b6ad46c",
  texts: [
    "Os elementos têm de fechar pela ordem contrária à que abriram, como caixas dentro de caixas: o último a abrir é o primeiro a fechar. Aqui, div, uma caixa para agrupar, tem um título e um parágrafo:",
    "div não desenha nada sozinho. Agrupa coisas, para o CSS lhes poder dar estilo em conjunto mais tarde.",
    "Se os fechares pela ordem errada, ou te esqueceres de um, o browser tem de adivinhar. Não para nem mostra um erro: constrói em silêncio uma árvore diferente, que depois tem mau aspeto ou se porta mal. Este curso mostra um aviso:",
    "O p ainda estava aberto quando o div fechou, por isso o browser fechou-o aí. Fecha sempre o que abres.",
    "Qual está bem encaixado?",
    "<p><em>hi</p></em>",
    "<p><em>hi</em></p>",
    "em foi o último a abrir, por isso é o primeiro a fechar.",
    "span é o gémeo do div para dentro de uma linha: agrupa algumas palavras sem partir a linha:",
    "class dá um nome a um elemento para lhe dar estilo, usado no curso de CSS. id é parecido, mas tem de ser único na página.",
    "Fecha pela ordem contrária à de abertura. div agrupa blocos; span agrupa palavras.",
    "Faz um div com o id \"card\" que tem um título h2 \"Ana\" e um parágrafo \"Likes \", seguido da palavra \"cats\" em em, e depois \".\".",
    "<div id=\"card\"> ... </div>",
    "<p>Likes <em>cats</em>.</p> dentro do div, depois do h2.",
  ],
};
