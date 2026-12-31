module.exports = {
  source: "ad75e99ec07b",
  texts: [
    "document.createElement faz um elemento novo, que ainda não está na página. appendChild põe-no dentro de outro elemento, no fim:",
    "innerHTML dá o HTML que está dentro de um elemento, como texto.",
    ".remove() tira um elemento da página:",
    "Dar um valor a innerHTML também pode juntar elementos, mas nunca o faças com texto escrito por um visitante: se tiver tags, tornam-se elementos a sério, e alguns podem correr código. Usa createElement e textContent para tudo o que vem do visitante.",
    "Onde põe appendChild o elemento novo?",
    "no início",
    "no fim, dentro do pai",
    "Passa a ser o último filho.",
    "A página tem um input \"#item\", um botão \"#add\" e um ul vazio \"#cart\". Ao clicar, junta a #cart um li com o texto escrito, e depois limpa o input (value = \"\"). Junta \"milk\" e depois \"tea\", e depois mostra o número de li e o innerHTML do cart.",
    "const li = document.createElement(\"li\"); li.textContent = input.value; cart.appendChild(li);",
    "Depois input.value = \"\"; a seguir aos cliques, mostra cart.children.length e cart.innerHTML.",
  ],
};
