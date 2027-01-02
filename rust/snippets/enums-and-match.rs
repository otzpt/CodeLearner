enum Shape {                           // one of these, and nothing else
    Circle(f64),                       // each can carry its own values
    Rectangle { width: f64, height: f64 },
}

fn area(shape: &Shape) -> f64 {
    match shape {                      // has to cover every choice
        Shape::Circle(radius) => 3.14 * radius * radius,
        Shape::Rectangle { width, height } => width * height,
    }
}

fn first_even(list: &[i32]) -> Option<i32> {   // a value, or nothing
    for &n in list {
        if n % 2 == 0 {
            return Some(n);
        }
    }
    None
}

fn main() {
    println!("{:.2}", area(&Shape::Circle(1.0)));
    println!("{}", area(&Shape::Rectangle { width: 2.0, height: 3.0 }));

    if let Some(n) = first_even(&[1, 4, 6]) {  // only when there is one
        println!("found {n}");
    }
    println!("{}", first_even(&[1, 3]).unwrap_or(0));   // or this value

    match 7 {
        0 => println!("zero"),
        1..=9 => println!("one digit"),
        _ => println!("more"),                 // everything else
    }
}
