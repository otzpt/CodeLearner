module.exports = {
  source: "4da40e1c07bb",
  texts: [
    "Muitos sensores dão uma tensão entre 0 e 5 volts em vez de só ligado ou desligado: um sensor de luz, um sensor de temperatura, um botão rotativo. analogRead transforma a tensão nos pinos A0 a A5 num número de 0 a 1023:",
    "raw * 5.0 / 1023 transforma o número de volta em volts; Serial.println mostra duas casas decimais. sim_set_analog faz de sensor no PC.",
    "map(value, fromLow, fromHigh, toLow, toHigh) passa um número de um intervalo para outro, por exemplo uma leitura de 0 a 1023 para uma percentagem de 0 a 100. Trabalha com números inteiros:",
    "for repete o bloco recuado com i = 0, 1, 2. readings[i] é o valor na posição i, a contar a partir de 0.",
    "analogWrite(pin, 0 a 255) faz, de certa forma, o contrário: liga e desliga um pino muito depressa, para um LED parecer mais fraco ou um motor rodar mais devagar. 255 é totalmente ligado. Só os pinos marcados com ~ na placa o podem fazer (3, 5, 6, 9, 10 e 11 numa Uno).",
    "analogRead dá números em que intervalo?",
    "0 a 255",
    "0 a 1023",
    "0 a 5",
    "analogRead é de 0 a 1023; analogWrite recebe de 0 a 255.",
    "Põe A1 a 900 com sim_set_analog(1, 900). Lê-o, mostra a leitura, depois mostra-a passada para 0-255, e depois mostra \"bright\" se a leitura for acima de 800, senão \"dim\".",
    "int raw = analogRead(A1);",
    "map(raw, 0, 1023, 0, 255)",
  ],
};
