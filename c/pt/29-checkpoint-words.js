module.exports = {
  source: "f2f6db808909",
  texts: [
    "Um ponto de controlo é um programa maior sem nada de novo. Usa texto (15), qsort (17), uma lista ou tabela que cresce (23 a 25) e ficheiros (12).",
    "A tarefa diz o que o programa tem de fazer. Como, é contigo. Decide primeiro no papel: o que guardas para cada palavra, e o que acontece quando uma palavra volta a aparecer?",
    "Constrói-o por partes e corre-o depois de cada uma:",
    "1. Lê as palavras e mostra-as, uma por linha.\n2. Limpa cada palavra: só letras, todas minúsculas.\n3. Conta-as.\n4. Ordena, e depois mostra as primeiras.",
    "tolower e isalpha, de ctype.h, trabalham com um caráter. Dá-lhes um unsigned char, porque um char pode ser negativo:",
    "Lê palavras até não haver mais (scanf deixa de dar 1). Fica só com as letras, em minúsculas; salta uma palavra que fique sem nenhuma. Mostra as 3 palavras mais usadas com as suas contagens, primeiro as mais usadas, e por ordem alfabética quando são iguais. Se houver menos de 3, mostra as que há. Não ponhas um limite à quantidade de palavras diferentes. Uma palavra tem até 49 letras.",
    "Um array de struct { char text[50]; int count; } que duplica com realloc chega. Uma tabela de hash é mais rápida para textos compridos.",
    "Quando passar, torna-o útil: lê de um ficheiro cujo nome vem da linha de comandos. main pode receber o que foi escrito depois do nome do programa:",
    "argc é quantos são e argv tem os textos; argv[0] é o nome do próprio programa. ./program book.txt dá argc 2 e argv[1] \"book.txt\". Depois usa fscanf(f, ...) no lugar de scanf(...).",
  ],
};
