// The engine as the GUI (gui/) sees it: one request per line on standard
// input, a JSON array like ["run", "c", "5", "0", "1"], and one line back for
// each, in the same order. Answers are written as GVariant text, which GLib
// reads by itself, so the GUI needs no JSON library.

const fs = require("node:fs");
const path = require("node:path");
const readline = require("node:readline");
const { spawnSync } = require("node:child_process");
const app = require("./app.js");
const manuals = require("./manuals.js");
const { loadCourse } = require("./main.js");
const remember = require("./remember.js");

const ROOT = path.join(__dirname, "..");
// The launcher's order and names (launcher/src/main.c).
const NAMES = {
  c: "C", cpp: "C++", assembly: "Assembly", rust: "Rust", arduino: "Arduino", micropython: "MicroPython",
  python: "Python", javascript: "JavaScript", java: "Java", csharp: "C#", html: "HTML", css: "CSS",
  webjs: "Web JavaScript", security: "Security", gtk: "GTK", raylib: "raylib", git: "Git",
};

// Headings of the start page, each before the course it is stored under.
const HEADINGS = {
  c: ["Low-level and systems", "Baixo nível e sistemas"],
  python: ["General purpose", "Uso geral"],
  html: ["Web", "Web"],
  security: ["Security, graphics and tools", "Segurança, gráficos e ferramentas"],
};

const pick = (en, pt) => (app.PT && pt ? pt : en);

// The three parts of the program answer the same requests, so the window and
// the terminal page show them in the same way. "c" is a course, "lib-c" a
// manual of Libraries, whose pages are its lessons, and "mem-c" the course in
// Remember, a page for each lesson.
const MANUAL = /^lib-/;
const MEMORY = /^mem-/;
const ABOUT_REMEMBER = "Every lesson on one page: quick explanation, commented example.";
const inside = (id) => id.replace(/^(lib|mem)-/, "");

// ---------------------------------------------------------------- GVariant

// Every value inside an array or a dictionary is boxed (<...>), so the GUI
// always reads av and a{sv}. Fields that are undefined or null are left out.
function variant(value) {
  if (typeof value === "string") {
    // GVariant text has no NUL and wants valid Unicode; both can come from a
    // student's program.
    return JSON.stringify(value.replaceAll("\0", "").toWellFormed());
  }
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return value.length ? `[${value.map((v) => `<${variant(v)}>`).join(", ")}]` : "@av []";
  const fields = Object.entries(value).filter(([, v]) => v !== undefined && v !== null);
  return fields.length ? `{${fields.map(([k, v]) => `${JSON.stringify(k)}: <${variant(v)}>`).join(", ")}}` : "@a{sv} {}";
}

// ---------------------------------------------------------------- lessons

const courses = new Map();

function course(id) {
  if (!Object.hasOwn(NAMES, id)) throw new Error(`no course called ${id}`);
  if (!courses.has(id)) courses.set(id, loadCourse(path.join(ROOT, id)));
  return courses.get(id);
}

function at(id, number, screen, index) {
  const c = course(inside(id));
  const lesson = c.lessons[Number(number) - 1];
  if (!lesson) throw new Error(`no lesson ${number} in ${id}`);
  // A page of Remember has one program.
  if (MEMORY.test(id)) return { course: c, lesson, block: lesson.snippet };
  const block = screen === undefined ? null : (lesson.screens[Number(screen)] || [])[Number(index)];
  if (screen !== undefined && !block) throw new Error(`nothing at ${id} ${number} ${screen} ${index}`);
  return { course: c, lesson, block, number: Number(number) };
}

// What is typed and what is shown, line by line.
function shownLines(expected) {
  const t = app.transcript(expected);
  return expected.map((line, i) => (t.typed[i] === null ? { text: line } : { text: line.slice(0, line.lastIndexOf(`{${t.typed[i]}}`)), typed: t.typed[i] }));
}

const plainLines = (lines) => lines.map((text) => ({ text }));

