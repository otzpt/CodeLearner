module.exports = {
  source: "a766e94548b8",
  texts: [
    "Uma String guarda texto. + junta strings, .length() conta os carateres, e .toUpperCase() dá uma cópia em maiúsculas:",
    "Cada caráter tem uma posição, a começar em 0. charAt(i) lê um, e substring(start, end) tira um pedaço, até end mas sem o incluir:",
    "Em \"cat\", o que é charAt(1)?",
    "c",
    "a",
    "t",
    "c é 0, a é 1, t é 2.",
    "Aqui está a armadilha. == entre duas strings não compara o texto delas: pergunta se são o mesmo objeto na memória. .equals() compara o texto:",
    "O texto escrito pelo utilizador é sempre um objeto novo, por isso == falha exatamente quando importa. Usa sempre .equals() para texto.",
    "Compara texto com .equals(), nunca com ==. As posições começam em 0.",
    "Cria String name = \"Bruno\". Mostra: Hello, Bruno! Your name has 5 letters. Depois mostra a primeira e a última letra separadas por um espaço. Depois mostra se name é igual a \"bruno\" (em minúsculas).",
    "\"Hello, \" + name + \"! Your name has \" + name.length() + \" letters.\"",
    "name.charAt(0) + \" \" + name.charAt(name.length() - 1), e name.equals(\"bruno\").",
  ],
};
