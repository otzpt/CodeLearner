module.exports = {
  source: "4717ccc40bfb",
  texts: [
    "Um formulário recolhe o que o visitante escreve. input é uma caixa onde se escreve; type diz de que tipo: text, email, password, number, checkbox. Uma label diz para que serve a caixa, e o seu atributo for indica o id do input:",
    "Clicar numa label põe o cursor na sua caixa, e os leitores de ecrã leem a label em voz alta para essa caixa. Cada input precisa de uma.",
    "name é o nome que o valor leva quando o formulário é enviado. placeholder é um texto de ajuda, a cinzento, dentro de uma caixa vazia; não é uma label, porque desaparece assim que o visitante escreve:",
    "type=\"email\" ou \"number\" faz o browser verificar o formato, e os telemóveis mostram o teclado certo.",
    "Como se liga uma label ao seu input?",
    "tem de vir mesmo antes dele",
    "o seu for é igual ao id do input",
    "for=\"x\" aponta para o elemento com id=\"x\".",
    "Cada input leva uma label, com o for igual ao id.",
    "Faz um formulário com uma label \"Name\" para um input de texto com o id e o name \"name\", e um botão de envio \"Send\".",
    "<label for=\"name\">Name</label>",
    "<input id=\"name\" type=\"text\" name=\"name\"> e <button type=\"submit\">Send</button>, tudo dentro de <form>",
  ],
};
