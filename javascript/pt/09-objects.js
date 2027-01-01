module.exports = {
  source: "c5fdc2815758",
  texts: [
    "Um array guarda valores por ordem de posição. Um objeto guarda valores por nome. Cada par de nome e valor chama-se propriedade:",
    "Lê uma propriedade com um ponto: student.name. É mais claro do que um número de posição, porque o nome diz o que o valor é.",
    "Podes mudar uma propriedade ou juntar uma nova da mesma forma. Pedir uma propriedade que não existe dá undefined, tal como uma posição que falta num array:",
    "Os arrays e os objetos usam-se muitas vezes juntos, como uma lista de objetos:",
    "No exemplo acima, o que é students[1].name?",
    "Ana",
    "Rui",
    "Bea",
    "A posição 1 é o segundo valor, porque as posições começam em 0.",
    "Dois objetos com o mesmo conteúdo continuam a ser dois objetos separados. === pergunta \"é o mesmo objeto?\", não \"parecem iguais?\". E c = a não copia: dá um segundo nome ao mesmo objeto, por isso uma mudança através de c também aparece em a:",
    "Os objetos guardam valores por nome. = dá um segundo nome a um objeto; não o copia.",
    "Cria um array de três objetos, cada um com um name e um price: \"pen\" 2, \"book\" 15, \"bag\" 30. Mostra cada um na forma name: price, e depois mostra o total dos preços.",
    "Cada um tem esta forma: { name: \"pen\", price: 2 }.",
    "Percorre-os com for...of, mostra `${item.name}: ${item.price}`, e soma item.price a um total.",
  ],
};
