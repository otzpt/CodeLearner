fn main() {
    let points = 64;

    if points >= 80 {                   // no brackets around it
        println!("great");
    } else if points >= 50 && points < 80 {     // && and, || or, ! not
        println!("good");
    } else {
        println!("try again");
    }

    let result = if points >= 50 { "pass" } else { "fail" };  // gives a value
    println!("{result}");

    for i in 0..3 {                     // 0, 1, 2. With 0..=3, also 3
        println!("{i}");
    }

    let mut money = 10;
    while money > 4 {
        money -= 3;
    }
    println!("{money}");

    let found = loop {                  // forever, until a break
        money += 1;
        if money % 5 == 0 {
            break money;                // break can give a value back
        }
    };
    println!("{found}");
}
