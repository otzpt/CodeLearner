const fruit = ["apple", "pear"];
fruit.push("fig");                 // adds to the end
fruit[0] = "kiwi";                 // replaces
console.log(fruit, fruit.length);

for (const name of fruit) {        // of: the values (in: the positions)
  console.log(name);
}

const n = [10, 9, 1];
console.log(n.map((x) => x * 2));       // a new array, each one changed
console.log(n.filter((x) => x > 5));    // only the ones that pass
console.log(n.find((x) => x < 10));     // the first that passes
console.log(n.reduce((sum, x) => sum + x, 0));  // all into one value

console.log([...n].sort());                     // as text: 1, 10, 9
console.log([...n].sort((a, b) => a - b));      // as numbers
