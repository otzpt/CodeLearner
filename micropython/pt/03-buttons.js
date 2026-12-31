module.exports = {
  source: "a584d52bb214",
  texts: [
    "Pin(number, Pin.IN, Pin.PULL_UP) faz de um pino uma entrada que a placa mantém alta (1). Um botão ligado entre esse pino e a massa puxa-o para 0 quando carregas. Por isso, carregado lê-se 0:",
    "sim.drive faz o papel do teu dedo, para o código poder ser experimentado num PC. Numa placa, tira essa linha.",
    "if toma uma decisão. Aqui o LED segue o botão:",
    "Com PULL_UP, o que se lê com o botão carregado?",
    "1",
    "0",
    "O botão liga o pino à massa.",
    "Os botões verdadeiros ressaltam: os contactos tocam-se e separam-se várias vezes em poucos milissegundos, por isso um toque pode parecer muitos. A solução simples é esperar cerca de 50 ms depois de uma mudança e ler outra vez antes de acreditar nela.",
    "PULL_UP: solto é 1, carregado é 0. sim.drive existe só no PC.",
    "Faz do pino 5 uma entrada com PULL_UP. Para cada um dos níveis 1, 1, 0, 1, por ordem: põe-no no pino 5 com sim.drive (só no PC), e depois mostra \"up\" ou \"down\". No fim, mostra quantas vezes leste down.",
    "for level in [1, 1, 0, 1]: sim.drive(5, level) e depois lê button.value()",
    "Põe downs = 0 antes do ciclo e soma 1 quando leres 0.",
  ],
};
