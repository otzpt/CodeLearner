use std::fs::{self, OpenOptions};
use std::io::Write;

fn main() -> std::io::Result<()> {          // so ? can be used in main
    fs::write("notes.txt", "first\nsecond\n")?;    // erases the old one

    let mut file = OpenOptions::new().append(true).open("notes.txt")?;
    writeln!(file, "third")?;               // adds to the end

    let text = fs::read_to_string("notes.txt")?;
    for line in text.lines() {              // without the \n
        println!("{line}");
    }

    match fs::read_to_string("missing.txt") {
        Ok(_) => println!("it exists"),
        Err(_) => println!("no such file"),
    }
    Ok(())
}
