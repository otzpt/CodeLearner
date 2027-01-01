// The engine every course runs on: drawing screens, reading keys, running
// code, checking exercises and remembering progress. A course is a folder
// with course.js (how to run its language) and lessons/*.js (plain data), so
// writing a lesson never means touching this file.

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const readline = require("node:readline");
const { spawnSync } = require("node:child_process");
const { PT, tr } = require("./pt.js");

const WIDTH = 66;

// ---------------------------------------------------------------- input

// readline's async iterator, not rl.question(): rl.question() silently drops
// every answer after the first when input is piped (checked on Node 26), and
// the walk test pipes its input.
let rl = null;
let lines = null;

class InputClosed extends Error {}

async function ask(prompt) {
  if (!rl) {
    rl = readline.createInterface({ input: process.stdin });
    lines = rl[Symbol.asyncIterator]();
  }
  process.stdout.write(prompt);
  const { value, done } = await lines.next();
  if (done) {
    throw new InputClosed();
  }
  return value.trim();
}

function close() {
  if (rl) {
    rl.close();
  }
}

// ---------------------------------------------------------------- output

const COLOR = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code) => (text) => (COLOR ? `\x1b[${code}m${text}\x1b[0m` : text);
const bold = paint("1");
const dim = paint("2");
const green = paint("32");
const red = paint("31");
const cyan = paint("36");
const yellow = paint("33");

function clear() {
  process.stdout.write("\x1b[H\x1b[2J\x1b[3J");
}

// Break a paragraph into lines no wider than the screen.
function wrap(text, indent = "  ") {
  const out = [];
  for (const paragraph of text.split("\n")) {
    const lead = paragraph.match(/^ */)[0];
    let line = "";
    for (const word of paragraph.trim().split(" ")) {
      if (line && (line + " " + word).length > WIDTH - indent.length - lead.length) {
        out.push(indent + lead + line);
        line = word;
      } else {
        line = line ? line + " " + word : word;
      }
    }
    out.push(indent + lead + line);
  }
  return out.join("\n");
}

function say(text) {
  console.log(wrap(text));
  console.log();
}

function rule() {
  console.log("  " + dim("-".repeat(WIDTH - 2)));
}

// Output or a transcript, cut when it would fill many screens.
function showLines(lines, max = 40) {
  for (const line of lines.slice(0, max)) {
    console.log("    " + line);
  }
  if (lines.length > max) {
    console.log("    " + dim(`... (${lines.length - max} ${tr("more lines")})`));
  }
}

function showCode(code) {
  for (const line of code.split("\n")) {
    console.log("    " + cyan(line));
  }
}

// ---------------------------------------------------------------- transcripts

// An expected output is written the way it looks in a terminal, with what the
// user types in braces at the end of a line: "Name? {Ana}". A pipe does not
// echo typed text, so the program's real output is "Name? " followed
// directly by its next line. This turns a transcript into the typed input,
// the text to show (typed[i] is what is typed on line i, or null), and the raw
// output to compare against.
function transcript(lines) {
  const input = [];
  const shown = [];
  const typed = [];
  let raw = "";
  for (const line of lines) {
    const m = line.match(/^(.*)\{(.*)\}$/);
    if (m) {
      input.push(m[2]);
      shown.push(m[1] + bold(m[2]));
      typed.push(m[2]);
      raw += m[1];
    } else {
      shown.push(line);
      typed.push(null);
      raw += line + "\n";
    }
  }
  return { input, shown, typed, raw: splitOutput(raw) };
}

function splitOutput(text) {
  const out = text.replace(/\s+$/, "");
  return out === "" ? [] : out.split("\n").map((l) => l.trimEnd());
}

function sameOutput(expected, got) {
  return expected.length === got.length && expected.every((line, i) => line === got[i]);
}

// ---------------------------------------------------------------- running code

