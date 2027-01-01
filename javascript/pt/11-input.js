module.exports = {
  source: "5c9df72b3c89",
  texts: [
    "Até agora, todos os programas mostravam sempre o mesmo. Para reagir à pessoa que o usa, um programa tem de ler o que ela escreve.",
    "O Node não tem uma só instrução para \"faz uma pergunta e espera\". Estas linhas constroem uma, chamada ask. Copia-as para o topo de qualquer programa que faça perguntas; ainda não precisas de perceber todas as linhas:",
    "ask tem de esperar que escrevas, e esperar precisa de duas palavras especiais. A função que usa ask leva async, e cada chamada leva await. No fim, rl.close() deixa o programa acabar:",
    "Se te esqueceres do await, name ainda não tem a resposta, e a saudação sai errada. Se um programa mostrar [object Promise] ou Promise { <pending> }, procura um await em falta.",
    "O que ask devolve é sempre uma string, mesmo quando a pessoa escreve um número. Lembra-te, da lição 2, do que + faz com uma string:",
    "Number(...) transforma o texto escrito num número. Se o texto não for um número, por exemplo Number(\"hello\"), recebes NaN, de \"not a number\" (não é um número). Number.isNaN(value) verifica isso.",
    "Um utilizador escreve 10. O que mostra console.log(answer + 5)?",
    "15",
    "105",
    "answer é a string \"10\", por isso + junta. Usa Number(answer) + 5.",
    "Pergunta \"Your name? \" e depois \"Your age? \". Mostra: Hi NAME, next year you will be AGE+1.",
    "const name = await ask(\"Your name? \"); e o mesmo para age.",
    "Number(age) + 1 dentro da template string.",
  ],
};
