module.exports = {
  source: "50d699224270",
  texts: [
    "Algumas propriedades passam de um elemento para tudo o que está dentro dele: as de texto, como color, font-size, font-family e text-align. Define-as uma vez no body e a página toda recebe-as:",
    "\"inherited from body\" (herdado de body) quer dizer que o elemento não tem nenhuma regra sua para isso, por isso fica com o valor do pai.",
    "Uma regra que escolhe o próprio elemento ganha sempre a um valor herdado, por mais específica que fosse a regra do pai:",
    "As propriedades da caixa, como border, margin, padding e background, não passam para dentro: uma border num div não desenha bordas à volta de tudo o que ele tem.",
    "body tem color: navy. Um p lá dentro não tem nenhuma regra de color. De que cor é?",
    "a cor normal do browser",
    "navy, herdada",
    "color passa de pai para filho.",
    "As ligações são uma exceção que o browser faz: mantêm a sua cor de ligação em vez de a herdarem. Para a mudares, escolhe a diretamente.",
    "As propriedades de texto passam para dentro; as da caixa não. Uma regra no próprio elemento ganha a tudo o que é herdado.",
    "Põe font-size: 20px e color: darkgreen no body, e color: black em .plain. O body tem um p \"Green\" e um p com a class plain \"Black\".",
    "body { font-size: 20px; color: darkgreen; }",
    ".plain { color: black; }",
  ],
};
