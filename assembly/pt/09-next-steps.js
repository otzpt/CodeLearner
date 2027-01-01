module.exports = {
  source: "8e72ee943830",
  texts: [
    "Até agora, todos os programas pediram ao Linux para mostrar e para sair. Por baixo do Linux não há syscall: o código que arranca um computador fala com o próprio hardware. A primeira peça é um setor de arranque, 512 bytes que o computador carrega do disco e corre, num modo mais antigo de 16 bits:",
    "int 0x10 pede ao firmware, não a um sistema operativo, para mostrar um caráter. As últimas duas linhas enchem o ficheiro até 510 bytes e juntam os dois bytes que o marcam como arrancável.",
    "Este curso não consegue correr isso aqui: precisa de um computador inteiro, ou de um emulador de um. Para o experimentares com o QEMU:",
    "A pasta assembly/os do CodeLearner continua daqui: um carregador em duas fases, modo protegido, modo longo de 64 bits, um kernel em C e interrupções, cada um verificado no QEMU por assembly/check-os.py.",
    "O que usa um setor de arranque para mostrar texto, sem sistema operativo?",
    "syscall",
    "o firmware, através de int 0x10",
    "Ainda não há um sistema operativo para receber um syscall.",
  ],
};
