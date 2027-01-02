use std::io::{self, Write};
use std::time::{SystemTime, UNIX_EPOCH};

fn main() {
    // No random numbers in the standard library: the clock will do here.
    let now = SystemTime::now().duration_since(UNIX_EPOCH).unwrap();
    let _random = now.subsec_nanos() % 100 + 1;     // 1 to 100
    let secret = 42;                 // fixed here, so you can follow it
    let mut tries = 0;

    loop {
        print!("Guess: ");
        io::stdout().flush().unwrap();
        let mut line = String::new();
        if io::stdin().read_line(&mut line).unwrap() == 0 {
            break;                   // nothing more to read
        }
        let guess: u32 = match line.trim().parse() {
            Ok(n) => n,
            Err(_) => continue,      // not a number: ask again
        };
        tries += 1;
        if guess == secret {
            println!("Yes! {tries} tries");
            break;
        }
        println!("{}", if guess < secret { "higher" } else { "lower" });
    }
}
