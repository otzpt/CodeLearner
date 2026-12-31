module.exports = {
  source: "d8c0df66bb2c",
  texts: [
    "Um script normalmente corre uma vez, quando a página carrega. Para reagir mais tarde, dá ao browser uma função para chamar quando algo acontece: um evento. addEventListener(\"click\", function) corre a função a cada clique:",
    "sim.click faz de rato. Não faz parte do browser; tudo o que começa por sim. só existe aqui no PC.",
    "Repara na ordem: \"listener added\" apareceu primeiro. A função não corre quando é acrescentada, só quando vem o clique. Tudo o que uma página faz depois de carregar funciona assim.",
    "Um contador guarda uma variável fora da função, para ela se manter entre cliques:",
    "Quando corre a função dada a addEventListener?",
    "logo",
    "cada vez que o evento acontece",
    "É o browser que a chama, a cada clique.",
    "Um clique também sobe por todos os elementos que contêm o que foi clicado. A função recebe um objeto event; event.target é o elemento que foi mesmo clicado:",
    "Um só listener na lista trata dos cliques em todos os pontos, mesmo os que forem acrescentados depois.",
    "addEventListener(\"click\", fn) corre fn a cada clique; event.target é o que foi clicado.",
    "A página tem um botão \"#toggle\" e um p \"#lamp\" com o texto \"off\". Cada clique troca o texto entre \"off\" e \"on\". Clica-lhe três vezes com sim.click (só no PC), e mostra o texto depois de cada clique.",
    "lamp.textContent = lamp.textContent === \"off\" ? \"on\" : \"off\";",
    "Dentro do listener, mostra lamp.textContent depois de o mudares.",
  ],
};
