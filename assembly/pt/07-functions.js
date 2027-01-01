module.exports = {
  source: "e88a9f1a063e",
  texts: [
    "Uma função é uma etiqueta que chamas com call. call faz push do endereço da instrução seguinte e salta; ret faz pop desse endereço e salta de volta. print_int foi sempre uma. Por costume, o primeiro argumento vai em rdi, o segundo em rsi, e a resposta volta em rax:",
    "Este costume, chamado convenção de chamada, é o mesmo que o C usa em Linux, e é assim que assembly e C se podem chamar um ao outro.",
    "Como ret tira o seu endereço do topo da stack, uma função tem de deixar a stack exatamente como a encontrou. Um push sem pop faz ret saltar para um endereço errado:",
    "Onde deixa uma função a sua resposta, pelo costume habitual?",
    "rdi",
    "rax",
    "na stack",
    "Os argumentos vão em rdi, rsi, ...; o resultado volta em rax.",
    "Argumentos em rdi, rsi, rdx, rcx; resposta em rax; a stack como estava antes do ret.",
    "Escreve uma função largest que devolve em rax o maior de rdi e rsi. Usa-a para mostrar o maior de 3 e 9, e depois de 12 e 5.",
    "largest: mov rax, rdi / cmp rsi, rax / jle .done / mov rax, rsi / .done: ret",
    "mov rdi, 3 / mov rsi, 9 / call largest / mov rdi, rax / call print_int",
  ],
};
