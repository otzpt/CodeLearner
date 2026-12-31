module.exports = {
  source: "6dd30434c0ec",
  texts: [
    "git diff mostra o que mudou e ainda não está no stage. As linhas que começam por + foram acrescentadas, as que começam por - foram tiradas:",
    "printf escreve várias linhas de uma vez; \\n é uma linha nova.",
    "Cada commit tem um id, um código comprido de letras e algarismos, chamado hash. git log --oneline mostra uma forma curta dele com cada mensagem. Os ids são diferentes de cada vez, por isso este curso mostra só as mensagens:",
    "A linha do for repete os comandos recuados para cada palavra.",
    "git show HEAD mostra o commit mais novo e o que ele mudou. HEAD quer dizer \"onde estás agora\", e HEAD~1 o commit anterior:",
    "commit -am acrescenta todos os ficheiros já seguidos e faz o commit, num só passo. HEAD~1:app.txt é o ficheiro como estava um commit atrás.",
    "No resultado de git diff, o que quer dizer uma linha que começa por +?",
    "uma linha tirada",
    "uma linha acrescentada",
    "+ é acrescentada, - é tirada.",
    "Guarda num commit um ficheiro version.txt com 1, com a mensagem \"One\", depois muda-o para 2 e faz um commit com \"Two\". Mostra o ficheiro como estava no primeiro commit, e depois o número de commits com git rev-list --count HEAD.",
    "git show HEAD~1:version.txt mostra a versão antiga.",
    "git rev-list --count HEAD mostra quantos commits há.",
  ],
};
