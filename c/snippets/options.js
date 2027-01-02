// How to run the snippets that need more than the file itself.
module.exports = {
  input: { output: ["Age? {20}", "Next year: 21"] },
  "guessing-game": { output: ["Guess: {50}", "lower", "Guess: {42}", "Yes! 2 tries"] },
  "debugging-tools": { flags: ["-g", "-fsanitize=undefined", "-fno-sanitize-recover=all"], needs: ["posix"], error: true },
  threads: { flags: ["-pthread"] },
  "escape-codes": { tty: {} },
  termios: { tty: { keys: ["A"] } },
  "terminal-game": { tty: {} },
  "c-to-assembly": {
    flags: ["-O1", "-fno-inline", "-fcf-protection=none"],
    command: ["objdump", "-d", "-j", ".text", "-M", "intel", "--no-show-raw-insn", "--disassemble=triple", "program"],
  },
};
