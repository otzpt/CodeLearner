public class Main {
    // gives back an int, and takes two
    static int add(int a, int b) {
        return a + b;
    }

    static double add(double a, double b) {  // same name, other types
        return a + b;
    }

    static void change(int n, int[] list) {  // void: gives nothing back
        n = 100;                             // a copy: nothing changes
        list[0] = 100;                       // the same array: it changes
    }

    public static void main(String[] args) {
        System.out.println(add(2, 3));
        System.out.println(add(2.5, 3));

        int n = 1;
        int[] list = {1};
        change(n, list);
        System.out.println(n + " " + list[0]);
    }
}