// Write `code` to a fresh folder as the course's file and run the course's
// steps there. Every step but the last builds; the last runs and gets the
// input. Returns what happened in a shape the screens can show.
function runCode(course, code, input = [], opts = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "codelearner-"));
  try {
    const file = path.join(dir, course.file);
    fs.writeFileSync(file, code + "\n");
    return runFile(course, file, input, opts);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// A build-only course (one whose programs open a window) stops after
// building: its result is { ok: true, built: true } with no output.
function runFile(course, file, input = [], opts = {}) {
  const all = course.steps(file, path.dirname(file), opts);
  const steps = course.buildOnly ? all.slice(0, -1) : all;
  if (course.buildOnly && course.unavailable && course.unavailable()) {
    return { ok: false, output: [], errorLine: course.unavailable(), missing: true };
  }
  // Keys for a program in a pseudo-terminal go as hex, one key per line.
  const typed = opts.tty ? (opts.tty.keys || []).map((key) => Buffer.from(key).toString("hex")) : input;
  let warnings = [];
  for (let i = 0; i < steps.length; i++) {
    const [cmd, ...args] = steps[i];
    const last = i === steps.length - 1 && !course.buildOnly;
    const r = spawnSync(cmd, args, {
      cwd: path.dirname(file),
      input: last && typed.length ? typed.join("\n") + "\n" : "",
      encoding: "utf8",
      // Building can be slow on a cold machine (a first rustc or dotnet
      // run); only the program itself is held to the 10 seconds.
      timeout: last ? course.timeout || 10000 : course.buildTimeout || 120000,
      env: { ...process.env, ...(course.env || {}), ...(opts.env || {}) },
    });
    if (r.error && r.error.code === "ENOENT") {
      return { ok: false, output: [], errorLine: `${cmd}: ${tr("not installed")}`, missing: cmd };
    }
    if (r.error && r.error.code === "ETIMEDOUT") {
      return { ok: false, output: splitOutput(r.stdout || ""), timeout: true };
    }
    if (!last) {
      if (r.status !== 0) {
        return { ok: false, output: [], compile: true, ...course.parseError(r.stderr + r.stdout, file) };
      }
      warnings = warnings.concat(course.warnings ? course.warnings(r.stderr) : []);
      continue;
    }
    // dotnet run prints build warnings on stdout, before the program's own
    // output; a course can name them so they are shown apart.
    let stdout = r.stdout;
    if (course.stdoutWarning) {
      const kept = [];
      for (const line of stdout.split("\n")) {
        const w = line.match(course.stdoutWarning);
        if (w) {
          warnings.push(`warning (line ${w[1]}): ${w[2]}`);
        } else {
          kept.push(line);
        }
      }
      stdout = kept.join("\n");
    }
    const output = splitOutput(stdout);
    if (r.signal || r.status !== 0) {
      // Some toolchains (dotnet) print build errors on stdout, and some
      // (dotnet again) end an uncaught exception with a signal; the
      // course's own parser gets the first say either way.
      const text = course.errorsOnStdout ? r.stderr + "\n" + r.stdout : r.stderr;
      const parsed = course.parseError(text, file);
      const fallback = r.signal ? signalText(r.signal) : `${tr("exited with code")} ${r.status}`;
      return { ok: false, output: parsed.compile ? [] : output, ...parsed, errorLine: parsed.errorLine || fallback };
    }
    return { ok: true, output, warnings };
  }
  return { ok: true, output: [], warnings, built: Boolean(course.buildOnly) };
}

function signalText(signal) {
  const names = {
    SIGSEGV: "Segmentation fault",
    SIGABRT: "Aborted",
    SIGFPE: "Floating point exception",
    SIGBUS: "Bus error",
  };
  return names[signal] || signal;
}

// What an error means, in plain words: the course's own list first, then the
// general one.
function explainError(course, errorLine) {
  for (const [pattern, en, pt] of (course.errors || []).concat(GENERAL_ERRORS)) {
    if (pattern.test(errorLine)) {
      return PT && pt ? pt : en;
    }
  }
  return tr("read the message: it names the problem and the line.");
}

const GENERAL_ERRORS = [
  [/Segmentation fault/, "the program read or wrote memory it does not own, often an array index out of range or a bad pointer.", "o programa leu ou escreveu memória que não é dele, muitas vezes um índice fora do array ou um ponteiro errado."],
  [/Floating point exception/, "a whole-number division by zero.", "uma divisão inteira por zero."],
  [/not installed/, "this course needs that program to run code. Install it, then try again.", "este curso precisa desse programa para correr código. Instala-o e tenta outra vez."],
];

function showError(course, result, indent = "  ") {
  console.log(indent + red(result.errorLine));
  if (result.line) {
    console.log(indent + dim(`(${tr("line")} ${result.line})`));
  }
  console.log();
  say(yellow(tr("What this means: ")) + explainError(course, result.errorLine));
}

// ---------------------------------------------------------------- progress

function practiceDir(course) {
  const base = process.env.CODELEARNER_PRACTICE_DIR || path.join(os.homedir(), "codelearner");
  return process.env.CODELEARNER_PRACTICE_DIR ? base : path.join(base, course.id);
}

// done: ids of finished lessons. passed: "lesson/exercise" for each exercise
// that was checked and right. remember: what remember.js stores.
// A missing or unreadable file means starting again.
function loadProgress(course) {
  let saved = {};
  try {
    saved = JSON.parse(fs.readFileSync(path.join(practiceDir(course), ".progress.json"), "utf8"));
  } catch {
    // no progress yet
  }
  return { ...saved, done: saved.done || [], passed: saved.passed || [], remember: saved.remember || {} };
}

function saveProgress(course, progress) {
  const file = path.join(practiceDir(course), ".progress.json");
  fs.mkdirSync(practiceDir(course), { recursive: true });
  // Written beside it first: a full disk or a power cut must not leave half a
  // file, which loadProgress would take for no progress at all.
  fs.writeFileSync(file + ".new", JSON.stringify(progress, null, 2) + "\n");
  fs.renameSync(file + ".new", file);
}

// ---------------------------------------------------------------- blocks

// What a block hands to the course's steps(), besides the code itself.
function runOptions(b) {
  return { flags: b.flags, env: b.env, sanitize: b.sanitize, command: b.command, tty: b.tty };
}

// `needs`, on a lesson or a block, lists what must be there to run it:
// "posix" for the system calls Windows does not have, "x86-64" for lessons
// on that processor's instructions, or a program's name. Returns what is
// missing, or null.
function missingNeed(...items) {
  for (const need of items.flatMap((item) => (item && item.needs) || [])) {
    if (need === "posix") {
      if (process.platform === "win32") return tr("Linux (on Windows, WSL works)");
    } else if (need === "x86-64") {
      if (process.arch !== "x64") return tr("an x86-64 processor");
    } else {
      // valgrind can be installed and still not start (Arch strips the libc
      // symbols it needs), so it is asked to run something.
      const probe = spawnSync(need, need === "valgrind" ? ["-q", "true"] : ["--version"], { stdio: "ignore" });
      if (probe.error) return need;
      if (probe.status !== 0) return `${need} (${tr("installed, but it does not start")})`;
    }
  }
  return null;
}

function sayNotRun(need) {
  say(yellow(tr("Not run here: ")) + tr("this needs") + ` ${need}.`);
}

// An example: show it, run it, show what it printed. `output` (a transcript)
// is only for examples that read input: it says what to type and how the
// result looks on screen, and is checked against the real run.
// `setup` runs before the example without being shown; `run: false` only
// shows the code; `error: true` marks an example that is meant to fail;
// `flags` are extra build options and `env` extra environment for this
// example only (an exercise may set `env` too). `command` is run instead of
// the program, and `tty` runs it in a pseudo-terminal, where the course
// supports them.
async function codeBlock(course, block, lesson) {
  if (block.setup) {
    console.log("    " + dim(tr(block.setupLabel || "(the helper above goes here)")));
  }
  showCode(block.code);
  console.log();
  if (block.run === false) {
    return;
  }
  const need = missingNeed(lesson, block);
  if (need) {
    sayNotRun(need);
    return;
  }
  if (block.command) {
    console.log("  " + dim(tr("Command:")) + " " + block.command.map((w) => (/[\s*&]/.test(w) ? `"${w}"` : w)).join(" "));
  }
  const full = block.setup ? block.setup + "\n\n" + block.code : block.code;
  const t = block.output ? transcript(block.output) : null;
  const result = runCode(course, full, t ? t.input : [], runOptions(block));

  if (result.missing) {
    showError(course, result);
    return;
  }
  for (const w of result.warnings || []) {
    console.log("  " + yellow(w));
  }
  if (result.ok) {
    if (t && !sameOutput(t.raw, result.output)) {
      throw new Error(`an example printed ${JSON.stringify(result.output)}, not its transcript`);
    }
    if (result.built) {
      console.log("  " + green(tr("Builds without errors.")) + " " + tr("Run it to open the window."));
      console.log();
      return;
    }
    console.log("  " + dim(tr("Output:")));
    showLines(t ? t.shown : result.output);
    console.log();
  } else if (block.error) {
    console.log("  " + dim(tr("Output:")));
    showLines(t ? t.shown : result.output.filter((l) => l !== ""));
    showError(course, result, "    ");
  } else {
    throw new Error(`an example failed: ${result.errorLine || "timeout"}`);
  }
}

async function quizBlock(block) {
  console.log("  " + bold(tr("Quick question: ")) + block.quiz);
  console.log();
  block.choices.forEach((choice, i) => console.log(`    ${i + 1}) ${choice}`));
  console.log();
  for (let attempt = 1; ; attempt++) {
    const answer = await ask(tr("  Your answer (number): "));
    if (Number(answer) === block.answer) {
      console.log("  " + green(tr("Right. ")) + block.why);
      break;
    }
    if (attempt === 2) {
      console.log("  " + red(tr("Not quite. ")) + `${tr("It is")} ${block.answer}) ${block.choices[block.answer - 1]}. ` + block.why);
      break;
    }
    console.log("  " + red(tr("Not quite.")) + tr(" Have another go."));
  }
  console.log();
}

function exerciseFile(course, block, lessonNumber) {
  return path.join(practiceDir(course), `${String(lessonNumber).padStart(2, "0")}-${block.exercise}${path.extname(course.file)}`);
}

// Run a practice file against every check of its exercise: `expected` first,
// then each entry of `also`, further input the program must handle too.
// Returns { passed: true, result } or the first check that failed.
function checkExercise(course, file, exercise) {
  const checks = [{ expected: exercise.expected }, ...(exercise.also || [])];
  let result;
  for (const [i, check] of checks.entries()) {
    const t = transcript(check.expected);
    // A check may press other keys (tty) than the exercise itself.
    result = runFile(course, file, t.input, runOptions({ ...exercise, ...check }));
    if (!result.ok || (!result.built && !sameOutput(t.raw, result.output))) {
      return { passed: false, result, t, extra: i > 0 ? check : null };
    }
  }
  return { passed: true, result };
}

const KEY_NAMES = { "\x1b[A": "Up", "\x1b[B": "Down", "\x1b[C": "Right", "\x1b[D": "Left", "\r": "Enter", "\n": "Enter", "\x7f": "Backspace", "\x03": "Ctrl+C", " ": "Space" };

function keyName(key) {
  return KEY_NAMES[key] || (key < " " ? `Ctrl+${String.fromCharCode(key.charCodeAt(0) + 64)}` : key);
}

// The practice file, made with its starter the first time.
function startExercise(course, block, lessonNumber) {
  const file = exerciseFile(course, block, lessonNumber);
  if (!fs.existsSync(file)) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, (block.starter || course.starter || "") + "\n");
  }
  return file;
}

