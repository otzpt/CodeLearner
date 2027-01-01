#!/usr/bin/env node
// Self-check for one course's lessons: every example runs (or fails, when it
// is marked as an error example, or prints its transcript, when it has one),
// every quiz answer points at a real choice, every exercise's solution passes
// the same checker the student meets, and every starter file builds and runs.
//
//   node learn/check.js [--part N/M] <course folder> [more course folders...]
//
// --part 2/3 checks only every third lesson, starting at the second, so a
// long course can be checked by three processes side by side.

const path = require("node:path");
const app = require("./app.js");
const { loadCourse } = require("./main.js");
const { problems } = require("./translation.js");

let failed = 0;
let checked = 0;
let notRun = 0;

function fail(where, why) {
  failed++;
  console.log(`FAIL  ${where}: ${why}`);
}

// The questions and recap Remember shows: all texts in both languages, and an
// example that runs like the lesson's own.
function checkRemember(course, lesson, name) {
  const { questions, example, trap, trapPt } = lesson.remember;
  const texts = questions.flatMap((q) => [q.concept, q.conceptPt, q.q, q.qPt, q.a, q.aPt]);
  if (questions.length < 2 || questions.length > 3) fail(name, "remember needs 2 or 3 questions");
  if ([...texts, trap, trapPt].some((text) => !text)) fail(name, "remember has a missing text");
  if (new Set(questions.map((q) => q.concept)).size !== questions.length) fail(name, "remember has a concept twice");
  if (app.missingNeed(lesson, example)) return;
  checked++;
  const t = example.output ? app.transcript(example.output) : null;
  const r = app.runCode(course, example.code, t ? t.input : [], app.runOptions(example));
  if (Boolean(example.error) === r.ok) fail(name, `remember example: ${r.errorLine || "it should fail"}`);
  if (r.ok && r.warnings && r.warnings.length) fail(name, `remember example has a warning: ${r.warnings[0]}`);
  if (r.ok && t && !app.sameOutput(t.raw, r.output)) fail(name, `remember example printed ${JSON.stringify(r.output)}`);
}

function checkCourse(dir) {
  if (app.PT) throw new Error("run check.js without CODELEARNER_LANG: it compares against the English text");
  const course = loadCourse(path.resolve(dir));
  const missing = course.unavailable && course.unavailable();
  if (missing) {
    console.log(`SKIP  ${course.id}: ${missing}`);
    return;
  }
  const ids = new Set();
  course.lessons.forEach((lesson, n) => {
    const name = `${course.id} lesson ${n + 1}`;
    if (ids.has(lesson.id)) fail(name, `duplicate lesson id ${lesson.id}`);
    ids.add(lesson.id);
    if (n % parts !== part - 1) return;
    if (!lesson.titlePt || !lesson.recapPt || lesson.recapPt.length !== lesson.recap.length) {
      fail(name, "missing or uneven titlePt/recapPt");
    }
    if (lesson.translation) {
      for (const problem of problems(lesson, lesson.translation)) fail(name, `pt: ${problem}`);
    }
    if (lesson.remember) checkRemember(course, lesson, name);
    lesson.screens.forEach((screen, s) => {
      const where = `${name} screen ${s + 1}`;
      if (screen.filter((b) => b && b.code).length > 1) fail(where, "more than one example on a screen");
      for (const b of screen) {
        if (typeof b === "string" || b.tip) continue;
        checked++;
        const need = b.quiz || b.run === false ? null : app.missingNeed(lesson, b);
        if (need) {
          notRun++;
          console.log(`SKIP  ${where}: needs ${need}`);
          continue;
        }
        if (b.code && b.run !== false) {
          const full = b.setup ? b.setup + "\n\n" + b.code : b.code;
          const t = b.output ? app.transcript(b.output) : null;
          const r = app.runCode(course, full, t ? t.input : [], app.runOptions(b));
          if (b.error && r.ok) fail(where, "example marked as an error ran fine");
          if (b.error && r.timeout) fail(where, "example marked as an error never ended");
          if (!b.error && !r.ok) fail(where, `example failed: ${r.errorLine || "timeout"}`);
          if (r.ok && t && !app.sameOutput(t.raw, r.output)) fail(where, `example printed ${JSON.stringify(r.output)}, transcript says ${JSON.stringify(t.raw)}`);
          if (r.ok && r.warnings && r.warnings.length && !b.warning) fail(where, `unexpected warning: ${r.warnings[0]}`);
        } else if (b.quiz) {
          if (!Number.isInteger(b.answer) || b.answer < 1 || b.answer > b.choices.length) fail(where, "quiz answer out of range");
        } else if (b.exercise) {
          for (const check of [b, ...(b.also || [])]) {
            const t = app.transcript(check.expected);
            const r = app.runCode(course, b.solution, t.input, app.runOptions({ ...b, ...check }));
            if (!r.ok || (!r.built && !app.sameOutput(t.raw, r.output))) {
              fail(where, `solution printed ${JSON.stringify(r.output)}, not ${JSON.stringify(t.raw)} ${r.errorLine || ""}`);
            }
            if (r.warnings && r.warnings.length) fail(where, `solution has a warning: ${r.warnings[0]}`);
          }
          // A starter runs but does not solve the exercise. A `buggy` one is
          // a program to repair: it may also crash or not build.
          const starter = b.starter || course.starter;
          if (starter) {
            const t = app.transcript(b.expected);
            const r = app.runCode(course, starter, t.input, app.runOptions(b));
            if (!r.ok && !r.timeout && !b.buggy) fail(where, `starter does not run: ${r.errorLine}`);
            if (b.starter && r.ok && !r.built && app.sameOutput(t.raw, r.output)) fail(where, "starter already solves the exercise");
          }
          if (!b.hints || b.hints.length === 0) fail(where, "exercise has no hints");
        }
      }
    });
  });
}

const dirs = process.argv.slice(2);
let [part, parts] = [1, 1];
if (dirs[0] === "--part") {
  [part, parts] = (dirs[1] || "").split("/").map(Number);
  dirs.splice(0, 2);
}
if (dirs.length === 0 || !(part >= 1 && part <= parts)) {
  console.error("usage: node learn/check.js [--part N/M] <course folder>...");
  process.exit(2);
}
for (const dir of dirs) {
  const before = failed;
  const start = checked;
  notRun = 0;
  checkCourse(dir);
  console.log(`${path.basename(path.resolve(dir))}: ${checked - start} blocks checked, ${failed - before} failed${notRun ? `, ${notRun} not run` : ""}`);
}
app.close();
process.exitCode = failed ? 1 : 0;
