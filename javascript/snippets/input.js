// Copy this part into every program that asks something.
const readline = require("node:readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = rl[Symbol.asyncIterator]();
async function ask(question) {
  process.stdout.write(question);
  return (await lines.next()).value ?? "";
}

async function main() {                 // await only works inside async
  const name = await ask("Name? ");     // always gives text
  const age = Number(await ask("Age? "));

  if (Number.isNaN(age)) {              // the text was not a number
    console.log("A number, please.");
  } else {
    console.log(`${name} will be ${age + 1}`);
  }
  rl.close();                           // or the program never ends
}
main();
