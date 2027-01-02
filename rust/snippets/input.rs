use std::io::{self, Write};

fn ask(question: &str) -> String {
    print!("{question}");
    io::stdout().flush().unwrap();        // show it now
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();  // adds to line, ENTER too
    line.trim().to_string()               // without the ENTER
}

fn main() {
    let name = ask("Name? ");
    match ask("Age? ").parse::<i32>() {   // text to number: it can fail
        Ok(age) => println!("{name} will be {}", age + 1),
        Err(_) => println!("A number, please."),
    }
}
