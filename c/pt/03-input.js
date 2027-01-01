module.exports = {
  source: "001059c15008",
  texts: [
    "scanf lê o que o utilizador escreve. Recebe um espaço como os do printf, e a variável a preencher, com & antes do nome:",
    "A parte a negrito é o que foi escrito. & quer dizer \"o sítio onde esta variável vive\": o scanf precisa de saber onde pôr o número. A lição 9 explica-o por completo.",
    "Para um double, o scanf usa %lf (o l vem de long), enquanto o printf usa %f. Podes ler vários valores de uma vez:",
    "scanf devolve quantos valores conseguiu ler. Se o utilizador escrever algo que não é um número, lê 0 valores e a variável fica como estava:",
    "Porque precisa scanf(\"%d\", &age) do & ?",
    "faz de age um número",
    "diz ao scanf onde vive age, para ele a poder preencher",
    "é decoração",
    "scanf tem de escrever na variável, por isso precisa do sítio dela na memória.",
    "scanf(\"%d\", &x) para int, scanf(\"%lf\", &x) para double. Não te esqueças do &.",
    "Pergunta \"Width? \" e \"Height? \" (números inteiros) e mostra: Area: W*H",
    "Duas variáveis int, dois pares de printf + scanf.",
    "printf(\"Area: %d\\n\", width * height);",
  ],
};
