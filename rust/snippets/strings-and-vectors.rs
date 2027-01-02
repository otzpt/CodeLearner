fn main() {
    let mut text = String::from("Hi");  // text that can grow
    text.push_str(", Ana");
    println!("{text} {}", text.len());
    println!("{}", text.contains("Ana"));
    println!("{}", format!("{text}!").to_uppercase());  // builds a String

    let mut v = vec![3, 1];
    v.push(2);                          // adds to the end
    v[0] = 5;
    v.sort();
    println!("{v:?} {}", v.len());      // {:?} shows the whole list

    for x in &v {                       // & : look, and keep the list
        println!("{x}");
    }
    println!("{:?}", v.get(9));         // None; v[9] would stop the program

    let doubled: Vec<i32> = v.iter().map(|x| x * 2).collect();
    println!("{doubled:?}");
}
