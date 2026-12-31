module.exports = {
  source: "d372255e7a20",
  texts: [
    "std::fs::write escreve um ficheiro inteiro, criando-o ou substituindo-o. std::fs::read_to_string lê-o todo de volta. Os dois dão um Result, porque os ficheiros podem falhar:",
    ".lines() passa por um texto uma linha de cada vez, sem o \\n:",
    "Ler um ficheiro que não existe dá um Err. Trata-o com match em vez de unwrap:",
    "O que faz fs::write a um ficheiro que já tem texto?",
    "junta ao fim",
    "substitui-o",
    "fs::write substitui o ficheiro todo.",
    "Escreve as linhas \"red\", \"green\" e \"blue\" em colours.txt. Depois lê o ficheiro e mostra cada linha com o seu número: 1 red, 2 green, 3 blue.",
    "fs::write(\"colours.txt\", \"red\\ngreen\\nblue\\n\").unwrap();",
    "for (i, line) in text.lines().enumerate() dá posições a partir de 0; mostra i + 1.",
  ],
};
