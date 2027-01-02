public class Main {
    interface Speaker {                     // a promise: has this method
        String speak();
    }

    static class Animal implements Speaker {
        protected final String name;        // the children can use it
        Animal(String name) { this.name = name; }
        public String speak() { return name + " makes a sound"; }
    }

    static class Dog extends Animal {       // has everything Animal has
        Dog(String name) { super(name); }   // runs Animal's constructor
        @Override                           // checks that it replaces one
        public String speak() { return name + " barks"; }
    }

    public static void main(String[] args) {
        Speaker[] all = { new Animal("Cat"), new Dog("Rex") };
        for (Speaker s : all) {
            System.out.println(s.speak());  // the real object decides
        }
    }
}
