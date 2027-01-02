fn twice(n: i32) -> i32 {     // takes an i32, gives back an i32
    n * 2                     // no ; on the last line: this is the result
}

fn grade(points: i32) -> &'static str {
    if points < 0 {
        return "impossible";  // return leaves early
    }
    if points >= 50 { "pass" } else { "fail" }
}

fn greet(name: &str) {        // no ->: gives nothing back
    println!("Hi, {name}");
}

fn main() {
    println!("{}", twice(5));
    println!("{} {}", grade(64), grade(-1));
    greet("Ana");
}
