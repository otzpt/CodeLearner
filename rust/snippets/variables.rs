fn main() {
    let price = 4.5;              // cannot change
    let mut age = 25;             // mut: can change
    age += 1;
    println!("{age} {price}");    // a name can go inside the { }

    println!("{}", 7 / 2);        // 3: whole / whole drops the decimals
    println!("{}", 7.0 / 2.0);    // 3.5
    println!("{}", 7 % 2);        // 1: what is left over

    let whole: i32 = 7;           // the type, when you want to say it
    println!("{:.2}", whole as f64 / 2.0);  // as converts; .2 is 2 decimals

    let small: u8 = 255;          // 0 to 255
    println!("{:?}", small.checked_add(1)); // None: it does not fit
}
