module.exports = {
  source: "868fb8a8fac4",
  texts: [
    "std::string guarda texto. + junta strings, == compara o texto delas, e .size() conta os carateres:",
    "Uma comparação mostra 1 para verdadeiro e 0 para falso.",
    "Cada caráter tem uma posição, a começar em 0. [ ] lê um, e .substr(start, length) tira um pedaço:",
    "Por isso uma palavra de 5 letras tem as posições 0 a 4, e a última é size() - 1.",
    "Em std::string s = \"cat\"; o que é s[1]?",
    "c",
    "a",
    "t",
    "c é 0, a é 1, t é 2.",
    "Números e strings convertem-se nos dois sentidos: std::to_string(number) faz texto, std::stoi(text) faz um int:",
    "As posições começam em 0; a última é size() - 1. to_string e stoi convertem.",
    "Cria std::string name = \"Bruno\". Mostra: Hello, Bruno! Your name has 5 letters. Depois mostra a primeira e a última letra numa linha, separadas por um espaço.",
    "\"Hello, \" + name + ...  ou vários pedaços com <<.",
    "name[0] e name[name.size() - 1], com \" \" entre eles.",
  ],
};
