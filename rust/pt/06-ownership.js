module.exports = {
  source: "36cbd675df20",
  texts: [
    "Esta é a ideia em que o Rust assenta. Cada valor tem um dono, uma variável. Quando o bloco do dono acaba, o valor é limpo. Dar uma String a outra variável muda-a de dono: o nome antigo deixa de ter seja o que for:",
    "Os números simples são copiados em vez de mudarem de dono, por isso isto só acontece com valores como String e Vec.",
    "Passar uma String a uma função também a muda de dono. Para uma função poder ver um valor sem ficar com ele, empresta-o com &. Isso chama-se borrowing (pedir emprestado):",
    "word ainda tem o seu texto depois da chamada, porque shout só o pediu emprestado. .clone() faz uma cópia completa, quando precisas mesmo de duas.",
    "&mut empresta um valor de forma a que quem o recebe o possa mudar. A própria variável tem de ser mut:",
    "A regra: em cada momento, ou há qualquer número de empréstimos &, ou exatamente um &mut. Nunca os dois. É assim que o Rust impede duas partes de um programa de mudarem a mesma coisa ao mesmo tempo.",
    "let a = String::from(\"x\"); let b = a; Ainda podes mostrar a?",
    "sim",
    "não, o valor passou para b",
    "Uma String muda de dono; a já não tem nada.",
    "Escreve fn count_vowels(text: &String) -> i32 e fn add_exclamation(text: &mut String). Com let mut s = String::from(\"banana\"): mostra count_vowels(&s), chama add_exclamation(&mut s), e depois mostra s.",
    "for c in text.chars() passa por cada letra; \"aeiou\".contains(c) vê se é uma vogal.",
    "add_exclamation: text.push_str(\"!\");",
  ],
};
