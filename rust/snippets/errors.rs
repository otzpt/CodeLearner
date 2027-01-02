fn half(n: i32) -> Result<i32, String> {    // a value, or what went wrong
    if n % 2 != 0 {
        return Err(format!("{n} is odd"));
    }
    Ok(n / 2)
}

fn half_of_text(text: &str) -> Result<i32, String> {
    let n: i32 = text.parse().map_err(|_| format!("{text} is not a number"))?;
    let h = half(n)?;           // ? gives an Err straight to the caller
    Ok(h)
}

fn main() {
    for text in ["10", "7", "five"] {
        match half_of_text(text) {
            Ok(n) => println!("{n}"),
            Err(problem) => println!("problem: {problem}"),
        }
    }
    println!("{}", half(7).unwrap_or(-1));  // or this value
    // half(7).unwrap() would stop the program
}
