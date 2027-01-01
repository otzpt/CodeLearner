module.exports = {
  source: "dff7c897ecc0",
  texts: [
    "Um Arduino é um pequeno computador numa placa, feito para controlar luzes, motores e sensores. Os seus programas chamam-se sketches, escritos em C++ com a biblioteca do Arduino.",
    "Este curso corre os sketches no teu PC com um substituto da placa: não precisas de hardware. Os pinos passam a variáveis, e o tempo é simulado, por isso uma espera de um segundo não demora tempo nenhum. Onde o PC e uma placa verdadeira são diferentes, a lição diz.",
    "Cada sketch tem duas funções. setup() corre uma vez, quando a placa liga. Depois loop() corre vezes sem conta, até cortares a corrente. Serial manda texto para o computador a que a placa está ligada:",
    "Numa placa, loop() nunca parava. Aqui para ao fim de 3 vezes, para os exemplos acabarem. Serial.begin(9600) define a velocidade da ligação; 9600 é uma escolha comum.",
    "Serial.print não acaba a linha; Serial.println acaba. O texto vai entre aspas, os números não, e cada instrução acaba com um ponto e vírgula:",
    "Um loop() vazio está bem: a placa simplesmente não faz nada, para sempre. As duas funções têm de existir, mesmo vazias.",
    "Quantas vezes corre setup()?",
    "uma vez",
    "para sempre",
    "setup corre uma vez quando a placa liga; loop corre para sempre depois disso.",
    "setup() uma vez, loop() para sempre. Serial.begin antes de mostrar texto.",
    "Escreve um sketch que mostra \"Ana\" uma vez no setup, e depois mostra \"tick\" cada vez que loop corre (3 vezes, aqui).",
    "No setup: Serial.begin(9600); Serial.println(\"Ana\");",
    "No loop: Serial.println(\"tick\");",
  ],
};
