module.exports = {
  source: "a76679d19c37",
  texts: [
    "O HTML diz o que é cada parte de uma página; o CSS diz que aspeto tem: cores, tamanhos, espaços, disposição. O CSS pode ir num elemento <style>, no head da página.",
    "Um terminal não consegue desenhar a página, por isso este curso mostra o estilo com que cada elemento fica, e que regra lho deu. É exatamente essa a parte do CSS que surpreende as pessoas.",
    "Uma regra é um seletor, que escolhe elementos, e declarações entre { }, cada uma com uma propriedade, dois pontos, um valor e um ponto e vírgula:",
    "p como seletor escolhe todos os elementos p. O h1 não é um p, por isso não recebe nada.",
    "Vários seletores podem partilhar uma regra, separados por vírgulas. Um erro numa declaração, como dois pontos em falta, faz o browser saltar essa declaração sem dizer nada:",
    "font-size 30px não tem dois pontos, por isso é ignorado, sem nenhuma mensagem de erro. Se um estilo não aparece, verifica primeiro a pontuação.",
    "Em p { color: red; }, que parte é o seletor?",
    "p",
    "color",
    "red",
    "O seletor escolhe elementos; color: red é uma declaração.",
    "No <style>, faz com que cada h2 tenha color: purple, e cada li tenha font-size: 14px. O body tem <h2>Menu</h2> e um ul com dois li: \"Soup\" e \"Salad\".",
    "h2 { color: purple; }",
    "li { font-size: 14px; }",
  ],
};
