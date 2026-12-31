module.exports = {
  source: "75bf6c963f15",
  texts: [
    "O CSS também pode ir diretamente num elemento, no seu atributo style. Ganha a todas as regras da folha de estilos:",
    "Funciona, mas espalha o aspeto de uma página pelo HTML. Guarda-o para testes rápidos.",
    "!important depois de um valor faz uma declaração ganhar a todas as normais, seja qual for a especificidade:",
    "É tentador quando um estilo \"não pega\", mas depois a regra seguinte precisa de !important para voltar a ganhar, e a folha de estilos torna-se uma luta. Corrige antes a especificidade.",
    "O que costuma ser melhor do que juntar !important?",
    "outro !important",
    "um seletor mais específico, ou menos regras em conflito",
    "!important só faz a luta crescer.",
    "Um p tem o id \"msg\" e style=\"color: blue\". Junta uma regra #msg { color: orange; } e uma regra p { color: purple !important; }. Que cor ganha?",
    "Escreve as duas regras exatamente como estão.",
    "!important ganha à regra do id e também ao atributo style.",
  ],
};
