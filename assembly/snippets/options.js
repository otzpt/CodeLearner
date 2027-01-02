// How to run the snippets that need more than the file itself.
const { HELPER } = require("../course.js");

const helper = { setup: HELPER, setupLabel: "(the print_int helper goes here)" };

module.exports = {
  arithmetic: helper,
  jumps: helper,
  loops: helper,
  memory: helper,
  stack: helper,
  functions: helper,
  "next-steps": { run: false },
};
