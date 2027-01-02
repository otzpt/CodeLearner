function power(base, exponent = 2) {  // 2 when you do not give one
  return base ** exponent;            // gives the value back, and ends
}
console.log(power(5), power(2, 3));

const triple = (n) => n * 3;          // arrow function: returns n * 3
console.log(triple(4));

const greet = (name) => {             // with { } you need to write return
  const text = `Hi, ${name}`;
  return text;
};
console.log(greet("Ana"));

// A function can be given to another one.
console.log([1, 2, 3].map(triple));