function canTrace(c, block) {
  return Boolean(c.trace) && block.run !== false && !block.tty && !block.command && !block.flags && !block.buildOnly;
}

function blockForGui(c, lesson, block) {
  if (typeof block === "string") return { kind: "text", text: block };
  if (block.tip) return { kind: "tip", text: block.tip };
  if (block.quiz) return { kind: "quiz", text: block.quiz, choices: block.choices, answer: block.answer, why: block.why };
  if (block.code) {
    return { kind: "code", code: block.code, label: block.setup && app.tr(block.setupLabel || "(the helper above goes here)"), run: block.run !== false, trace: canTrace(c, block) };
  }
  const need = app.missingNeed(lesson, block);
  return {
    kind: "exercise",
    text: block.task,
    need: need && `${app.tr("Not run here: ")}${app.tr("this needs")} ${need}.`,
    expected: c.buildOnly ? [] : shownLines(block.expected),
    keys: block.tty && block.tty.keys && block.tty.keys.map(app.keyName).join(", "),
    also: Boolean(block.also),
    hints: block.hints,
    solution: block.solution,
    trace: canTrace(c, block),
  };
}

// ---------------------------------------------------------------- results

function failure(c, result) {
  if (result.timeout) {
    return { error: app.tr("Your program did not finish within 10 seconds."), meaning: app.tr(" Is there a loop that never stops, or is it waiting for more input?").trim() };
  }
  return { error: result.errorLine, line: result.line, meaning: app.explainError(c, result.errorLine) };
}

function runExample(c, lesson, block) {
  const need = app.missingNeed(lesson, block);
  if (need) return { note: `${app.tr("Not run here: ")}${app.tr("this needs")} ${need}.` };
  const t = block.output ? app.transcript(block.output) : null;
  const full = block.setup ? block.setup + "\n\n" + block.code : block.code;
  const result = app.runCode(c, full, t ? t.input : [], app.runOptions(block));
  const command = block.command && block.command.map((w) => (/[\s*&]/.test(w) ? `"${w}"` : w)).join(" ");
  const lines = t ? shownLines(block.output) : plainLines(result.output);
  if (result.built) return { note: `${app.tr("Builds without errors.")} ${app.tr("Run it to open the window.")}` };
  return { command, warnings: result.warnings || [], lines: result.missing ? [] : lines, ...(result.ok ? {} : failure(c, result)) };
}

function checkFile(c, lesson, block, file) {
  const { passed, result, t, extra } = app.checkExercise(c, file, block);
  if (passed) {
    app.markPassed(c, lesson, block);
    const text = result.built
      ? app.tr("It builds! ") + app.tr("Now run it and check that the window does what the task asks.")
      : app.tr("Correct! ") + app.tr("Your program printed exactly what was asked.");
    return { passed, title: text, warnings: result.warnings || [] };
  }
  const found = { passed, warnings: result.warnings || [], lines: plainLines(result.output) };
  if (extra) {
    found.extra = app.tr("The example above works. With this input it goes wrong:") + (extra.why ? ` ${pick(extra.why, extra.whyPt)}` : "");
    found.extraKeys = extra.tty && extra.tty.keys.map(app.keyName).join(", ");
    found.extraLines = shownLines(extra.expected);
  }
  if (result.timeout || !result.ok) {
    return { ...found, title: app.tr(result.compile ? "Your program did not build:" : "Your program stopped with an error:"), ...failure(c, result) };
  }
  const wrong = t.raw.findIndex((line, i) => line !== result.output[i]);
  return {
    ...found,
    title: app.tr("Not yet.") + app.tr(" Your program printed:") + (t.input.length ? app.tr(" (what was typed is not shown)") : ""),
    lines: plainLines(result.output.length ? result.output : [app.tr("(nothing)")]),
    difference: wrong >= 0 ? `${pick("Line", "Linha")} ${wrong + 1} ${app.tr("should be:")}  ${t.raw[wrong]}` : app.tr("  The asked lines are all there, but there are extra lines after them.").trim(),
  };
}

