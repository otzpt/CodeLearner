module.exports = {
  source: "89fbefa9f1bb",
  texts: [
    "Uma struct junta vários valores, cada um com o seu nome e tipo, num tipo novo. As suas partes chamam-se membros, e chegas a elas com um ponto:",
    "A struct é definida uma vez, por cima do main, e acaba com }; . Depois, struct student é um tipo como int.",
    "typedef dá a um tipo um nome mais curto, para poderes escrever Student em vez de struct student. Um array de structs é a forma habitual de guardar registos:",
    "No exemplo acima, o que é class[1].name?",
    "Ana",
    "Rui",
    "Bea",
    "A posição 1 é o segundo registo; as posições começam em 0.",
    "Passar uma struct a uma função copia-a toda. Para a função a poder mudar, passa o endereço. Através de um ponteiro, chega-se aos membros com -> em vez de um ponto:",
    "s->grade é uma forma curta de (*s).grade: o grade da struct para onde s aponta.",
    "Um ponto para uma struct, -> através de um ponteiro para uma struct.",
    "Faz um typedef struct Item com um name (char[20]) e um price (int). Guarda pen 2, book 15 e bag 30 num array. Mostra cada um na forma \"name: price\", e depois o total.",
    "typedef struct { char name[20]; int price; } Item;",
    "Item items[] = {{\"pen\", 2}, {\"book\", 15}, {\"bag\", 30}};",
  ],
};
