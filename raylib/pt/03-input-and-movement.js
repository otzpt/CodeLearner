module.exports = {
  source: "5034804b756d",
  texts: [
    "IsKeyDown(KEY_RIGHT) é true em todos os frames em que a tecla está carregada; IsKeyPressed é true só no frame em que ela desceu. Move pela velocidade vezes GetFrameTime(), os segundos desde o último frame, para a velocidade ser a mesma em computadores rápidos e lentos:",
    "Mover antes 3 píxeis fixos por frame era duas vezes mais rápido numa máquina que desenha o dobro dos frames.",
    "GetMousePosition dá um Vector2 com x e y. IsMouseButtonPressed diz-te se houve um clique. CheckCollisionPointRec vê se um ponto está dentro de um retângulo, que é como se fazem os botões:",
    "TextFormat constrói texto como o printf. O seu resultado só é válido até à chamada seguinte, por isso usa-o logo.",
    "Porquê multiplicar o movimento por GetFrameTime()?",
    "para tornar tudo mais lento",
    "para a velocidade ser a mesma, seja qual for o número de frames por segundo",
    "Transforma uma velocidade por segundo num movimento por frame.",
    "Desenha um quadrado de 50 por 50 que se move para a esquerda e para a direita com as setas, a 300 píxeis por segundo, e que não pode sair da janela (x fica entre 0 e 800 - 50). Mostra o seu x com TextFormat no canto superior esquerdo.",
    "Depois de mover: if (x < 0) x = 0; if (x > 750) x = 750;",
    "DrawText(TextFormat(\"x = %.0f\", x), 10, 10, 20, BLACK);",
  ],
};