// ---------------------------------------------------------------- practice files

// The text of each file that the window last showed or wrote. The student may
// have the same file open in another editor: if it changed there, saving says
// so and leaves it alone. Opening is not enough to count as seen: the window
// may have a save on its way that was written before it got the answer.
const known = new Map();

function openFile(c, block, number) {
  const file = app.startExercise(c, block, number);
  return { path: file, text: fs.readFileSync(file, "utf8") };
}

function saveFile(c, block, number, text, force) {
  const file = app.exerciseFile(c, block, number);
  const now = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
  if (!force && now !== null && now !== known.get(file) && now !== text) return { conflict: true };
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  known.set(file, text);
  return { path: file };
}

// ---------------------------------------------------------------- requests

// The course used last that still has a lesson to do, and that lesson.
function recentCourse(courses) {
  const used = (id) => fs.statSync(path.join(app.practiceDir(course(id)), ".progress.json"), { throwIfNoEntry: false })?.mtimeMs || 0;
  const [last] = courses.filter((c) => c.done > 0 && c.done < c.total).sort((a, b) => used(b.id) - used(a.id));
  if (!last) return undefined;
  const c = course(last.id);
  const { done } = app.loadProgress(c);
  const next = c.lessons.findIndex((l) => !done.includes(l.id));
  return { ...last, heading: undefined, number: next + 1, lesson: app.lessonTitle(c.lessons[next]) };
}

// The launcher knows its version and how to ask for a newer one.
function launcher(option) {
  const done = spawnSync(path.join(ROOT, "launcher", process.platform === "win32" ? "launcher.exe" : "launcher"), [option], { encoding: "utf8", timeout: 30000 });
  return done.error ? "" : done.stdout.trim();
}

function manualRun(id, number) {
  const page = manuals.page(inside(id), number);
  const { command, output, status, stopped, at: where } = manuals.run(page, inside(id));
  const lines = plainLines(output.trimEnd() ? output.trimEnd().split("\n") : []);
  if (status === 0) return { command, lines };
  const missing = output.match(/fatal error: [^:\s]+\.h: |cannot find -l[^\s:]+/);
  const error = stopped ? "This program did not finish." : missing ? "This program needs a library that is not installed here." : where === "cc" ? "This program does not compile here." : `${app.tr("This program")} ${app.tr("exited with code")} ${status}`;
  return { command, lines, error: app.tr(error) };
}

