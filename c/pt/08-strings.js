module.exports = {
  source: "cd12bde2d545",
  texts: [
    "O C não tem um tipo à parte para texto. Uma string é um array de char, um caráter em cada, com um caráter extra escondido, '\\0', que marca onde o texto acaba:",
    "%s mostra uma string, %c um caráter. \"Ana\" ocupa 4 bytes: A, n, a e o '\\0'.",
    "string.h tem as ferramentas para strings. strlen conta os carateres antes do '\\0':",
    "%zu é o espaço para tamanhos, que é o que strlen e sizeof devolvem.",
    "== não compara o texto de duas strings: compara onde estão na memória. strcmp compara o texto, e dá 0 quando é igual:",
    "Como verificas que duas strings têm o mesmo texto?",
    "a == b",
    "strcmp(a, b) == 0",
    "== compara sítios na memória; strcmp compara os carateres.",
    "Para ler uma palavra escrita pelo utilizador, scanf com %s lê até ao primeiro espaço. Dá-lhe o limite de tamanho, um a menos do que o array, para uma palavra comprida não o transbordar. O nome de um array não precisa de &:",
    "Uma string é char[] a acabar em '\\0'. Compara com strcmp, nunca com ==.",
    "Pergunta \"Word? \" e lê uma palavra (até 49 carateres). Mostra quantas letras tem, depois mostra \"palindrome\" se se ler igual ao contrário, ou \"not a palindrome\".",
    "char word[50]; scanf(\"%49s\", word); e depois strlen(word).",
    "Compara word[i] com word[length - 1 - i] para cada i da primeira metade.",
  ],
};
