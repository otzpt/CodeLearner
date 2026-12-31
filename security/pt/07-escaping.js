module.exports = {
  source: "a1d97f633bf5",
  texts: [
    "Uma página web é texto numa linguagem chamada HTML. Tags como <b>bold</b> dão-lhe forma, e <script> tem código que o browser corre. Um site que põe o comentário de um visitante diretamente na página deixa o comentário juntar tags:",
    "O browser de cada visitante corria esse script como se o site o tivesse escrito. Isto chama-se cross-site scripting, ou XSS.",
    "A correção é escapar o texto: transformar os carateres que têm um significado em HTML em códigos que só os mostram. html.escape faz isso:",
    "&lt; aparece como < no ecrã, mas o browser nunca o trata como o início de uma tag.",
    "Quando se deve escapar o texto do utilizador?",
    "só se parecer perigoso",
    "sempre que entra numa página",
    "Não consegues reconhecer todos os ataques; escapa tudo.",
    "A mesma regra do SQL e dos comandos: o texto do utilizador é dados, nunca código. Mantém-no à parte com ?, com listas ou escapando-o.",
    "Escreve comment_html(author, text), que devolve <li><b>AUTHOR</b>: TEXT</li> com os dois valores escapados. Mostra-o para (\"Ana\", \"hi!\") e para (\"<i>Rui</i>\", \"a & b\").",
    "return f\"<li><b>{html.escape(author)}</b>: {html.escape(text)}</li>\"",
    "& também passa a &amp;.",
  ],
};
