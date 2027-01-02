// Copy this part into every program that asks something.
const readline = require("node:readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = rl[Symbol.asyncIterator]();
async function ask(question) {
  process.stdout.write(question);
  return (await lines.next()).value ?? "";
}

async function main() {
  let secret = Math.floor(Math.random() * 100) + 1;     // 1 to 100
  secret = 42;                      // fixed here, so you can follow it
  let tries = 0;

  while (true) {
    const guess = Number(await ask("Guess: "));
    if (!guess) break;              // nothing, or not a number: stop
    tries++;
    if (guess === secret) {
      console.log(`Yes! ${tries} tries`);
      break;
    }
    console.log(guess < secret ? "higher" : "lower");
  }
  rl.close();
}
main();
