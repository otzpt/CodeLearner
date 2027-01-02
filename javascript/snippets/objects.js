const student = { name: "Ana", age: 17 };

console.log(student.name);             // read
student.age = 18;                      // change
student.city = "Porto";                // add
delete student.city;                   // take out
console.log(student);

console.log(student.phone);            // undefined: it does not exist
console.log(student.phone ?? "none");  // or the value you choose

const { name, age } = student;         // into variables
console.log(name, age);

for (const [key, value] of Object.entries(student)) {
  console.log(key, value);
}

const same = student;                  // the same object, with two names
const copy = { ...student, age: 20 };  // another one, with one change
console.log(same === student, student.age, copy.age);
