import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        int[] a = {4, 8, 15};                  // the size never changes
        a[0] = 5;
        System.out.println(a[0] + " of " + a.length);  // length, without ( )

        List<String> fruit = new ArrayList<>(); // grows
        fruit.add("pear");
        fruit.add("fig");
        fruit.set(0, "apple");                 // replaces
        System.out.println(fruit.get(0) + " of " + fruit.size());

        for (String name : fruit) {            // every value
            System.out.println(name);
        }
        System.out.println(fruit.contains("fig"));
        fruit.remove("fig");

        List<Integer> n = new ArrayList<>(List.of(3, 1, 2));  // not int
        Collections.sort(n);
        System.out.println(n);
    }
}
