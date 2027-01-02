let age = 25;               // can change
age = age + 1;
age += 1;                   // the same, shorter
console.log(age);

const city = "Porto";       // cannot be given another value
console.log(city);

let a = 1, b = 2;
[a, b] = [b, a];            // swaps them
console.log(a, b);
// Use const, and let only when the value has to change.
// Age and age are different names.