function markPassed(course, lesson, exercise) {
  const progress = loadProgress(course);
  const name = `${lesson.id}/${exercise.exercise}`;
  if (!progress.passed.includes(name)) {
    progress.passed.push(name);
    saveProgress(course, progress);
  }
}

async function exerciseBlock(course, block, lessonNumber, lesson) {
  const need = missingNeed(lesson, block);
  if (need) {
    console.log("  " + bold(tr("YOUR TURN")));
    rule();
    say(block.task);
    sayNotRun(need);
    return;
  }
  const file = startExercise(course, block, lessonNumber);
  const shownPath = file.replace(os.homedir(), "~");
  const t = transcript(block.expected);

  console.log("  " + bold(tr("YOUR TURN")));
  rule();
  say(block.task);
  if (!course.buildOnly) {
    if (block.tty && block.tty.keys) {
      say(tr("The checker presses:") + " " + block.tty.keys.map(keyName).join(", "));
    }
    console.log(tr(t.input.length ? "  It must look like this (you type the bold parts):" : "  It must print:"));
    showLines(t.shown);
    console.log();
    if (block.also) {
      say(dim(tr("The checker also tries other input.")));
    }
  }
  console.log(tr("  Write it in ") + bold(shownPath) + tr(" (open it in any text editor)."));
  if (course.howToRun) {
    console.log("  " + dim(tr("To run it yourself:") + " " + course.howToRun(path.basename(file), runOptions(block))));
  }
  console.log();

  let hint = 0;
  for (;;) {
    const key = (await ask(tr("  [ENTER] check my file   [h] hint   [s] show a solution   [k] skip: "))).toLowerCase();
    console.log();
    if (key === "k") {
      return;
    }
    if (key === "h") {
      say(yellow(tr("Hint: ")) + block.hints[hint % block.hints.length]);
      hint++;
      continue;
    }
    if (key === "s") {
      console.log(tr("  One way to write it (yours can look different and still be right):"));
      console.log();
      showCode(block.solution);
      console.log();
      continue;
    }
    const { passed, result, t: failedAt, extra } = checkExercise(course, file, block);
    if (passed) {
      markPassed(course, lesson, block);
      if (result.built) {
        console.log("  " + green(tr("It builds! ")) + tr("Now run it and check that the window does what the task asks."));
      } else {
        console.log("  " + green(tr("Correct! ")) + tr("Your program printed exactly what was asked."));
      }
      console.log();
      return;
    }
    if (extra) {
      say(tr("The example above works. With this input it goes wrong:") + (extra.why ? ` ${PT && extra.whyPt ? extra.whyPt : extra.why}` : ""));
      if (extra.tty) {
        say(tr("The checker presses:") + " " + extra.tty.keys.map(keyName).join(", "));
      }
      showLines(failedAt.shown);
      console.log();
    }
    if (result.timeout) {
      say(red(tr("Your program did not finish within 10 seconds.")) + tr(" Is there a loop that never stops, or is it waiting for more input?"));
    } else if (!result.ok) {
      console.log("  " + red(tr(result.compile ? "Your program did not build:" : "Your program stopped with an error:")));
      showError(course, result);
    } else {
      console.log("  " + red(tr("Not yet.")) + tr(" Your program printed:") + (failedAt.input.length ? dim(tr(" (what was typed is not shown)")) : ""));
      showLines(result.output.length ? result.output : [tr("(nothing)")]);
      const at = failedAt.raw.findIndex((line, i) => line !== result.output[i]);
      console.log();
      if (at >= 0) {
        console.log(`  ${PT ? "Linha" : "Line"} ${at + 1} ${tr("should be:")}  ${failedAt.raw[at]}`);
      } else {
        console.log(tr("  The asked lines are all there, but there are extra lines after them."));
      }
      console.log();
    }
  }
}

