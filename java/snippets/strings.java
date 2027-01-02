import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        String word = "Java";

        System.out.println(word.length());
        System.out.println(word.charAt(0));        // one character
        System.out.println(word.substring(1, 3));  // from 1 up to before 3
        System.out.println(word.toUpperCase());    // a new String
        System.out.println(word.contains("av"));

        String typed = new String("Java");
        System.out.println(typed.equals(word));    // the same text
        System.out.println(typed == word);         // the same object? No

        // %.2f is 2 decimals. Without Locale.US, some systems write 4,50.
        System.out.println(String.format(Locale.US, "%.2f euros", 4.5));
        int n = Integer.parseInt("42");            // text to number
        System.out.println(n + 1);
        System.out.println(String.join("-", "a,b,c".split(",")));
    }
}
