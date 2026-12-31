module.exports = {
  source: "1b569c1adb60",
  texts: [
    "Tudo o que vês numa janela é um widget: um texto (label), um botão, uma caixa de texto. Uma janela tem um só filho. Para mostrares vários, põe-nos numa GtkBox, que alinha os seus filhos na vertical ou na horizontal:",
    "8 é o espaço entre os filhos, em píxeis. O main é o mesmo da lição 1.",
    "As caixas vão dentro de caixas. Uma caixa horizontal dentro de uma vertical faz uma linha; as margens dão espaço à volta de um widget:",
    "Uma janela precisa de um texto e de dois botões. O que os contém?",
    "a janela, diretamente",
    "uma GtkBox, posta como filha da janela",
    "Uma janela tem um filho; uma caixa tem muitos.",
    "Constrói uma janela com uma caixa vertical que tem um texto \"Shopping list\" e três botões: \"Milk\", \"Bread\" e \"Eggs\".",
    "GtkWidget *box = gtk_box_new(GTK_ORIENTATION_VERTICAL, 8);",
    "gtk_box_append(GTK_BOX(box), gtk_button_new_with_label(\"Milk\")); e assim por diante, e depois gtk_window_set_child.",
  ],
};
