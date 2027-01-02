const name = "Ana";
console.log(`Hi, ${name}!`);           // backticks, not quotes, fill in ${ }

const word = "JavaScript";
console.log(word.length);
console.log(word[0], word.at(-1));     // first, last
console.log(word.slice(0, 4));         // from 0 up to before 4
console.log(word.toUpperCase());       // a new string: word does not change
console.log(word.includes("Script"));  // is it inside?
console.log(word.replace("Java", "Type"));

console.log("a,b,c".split(","));       // text to array
console.log(["a", "b"].join("-"));     // array to text
console.log("  hi  ".trim());          // without the spaces around it
