module.exports = {
  source: "611103836550",
  texts: [
    "Alguns ficheiros nunca deviam estar no histórico: resultados de compilação, registos, palavras-passe. Escreve os seus nomes ou padrões num ficheiro chamado .gitignore e o Git deixa de os mostrar. * corresponde a quaisquer carateres:",
    "O próprio .gitignore deve ir num commit, para todos partilharem a mesma lista.",
    "Uma tag dá a um commit um nome permanente, normalmente um número de versão. git tag mostra a lista, e a tag pode ser usada onde se espera um commit:",
    "Onde pões a lista de ficheiros que o Git não deve seguir?",
    "em .gitignore",
    "na mensagem do commit",
    ".gitignore tem os nomes e padrões a ignorar.",
    "Faz commit do .gitignore. Marca as versões com git tag v1.0.",
    "Num repositório novo, faz um .gitignore que ignora todos os ficheiros .tmp. Cria keep.txt e cache.tmp, acrescenta tudo com git add ., faz um commit, põe-lhe a tag v1, e mostra os ficheiros desse commit com git ls-tree --name-only v1.",
    "echo \"*.tmp\" > .gitignore",
    "git add . respeita o .gitignore, por isso cache.tmp fica de fora.",
  ],
};
