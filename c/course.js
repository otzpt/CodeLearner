// How the C course runs code: compile with the system C compiler, with
// warnings on, then run the program.

const path = require("node:path");
const memory = require("./memory.js");

const WINDOWS = process.platform === "win32";
const CC = process.env.CC || (WINDOWS ? "gcc" : "cc");
const PROGRAM = WINDOWS ? "program.exe" : "./program";

// Exercises marked `sanitize` stop on memory errors, undefined behaviour and
// leaks. MinGW ships without the sanitizers, so Windows builds without them.
const SANITIZE = WINDOWS ? [] : ["-g", "-fsanitize=address,undefined", "-fno-sanitize-recover=all"];

const STARTER = `#include <stdio.h>

int main(void)
{
    // your code here
    return 0;
}`;

module.exports = {
  id: "c",
  title: "C FROM ZERO",
  titlePt: "C DO ZERO",
  file: "main.c",
  starter: STARTER,
  // The tools speak the system's language; parseError and the lessons
  // describe the English messages.
  env: { LC_ALL: "C" },
  // opts, beyond the engine's own: `sanitize` builds with the sanitizers;
  // `command` is run instead of the program (gdb, valgrind, objdump); `tty`
  // runs the program in a pseudo-terminal and prints its screen (terminal.c).
  steps: (file, dir, opts = {}) => {
    const flags = [...(opts.flags || []), ...(opts.sanitize ? SANITIZE : [])];
    const steps = [[CC, "-std=gnu17", "-Wall", "-Wextra", ...flags, "-o", WINDOWS ? "program.exe" : "program", file, "-lm"]];
    if (opts.tty) {
      steps.push([CC, "-o", "terminal", path.join(__dirname, "terminal.c")]);
      steps.push(["./terminal", ...(opts.tty.frames ? ["-f"] : []), PROGRAM]);
    } else {
      steps.push(opts.command || [PROGRAM]);
    }
    return steps;
  },
  // What is in memory at each line, for the GUI's diagram.
  trace(code, input) {
    return memory.trace(CC, module.exports.parseError, code, input);
  },
  howToRun: (name, opts = {}) => {
    const flags = [...(opts.flags || []), ...(opts.sanitize ? SANITIZE.slice(0, 2) : [])];
    return `${[CC, "-Wall", "-Wextra", ...flags].join(" ")} -o program ${name} && ${PROGRAM}`;
  },

  // The compiler writes "file.c:LINE:COL: error: message". AddressSanitizer
  // reports "ERROR: AddressSanitizer: kind ..." and a stack with file:line.
  parseError(text) {
    const asan = text.match(/(AddressSanitizer|LeakSanitizer): ((?:attempting )?[\w-]+)/);
    if (asan) {
      const where = text.match(/main\.c:(\d+)/) || text.match(/\.c:(\d+)/);
      return { errorLine: `${asan[1]}: ${asan[2]}`, line: where ? Number(where[1]) : null };
    }
    const ub = text.match(/\.c:(\d+):\d+: (runtime error: .*)/);
    if (ub) {
      return { errorLine: ub[2], line: Number(ub[1]) };
    }
    const race = text.match(/ThreadSanitizer: (data race)/);
    if (race) {
      const where = text.match(/main\.c:(\d+)/);
      return { errorLine: `ThreadSanitizer: ${race[1]}`, line: where ? Number(where[1]) : null };
    }
    const m = text.match(/:(\d+):\d+: (?:fatal )?error: (.*)/);
    if (m) {
      return { errorLine: "error: " + m[2], line: Number(m[1]) };
    }
    const link = text.split("\n").find((l) => /undefined reference|ld returned/.test(l));
    return { errorLine: link ? link.replace(/^.*?: /, "") : text.trim().split("\n")[0] || "" };
  },

  warnings: (text) =>
    [...text.matchAll(/:(\d+):\d+: warning: (.*)/g)].map((m) => `warning (line ${m[1]}): ${m[2]}`),

  errors: [
    [/runtime error: signed integer overflow/, "the result does not fit in an int. C does not say what happens then.", "o resultado não cabe num int. O C não diz o que acontece nesse caso."],
    [/runtime error: index .* out of bounds/, "an array position that does not exist.", "uma posição do array que não existe."],
    [/runtime error: .*null pointer/, "the program followed a pointer that is NULL.", "o programa seguiu um ponteiro que é NULL."],
    [/runtime error: shift/, "a shift by a negative number, or by more bits than the type has.", "um deslocamento negativo, ou de mais bits do que o tipo tem."],
    [/data race/, "two threads used the same variable at the same time, and at least one was changing it.", "duas threads usaram a mesma variável ao mesmo tempo, e pelo menos uma estava a alterá-la."],
    [/stack-overflow/, "a function called itself too many times: it never reached the case that stops.", "uma função chamou-se a si própria vezes a mais: nunca chegou ao caso que para."],
    [/SEGV/, "the program read or wrote memory it does not own, often through a NULL pointer.", "o programa leu ou escreveu memória que não é dele, muitas vezes por um ponteiro NULL."],
    [/buffer-overflow/, "the program read or wrote past the end of an array.", "o programa leu ou escreveu para lá do fim de um array."],
    [/use-after-free/, "the program used memory after giving it back with free.", "o programa usou memória depois de a devolver com free."],
    [/double-free/, "the same memory was given back with free twice.", "a mesma memória foi devolvida com free duas vezes."],
    [/LeakSanitizer|detected memory leaks/, "memory from malloc was never given back with free.", "memória do malloc nunca foi devolvida com free."],
    [/undeclared|implicit declaration/, "a name the compiler does not know: a typo, a variable used before it was declared, or a missing #include.", "um nome que o compilador não conhece: um erro de escrita, uma variável usada antes de ser declarada, ou um #include em falta."],
    [/expected ';'/, "a missing semicolon. Every statement ends with ;, usually on the line before the one named.", "falta um ponto e vírgula. Cada instrução acaba em ;, normalmente na linha antes da indicada."],
    [/expected/, "something is typed in a way C cannot read: often a missing ; ) or }.", "algo está escrito de uma forma que o C não consegue ler: muitas vezes falta ; ) ou }."],
    [/undefined reference to .main/, "the program has no main function, so there is nowhere to start.", "o programa não tem a função main, por isso não há onde começar."],
    [/undefined reference/, "a function that was declared but never written, or a misspelled function name.", "uma função declarada mas nunca escrita, ou um nome de função mal escrito."],
    [/incompatible|makes integer from pointer|makes pointer from integer/, "a value of one type where another type is needed, often a missing & or *.", "um valor de um tipo onde é preciso outro, muitas vezes falta um & ou *."],
  ],
};
