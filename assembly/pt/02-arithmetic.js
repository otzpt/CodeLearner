module.exports = {
  source: "82e06f5b04a0",
  texts: [
    "Mostrar um número é transformá-lo primeiro em algarismos, o que é um pequeno programa por si só. A partir daqui, uma rotina já feita, chamada print_int, está por cima de cada exemplo. Põe um número em rdi e faz call print_int para o mostrar:",
    "xor rdi, rdi põe rdi a 0; é a forma curta habitual de escrever mov rdi, 0.",
    "add e sub mudam o primeiro registo usando o segundo. inc soma 1, dec tira 1:",
    "Registos de uso geral: rax, rbx, rcx, rdx, rsi, rdi, r8 a r15. Cada um guarda 64 bits.",
    "imul multiplica. A divisão dá mais trabalho: div divide o número que está em rdx e rax juntos pelo seu operando, põe o resultado em rax e o resto em rdx. Por isso, põe primeiro rdx a 0:",
    "Depois de div rbx, onde está o resto?",
    "rax",
    "rdx",
    "rbx",
    "div põe o resultado em rax e o resto em rdx.",
    "Os resultados ficam no primeiro operando. Limpa rdx antes de div.",
    "Mostra (8 + 4) * 5, depois 100 a dividir por 7 (número inteiro), depois o resto de 100 a dividir por 7.",
    "mov rax, 8 / add rax, 4 / imul rax, 5 / mov rdi, rax / call print_int",
    "Para a divisão: mov rax, 100 / xor rdx, rdx / mov rbx, 7 / div rbx. Guarda rdx antes de mostrares rax, porque print_int muda registos.",
  ],
};
