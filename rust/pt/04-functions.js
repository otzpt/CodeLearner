module.exports = {
  source: "a928d97b7d87",
  texts: [
    "fn faz uma função. Cada parâmetro tem um tipo, e -> diz o tipo que ela devolve. A última linha, escrita sem ponto e vírgula, é o valor devolvido:",
    "Escrever a função não a corre. Só area(3, 4) a corre. return value; também funciona, e usa-se para sair mais cedo.",
    "Um ponto e vírgula nessa última linha faz dela uma instrução que não devolve nada, e os tipos deixam de bater certo:",
    "O compilador aponta para o ponto e vírgula e sugere tirá-lo.",
    "Numa função que acaba com x + 1 (sem ponto e vírgula), o que é que ela devolve?",
    "nada",
    "o valor de x + 1",
    "A última expressão sem ; é o valor devolvido.",
    "Uma função sem -> não devolve nada. Está bem para funções que só mostram:",
    "&str é o tipo de um pedaço de texto. A lição 6 explica o &.",
    "fn name(param: Type) -> Type { última expressão }. Um ; na última linha não devolve nada.",
    "Escreve fn is_even(n: i32) -> bool e fn largest(a: i32, b: i32) -> i32. Mostra is_even(7), is_even(10) e largest(3, 9), um por linha.",
    "fn is_even(n: i32) -> bool { n % 2 == 0 }",
    "fn largest(a: i32, b: i32) -> i32 { if a > b { a } else { b } }",
  ],
};
