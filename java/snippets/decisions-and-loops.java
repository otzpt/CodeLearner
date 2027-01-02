public class Main {
    public static void main(String[] args) {
        int points = 64;

        if (points >= 80) {
            System.out.println("great");
        } else if (points >= 50 && points < 80) {  // && and, || or, ! not
            System.out.println("good");
        } else {
            System.out.println("try again");
        }
        System.out.println(points >= 50 ? "pass" : "fail");

        // start; keep going while this is true; after every lap
        for (int i = 0; i < 3; i++) {
            System.out.println(i);                 // 0, 1, 2
        }

        int money = 10;
        while (money > 0) {
            if (money == 4) break;                 // leaves the loop
            money -= 3;
        }
        System.out.println(money);
    }
}
