module.exports = {
  source: "709ab259c1ba",
  texts: [
    "Um programa que serve ficheiros de uma pasta recebe muitas vezes o nome do ficheiro do utilizador. .. num caminho quer dizer \"a pasta de cima\", por isso um nome como ../secret.txt sai da pasta:",
    "O utilizador pediu um ficheiro de public e recebeu um de fora dela.",
    "A correção: descobre o caminho completo verdadeiro, e recusa tudo o que não estiver dentro da pasta. os.path.realpath resolve .. e as ligações:",
    "commonpath dá a pasta mais comprida que os dois caminhos têm em comum. Se não for BASE, o ficheiro está fora.",
    "O que quer dizer .. num caminho?",
    "a pasta atual",
    "a pasta de cima",
    ".. sobe um nível.",
    "Escreve is_inside(base, name), que devolve True só se base junto com name, resolvido com os.path.realpath, ficar dentro de realpath(base). Mostra is_inside(\"docs\", \"a.txt\"), is_inside(\"docs\", \"../etc/passwd\") e is_inside(\"docs\", \"sub/../b.txt\").",
    "base = os.path.realpath(base); path = os.path.realpath(os.path.join(base, name))",
    "return os.path.commonpath([base, path]) == base",
  ],
};
