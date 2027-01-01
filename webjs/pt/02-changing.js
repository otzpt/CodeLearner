module.exports = {
  source: "07787c6557ce",
  texts: [
    "Dar um valor a .textContent substitui o texto de um elemento, e o browser volta logo a desenhá-lo:",
    "classList junta e tira classes, para as regras de CSS dessas classes passarem ou deixarem de se aplicar. É a forma habitual de mudar o aspeto de algo:",
    "classList.toggle(\"x\") junta x se faltar e tira-a se lá estiver.",
    "querySelectorAll dá todos os que correspondem, e for...of passa por eles:",
    "Dar um valor a textContent põe lá texto simples, nunca tags de HTML, o que também o torna seguro para texto escrito pelo visitante.",
    "Qual muda o aspeto de um elemento da forma habitual?",
    "classList.add, com uma regra de CSS para essa classe",
    "voltar a escrever a página toda",
    "Os scripts trocam as classes; o CSS decide que aspeto tem cada classe.",
    "A página tem três li dentro de <ul id=\"tasks\">. Dá a cada li a class \"todo\", e depois muda o texto do primeiro li para \"DONE\". Mostra o className e o texto de cada li, separados por um espaço.",
    "document.querySelectorAll(\"#tasks li\") e um for...of com classList.add(\"todo\")",
    "document.querySelector(\"#tasks li\").textContent = \"DONE\"; e depois um segundo ciclo que mostra.",
  ],
};
