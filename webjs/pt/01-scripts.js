module.exports = {
  source: "303437a8b0d6",
  texts: [
    "O HTML diz o que há numa página, o CSS que aspeto tem, e o JavaScript o que ela faz: reagir a cliques, verificar formulários, mudar a página enquanto está aberta. O JavaScript vai num elemento <script>, normalmente no fim do body, para a página por cima já existir quando ele corre.",
    "Um terminal não consegue mostrar uma página, por isso este curso corre os scripts da tua página num substituto do browser e mostra o que eles escrevem com console.log. Num browser a sério, o que console.log mostra está nas ferramentas de programador (F12, no separador Console).",
    "document é a página, como um objeto que o script pode usar. document.querySelector recebe um seletor de CSS e devolve o primeiro elemento que corresponde. .textContent é o texto do elemento:",
    "Os seletores são os mesmos do CSS: #id, .class, nomes de tags, e combinações.",
    "Quando nada corresponde, querySelector devolve null, e usar null como se fosse um elemento para o script:",
    "#mesage está mal escrito. Num browser a página aparece na mesma, mas o script para nessa linha, e o erro só aparece nas ferramentas de programador. Vai lá ver primeiro quando um script \"não faz nada\".",
    "O que devolve querySelector quando nada corresponde?",
    "um elemento vazio",
    "null",
    "null: nenhum elemento. Usá-lo é um TypeError.",
    "A página tem <h2 class=\"price\">12 euros</h2> e <p id=\"stock\">3 left</p>. Escreve um script que mostra o texto do preço, e depois o texto do stock.",
    "document.querySelector(\".price\").textContent",
    "document.querySelector(\"#stock\").textContent",
  ],
};
