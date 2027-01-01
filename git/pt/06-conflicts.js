module.exports = {
  source: "eab36166292f",
  texts: [
    "Se os dois branches mudaram a mesma linha, o Git não consegue saber qual manter. O merge para com um conflito:",
    "O Git escreve as duas versões no ficheiro, entre marcas. A parte depois de <<<<<<< é a tua (o branch atual), a parte depois de ======= é a do outro branch:",
    "Para acabar, escreve o ficheiro como ele deve ficar, sem as marcas, e depois faz add e commit. Esse commit completa o merge:",
    "git merge --abort cancela um merge a meio e põe tudo como estava.",
    "O que tem de acontecer antes de se poder fazer o commit de um merge com conflito?",
    "nada",
    "pôr o ficheiro na forma final e fazer git add",
    "És tu que decides o resultado; git add marca-o como resolvido.",
    "Faz com que o main e um branch chamado other mudem os dois a única linha de size.txt (começa com \"M\"; other põe \"L\"; main põe \"S\"). Faz merge de other para main, resolve o conflito escrevendo \"XL\", faz o commit, e mostra o ficheiro.",
    "Esconde a mensagem do merge: git merge -q other > /dev/null",
    "Depois echo \"XL\" > size.txt, git add size.txt, git commit -q -m \"Resolve\", cat size.txt",
  ],
};
