module.exports = {
  source: "8b5bd3f8762c",
  texts: [
    "A raylib é uma pequena biblioteca de C para jogos e gráficos: abrir uma janela, desenhar formas e texto, ler o teclado e o rato. Parte do princípio de que sabes o básico de C (o curso de C ensina-o).",
    "Um terminal não consegue mostrar uma janela, por isso cada exemplo é compilado com a raylib verdadeira, e és tu que o corres. Para compilar e correr um:",
    "Todos os programas raylib têm a mesma forma: abrem uma janela, e depois repetem um ciclo até ela ser fechada. Cada volta do ciclo desenha um frame (uma imagem), do zero:",
    "InitWindow abre uma janela de 800 por 450. SetTargetFPS(60) faz o ciclo correr 60 vezes por segundo. WindowShouldClose passa a true quando carregas em ESC ou fechas a janela.",
    "Desenha-se entre BeginDrawing e EndDrawing. ClearBackground limpa o último frame. DrawText recebe o texto, x e y em píxeis, um tamanho e uma cor. x cresce para a direita e y cresce para baixo: (0, 0) é o canto superior esquerdo.",
    "Onde fica o ponto (0, 0) no ecrã?",
    "no centro",
    "no canto superior esquerdo",
    "no canto inferior esquerdo",
    "y cresce para baixo, a partir do topo.",
    "Abre uma janela de 640 por 360 com o título \"My game\", com fundo preto, e o texto \"Press ESC to quit\" a branco, tamanho 20, em (20, 20).",
    "InitWindow(640, 360, \"My game\");",
    "ClearBackground(BLACK); DrawText(\"Press ESC to quit\", 20, 20, 20, WHITE);",
  ],
};
