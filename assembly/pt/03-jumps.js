module.exports = {
  source: "6b1208272cb2",
  texts: [
    "Não há if. Em vez disso, cmp compara dois valores, e uma instrução de salto só vai para uma etiqueta quando a comparação deu um certo resultado. je salta se são iguais, jne se não são, jl se é menor, jg se é maior, jle e jge incluindo o igual. jmp salta sempre:",
    "Lê assim: se rax < 50, vai para fail; senão continua, põe rdi a 1, e salta por cima da parte fail até done. Sem esse jmp done, o programa caía logo em fail e punha também rdi a 0. As instruções correm sempre uma a seguir à outra, a não ser que algo salte.",
    "Depois de cmp rax, 50 com rax = 50, jl salta?",
    "sim",
    "não",
    "50 não é menor do que 50. jle saltava.",
    "As etiquetas que começam por um ponto, como .skip, pertencem à última etiqueta simples acima delas, por isso o mesmo nome curto pode ser usado em rotinas diferentes:",
    "neg troca o sinal. Isto mostra a distância de -7 até zero.",
    "cmp e depois um salto condicional. Lembra-te do jmp por cima do outro ramo.",
    "Põe 64 em rax. Mostra 2 se for 80 ou mais, 1 se for 50 ou mais, e 0 nos outros casos.",
    "cmp rax, 80 / jge great, depois cmp rax, 50 / jge good, depois o caso do 0.",
    "Cada ramo põe um valor em rdi e salta para uma etiqueta done: comum, que chama print_int.",
  ],
};
