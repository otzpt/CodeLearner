module.exports = {
  source: "63a77efe6d2b",
  texts: [
    "Ver um botão num ciclo pode falhar um toque muito curto. Uma interrupção é o contrário: é a própria placa que chama uma função tua no momento em que um pino muda, esteja o programa a fazer o que estiver:",
    "IRQ_FALLING quer dizer \"quando o pino passa de 1 a 0\", que é um toque. global deixa a função mudar uma variável feita fora dela.",
    "Um handler interrompe o programa em qualquer momento, por isso mantém-no muito pequeno: marca um aviso ou conta, e deixa o ciclo principal fazer o trabalho a sério. Mostrar texto ou esperar dentro de um handler pode dar problemas numa placa verdadeira.",
    "O que deve fazer um handler de uma interrupção?",
    "o máximo possível",
    "algo muito pequeno, como contar ou marcar um aviso",
    "Ele interrompe tudo o resto; o ciclo principal faz o que falta.",
    "Conta os toques no pino 7 com uma interrupção em IRQ_FALLING, usando um handler que soma 1 a um count global. Põe os níveis 0, 1, 0, 1, 0, 1, 0 no pino 7 com sim.drive (só no PC), e depois mostra count.",
    "def on_press(pin): global count; count += 1",
    "button.irq(handler=on_press, trigger=Pin.IRQ_FALLING)",
  ],
};
