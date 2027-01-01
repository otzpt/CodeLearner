module.exports = {
  source: "f803c90370b6",
  texts: [
    "Uma variável é uma caixa com nome para um valor, com um tipo escrito antes do nome. Uma variável feita fora das duas funções é global: mantém o seu valor entre as voltas de loop():",
    "Uma variável feita dentro de loop() começava do zero de cada vez.",
    "Uma placa tem muito pouca memória, por isso o tamanho de cada tipo conta. Na placa mais comum, a Uno, um int tem só 2 bytes: guarda de -32768 a 32767. Num PC tem 4 bytes. Os tipos com o tamanho no nome são iguais em todo o lado:",
    "uint8_t é 1 byte, de 0 a 255; int16_t são 2 bytes; uint32_t são 4 bytes, de 0 a cerca de 4 mil milhões. O u quer dizer unsigned: sem números negativos.",
    "Passar do intervalo de um tipo dá a volta para a outra ponta, sem nenhum erro:",
    "Mostra 253, depois 256 não cabe num byte e passa a 0, depois 3. Escolhe um tipo com tamanho para todos os valores a que ele pode chegar.",
    "Numa Uno, um int pode guardar 40000?",
    "sim",
    "não",
    "Um int da Uno vai até 32767. Usa int32_t ou uint16_t.",
    "Guarda um uint16_t total global a começar em 0. Cada vez que loop corre, soma-lhe 1000 e mostra-o.",
    "uint16_t total = 0; por cima de setup.",
    "No loop: total = total + 1000; Serial.println(total);",
  ],
};
