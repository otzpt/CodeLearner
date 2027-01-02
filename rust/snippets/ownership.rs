fn length(text: &String) -> usize {  // & borrows: only reads
    text.len()
}

fn shout(text: &mut String) {        // &mut borrows, and can change
    text.push('!');
}

fn eat(text: String) {               // no &: takes it for itself
    println!("ate {text}");
}                                    // and it is cleaned up here

fn main() {
    let mut a = String::from("hi");
    println!("{}", length(&a));
    shout(&mut a);
    println!("{a}");

    let b = a.clone();               // a real copy
    eat(a);                          // a is moved: it cannot be used again
    println!("{b}");

    let x = 5;
    let y = x;                       // numbers are simply copied
    println!("{x} {y}");
}
