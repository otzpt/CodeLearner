module.exports = {
  source: "ae637c025708",
  texts: [
    "É altura de juntar tudo: um jogo em que uma bola cai do topo, e moves uma raquete no fundo para a apanhar. Cada bola apanhada dá um ponto e deixa cair outra; falhar uma acaba o jogo.",
    "Planeia antes de escrever. Em cada frame:\n1. Move a raquete com as setas (lição 3).\n2. Move a bola para baixo pela sua velocidade vezes o tempo do frame.\n3. Se a bola tocar na raquete: soma um ponto, começa uma bola nova num x ao acaso.\n4. Se a bola passar do fundo: fim do jogo.\n5. Desenha tudo, e os pontos.",
    "Há duas peças da raylib novas. GetRandomValue(min, max) dá um número inteiro ao acaso, com as duas pontas incluídas. CheckCollisionCircleRec vê se um círculo toca num retângulo:",
    "A bola fica verde quando toca na raquete. DrawCircleV recebe o centro como um Vector2.",
    "Por que ordem deve um frame fazer o seu trabalho?",
    "desenhar, depois mover",
    "ler as teclas e mover, depois ver as colisões, depois desenhar",
    "Desenha o que resultou das mudanças do frame.",
    "Escreve o jogo: uma janela de 800 por 450, uma raquete de 120 por 20 perto do fundo que se move a 400 px/s, uma bola de raio 12 que cai a 200 px/s e acelera 20 px/s de cada vez que é apanhada, os pontos no canto, e uma mensagem \"Game over\" (com os pontos) quando uma bola é falhada.",
    "Guarda bool over = false; quando acabar, salta as mudanças e desenha a mensagem.",
    "Quando a apanhas: score++, ballSpeed += 20, ball.y = 0, ball.x = GetRandomValue(12, 788).",
  ],
};
