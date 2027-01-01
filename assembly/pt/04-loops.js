module.exports = {
  source: "b1f4a15b854f",
  texts: [
    "Um ciclo é um salto para trás. Aqui um contador vai de 1 a 4 e é somado a um total de cada vez:",
    "jle next manda o processador de volta para next: enquanto o contador for 4 ou menos.",
    "Chamar uma rotina dentro de um ciclo pede cuidado: a rotina pode mudar registos. print_int muda rax, rcx, rdx, rsi, rdi, r8 e r11, mas não mexe em rbx nem em r12 a r15. Por isso, guarda os contadores nesses:",
    "dec liga a flag de zero quando o resultado é 0, por isso jnz pode testá-la sem um cmp.",
    "Porquê usar rbx, e não rcx, como contador à volta de call print_int?",
    "rbx é mais rápido",
    "print_int pode mudar rcx, mas mantém rbx",
    "Espera-se que as rotinas mantenham rbx e r12-r15; rcx pode ser alterado.",
    "Um ciclo é um cmp e um salto para trás. Guarda em rbx ou r12 a r15 os valores de que precisas depois de um call.",
    "Mostra os números de 1 a 5, um por linha, e depois a soma de 1 a 100.",
    "Um ciclo com rbx de 1 a 5: mov rdi, rbx / call print_int / inc rbx / cmp rbx, 5 / jle ...",
    "Um segundo ciclo que soma r12 a r13, de 1 a 100, e depois mostra r13.",
  ],
};
