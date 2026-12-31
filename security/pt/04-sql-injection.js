module.exports = {
  source: "1a2998136785",
  texts: [
    "Às bases de dados fazem-se perguntas numa linguagem chamada SQL. sqlite3 vem com o Python e guarda uma base de dados inteira num ficheiro, ou, aqui, na memória. Todos os exemplos dos ecrãs seguintes começam com isto:",
    "O erro: construir o SQL juntando-lhe texto escrito pelo utilizador. Aqui, uma entrada que devia encontrar um só utilizador:",
    "O segundo \"name\" fecha a aspa e junta OR '1'='1', que é sempre verdade, por isso devolve todos os utilizadores. O texto do utilizador mudou o significado da pergunta. Isto é injeção de SQL.",
    "A correção: nunca ponhas texto do utilizador no SQL. Escreve ? onde vai um valor, e passa os valores à parte. A base de dados trata-os como simples valores, nunca como SQL:",
    "(name,) é um tuplo com um só valor. O ataque agora só procura um utilizador com esse nome estranho, e não encontra nenhum.",
    "O que impede a injeção de SQL?",
    "tirar as aspas do que foi escrito",
    "usar ? e passar os valores à parte",
    "Os ? mantêm os valores fora do próprio SQL.",
    "Com a mesma tabela users (ana/x1, rui/x2), escreve login(name, password), que devolve True só se uma linha corresponder aos dois, usando ?. Mostra login(\"ana\", \"x1\"), login(\"ana\", \"x2\") e login(\"ana\", \"' OR '1'='1\").",
    "db.execute(\"SELECT 1 FROM users WHERE name = ? AND password = ?\", (name, password))",
    ".fetchone() é None quando nada correspondeu.",
  ],
};
