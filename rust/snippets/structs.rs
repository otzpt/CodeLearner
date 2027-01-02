#[derive(Debug, Clone)]               // lets {:?} print it, and .clone()
struct Account {
    owner: String,
    money: i32,
}

impl Account {
    fn new(owner: &str) -> Account {  // no self: called as Account::new
        Account { owner: owner.to_string(), money: 0 }
    }
    fn deposit(&mut self, amount: i32) {    // &mut self: changes it
        self.money += amount;
    }
    fn is_empty(&self) -> bool {            // &self: only reads
        self.money == 0
    }
}

fn main() {
    let mut a = Account::new("Ana");
    println!("{}", a.is_empty());
    a.deposit(15);
    println!("{}: {}", a.owner, a.money);
    println!("{a:?}");
}
