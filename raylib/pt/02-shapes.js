module.exports = {
  source: "5e2a00c0e8f0",
  texts: [
    "A raylib desenha retângulos, círculos e linhas. As posições são em píxeis, a partir do canto superior esquerdo:",
    "DrawRectangle recebe x, y, largura, altura; DrawCircle recebe o centro e o raio. As versões ...Lines desenham só o contorno.",
    "Uma cor é uma Color: vermelho, verde, azul e alfa (opacidade), cada um de 0 a 255. A raylib tem nomes para as comuns; também podes fazer as tuas. As formas desenhadas depois ficam por cima:",
    "Um alfa de 100 em 255 deixa ver através do segundo retângulo, por isso vê-se o laranja por baixo.",
    "Duas formas sobrepõem-se. Qual fica por cima?",
    "a desenhada primeiro",
    "a desenhada por último",
    "Cada desenho pinta por cima do que já lá está.",
    "Desenha uma casa simples: um corpo castanho (Color {139, 69, 19, 255}) em (300, 200) com 200 por 150, um telhado triangular vermelho com DrawTriangle usando os pontos (400, 100), (300, 200) e (500, 200), por esta ordem (no ecrã, contrária aos ponteiros do relógio), e um sol, um círculo amarelo em (650, 80) com raio 40.",
    "DrawTriangle recebe três pontos Vector2: (Vector2){x, y}.",
    "A raylib só desenha um triângulo quando os seus pontos vão, no ecrã, no sentido contrário aos ponteiros do relógio: topo, depois esquerda, depois direita.",
  ],
};
