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
