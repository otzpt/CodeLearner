#!/usr/bin/env node
// Tests for the engine itself: checking exercises, needs, and Remember. The
// lessons are checked by check.js and check-course.py.
//
//   node learn/test.js

const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn, spawnSync } = require("node:child_process");
const app = require("./app.js");
const { textsOf, fingerprint, translate, problems } = require("./translation.js");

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
  // Remember and Libraries answer as courses do.
  const { memories, manuals } = request("courses");
  assert.deepStrictEqual(manuals.map((m) => m.id), ["lib-c", "lib-python"]);
  assert.deepStrictEqual(memories.map((m) => m.id), Object.keys(NAMES).map((id) => `mem-${id}`));
  for (const { id, total } of memories) {
    assert.strictEqual(request("course", id).lessons.length, total);
    for (let n = 1; n <= total; n++) {
      const [page, ...more] = request("lesson", id, n).screens;
      assert.strictEqual(more.length, 0);
      assert.strictEqual(page[0].kind, "item", `${id} ${n}`);
      assert.strictEqual(page.filter((b) => b.kind === "code" && b.code).length, 1, `${id} ${n}`);
      assert.ok(page.every((b) => b.code || b.text), `${id} ${n} has an empty part`);
    }
  }
  // A word only in a program, one only in an answer, and one nowhere.
  assert.ok(request("find", "mem-c", "FGETS(").numbers.includes(12));
  assert.ok(request("find", "mem-c", "turns your .c file").numbers.includes(1));
  assert.deepStrictEqual(request("find", "mem-python", "no such words").numbers, []);
  assert.deepStrictEqual(request("run", "mem-javascript", 1, "0", "0").lines.map((l) => l.text), ["Hello!", "5", "2 + 3", "a b 3"]);
  for (const { id, total } of manuals) {
    const { lessons } = request("course", id);
    assert.strictEqual(lessons.length, total);
    lessons.forEach((l, i) => {
      assert.ok(l.title && l.group, `${id} ${i + 1}`);
      const [page] = request("lesson", id, i + 1).screens;
      assert.ok(page.some((b) => b.text === "Description"), `${id} ${l.title}`);
      assert.ok(page.every((b) => (b.kind === "code" ? b.code : b.text || b.kind === "entry")), `${id} ${l.title} has an empty part`);
    });
  }
  const pageOf = (id, title) => request("course", id).lessons.findIndex((l) => l.title === title) + 1;
  assert.ok(request("find", "lib-c", "DIFFTIME").numbers.includes(pageOf("lib-c", "time.h")));
  assert.match(request("lesson", "lib-c", "0").failed, /no page 0/);
  assert.match(request("course", "lib-../c").failed, /no manual/);
  if (process.platform === "linux") {
    const ran = request("run", "lib-c", pageOf("lib-c", "time.h"), "0", "0");
    assert.ok(!ran.error && ran.lines.some((l) => l.text.includes("1970-01-01")), JSON.stringify(ran));
  }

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

// Remember line by line: a word searched for, a page, and back out. What an
// older version saved there about its questions is left in the file.
const practice = fs.mkdtempSync(path.join(os.tmpdir(), "codelearner-test-"));
try {
  const old = '{"done": ["first-program"], "remember": {"first-program": {}}}';
  fs.writeFileSync(path.join(practice, ".progress.json"), old);
  const javascript = Object.keys(NAMES).indexOf("javascript") + 1;
  const run = spawnSync(process.execPath, [path.join(__dirname, "remember.js")], {
    input: [javascript, "backticks", "4", "", "no such words", "m", "q"].join("\n") + "\n",
    encoding: "utf8",
    env: { ...process.env, CODELEARNER_PRACTICE_DIR: practice, CODELEARNER_LANG: "", NO_COLOR: "1" },
    timeout: 60000,
  });
  assert.strictEqual(run.status, 0, run.stderr);
  assert.match(run.stdout, /backticks(.|\n)*Hi, Ana!/);
  assert.match(run.stdout, /No page has that/);
  assert.strictEqual(fs.readFileSync(path.join(practice, ".progress.json"), "utf8"), old);
} finally {
  fs.rmSync(practice, { recursive: true, force: true });
}

// Whoever asks may be gone before an answer: what it sent after is still done.
{
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "codelearner-test-"));
  const gui = spawn(process.execPath, [path.join(__dirname, "gui.js"), "--json"], { env: { ...process.env, CODELEARNER_PRACTICE_DIR: folder }, stdio: ["pipe", "pipe", "ignore"] });
  gui.stdout.destroy();
  gui.stdin.on("error", () => {});
  gui.stdin.write('["courses"]\n');
  setTimeout(() => gui.stdin.end('["done", "c", "1"]\n'), 700);
  gui.on("exit", () => {
    const file = path.join(folder, ".progress.json");
    const saved = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "nothing";
    fs.rmSync(folder, { recursive: true, force: true });
    assert.match(saved, /first-program/);
    console.log("engine tests passed");
  });
}
