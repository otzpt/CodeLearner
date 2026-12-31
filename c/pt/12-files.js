module.exports = {
  source: "2e5d7e4ae012",
  texts: [
    "As variáveis desaparecem quando um programa acaba. Para guardar algo, escreve-o num ficheiro. fopen abre um ficheiro e devolve um ponteiro FILE, ou NULL se não conseguiu. \"w\" quer dizer escrever: cria o ficheiro, ou esvazia-o se já existir. fprintf escreve como o printf, e fclose fecha-o:",
    "\"r\" abre um ficheiro para leitura. fgets lê uma linha de cada vez para um array de char, e devolve NULL no fim do ficheiro:",
    "fgets guarda o \\n no fim de cada linha, e é por isso que o printf não tem nenhum.",
    "Abrir para leitura um ficheiro que não existe dá NULL. Verifica sempre antes de usares o ponteiro:",
    "return 1 no main diz a quem correu o programa que ele falhou.",
    "O que faz fopen(\"data.txt\", \"w\") a um ficheiro que já tem texto?",
    "junta ao fim",
    "esvazia-o primeiro",
    "recusa-se a abri-lo",
    "\"w\" começa com o ficheiro vazio. \"a\" (de append) juntaria ao fim.",
    "Escreve as linhas \"red\", \"green\" e \"blue\" em colours.txt. Depois lê o ficheiro e mostra cada linha com o seu número: 1 red, 2 green, 3 blue.",
    "fopen(\"colours.txt\", \"w\"), três fprintf, cada um a acabar em \\n, e fclose.",
    "Lê com fgets num ciclo while, tem um contador, e printf(\"%d %s\", number, line).",
  ],
};