async function block(course, b, lessonNumber, lesson) {
  if (typeof b === "string") {
    say(b);
  } else if (b.code) {
    await codeBlock(course, b, lesson);
  } else if (b.quiz) {
    await quizBlock(b);
  } else if (b.exercise) {
    await exerciseBlock(course, b, lessonNumber, lesson);
  } else if (b.tip) {
    say(yellow(tr("Remember: ")) + b.tip);
  } else {
    throw new Error("unknown block: " + JSON.stringify(b));
  }
}

// ---------------------------------------------------------------- lessons

function lessonTitle(lesson) {
  return PT && lesson.titlePt ? lesson.titlePt : lesson.title;
}

function lessonRecap(lesson) {
  return PT && lesson.recapPt ? lesson.recapPt : lesson.recap;
}

function markDone(course, lesson) {
  const progress = loadProgress(course);
  if (!progress.done.includes(lesson.id)) {
    progress.done.push(lesson.id);
    saveProgress(course, progress);
  }
}

// Play one lesson. Returns when the student finishes it or asks for the menu.
async function playLesson(course, lesson, number) {
  let screen = 0;
  for (;;) {
    clear();
    console.log();
    console.log("  " + bold(`${tr("LESSON")} ${number}: ${lessonTitle(lesson).toUpperCase()}`) + dim(`   (${screen + 1}/${lesson.screens.length + 1})`));
    rule();
    console.log();

    if (screen === lesson.screens.length) {
      console.log("  " + bold(tr("WHAT YOU LEARNED")));
      console.log();
      for (const line of lessonRecap(lesson)) {
        console.log(wrap("- " + line, "    ").replace(/^ {4}/, "  "));
      }
      console.log();
      markDone(course, lesson);
      await ask(tr("  [ENTER] back to the lessons: "));
      return;
    }

    for (const b of lesson.screens[screen]) {
      await block(course, b, number, lesson);
    }
    const key = (await ask(tr("  [ENTER] next   [b] back   [m] menu: "))).toLowerCase();
    if (key === "m") {
      return;
    }
    screen = key === "b" ? Math.max(0, screen - 1) : screen + 1;
  }
}

module.exports = {
  ask,
  close,
  clear,
  bold,
  dim,
  green,
  rule,
  wrap,
  tr,
  PT,
  transcript,
  sameOutput,
  runCode,
  runFile,
  runOptions,
  missingNeed,
  checkExercise,
  exerciseFile,
  practiceDir,
  loadProgress,
  saveProgress,
  lessonTitle,
  codeBlock,
  explainError,
  keyName,
  lessonRecap,
  markDone,
  markPassed,
  startExercise,
  say,
  yellow,
  playLesson,
  InputClosed,
};
