module.exports = {
  source: "3f5a228a0530",
  texts: [
    "Texto são bytes, um por caráter. Um costume comum é acabá-lo com um byte 0, para o código saber onde ele para. Contar os bytes antes do 0 dá o seu comprimento:",
    "Um caráter é só um número: 'a' é 97, 'A' é 65. As letras minúsculas estão 32 acima das suas maiúsculas, por isso subtrair 32 transforma uma na outra:",
    "A linha nova (10) depois das cinco letras fica como está, porque o ciclo para no 5.",
    "Que número é o caráter 'B'?",
    "66",
    "98",
    "'A' é 65, por isso 'B' é 66; 'b' é 98.",
    "Com sentence: db \"how many vowels here\", 0, conta as letras a, e, i, o e u e mostra a contagem.",
    "Percorre os bytes até ao 0, carregando cada um com movzx rax, byte [sentence + rbx].",
    "Compara-o com 'a', 'e', 'i', 'o' e 'u', um de cada vez; salta para um inc r12 quando um corresponder.",
  ],
};
