import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);     // reads the keyboard

        System.out.print("Name? ");
        String name = in.nextLine();             // a whole line

        System.out.print("Age? ");
        if (in.hasNextInt()) {                   // is a number waiting?
            int age = in.nextInt();
            // Brackets, or 1 is joined as text: 171
            System.out.println(name + " will be " + (age + 1));
        } else {
            System.out.println("A number, please.");
        }
    }
}