const requests = {
  courses: () => {
    const courses = Object.keys(NAMES).filter((id) => fs.existsSync(path.join(ROOT, id, "course.js"))).map((id) => {
      const c = course(id);
      const { done } = app.loadProgress(c);
      return { id, title: NAMES[id], heading: HEADINGS[id] && pick(...HEADINGS[id]), total: c.lessons.length, done: c.lessons.filter((l) => done.includes(l.id)).length };
    });
    return {
      courses,
      recent: recentCourse(courses),
      manuals: manuals.list().map((id) => ({ id: `lib-${id}`, title: manuals.MANUALS[id].title, about: pick(...manuals.MANUALS[id].about), total: manuals.pages(id).length })),
      memories: courses.map(({ id, title, heading, total }) => ({ id: `mem-${id}`, title, heading, total })),
      version: launcher("--version").split(" ")[1],
    };
  },

  // Asks GitHub, and only when the student does.
  updates: () => ({ text: launcher("--update").replace(/^Asking.*\n+/, "") || app.tr("The launcher is not built, so there is no version to compare.") }),

  course: (id) => {
    if (MEMORY.test(id)) {
      return { id, title: NAMES[inside(id)], about: app.tr(ABOUT_REMEMBER), lessons: course(inside(id)).lessons.map((l) => ({ title: app.lessonTitle(l), group: app.tr("Lessons") })) };
    }
    if (MANUAL.test(id)) {
      const { title, about } = manuals.MANUALS[inside(id)] || {};
      return { id, title, about: about && pick(...about), lessons: manuals.pages(inside(id)).map((p) => ({ title: p.name, about: p.about, group: p.group })) };
    }
    const c = course(id);
    const { done, passed } = app.loadProgress(c);
    return {
      id,
      title: NAMES[id],
      lessons: c.lessons.map((lesson) => {
        const exercises = lesson.screens.flat().filter((b) => b.exercise);
        return { title: app.lessonTitle(lesson), done: done.includes(lesson.id), exercises: exercises.length, passed: exercises.filter((b) => passed.includes(`${lesson.id}/${b.exercise}`)).length };
      }),
    };
  },

  // The pages of Libraries or Remember that have `text` anywhere.
  find: (id, text) => ({ id, text, numbers: MEMORY.test(id) ? remember.find(course(inside(id)), text) : manuals.find(inside(id), text) }),

  lesson: (id, number) => {
    if (MANUAL.test(id)) {
      const page = manuals.page(inside(id), number);
      return { course: id, number: Number(number), title: page.name, screens: [manuals.blocks(page)] };
    }
    const { course: c, lesson } = at(id, number);
    if (MEMORY.test(id)) {
      const page = remember.blocks(lesson).map((b) => (b.code ? { ...blockForGui(c, lesson, b), trace: false } : b));
      return { course: id, number: Number(number), title: app.lessonTitle(lesson), screens: [page] };
    }
    return {
      course: id,
      number: Number(number),
      title: app.lessonTitle(lesson),
      screens: lesson.screens.map((screen) => screen.map((b) => blockForGui(c, lesson, b))),
      recap: app.lessonRecap(lesson),
    };
  },

  done: (id, number) => {
    const { course: c, lesson } = at(id, number);
    app.markDone(c, lesson);
    return {};
  },

  run: (...where) => {
    if (MANUAL.test(where[0])) return manualRun(where[0], where[1]);
    const { course: c, lesson, block } = at(...where);
    return runExample(c, lesson, block);
  },

  open: (...where) => {
    const { course: c, block, number } = at(...where);
    return openFile(c, block, number);
  },

  seen: (id, number, screen, index, text) => {
    const { course: c, block } = at(id, number, screen, index);
    known.set(app.exerciseFile(c, block, Number(number)), text);
    return {};
  },

  save: (id, number, screen, index, text, force) => {
    const { course: c, block } = at(id, number, screen, index);
    return saveFile(c, block, Number(number), text, force === "force");
  },

  check: (...where) => {
    const { course: c, lesson, block, number } = at(...where);
    return checkFile(c, lesson, block, app.exerciseFile(c, block, number));
  },

  // The memory of an example, or of the student's own file, step by step.
  trace: (...where) => {
    const { course: c, block, number } = at(...where);
    if (!canTrace(c, block)) throw new Error("this one cannot be followed step by step");
    const code = block.exercise ? fs.readFileSync(app.exerciseFile(c, block, number), "utf8") : (block.setup ? block.setup + "\n\n" : "") + block.code;
    const input = block.exercise ? app.transcript(block.expected).input : block.output ? app.transcript(block.output).input : [];
    const traced = c.trace(code, input);
    return traced.error ? { code, ...failure(c, { errorLine: traced.error, line: traced.line }) } : { code, ...traced };
  },
};

function answer(line) {
  try {
    const [name, ...args] = JSON.parse(line);
    if (!Object.hasOwn(requests, name)) throw new Error(`unknown request ${name}`);
    return requests[name](...args);
  } catch (err) {
    return { failed: err.message };
  }
}

module.exports = { NAMES, variant, answer };

if (require.main === module) {
  // The terminal page (screen.js) asks for JSON instead.
  process.stdout.on("error", () => {}); // it closed: what it asked for is still done
  const write = process.argv[2] === "--json" ? JSON.stringify : variant;
  readline.createInterface({ input: process.stdin }).on("line", (line) => {
    process.stdout.write(write(answer(line)) + "\n");
  });
}
