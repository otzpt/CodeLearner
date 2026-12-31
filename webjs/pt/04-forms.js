module.exports = {
  source: "ba15eca4d94e",
  texts: [
    "O .value de um input é o que lá está escrito neste momento. O evento \"input\" dispara a cada mudança, para uma página poder reagir enquanto o visitante escreve:",
    "sim.type faz de teclado, só no PC, como sim.click.",
    ".value é sempre uma string, mesmo numa caixa de números. Transforma-o num número antes de fazeres contas, senão + junta em vez de somar:",
    "Um input tem 10. Quanto é input.value + 5?",
    "15",
    "\"105\"",
    ".value é uma string. Usa Number(input.value) + 5.",
    "Nunca confies no que foi escrito. Verifica-o antes de o usares, e diz ao visitante o que está errado:",
    ".value é sempre texto: converte com Number() e verifica-o antes de o usares.",
    "A página tem um input \"#celsius\", um botão \"#convert\" e um p \"#out\". Ao clicar, põe o valor em Fahrenheit (C * 9 / 5 + 32) em #out seguido de \" F\", e mostra-o. Escreve 100 e clica, depois escreve 0 e clica (com sim.type e sim.click, só no PC).",
    "const c = Number(document.querySelector(\"#celsius\").value);",
    "out.textContent = (c * 9 / 5 + 32) + \" F\"; console.log(out.textContent);",
  ],
};
