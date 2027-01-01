module.exports = {
  source: "b8c7868bcf16",
  texts: [
    "git restore file deita fora as mudanças por guardar de um ficheiro, e traz de volta a última versão guardada. Cuidado: essas mudanças desaparecem de vez:",
    "git restore --staged file tira uma mudança do stage, mas mantém-na no ficheiro. Usa-o quando acrescentaste algo por engano:",
    "password.txt volta a estar não seguido (??), e continua no disco.",
    "Puseste um ficheiro no stage por engano, mas queres manter as tuas mudanças. Que comando?",
    "git restore file",
    "git restore --staged file",
    "--staged só o tira do stage; restore simples deita as mudanças fora.",
    "git revert faz um commit novo que desfaz um antigo. O histórico guarda os dois, por isso nada se perde e é seguro em projetos partilhados:",
    "> /dev/null esconde as mensagens de um comando.",
    "restore deita fora mudanças por guardar; restore --staged tira do stage; revert desfaz um commit com um novo.",
    "Guarda num commit um ficheiro plan.txt com \"plan A\". Muda-o para \"plan B\" e faz um commit com \"Switch to B\". Depois desfaz esse commit com git revert e mostra o ficheiro.",
    "git revert --no-edit HEAD desfaz o commit mais novo.",
    "Esconde a mensagem do revert com > /dev/null, e depois cat plan.txt.",
  ],
};
