module.exports = {
  source: "4e8ab9905dd6",
  texts: [
    "String é texto que pode crescer. String::from faz uma a partir de um texto fixo; push_str junta-lhe texto; len() conta os seus bytes, que são o número de letras em texto sem acentos:",
    "format! constrói uma String da mesma forma que println! mostra: let label = format!(\"score {}\", 42);",
    "Um Vec guarda muitos valores de um só tipo, por ordem, e cresce. vec![...] faz um; push junta ao fim; as posições começam em 0:",
    "for s in &scores passa por todos os valores. O & deixa o ciclo olhar para eles sem ficar com o vector; a lição 6 explica.",
    "O Rust verifica todas as posições. Passar do fim para o programa com uma mensagem clara:",
    ".get(i) é a versão suave: dá Some(value), ou None quando a posição não existe. A lição 9 mostra como usar isso.",
    "Um vector tem 3 valores. Qual é a última posição válida?",
    "3",
    "2",
    "As posições vão de 0 a len() - 1.",
    "Faz um vector com as palavras \"rice\", \"beans\", \"oil\" e junta \"salt\" com push. Mostra quantos valores há, e depois cada um na sua linha, a começar por \"- \".",
    "let mut items = vec![\"rice\", \"beans\", \"oil\"]; e depois items.push(\"salt\");",
    "for item in &items { println!(\"- {}\", item); }",
  ],
};
