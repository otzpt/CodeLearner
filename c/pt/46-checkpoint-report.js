module.exports = {
  source: "33a5cc0854ef",
  texts: [
    "O último programa do curso junta processos e pipes (33, 34), texto (15), memória que cresce (23) e ordenação (17). Está perto do que faz o verificador deste curso: corre um programa, apanha o que ele mostra, e compara.",
    "Aqui não há passos e só há uma pista. Tens o que precisas. Planeia primeiro, em palavras simples, e escreve as partes de forma a poderes experimentar cada uma sozinha.",
    "Duas coisas em que pensar antes de começares:",
    "- E se um programa mostrar mais do que tens lugar para guardar?\n- E se uma linha do que lês não estiver na forma certa?",
    "Cada linha que lês é: name | command | expected output. As partes estão separadas por \" | \". Corre cada comando com sh -c, lê tudo o que ele mostra através de um pipe, e tira o último \\n. O teste passa se o resultado for o texto esperado e o código de saída for 0. No fim do que há para ler, mostra os testes que falharam, por ordem de nome, na forma \"FAIL name: got OUTPUT\" (ou \"FAIL name: code N\" se o código de saída não foi 0), e depois \"N of M passed\". Uma linha sem três partes mostra logo \"bad line N\" e não conta. Não há limite para o número de testes, o comprimento de uma linha, ou quanto um comando mostra. getline(&line, &room, stdin) lê uma linha de qualquer comprimento: começa com char *line = NULL e size_t room = 0, e liberta line no fim.",
    "Lê o pipe até ao fim antes do waitpid. Se esperares primeiro, um programa que mostra muito enche o pipe e fica à tua espera, enquanto tu esperas por ele.",
    "É o fim do curso de C. Começaste com printf, e já escreveste uma shell, um editor e um verificador de testes, e leste as listas do kernel.",
    "O que fazer a seguir: escolhe algo que queiras que exista, e escreve-o. Quando encontrares algo novo, procura-o na entrada Bibliotecas do launcher ou com man (man 2 para chamadas de sistema, man 3 para funções de C), e experimenta-o em dez linhas antes de o pores no teu programa.",
  ],
};
