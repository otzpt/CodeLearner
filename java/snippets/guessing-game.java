import java.util.Random;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int secret = new Random().nextInt(100) + 1;     // 1 to 100
        secret = 42;                // fixed here, so you can follow it
        Scanner in = new Scanner(System.in);
        int tries = 0;

        while (true) {
            System.out.print("Guess: ");
            if (!in.hasNextInt()) break;  // nothing more, or not a number
            int guess = in.nextInt();
            tries++;
            if (guess == secret) {
                System.out.println("Yes! " + tries + " tries");
                break;
            }
            System.out.println(guess < secret ? "higher" : "lower");
        }
    }
}
