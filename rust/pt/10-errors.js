module.exports = {
  source: "d96fa41a897f",
  texts: [
    "Algo que pode falhar devolve um Result: ou Ok(value) ou Err(problem). parse é um exemplo. match trata os dois, para o programa continuar em vez de parar:",
    "parse::<i32>() diz para que tipo converter, quando não há um tipo de variável que o diga.",
    "As tuas funções também podem devolver um Result. O ? depois de uma chamada quer dizer \"se isto é um Err, devolve já esse Err da minha função\":",
    "{:?} mostra o próprio Result, por isso vês Ok(5) ou o Err.",
    "O que faz ? depois de uma chamada que deu um Err?",
    "para o programa",
    "devolve o Err da função atual",
    "ignora-o",
    "? passa o Err para quem chamou.",
    "Para os teus próprios erros, uma String é o tipo de problema mais simples. unwrap() é o contrário de tratar o erro: para o programa num Err:",
    "Result é Ok(value) ou Err(problem). match para o tratar; ? para o passar a quem chamou; unwrap só quando não pode falhar.",
    "Escreve fn divide(a: f64, b: f64) -> Result<f64, String>, que dá Err(\"cannot divide by 0\") quando b é 0.0, e senão Ok(a / b). Para (10.0, 4.0) e depois (1.0, 0.0), faz match do resultado: mostra o número, ou \"Error: \" e a mensagem. Depois mostra \"done\".",
    "if b == 0.0 { return Err(String::from(\"cannot divide by 0\")); }",
    "match divide(a, b) { Ok(v) => println!(\"{}\", v), Err(e) => println!(\"Error: {}\", e) }",
  ],
};
