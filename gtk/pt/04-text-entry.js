module.exports = {
  source: "43c4bad61dab",
  texts: [
    "Uma GtkEntry é uma caixa de texto de uma linha. gtk_editable_get_text devolve o que lá está escrito. Uma função precisa muitas vezes de dois widgets, a caixa e o texto, por isso vão numa pequena struct passada como user_data:",
    "form é static, para ainda existir quando vem o clique, muito depois de activate ter acabado. Uma struct local em activate já tinha desaparecido.",
    "O texto é sempre uma string. Para o usares como número, converte-o e verifica-o: atoi transformava \"hello\" em 0 sem se queixar. strtol diz onde parou de ler, para saberes se o texto todo era um número. O exercício em baixo faz isso.",
    "Porque é form static, em vez de uma variável local em activate?",
    "static é mais rápido",
    "o clique acontece depois de activate acabar, por isso uma local já tinha desaparecido",
    "A função corre mais tarde; os seus dados ainda têm de existir.",
    "Constrói uma janela com uma caixa de texto, um botão \"Double\" e um texto. Ao clicar, lê a caixa; se for um número inteiro, mostra o dobro, senão mostra \"Not a number\".",
    "char *end; long n = strtol(text, &end, 10); o texto era um número se end != text && *end == '\\0'.",
    "g_strdup_printf(\"%ld\", n * 2) para o texto.",
  ],
};
