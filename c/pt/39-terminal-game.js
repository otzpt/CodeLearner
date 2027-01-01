module.exports = {
  source: "86ede31f1080",
  texts: [
    "Este projeto junta as duas últimas lições: códigos de escape para desenhar, e termios para ler teclas. És o @ numa sala, e apanhas moedas com as setas.",
    "Quase todos os programas que enchem o ecrã têm os mesmos três passos, vezes sem conta:",
    "1. Desenha tudo, a partir do estado atual.\n2. Espera por uma tecla.\n3. Muda o estado.",
    "O estado são só algumas variáveis: onde está o jogador, onde estão as moedas, quantas tens. Mantém separados o desenhar e o mudar: draw não muda nada, e a parte que move não desenha nada. Assim, cada uma pode estar errada sozinha, e é mais fácil de reparar.",
    "Limpar o ecrã todo a cada tecla fá-lo piscar. Vai antes para o canto superior esquerdo e desenha por cima do que lá está. Esconde o cursor enquanto jogas e volta a mostrá-lo no fim:",
    "putchar mostra um caráter.",
    "A sala tem 10 de largura e 5 de altura, desenhada com pontos. O jogador @ começa na coluna 0, linha 0. Há moedas, $ a amarelo, na coluna 3 linha 0, coluna 3 linha 2 e coluna 9 linha 4. As setas movem o jogador, que não pode sair da sala. Por baixo da sala, mostra \"coins N of 3\". Quando todas estiverem apanhadas, ou se carregar em q, mostra \"well done\" ou \"bye\" na linha seguinte e acaba, deixando o terminal como estava.",
    "Guarda as moedas num array de struct { int x, y, taken; }.",
    "Desenha depois de cada movimento, também do último, antes de mostrares well done.",
    "Quando passar, torna-o teu. Algumas ideias, das fáceis às difíceis:",
    "- Paredes, a partir de um mapa num array de strings.\n- Moedas em sítios ao acaso (lição 14).\n- Conta os movimentos, e guarda o melhor resultado num ficheiro (lição 12).\n- Um inimigo que se move sozinho. Para isso, read não pode esperar para sempre: com now.c_cc[VMIN] = 0 e now.c_cc[VTIME] = 2, dá 0 ao fim de 0.2 segundos sem uma tecla.",
  ],
};
