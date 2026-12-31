module.exports = {
  source: "6b5fb4025702",
  texts: [
    "As variáveis desaparecem quando um programa acaba. Para guardar algo, escreve-o num ficheiro. open(name, \"w\") abre um ficheiro para escrita (cria-o, ou esvazia-o se já existir), e with volta a fechá-lo quando o bloco acaba:",
    "\\n é uma linha nova. write não junta uma por ti.",
    "open(name) sozinho abre um ficheiro para leitura. .read() dá o ficheiro inteiro numa string:",
    "Percorrer um ficheiro com for dá uma linha de cada vez. Cada linha ainda acaba com o seu \\n, que .strip() tira:",
    "O que faz open(\"data.txt\", \"w\") a um ficheiro que já tem texto?",
    "junta ao fim",
    "esvazia-o primeiro",
    "recusa-se a abri-lo",
    "\"w\" começa com o ficheiro vazio. \"a\" (de append) juntaria ao fim.",
    "Abrir para leitura um ficheiro que não existe é um erro:",
    "with open(...) fecha o ficheiro por ti. \"w\" esvazia-o; \"a\" junta-lhe.",
    "Escreve as três linhas \"red\", \"green\" e \"blue\" em colours.txt. Depois lê o ficheiro e mostra cada linha com o seu número: 1 red, 2 green, 3 blue.",
    "with open(\"colours.txt\", \"w\") as f: e três f.write, cada um a acabar em \\n.",
    "Tem um contador que começa em 1, ou usa for number, line in enumerate(f, 1):",
  ],
};
