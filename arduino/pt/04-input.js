module.exports = {
  source: "a236b2da9c34",
  texts: [
    "digitalRead(pin) lê um pino como HIGH ou LOW. Um botão costuma estar ligado entre o pino e a massa (0 volts), com INPUT_PULLUP: a placa mantém o pino HIGH, e carregar no botão puxa-o para LOW. Por isso, carregado lê-se LOW:",
    "sim_set_external não faz parte do Arduino. Faz o papel do teu dedo, para um sketch poder ser experimentado num PC. Tudo o que começa por sim_ existe só no PC.",
    "if toma uma decisão. == compara, e else corre quando a condição é falsa. Aqui o LED segue o botão:",
    "Com INPUT_PULLUP, o que se lê com o botão carregado?",
    "HIGH",
    "LOW",
    "O botão liga o pino à massa, puxando-o para LOW.",
    "Os botões verdadeiros ressaltam: os contactos de metal tocam-se e separam-se várias vezes em poucos milissegundos, por isso um toque pode parecer muitos. A solução simples é esperar cerca de 50 ms depois de uma mudança e ler outra vez antes de acreditar nela.",
    "INPUT_PULLUP: solto é HIGH, carregado é LOW. As funções sim_ existem só no PC.",
    "Lê um botão no pino 4 com INPUT_PULLUP. Em cada loop, mostra \"up\" se leres HIGH, senão \"down\". Só no fim do primeiro loop, carrega nele com sim_set_external(4, LOW) (usa um contador global).",
    "int loops = 0; como global; loops = loops + 1; no fim do loop.",
    "if (loops == 0) { sim_set_external(4, LOW); } antes de contar.",
  ],
};
