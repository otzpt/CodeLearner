module.exports = {
  source: "83e788e9afdb",
  texts: [
    "Um botão manda o sinal \"clicked\" quando carregas nele. Liga-lhe uma função, da mesma forma que o main liga activate. O último argumento de g_signal_connect é passado à tua função como user_data, aqui o texto a mudar:",
    "on_click não corre quando é ligada, só quando o botão é clicado. Depois de activate acabar, o GTK espera por eventos e chama as tuas funções.",
    "Para guardar um número entre cliques, faz dele static: uma variável que vive durante o programa todo, não só durante uma chamada. g_strdup_printf constrói texto como o printf, e g_free devolve a sua memória:",
    "O que faz o último argumento de g_signal_connect?",
    "define o nome do sinal",
    "é passado à tua função como user_data",
    "É assim que a tua função recebe o widget que deve mudar.",
    "Constrói uma janela com um texto que começa em \"0\" e dois botões, \"+1\" e \"-1\", que mudam o número mostrado.",
    "Guarda static int value = 0; e duas funções, uma que soma e outra que subtrai.",
    "Os dois botões recebem o texto como user_data; cada um atualiza-o com g_strdup_printf(\"%d\", value).",
  ],
};
