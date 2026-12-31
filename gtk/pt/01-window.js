module.exports = {
  source: "fad332f24e69",
  texts: [
    "O GTK é uma biblioteca para programas de secretária com janelas, botões e caixas de texto: o ambiente GNOME e muitas aplicações de Linux são feitos com ela. Este curso usa o GTK 4 a partir de C. Parte do princípio de que sabes o básico de C: variáveis, funções e ponteiros (o curso de C ensina-os).",
    "Um terminal não consegue mostrar uma janela, por isso cada exemplo é compilado com o GTK verdadeiro, e és tu que o corres para ver a janela. Para compilar e correr um:",
    "Um programa GTK é uma GtkApplication. Quando arranca, manda o sinal \"activate\", e a tua função ligada a esse sinal constrói a janela:",
    "Todos os programas GTK deste curso têm este mesmo main. Só activate muda.",
    "Linha a linha: gtk_application_new dá nome à aplicação (um id parecido com um endereço web ao contrário). g_signal_connect diz \"quando app mandar activate, chama a minha função activate\". g_application_run arranca-a e só volta quando a última janela fecha.",
    "GTK_WINDOW(window) é um cast: window é um ponteiro geral GtkWidget, e as funções de janelas querem-no como GtkWindow. (void) user_data cala o aviso de parâmetro não usado.",
    "Quando corre activate?",
    "quando o main começa",
    "quando a aplicação manda o sinal activate",
    "g_application_run manda-o depois de arrancar.",
    "Muda activate para a janela ter o título \"Notes\" e o tamanho 600 por 400.",
    "gtk_window_set_title(GTK_WINDOW(window), \"Notes\");",
    "gtk_window_set_default_size(GTK_WINDOW(window), 600, 400);",
  ],
};
