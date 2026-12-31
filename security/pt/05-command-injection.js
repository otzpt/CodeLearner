module.exports = {
  source: "867d963c772b",
  texts: [
    "Os programas correm muitas vezes outros programas. subprocess.run faz isso. O erro é o mesmo do SQL: construir uma linha de comandos com texto escrito pelo utilizador e entregá-la à shell:",
    "A shell lê ; como \"e depois corre outro comando\", por isso o texto do utilizador correu um comando escolhido por ele. Com rm em vez de echo, tinham desaparecido ficheiros.",
    "A correção: passa uma lista, primeiro o programa e depois cada argumento, sem shell=True. Nenhuma shell lê o texto, por isso ; é só um caráter:",
    "Que chamada é segura com texto de um utilizador?",
    "run(f\"ls {path}\", shell=True)",
    "run([\"ls\", path])",
    "Uma lista passa o texto como um só argumento; nenhuma shell o interpreta.",
    "Escreve count_words(text), que corre [\"wc\", \"-w\"] com text passado como entrada (input=text, capture_output=True, text=True) e devolve o número como int. Mostra count_words(\"one two three\") e count_words(\"a; echo hacked\").",
    "result = subprocess.run([\"wc\", \"-w\"], input=text, capture_output=True, text=True)",
    "int(result.stdout) transforma o resultado num número.",
  ],
};
