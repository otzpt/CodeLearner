public class Main {
    public static void main(String[] args) {
        int age = 25;                 // whole number
        double price = 4.5;           // with decimals
        final int MAX = 10;           // cannot change
        age += 1;                     // age = age + 1
        System.out.println(age + " " + price + " " + MAX);

        System.out.println(7 / 2);    // 3: int / int drops the decimals
        System.out.println(7.0 / 2);  // 3.5
        System.out.println(7 % 2);    // 1: what is left over

        int whole = (int) 4.9;        // you have to ask: it drops the .9
        System.out.println(whole);
        System.out.println(Math.round(4.9));
    }
}
