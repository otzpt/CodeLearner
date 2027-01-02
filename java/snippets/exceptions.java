public class Main {
    static int half(int n) {
        if (n % 2 != 0) {
            throw new IllegalArgumentException(n + " is odd");  // refuse it
        }
        return n / 2;
    }

    public static void main(String[] args) {
        try {
            System.out.println(half(10));
            System.out.println(half(7));
            System.out.println("never gets here");
        } catch (IllegalArgumentException e) {     // the one you expect
            System.out.println("problem: " + e.getMessage());
        } finally {
            System.out.println("always runs");
        }

        try {
            Integer.parseInt("five");
        } catch (NumberFormatException e) {
            System.out.println("not a number");
        }
    }
}
