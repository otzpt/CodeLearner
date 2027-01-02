#!/usr/bin/env node
// Tests for the engine itself: checking exercises, needs, and Remember. The
// lessons are checked by check.js and check-course.py.
//
//   node learn/test.js

const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const app = require("./app.js");
const { textsOf, fingerprint, translate, problems } = require("./translation.js");
const { conceptState, record, dueDay, lessonState } = require("./remember-state.js");

// A course whose "programs" are node scripts, so no compiler is needed.
const course = {
  id: "test",
  file: "main.js",
  steps: (file) => [[process.execPath, file]],
  parseError: () => ({ errorLine: "failed" }),
};

function check(code, exercise) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "codelearner-test-"));
  try {
    const file = path.join(dir, "main.js");
    fs.writeFileSync(file, code);
    return app.checkExercise(course, file, exercise);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// `also`: a program right for the example and wrong for other input fails,
// and says which check it was.
const double = {
  expected: ["n? {2}", "4"],
  also: [{ expected: ["n? {5}", "10"], why: "five" }],
};
const read = 'const n = Number(require("node:fs").readFileSync(0, "utf8"));process.stdout.write("n? ");';
assert.strictEqual(check(read + "console.log(n * 2)", double).passed, true);
const wrong = check(read + "console.log(n * n)", double);
assert.strictEqual(wrong.passed, false);
assert.strictEqual(wrong.extra.why, "five");
assert.deepStrictEqual(wrong.result.output, ["n? 25"]);
const first = check(read + "console.log(0)", double);
assert.strictEqual(first.passed, false);
assert.strictEqual(first.extra, null);
assert.strictEqual(check("process.exit(3)", double).result.ok, false);

assert.strictEqual(app.missingNeed({}, {}), null);
assert.strictEqual(app.missingNeed({ needs: ["no-such-program-here"] }, {}), "no-such-program-here");

// Remember: a forgotten question comes back on the second day, also across
// the end of a month and a year.
const lesson = { id: "files", remember: { questions: [{ concept: "fopen" }, { concept: "fgets" }] } };
const [fopen, fgets] = lesson.remember.questions;
const progress = { done: [] };
const at = (y, m, d) => new Date(y, m - 1, d, 23, 30);
assert.strictEqual(lessonState(progress, lesson, at(2026, 12, 30)), "later");
progress.done.push("files");
assert.strictEqual(lessonState(progress, lesson, at(2026, 12, 30)), "new");
record(progress, lesson, fopen, false, at(2026, 12, 30));
record(progress, lesson, fgets, true, at(2026, 12, 30));
assert.strictEqual(conceptState(progress, lesson, fopen), "forgot");
assert.strictEqual(dueDay(progress, lesson), "2027-01-01");
assert.strictEqual(lessonState(progress, lesson, at(2026, 12, 31)), "waiting");
assert.strictEqual(lessonState(progress, lesson, at(2027, 1, 1)), "due");
assert.strictEqual(lessonState(progress, lesson, at(2027, 3, 1)), "due");
record(progress, lesson, fopen, true, at(2027, 1, 1));
assert.strictEqual(lessonState(progress, lesson, at(2027, 1, 1)), "known");

// Translations: every text in order, code left alone, and a changed lesson or
// a lost quote noticed.
const english = {
  screens: [
    ["One.", { code: "x" }, { tip: "Two." }],
    [{ quiz: "Q?", choices: ["a", "b"], answer: 1, why: "W." }, { exercise: "e", task: 'Print "hi".', hints: ["H."], solution: "s" }],
  ],
};
assert.deepStrictEqual(textsOf(english), ["One.", "Two.", "Q?", "a", "b", "W.", 'Print "hi".', "H."]);
const texts = ["Um.", "Dois.", "P?", "a", "b", "Q.", 'Mostra "hi".', "D."];
const portuguese = translate(english, texts);
assert.deepStrictEqual(textsOf(portuguese), texts);
assert.deepStrictEqual(portuguese.screens[0][1], { code: "x" });
assert.strictEqual(portuguese.screens[1][0].answer, 1);
const source = fingerprint(english);
assert.deepStrictEqual(problems(english, { source, texts }), []);
assert.match(problems(english, { source, texts: texts.slice(1) })[0], /7 texts, not 8/);
assert.match(problems(english, { source, texts: texts.with(6, "Mostra oi.") })[0], /lost "hi"/);
assert.match(problems({ screens: [["Changed."]] }, { source, texts })[0], /English text changed/);

// What the GUI asks for. Every course must be in its list, and its answers
// must be GVariant text: strings with no NUL, and no empty untyped list.
const root = path.join(__dirname, "..");
const { NAMES, variant, answer } = require("./gui.js");
const folders = fs.readdirSync(root).filter((name) => fs.existsSync(path.join(root, name, "learn.js")));
assert.deepStrictEqual(Object.keys(NAMES).sort(), folders.sort());
assert.strictEqual(
  variant({ a: "x\0\n\"", b: [], c: null, d: [1, true] }),
  '{"a": <"x\\n\\"">, "b": <@av []>, "d": <[<1>, <true>]>}',
);

const guiPractice = fs.mkdtempSync(path.join(os.tmpdir(), "codelearner-test-"));
process.env.CODELEARNER_PRACTICE_DIR = guiPractice;
try {
  const request = (...parts) => answer(JSON.stringify(parts));
  assert.match(request("nothing").failed, /unknown request/);
  assert.match(request("lesson", "../c", "1").failed, /no course/);
  assert.match(request("lesson", "javascript", "99").failed, /no lesson/);
  const screens = request("lesson", "javascript", "1").screens;
  const screen = screens.findIndex((s) => s.some((b) => b.kind === "exercise"));
  const index = screens[screen].findIndex((b) => b.kind === "exercise");
  const where = ["javascript", "1", String(screen), String(index)];
  assert.strictEqual(request("courses").recent, undefined);
  const { path: file, text } = request("open", ...where);
  request("seen", ...where, text);
  request("save", ...where, "console.log(1);\n", "");
  assert.strictEqual(request("check", ...where).passed, false);
  request("save", ...where, `${screens[screen][index].solution}\n`, "");
  assert.strictEqual(request("check", ...where).passed, true);
  request("done", "javascript", "1");
  const { recent } = request("courses");
  assert.strictEqual(recent.number, 2);
  assert.strictEqual(recent.done, 1);
  // Changed outside: saving must not write over it until told to.
  // Reading it again does not count, until the window shows the new text.
  fs.writeFileSync(file, "outside\n");
  request("open", ...where);
  assert.strictEqual(request("save", ...where, "mine\n", "").conflict, true);
  assert.strictEqual(fs.readFileSync(file, "utf8"), "outside\n");
  request("save", ...where, "mine\n", "force");
  assert.strictEqual(fs.readFileSync(file, "utf8"), "mine\n");
} finally {
  fs.rmSync(guiPractice, { recursive: true, force: true });
  delete process.env.CODELEARNER_PRACTICE_DIR;
}

// The memory diagram, where gdb is: a pointer, a block and its shape, a block
// given back, and a crash.
if (process.platform === "linux" && !spawnSync("gdb", ["--version"]).error) {
  const { trace } = require("../c/course.js");
  const head = "#include <stdio.h>\n#include <stdlib.h>\nstruct P { int x; struct P *next; };\n";
  const good = trace(`${head}int main(void)\n{\n    struct P *p = malloc(sizeof *p);\n    p->x = 7;\n    p->next = NULL;\n    printf("%d\\n", p->x);\n    free(p);\n    return 0;\n}\n`, []);
  assert.strictEqual(good.ended, "end", JSON.stringify(good).slice(0, 500));
  const step = good.steps.find((s) => s.line === 9);
  const [x, next] = step.heap[0].cells;
  assert.strictEqual(step.frames[0].boxes[0].cells[0].to, x.at);
  assert.deepStrictEqual([x.label, x.value, next.label, next.value], ["x", "7", "next", "NULL"]);
  const last = good.steps.at(-1);
  assert.deepStrictEqual([last.heap[0].freed, last.output], [true, "7\n"]);
  const bad = trace(`${head}int main(void)\n{\n    struct P *p = NULL;\n    return p->x;\n}\n`, []);
  assert.deepStrictEqual([bad.ended, bad.steps.at(-1).signal, bad.steps.at(-1).line], ["crash", "SIGSEGV", 7]);
}

// C: what the memory checker's report is called, and tabs in a terminal.
if (process.platform === "linux") {
  const c = require("../c/course.js");
  assert.strictEqual(c.parseError("==1==ERROR: AddressSanitizer: attempting double-free on 0x1").errorLine, "AddressSanitizer: attempting double-free");
  const tabs = app.runCode(c, '#include <stdio.h>\nint main(void)\n{\n    printf("a\\tb\\n");\n    return 0;\n}\n', [], { tty: { keys: [] } });
  assert.deepStrictEqual(tabs.output, ["a       b"]);
}

// The real program: the C course, lesson 2 of 3 questions, one forgotten.
const practice = fs.mkdtempSync(path.join(os.tmpdir(), "codelearner-test-"));
try {
  // Progress as version 2.0.0 wrote it, with only `done`.
  fs.writeFileSync(path.join(practice, ".progress.json"), '{"done": ["first-program"]}');
  const answers = ["1", "2", "", "", "k", "", "x", "f", "", "k", "", "m", "q"];
  const run = spawnSync(process.execPath, [path.join(__dirname, "remember.js")], {
    input: answers.join("\n") + "\n",
    encoding: "utf8",
    env: { ...process.env, CODELEARNER_PRACTICE_DIR: practice, CODELEARNER_LANG: "", NO_COLOR: "1" },
    timeout: 60000,
  });
  assert.strictEqual(run.status, 0, run.stderr);
  assert.match(run.stdout, /Question 3\/3/);
  assert.match(run.stdout, /It will come back in 2 days\./);
  assert.match(run.stdout, /comes back on \d{4}-\d\d-\d\d/);
  const saved = JSON.parse(fs.readFileSync(path.join(practice, ".progress.json"), "utf8"));
  assert.deepStrictEqual(saved.done, ["first-program"]);
  assert.deepStrictEqual(Object.values(saved.remember["numbers-and-variables"]).map((a) => a.knew), [true, false, true]);
} finally {
  fs.rmSync(practice, { recursive: true, force: true });
}

console.log("engine tests passed");
