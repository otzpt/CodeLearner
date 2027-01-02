class Animal {
  constructor(name) {               // runs for every new object
    this.name = name;               // this is that object
  }
  speak() {
    return `${this.name} makes a sound`;
  }
}

class Dog extends Animal {          // has everything Animal has
  #age;                             // private: only inside the class
  constructor(name, age) {
    super(name);                    // first, run Animal's constructor
    this.#age = age;
  }
  speak() {                         // replaces Animal's
    return `${this.name} barks`;
  }
  get age() {                       // read as rex.age, without ( )
    return this.#age;
  }
}

const rex = new Dog("Rex", 3);
console.log(rex.speak(), rex.age);
console.log(rex instanceof Animal);
