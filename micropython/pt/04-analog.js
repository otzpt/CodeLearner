module.exports = {
  source: "711ce44a025b",
  texts: [
    "Muitos sensores dão uma tensão em vez de só ligado ou desligado: um sensor de luz, um botão rotativo. Um ADC (conversor de analógico para digital) transforma-a num número. Numa Pico, read_u16() dá de 0 a 65535, para 0 a 3.3 volts:",
    "sim.set_adc faz de sensor no PC.",
    "PWM faz uma espécie de contrário: liga e desliga um pino muito depressa, para um LED parecer mais fraco ou um motor rodar mais devagar. duty_u16 define quanto do tempo está ligado, de 0 a 65535:",
    "freq(1000) liga e desliga 1000 vezes por segundo, depressa de mais para se ver. // divide e deita fora os decimais.",
    "read_u16() devolve números em que intervalo?",
    "0 a 1023",
    "0 a 65535",
    "0 a 3.3",
    "u16 quer dizer um número de 16 bits sem sinal: de 0 a 65535.",
    "Põe 49152 no ADC 1 com sim.set_adc (só no PC). Lê-o, mostra a leitura, depois mostra-a como uma percentagem inteira de 65535, e depois define um PWM no pino 15 com esse mesmo duty e mostra o seu duty_u16().",
    "percent = raw * 100 // 65535",
    "pwm = PWM(Pin(15)); pwm.duty_u16(raw); print(pwm.duty_u16())",
  ],
};
