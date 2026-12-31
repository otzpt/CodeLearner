module.exports = {
  source: "1ced65a86bd2",
  texts: [
    "A stack (pilha) é memória usada como uma pilha de pratos. push põe um valor em cima; pop tira o de cima. O último a entrar é o primeiro a sair:",
    "O registo rsp tem sempre o endereço do topo da stack. push desce-o 8 bytes e escreve; pop lê e volta a subi-lo.",
    "O uso habitual: guardar um registo antes de código que o ia mudar, e recuperá-lo depois. Os push e os pop têm de estar aos pares, pela ordem contrária:",
    "push 5, push 6, e depois pop rax. O que fica em rax?",
    "5",
    "6",
    "O último valor a entrar é o primeiro a sair.",
    "Cada push precisa do seu pop, pela ordem contrária, senão a stack fica desacertada.",
    "Faz push dos números 10, 20 e 30, e depois pop de cada um para o mostrar, para saírem pela ordem 30, 20, 10.",
    "push 10 / push 20 / push 30",
    "Três vezes: pop rdi / call print_int.",
  ],
};
