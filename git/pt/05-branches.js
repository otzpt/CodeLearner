module.exports = {
  source: "a24d0f3e5bbe",
  texts: [
    "Um branch (ramo) é uma linha separada de commits. Podes experimentar algo num branch sem mexer na linha principal. git switch -c name faz um branch e passa para ele; git branch mostra a lista, com * no atual:",
    "Os commits feitos num branch ficam nele. Voltar ao main traz de volta a versão dos ficheiros do main:",
    "A pasta mostra sempre o branch em que estás.",
    "git merge traz os commits de outro branch para o atual. Quando o main não mudou desde que o branch começou, o Git só avança o main:",
    "Estás no main e corres git merge feature. Que branch muda?",
    "feature",
    "main",
    "merge traz o outro branch para aquele em que estás.",
    "Guarda num commit readme.txt com \"draft\" no main. Faz um branch chamado fix, muda o ficheiro para \"final\" e faz um commit. Volta ao main e mostra o ficheiro, depois faz merge de fix e mostra o ficheiro outra vez.",
    "git switch -q -c fix, muda o ficheiro, git commit -q -am \"...\"",
    "git switch -q main, cat, git merge -q fix, cat.",
  ],
};
