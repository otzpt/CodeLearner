module.exports = {
  source: "5d5deb1afcfe",
  texts: [
    "Um remote é outra cópia do repositório, normalmente num servidor como o GitHub, que várias pessoas partilham. git clone copia um, com o histórico todo. Aqui o \"servidor\" é só outra pasta, para o exemplo correr sem internet:",
    "--bare faz um repositório só com o histórico, como os servidores os guardam. origin é o nome que clone dá ao sítio de onde copiou. git push manda os teus commits para lá.",
    "git pull vai buscar o que os outros mandaram e junta-o ao teu branch:",
    "Ana e Rui têm cada um uma cópia completa. Rui fez push, e o pull de Ana trouxe esse commit.",
    "Se outra pessoa fez push primeiro, o teu push é recusado até fazeres pull dos commits dela:",
    "O teu push foi recusado porque o remote tem commits novos. O que fazes primeiro?",
    "push outra vez",
    "git pull",
    "O pull traz os commits dos outros; depois o teu push já passa.",
    "Faz um repositório bare hub.git e clona-o para uma pasta me. Em me, guarda num commit hello.txt com \"hi\" e faz push. Depois clona hub.git outra vez para uma pasta check e mostra check/hello.txt.",
    "git init -q --bare hub.git; git clone -q hub.git me 2> /dev/null; cd me",
    "Depois de git push -q origin main: cd .., git clone -q hub.git check, cat check/hello.txt",
  ],
};
