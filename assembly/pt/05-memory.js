module.exports = {
  source: "9e3e8c88b0c8",
  texts: [
    "Só há 16 registos gerais, por isso a maioria dos dados vive na memória. Uma etiqueta dá nome a um endereço; os parênteses retos querem dizer \"o valor que está nesse endereço\". dq reserva valores de 8 bytes (64 bits):",
    "mov rax, score (sem parênteses retos) punha em rax o próprio endereço, não o valor lá guardado.",
    "Vários valores seguidos fazem um array. Cada valor de dq tem 8 bytes, por isso o elemento i está em endereço + i * 8, que se escreve [prices + rbx * 8]:",
    "As posições começam em 0. Nada verifica se rbx fica abaixo de 4: ler além do fim lê, sem avisar, o que vier a seguir.",
    "Os tamanhos contam. db é 1 byte, dw 2, dd 4, dq 8. Quando o NASM não consegue saber o tamanho por um registo, di-lo: byte, word, dword ou qword:",
    "Um byte guarda de 0 a 255, por isso 300 dá a volta e fica 44. movzx copia um valor pequeno para um registo grande, preenchendo o resto com zeros.",
    "Com values: dq 10, 20, 30, o que é [values + 2 * 8]?",
    "20",
    "30",
    "A posição 2 é o terceiro valor.",
    "Com numbers: dq 4, 8, 15, 16, 23, 42 em section .data, mostra o maior valor e depois o total.",
    "Começa o maior (r13) com [numbers]; faz um ciclo com rbx de 0 a 5; compara o elemento com r13 e troca quando for maior.",
    "Carrega primeiro o elemento para um registo (mov rax, [numbers + rbx * 8]), e depois compara e soma.",
  ],
};
