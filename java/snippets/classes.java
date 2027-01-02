public class Main {
    static class Account {
        private int money;                  // only this class can touch it
        private final String owner;
        static int count = 0;               // one for the whole class

        Account(String owner, int money) {  // runs for every new object
            this.owner = owner;             // this.owner is the object's
            this.money = money;
            count++;
        }

        void deposit(int amount) {
            if (amount > 0) money += amount;
        }

        @Override
        public String toString() {          // what println shows
            return owner + ": " + money;
        }
    }

    public static void main(String[] args) {
        Account a = new Account("Ana", 10);
        a.deposit(5);
        System.out.println(a);
        System.out.println(Account.count);
    }
}
