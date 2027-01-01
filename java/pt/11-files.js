module.exports = {
  source: "0e857f2e847b",
  texts: [
    "java.nio.file tem ferramentas curtas para ficheiros. Files.writeString escreve um ficheiro inteiro, criando-o ou substituindo-o. Files.readString lê-o todo de volta. Os métodos que mexem em ficheiros podem lançar IOException, por isso o main tem de dizer throws IOException:",
    "Files.readAllLines dá uma lista com uma String por linha, sem o \\n:",
    "Ler um ficheiro que não existe lança NoSuchFileException, que para o programa se não for apanhada:",
    "Porque é que o main diz throws IOException?",
    "torna os ficheiros mais rápidos",
    "os métodos de ficheiros podem falhar, e o Java quer que isso seja dito ou apanhado",
    "é decoração",
    "O Java exige que uma IOException seja apanhada ou declarada.",
    "Escreve as linhas \"red\", \"green\" e \"blue\" em colours.txt. Depois lê o ficheiro e mostra cada linha com o seu número: 1 red, 2 green, 3 blue.",
    "Files.writeString(Path.of(\"colours.txt\"), \"red\\ngreen\\nblue\\n\");",
    "Files.readAllLines, e depois um contador num ciclo for.",
  ],
};
