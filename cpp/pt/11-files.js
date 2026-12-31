module.exports = {
  source: "bd962fa86df7",
  texts: [
    "<fstream> dá ficheiros que funcionam como std::cout e std::cin. std::ofstream escreve um ficheiro, criando-o ou esvaziando-o primeiro. Fecha-se sozinho quando a variável deixa de existir, no } final:",
    "std::ifstream lê um ficheiro. std::getline num ciclo while lê uma linha de cada vez, e para no fim do ficheiro:",
    "getline não guarda o \\n, por isso o cout junta um.",
    "Um ficheiro que não se consegue abrir não para o programa sozinho: simplesmente não se lê nada. Testa-o antes de o usares:",
    "O que faz std::ofstream out(\"data.txt\"); a um ficheiro que já tem texto?",
    "junta ao fim",
    "esvazia-o primeiro",
    "Abrir para escrita começa com o ficheiro vazio; std::ios::app juntaria ao fim.",
    "Escreve as linhas \"red\", \"green\" e \"blue\" em colours.txt. Depois lê o ficheiro e mostra cada linha com o seu número: 1 red, 2 green, 3 blue.",
    "Escreve dentro de { } com std::ofstream, para ele se fechar antes de leres.",
    "Lê com getline num ciclo while e vai contando.",
  ],
};
