// CodeLearner as one full-screen page in the terminal: the main menu, then the
// lessons, the Libraries manuals and Remember, with the text on the left and
// the program, its memory and its output on the right. The launcher opens it,
// and main.js when a course is run by itself, if a person is at a terminal;
// the line-by-line versions are for everything else.
//
//   node learn/screen.js [lessons | libraries | remember | c | lib-c | mem-c ...]
//
// It asks the same engine as the window (gui.js, in its own process, so a slow
// compiler never freezes the page), and takes its colours from the terminal's
// own theme: nothing paints a background except small highlights.

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const readline = require("node:readline");
const { spawn, spawnSync } = require("node:child_process");
const pt = require("./pt.js");
const { colourCode } = require("./highlight.js");

const { tr } = pt;

// ---------------------------------------------------------------- colours

// A colour is null (the terminal's own text or background) or [r, g, b]. The
// theme starts as the usual dark one, until the terminal says what it has.
const theme = {
  fg: [205, 205, 205],
  bg: [0, 0, 0],
  0: [0, 0, 0], 1: [205, 49, 49], 2: [13, 188, 121], 3: [229, 229, 16],
  4: [59, 142, 234], 5: [214, 112, 214], 6: [41, 184, 219], 7: [229, 229, 229],
};
const mix = (from, to, t) => from.map((a, i) => a + (to[i] - a) * t);
const TRUECOLOR = /truecolor|24bit/.test(process.env.COLORTERM || "");

function light(colour) {
  const [r, g, b] = colour.map((c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [dark, bright] = [light(a), light(b)].sort((x, y) => x - y);
  return (bright + 0.05) / (dark + 0.05);
}

// The colour, moved towards the terminal's text colour until it can be read.
function readable(colour) {
  let out = colour;
  for (let t = 0.1; contrast(out, theme.bg) < 4.5 && t <= 1; t += 0.1) out = mix(colour, theme.fg, t);
  return out;
}

let paint = {};
function mixPaint() {
  const soft = (t) => readable(mix(theme.bg, theme.fg, t));
  paint = { soft: soft(0.78), faint: soft(0.55), hair: mix(theme.bg, theme.fg, 0.2), good: readable(theme[2]), bad: readable(theme[1]), warn: readable(theme[3]) };
  Object.assign(paint, { keyword: readable(theme[5]), type: readable(theme[6]), call: readable(theme[4]), string: paint.good, number: paint.warn, comment: paint.faint });
}

function colourCodes(colour, ground) {
  if (!colour) return ground ? "49" : "39";
  const [r, g, b] = colour.map(Math.round);
  if (TRUECOLOR) return `${ground ? 48 : 38};2;${r};${g};${b}`;
  const step = (c) => Math.round((c / 255) * 5);
  const grey = Math.max(r, g, b) - Math.min(r, g, b) < 12;
  const index = grey ? Math.min(255, 232 + Math.round((r / 255) * 23)) : 16 + 36 * step(r) + 6 * step(g) + step(b);
  return `${ground ? 48 : 38};5;${index}`;
}

// ---------------------------------------------------------------- drawing

// What is on the page is made of lines. A line is a list of pieces, and a
// piece is [text, colour, bold, background]; line.ground fills the whole row
// and line.click is what a click on it does.
const line = (...pieces) => pieces;
const widthOf = (pieces) => pieces.reduce((sum, [text]) => sum + text.length, 0);

function row(pieces, more) {
  return Object.assign(pieces, more);
}

// Words into lines of at most `width`. `look` gives the colour of each word.
function wrap(text, width, look = () => [null]) {
  const out = [];
  for (const paragraph of text.split("\n")) {
    const lead = paragraph.match(/^ */)[0];
    let now = [[lead, null]];
    for (const word of paragraph.trim().split(" ")) {
      if (widthOf(now) > lead.length && widthOf(now) + word.length + 1 > width) {
        out.push(now);
        now = [[lead, null]];
      }
      if (widthOf(now) > lead.length) now.push([" ", null]);
      for (let rest = word; ; rest = rest.slice(width)) {
        now.push([rest.slice(0, width), ...look(word)]);
        if (rest.length <= width) break;
        out.push(now);
        now = [];
      }
    }
    out.push(now);
  }
  return out;
}

// Code and output break after a space if there is one, and anywhere if not.
function fold(pieces, width) {
  const out = [[]];
  let room = width;
  for (const [text, ...look] of pieces) {
    for (let rest = text; rest; ) {
      if (room <= 0) {
        out.push([]);
        room = width;
      }
      const space = rest.length > room ? rest.lastIndexOf(" ", room - 1) + 1 : 0;
      const taken = space > 3 ? space : Math.min(room, rest.length);
      out.at(-1).push([rest.slice(0, taken), ...look]);
      rest = rest.slice(taken);
      room = rest ? 0 : room - taken;
    }
  }
  return out;
}

const page = { width: 0, height: 0, cells: [], clicks: [], shown: [] };

function startPage() {
  page.width = process.stdout.columns;
  page.height = process.stdout.rows;
  page.cells = Array.from({ length: page.height }, () => Array.from({ length: page.width }, () => [" ", ""]));
  page.clicks = [];
}

function put(x, y, pieces, width = page.width - x) {
  if (y < 0 || y >= page.height) return;
  const ground = pieces.ground;
  const end = Math.min(page.width, x + width);
  let at = x;
  const write = (text, colour, bold, own) => {
    const look = `${bold ? "1;" : ""}${colourCodes(colour)};${colourCodes(own || ground, true)}`;
    for (const letter of text) {
      if (at >= end) return;
      page.cells[y][at++] = [letter, look];
    }
  };
  for (const [text, colour, bold, own] of pieces) write(text, colour, bold, own);
  if (ground) write(" ".repeat(Math.max(0, end - at)));
  if (pieces.click) page.clicks.push({ x, y, end, click: pieces.click });
}

// Rows `from` and on of a list of lines, in a box.
function putLines(lines, x, y, width, height, from = 0) {
  lines.slice(from, from + height).forEach((l, i) => put(x, y + i, l, width));
}

function across(x, y, width) {
  put(x, y, line(["─".repeat(Math.max(0, width)), paint.hair]));
}

function endPage() {
  let out = "";
  page.cells.forEach((cells, y) => {
    let text = "";
    let look = null;
    for (const [letter, its] of cells) {
      if (its !== look) text += `\x1b[0;${its || "39;49"}m`;
      look = its;
      text += letter;
    }
    if (page.shown[y] !== text) out += `\x1b[${y + 1};1H${text}`;
    page.shown[y] = text;
  });
  // Between these two the terminal holds the picture, so it never tears.
  if (out) process.stdout.write(`\x1b[?2026h${out}\x1b[0m\x1b[?2026l`);
}

// ---------------------------------------------------------------- engine

let engine = null;
let waiting = [];

function startEngine() {
  const own = spawn(process.execPath, [path.join(__dirname, "gui.js"), "--json"], { stdio: ["pipe", "pipe", "ignore"] });
  const asked = [];
  own.stdin.on("error", () => {}); // the exit below says it
  own.on("exit", () => {
    for (const give of asked.splice(0)) give({ failed: tr("The lesson engine stopped.") });
    if (engine === own) engine = null;
  });
  readline.createInterface({ input: own.stdout }).on("line", (text) => asked.shift()(JSON.parse(text)));
  engine = own;
  waiting = asked;
}

function ask(...request) {
  if (!engine) startEngine();
  return new Promise((resolve) => {
    waiting.push(resolve);
    engine.stdin.write(JSON.stringify(request.map(String)) + "\n");
  });
}

// ---------------------------------------------------------------- state

// A short name and a colour of the terminal's theme for each course.
const LOOKS = {
  c: ["C", 4], cpp: ["C++", 6], assembly: ["asm", 5], rust: ["rs", 1], arduino: ["ino", 6], micropython: ["mpy", 2],
  python: ["py", 3], javascript: ["js", 3], java: ["java", 1], csharp: ["C#", 5], html: ["html", 1], css: ["css", 4],
  webjs: ["web", 3], security: ["sec", 2], gtk: ["gtk", 4], raylib: ["ray", 6], git: ["git", 1],
};
const RAIL = 8;

// An id is a course ("c"), a manual ("lib-c") or the pages Remember has for a
// course ("mem-c"); see gui.js.
const inside = (id) => id.replace(/^(lib|mem)-/, "");
const sectionOf = (id) => (id.startsWith("lib-") ? "libraries" : id.startsWith("mem-") ? "remember" : "lessons");
const SECTIONS = {
  lessons: { name: "Lessons", colour: 4, about: "One idea at a time, with programs that run and one you write." },
  libraries: { name: "Libraries", colour: 6, about: "What each function does, with an example that runs on this machine." },
  remember: { name: "Remember", colour: 5, about: "Every lesson on one page: quick explanation, commented example." },
};

const state = {
  home: null, // the engine's answer to "courses": everything there is
  section: "", // "" is the main menu
  at: { "": 0, lessons: 0, libraries: 0, remember: 0 }, // the row picked in each menu
  updates: "",
  id: "", // what is open, or "" in a menu
  course: null,
  picked: 0, // in the list of lessons
  find: null, // what is typed in the search, or null
  hits: null, // pages of a manual with that text in them
  lesson: null, // null while the list is open
  screen: 0,
  scroll: 0,
  codeScroll: 0,
  follow: false,
  mouse: [-1, -1],
  places: new Map(), // where each course was left
  failed: "",
  note: "",
};

// What is known of a block: run, trace, step, file, text, result, hint...
let blocks = new Map();
const moving = { accent: [0, 0, 0], line: 0, glow: 0 };

const key = (index) => [state.id, state.lesson.number, state.screen, index].join("/");
const screenNow = () => (state.lesson && state.lesson.screens[state.screen]) || [];
const indexOf = (...kinds) => screenNow().findIndex((b) => kinds.includes(b.kind));

function about(index) {
  const name = key(index);
  if (!blocks.has(name)) blocks.set(name, { where: name.split("/"), step: -1, picks: [], hint: 0 });
  return blocks.get(name);
}

// The block on the right side of this screen, if it has one. Lessons have at
// most one program or exercise on a screen.
function bench() {
  const index = indexOf("code", "exercise");
  return index < 0 ? null : { block: screenNow()[index], known: about(index) };
}

const shelf = () => state.home[{ lessons: "courses", libraries: "manuals", remember: "memories" }[state.section]] || [];
// Libraries and Remember are to look things up in: pages, with nothing to do.
const reference = () => state.section !== "lessons";
// The last screen of a lesson is its summary. Pages have none.
const lastScreen = () => state.lesson.screens.length - (state.lesson.recap ? 0 : 1);

function firstLeft(course) {
  return sectionOf(course.id) !== "lessons" ? 0 : Math.max(0, course.lessons.findIndex((l) => !l.done));
}

function keepPlace() {
  if (state.id) state.places.set(state.id, { lesson: state.lesson, screen: state.screen, scroll: state.scroll, picked: state.picked });
}

// A menu: "" is the main one. What is done may have changed since.
async function openMenu(section) {
  keepPlace();
  if (state.id) state.at[state.section] = Math.max(0, shelf().findIndex((c) => c.id === state.id));
  Object.assign(state, { section, id: "", course: null, lesson: null, find: null, failed: "", note: "", updates: "" });
  watch(null);
  draw();
  const home = await ask("courses");
  if (home.failed) state.failed = home.failed;
  else state.home = home;
  draw();
}

async function openCourse(id) {
  keepPlace();
  state.section = sectionOf(id);
  state.id = id;
  const course = await ask("course", id);
  if (state.id !== id) return;
  if (course.failed) {
    await openMenu(state.section);
    state.failed = course.failed;
    return draw();
  }
  const place = state.places.get(id) || { lesson: null, screen: 0, scroll: 0, picked: firstLeft(course) };
  Object.assign(state, place, { course, find: null, hits: null, codeScroll: 0, failed: "" });
  arrive();
}

async function openLesson(number) {
  const id = state.id;
  const lesson = await ask("lesson", id, number);
  if (state.id !== id) return;
  if (lesson.failed) {
    state.failed = lesson.failed;
  } else {
    Object.assign(state, { lesson, picked: number - 1, screen: 0, find: null, failed: "" });
  }
  arrive();
}

async function openList() {
  const { id } = state;
  state.lesson = null;
  state.scroll = 0;
  arrive();
  const course = await ask("course", id);
  if (state.id === id && !course.failed) state.course = course;
  draw();
}

function goTo(screen) {
  if (reference()) {
    const next = state.lesson.number + Math.sign(screen - state.screen);
    if (state.course.lessons[next - 1]) openLesson(next);
    return;
  }
  if (screen < 0) return;
  if (screen > lastScreen()) {
    const next = state.lesson.number + 1;
    if (next <= state.course.lessons.length) openLesson(next);
    else openList();
    return;
  }
  state.screen = screen;
  state.scroll = 0;
  state.codeScroll = 0;
  if (state.lesson.recap && screen === lastScreen()) ask("done", state.id, state.lesson.number);
  arrive();
}

// The program on a screen runs as soon as the screen opens.
async function arrive() {
  watch(null);
  state.note = "";
  draw();
  const here = state.lesson && bench();
  if (!here) return;
  const { block, known } = here;
  if (block.kind === "exercise") {
    if (block.need) return;
    const file = await ask("open", ...known.where);
    Object.assign(known, { file: file.path, text: file.text, failed: file.failed });
    if (bench()?.known === known) watch(known);
  } else if (block.run && (!known.run || known.run.failed)) {
    known.run = {};
    known.run = await ask("run", ...known.where);
    draw();
    if (block.trace) known.trace = await ask("trace", ...known.where);
  }
  draw();
}

// The student's file is theirs to edit anywhere; the page follows it.
let watched = null;
function watch(known) {
  if (watched) fs.unwatchFile(watched);
  watched = known && known.file;
  if (watched) fs.watchFile(watched, { interval: 400 }, () => readAgain(known));
}

function readAgain(known) {
  let text;
  try {
    text = fs.readFileSync(known.file, "utf8");
  } catch {
    return; // some editors replace the file: the next change finds it
  }
  if (text === known.text) return;
  Object.assign(known, { text, trace: null, step: -1, result: null });
  draw();
}

// ---------------------------------------------------------------- actions

async function check(known = bench().known) {
  if (known.busy) return;
  known.busy = true;
  known.step = -1;
  known.solution = false;
  draw();
  readAgain(known);
  const { text } = known;
  known.result = await ask("check", ...known.where);
  known.busy = false;
  readAgain(known);
  if (known.text !== text) return check(known); // that was of an older file
  draw();
}

async function step(by) {
  const here = bench();
  if (!here || !here.block.trace) return;
  const { known } = here;
  known.solution = false;
  if (!known.trace || known.trace.failed) {
    if (known.busy || (here.block.kind === "code" && known.run && !known.run.lines)) return;
    const { text } = known;
    known.busy = true;
    draw();
    known.trace = await ask("trace", ...known.where);
    known.busy = false;
    if (known.text !== text) known.trace = null; // of an older file
    if (!known.trace) return draw();
  }
  const steps = known.trace.steps;
  if (steps) {
    const from = known.step;
    known.step = Math.max(-1, Math.min(steps.length - 1, from + by));
    if (from < 0) moving.line = steps[0].line;
    moving.glow = known.step === from ? moving.glow : 1;
    state.follow = true; // with one column, keep the line being run in view
  }
  draw();
}

function choose(number) {
  const index = indexOf("quiz");
  if (index < 0) return;
  const block = screenNow()[index];
  const known = about(index);
  if (number > block.choices.length || answered(block, known) || known.picks.includes(number)) return;
  known.picks.push(number);
  draw();
}

async function checkUpdates() {
  state.updates = tr("Asking GitHub for the latest release...");
  draw();
  const { text, failed } = await ask("updates");
  state.updates = text || failed;
  draw();
}

// The engine has the lessons in one language, so another one starts.
function changeLanguage() {
  process.env.CODELEARNER_LANG = pt.isPortuguese() ? "" : "pt-pt";
  pt.usePortuguese(!pt.isPortuguese());
  if (engine) engine.stdin.end();
  startEngine();
  state.places.clear();
  previews.clear();
  blocks = new Map();
  openMenu("");
}

const answered = (block, known) => known.picks.includes(block.answer) || known.picks.length >= 2;

function editor() {
  const own = process.env.VISUAL || process.env.EDITOR;
  if (own) return own.split(" ");
  const folders = (process.env.PATH || "").split(path.delimiter);
  const found = ["nvim", "vim", "nano", "micro", "hx", "vi"].find((name) => folders.some((f) => fs.existsSync(path.join(f, name))));
  return found && [found];
}

function edit() {
  const { known } = bench();
  const command = editor();
  if (!known.file) return;
  if (!command) {
    state.note = tr("No editor found. Open the file in any text editor.");
    draw();
    return;
  }
  const before = known.text;
  leave();
  const ran = spawnSync(command[0], [...command.slice(1), known.file], { stdio: "inherit" });
  enter();
  if (ran.error) state.note = `${command[0]}: ${ran.error.message}`;
  readAgain(known);
  draw();
  if (known.text !== before) check();
}

function quit() {
  leave();
  // Its input ends, so it finishes what it is doing, cleans up and stops.
  if (engine) engine.stdin.end();
  console.log(`\n  ${tr("See you next time.")}\n`);
  process.exit(0);
}

// ---------------------------------------------------------------- the text

const accent = () => moving.accent;
const title = (text, width) => wrap(text, width, () => [null, true]);

// In the text, names of functions this screen's code uses, and anything that
// can only be code (&x, count++, a[3]), take the course's colour.
function codeWords(block) {
  const names = new Set([...((block && block.code) || "").matchAll(/(\w{3,})\(/g)].map((m) => m[1]));
  return (word) => {
    const bare = word.replace(/^["'(]+|["').,:;?!]+$/g, "");
    return names.has(bare) || (/[&*_<>=#%[\]{}\\+]/.test(bare) && /\w/.test(bare)) || /^\w+\(/.test(bare) ? [accent()] : [null];
  };
}

function shownLines(lines, width, from = "") {
  return lines.flatMap(({ text, typed }) => fold([[from, paint.faint], [clean(text), null], ...(typed === undefined ? [] : [[typed, accent(), true]])], width));
}

// A student's program can print anything; the page only takes letters.
function clean(text) {
  let out = "";
  for (const letter of text.replace(/\x1b\[[0-9;?]*[A-Za-z]|\x1b./g, "")) {
    if (letter === "\t") out += " ".repeat(8 - (out.length % 8));
    else if (letter >= " " && letter !== "\x7f") out += letter;
  }
  return out;
}

function quizLines(block, index, width) {
  const known = about(index);
  const over = answered(block, known);
  const out = [...wrap(block.text, width, () => [null, true]), line()];
  block.choices.forEach((choice, i) => {
    const number = i + 1;
    const picked = known.picks.includes(number);
    const right = number === block.answer;
    const mark = over && right ? paint.good : picked ? paint.bad : null;
    const words = mark ? (right ? tr("right") : tr("not this one")) : "";
    wrap(choice, width - 18).forEach((l, j) => {
      const pieces = line([j ? "   " : ` ${number} `, mark || accent(), true], [" ", null], ...l.map(([t]) => [t, mark || null]), [j ? "" : `   ${words}`, mark]);
      out.push(row(pieces, { ground: mark && mix(theme.bg, mark, 0.14), click: over ? null : () => choose(number), hover: !over }));
    });
  });
  if (over) out.push(line(), ...wrap(block.why, width, () => [paint.soft]));
  else if (known.picks.length) out.push(line(), line([tr("Have another go."), paint.soft]));
  return out;
}

function exerciseLines(block, known, width) {
  const label = (text) => line([text, paint.faint]);
  const out = [line([tr("YOUR TURN"), accent(), true]), line(), ...wrap(block.text, width, codeWords(block)), line()];
  if (block.need) return [...out, ...wrap(block.need, width, () => [paint.warn])];
  if (block.keys) out.push(...wrap(`${tr("The checker presses:")} ${block.keys}`, width, () => [paint.soft]), line());
  if (block.expected.length) {
    out.push(label(tr(block.expected.some((l) => l.typed !== undefined) ? "It must look like this (you type the coloured parts):" : "It must print:")));
    out.push(...shownLines(block.expected, width, "  "), line());
  }
  if (block.also) out.push(...wrap(tr("The checker also tries other input."), width, () => [paint.faint]), line());
  if (known.file) out.push(label(tr("Your file:")), ...fold([["  " + known.file.replace(os.homedir(), "~"), paint.soft]], width), line());
  block.hints.slice(0, known.hint).forEach((hint, i) => out.push(...wrap(`${tr("Hint: ").trim()} ${i + 1}. ${hint}`, width, () => [paint.warn]), line()));
  return out;
}

// Lines set out in columns. One that is too long goes on under itself.
function fixedLines(text, width) {
  const lines = [];
  for (let rest of text.split("\n")) {
    if (/^[- ]+$/.test(rest)) rest = rest.slice(0, width); // a line under a table's head
    while (rest.length > width) {
      const cut = Math.max(rest.lastIndexOf(" ", width), 24);
      lines.push(rest.slice(0, cut));
      rest = `      ${rest.slice(cut).trim()}`;
    }
    lines.push(rest);
  }
  return colourCode(lines.join("\n"), inside(state.id)).map((pieces) => line(...pieces.map(([t, kind]) => [t, paint[kind] || null])));
}

const hanging = (mark, text, width, look) => wrap(text, width - 2, look).map((l, i) => line([i ? "  " : mark, paint.faint], ...l));

// Everything on the left. Where there is no room for a right side, the
// program goes in the text, where the lesson has it.
function textLines(width, narrow) {
  const { lesson } = state;
  const out = [line([String(lesson.number).padStart(2, "0"), accent()], [` ${tr("of")} ${state.course.lessons.length}`, paint.faint]), ...title(lesson.title, width), line()];
  if (lesson.recap && state.screen === lastScreen()) {
    out.push(line([tr("WHAT YOU LEARNED"), accent(), true]), line());
    for (const text of lesson.recap) out.push(...hanging("- ", text, width, codeWords()), line());
    return out;
  }
  return [...out, ...blockLines(screenNow(), width, narrow)];
}

function blockLines(blocks, width, narrow) {
  const out = [];
  const look = codeWords(blocks.find((b) => b.code));
  blocks.forEach((block, index) => {
    if (block.kind === "heading") {
      out.push(line([block.text.toUpperCase(), accent(), true]));
      return;
    }
    if (block.kind === "item") {
      out.push(...hanging("- ", block.text, width, look));
      if ((blocks[index + 1] || {}).kind !== "item") out.push(line());
      return;
    }
    if (block.kind === "entry") {
      out.push(...wrap(block.name, width, () => [null, true]), ...wrap(block.text, width - 2, () => [paint.soft]).map((l) => line(["  ", null], ...l)), line());
      return;
    }
    if (block.kind === "fixed") out.push(...fixedLines(block.text, width));
    if (block.kind === "text") out.push(...wrap(block.text, width, look));
    else if (block.kind === "tip") out.push(...wrap(`${tr("Remember: ")}${block.text}`, width, () => [paint.warn]));
    else if (block.kind === "quiz") out.push(...quizLines(block, index, width));
    else if (block.kind === "exercise") out.push(...exerciseLines(block, about(index), width));
    if (narrow && (block.kind === "code" || (block.kind === "exercise" && !block.need))) {
      const here = { block, known: about(index) };
      out.push(...programLines(here, width), line());
      const memory = memoryLines(here, width);
      if (memory.length || stepNow(here)) out.push(memoryTitle(here), ...memory, line());
      const result = resultLines(here, width);
      if (result.length) out.push(line([tr(block.kind === "exercise" ? "Check" : "Output"), null, true]), ...result);
    } else if (block.kind === "code") {
      return;
    }
    out.push(line());
  });
  return out;
}

// ---------------------------------------------------------------- the program

function stepNow({ known }) {
  return known.step >= 0 && known.trace && known.trace.steps ? known.trace.steps[known.step] : null;
}

function programLines(here, width) {
  const { block, known } = here;
  const now = stepNow(here);
  const code = now ? known.trace.code : block.kind === "code" ? block.code : known.solution ? block.solution : known.text || "";
  const result = (known.solution ? null : known.result) || known.run || {};
  const wrong = !now && result.error ? result.line : 0;
  const out = block.label && !now ? [line(["     ", null], [block.label, paint.faint])] : [];
  colourCode(code.replace(/\n+$/, ""), inside(state.id)).forEach((pieces, i) => {
    const number = i + 1;
    // The light slides from line to line, so for a moment it is on two.
    const near = now ? Math.max(0, 1 - Math.abs(moving.line - number)) : 0;
    const mark = number === wrong ? paint.bad : near > 0.5 ? accent() : null;
    const ground = number === wrong ? mix(theme.bg, paint.bad, 0.16) : near > 0 ? mix(theme.bg, accent(), 0.2 * near) : undefined;
    fold(pieces.map(([text, kind]) => [text.replaceAll("\t", "    "), paint[kind] || null]), width - 6).forEach((l, j) => {
      out.push(row(line([mark && !j ? "▌" : " ", mark], [(j ? "" : String(number)).padStart(3) + "  ", mark || paint.faint], ...l), { ground, now: near > 0.5 && !j }));
    });
  });
  return out;
}

// ---------------------------------------------------------------- memory

// A pointer's address, short: the end is the part that tells them apart.
const shortAddress = (at) => `0x..${BigInt(at).toString(16).slice(-4)}`;

// One row for each variable, and one for each field of a struct. Small arrays
// share a row. `places` says which addresses a row holds, `to` where a
// pointer on it goes.
function memoryRows(traced, before) {
  const old = new Map();
  const names = (s, give) => {
    s.frames.forEach((f, depth) => f.boxes.forEach((b) => b.cells.forEach((c) => give(`${s.frames.length - depth}/${f.name}/${b.name}/${c.label}`, c))));
    s.heap.forEach((b) => b.cells.forEach((c) => give(`heap/${c.at}`, c)));
  };
  const value = (c) => (c.to ? c.to : c.value);
  const fresh = new Set();
  if (before) {
    names(before, (name, c) => old.set(name, value(c)));
    names(traced, (name, c) => old.get(name) !== value(c) && fresh.add(c));
  }
  const rows = [];
  const add = (box) => {
    const chip = (c) => {
      const lit = fresh.has(c) ? moving.glow : 0;
      const shown = clean(c.value || (c.to ? shortAddress(c.to) : "?"));
      return [` ${shown} `, lit > 0.3 ? accent() : box.freed || shown === "?" ? paint.faint : null, lit > 0.3, mix(theme.bg, mix(theme.fg, accent(), lit), 0.13 + 0.12 * lit)];
    };
    const type = box.freed ? [` ${tr("given back with free")}`, paint.bad] : [` ${box.type || ""}`, paint.faint];
    const named = (c) => c.label && !/^\[?\d+\]?$/.test(c.label);
    const head = { name: box.name || tr("block"), type, chips: [], places: [], to: null };
    rows.push(head);
    let into = head;
    for (const c of box.cells) {
      if (named(c)) {
        into = { name: `  ${c.label}`, type: ["", null], chips: [], places: [], to: null };
        rows.push(into);
      } else if (into.chips.length >= 8 || (into.to && c.to)) {
        into = { name: "", type: ["", null], chips: [], places: [], to: null };
        rows.push(into);
      }
      into.chips.push(chip(c));
      into.places.push([BigInt(c.at), BigInt(c.size || 1)]);
      into.to = into.to || (c.to ? BigInt(c.to) : null);
    }
    if (box.more) into.chips.push([" ...", paint.faint]);
  };
  for (const frame of traced.frames) {
    rows.push({ heading: `${frame.name}()` });
    frame.boxes.forEach(add);
  }
  if (traced.heap.length) {
    rows.push({ heading: tr("from malloc") });
    traced.heap.forEach(add);
  }
  return rows;
}

const LINES = { 3: "│", 5: "╯", 6: "╮", 7: "┤", 12: "─", 13: "┴", 14: "┬", 15: "┼" };

// Arrows run down the right of the rows, each in a lane of its own.
function memoryLines(here, width) {
  const { known } = here;
  const steps = known.trace && known.trace.steps;
  if (!steps || known.solution) return [];
  // Until stepping starts, the memory as the program ends is the one to see.
  const at = known.step < 0 ? steps.length - 1 : known.step;
  const rows = memoryRows(steps[at], known.step > 0 ? steps[at - 1] : null);
  if (!rows.some((r) => r.chips)) return [];
  const wide = (of) => Math.max(0, ...rows.filter((r) => r.chips).map(of));
  const nameWidth = Math.min(18, wide((r) => r.name.length));
  const typeWidth = Math.min(24, wide((r) => r.type[0].length));
  const chipsWidth = wide((r) => widthOf(r.chips) + Math.max(0, r.chips.length - 1));
  const out = rows.map((r) => {
    if (r.heading) return line([`  ${r.heading}`, paint.faint]);
    const chips = r.chips.flatMap((c, i) => (i ? [[" ", null], c] : [c]));
    return line(["  ", null], [r.name.slice(0, nameWidth).padEnd(nameWidth), null, true], [r.type[0].slice(0, typeWidth).padEnd(typeWidth + 2), r.type[1]], ...chips);
  });

  const start = 4 + nameWidth + typeWidth + chipsWidth + 1;
  const arrows = [];
  rows.forEach((r, from) => {
    if (!r.to) return;
    const to = rows.findIndex((t) => t.places && t.places.some(([a, size]) => r.to >= a && r.to < a + size));
    if (to < 0 || to === from) return;
    const [top, bottom] = [Math.min(from, to), Math.max(from, to)];
    let lane = 0;
    while (arrows.some((a) => a.lane === lane && a.top <= bottom && a.bottom >= top)) lane++;
    arrows.push({ from, to, top, bottom, lane });
  });
  const lanes = Math.max(0, ...arrows.map((a) => a.lane + 1));
  // Which ways the lines leave each place: up 1, down 2, left 4, right 8.
  const ways = rows.map(() => Array(4 + lanes * 3).fill(0));
  for (const { from, to, top, bottom, lane } of arrows) {
    const column = 3 + lane * 3;
    for (let y = top; y <= bottom; y++) ways[y][column] |= (y > top ? 1 : 0) | (y < bottom ? 2 : 0);
    for (const y of [from, to]) {
      ways[y][column] |= 4;
      for (let x = 0; x < column; x++) ways[y][x] |= 12;
    }
  }
  const drawn = ways.map((places) => places.map((way) => LINES[way] || " "));
  for (const { to } of arrows) drawn[to][0] = "◀";
  if (start + 4 + lanes * 3 <= width) {
    out.forEach((l, i) => {
      const letters = drawn[i].join("").trimEnd();
      if (letters) l.push([" ".repeat(Math.max(1, start - widthOf(l))), null], [letters, accent()]);
    });
  }
  return out;
}

function memoryTitle(here) {
  const { known } = here;
  const steps = known.trace.steps;
  if (known.step < 0) return line([tr("Memory"), null, true], [`  ${tr("as the program ends")}`, paint.faint]);
  const now = steps[known.step];
  const last = known.step === steps.length - 1;
  const what = now.signal ? [`${tr("stopped here:")} ${now.signal}`, paint.bad] : last ? [tr("the program ends"), paint.soft] : [`${tr("next is line")} ${now.line}`, paint.soft];
  return line([tr("Memory"), null, true], [`  ${known.step + 1}/${steps.length}  `, paint.faint], what);
}

// ---------------------------------------------------------------- the output

function resultLines(here, width) {
  const { block, known } = here;
  const now = stepNow(here);
  const say = (text, colour = null, bold) => wrap(text, width, () => [colour, bold]);
  if (known.solution) return say(tr("One way to write it. Yours can look different and still be right."), paint.soft);
  if (known.busy) return say(tr("Running..."), paint.faint);
  if (now) return shownLines((now.output || "").replace(/\n$/, "").split("\n").map((text) => ({ text })), width);
  const result = block.kind === "exercise" ? known.result : known.run;
  if (!result) {
    if (known.trace && (known.trace.error || known.trace.failed)) return [...say(known.trace.error || known.trace.failed, paint.bad), ...say(known.trace.meaning || "", paint.soft)];
    return block.kind === "exercise" ? say(known.failed || tr("Nothing checked yet."), paint.faint) : [];
  }
  if (result.failed) return say(result.failed, paint.bad);
  if (!result.lines && !result.note && !result.title) return say(tr("Running..."), paint.faint);
  const out = [];
  if (result.note) out.push(...say(result.note, paint.soft));
  if (result.command) out.push(...hanging("$ ", result.command, width, () => [paint.soft]));
  for (const warning of result.warnings || []) out.push(...say(warning, paint.warn));
  if (result.extra) out.push(...say(result.extra), ...(result.extraKeys ? say(`${tr("The checker presses:")} ${result.extraKeys}`) : []), ...shownLines(result.extraLines, width, "  "), line());
  if (result.title) out.push(...say(result.title, result.passed ? paint.good : paint.bad, true));
  out.push(...shownLines(result.lines || [], width));
  if (result.error) {
    out.push(line(), ...fold([[clean(result.error), paint.bad, true], [result.line ? `  (${tr("line")} ${result.line})` : "", paint.faint]], width));
    if (result.meaning) out.push(...say(`${tr("What this means: ")}${result.meaning}`, paint.soft));
  }
  if (result.difference) out.push(line(), ...fold([[result.difference, paint.warn]], width));
  return out;
}

// ---------------------------------------------------------------- the page

// What the search finds: titles, and in a manual the whole page.
function found() {
  const wanted = (state.find || "").toLowerCase();
  const hits = state.hits && state.hits.text === state.find ? state.hits.numbers : [];
  return state.course.lessons.map((l, i) => ({ ...l, number: i + 1 })).filter((l) => !wanted || l.title.toLowerCase().includes(wanted) || (l.about || "").toLowerCase().includes(wanted) || hits.includes(l.number));
}

async function search(text) {
  state.find = text;
  if (text && reference()) {
    const { id } = state;
    const hits = await ask("find", id, text);
    if (state.id === id && state.find === text) state.hits = hits;
  }
  if (state.find !== null && found().length && !found().some((l) => l.number - 1 === state.picked)) state.picked = found()[0].number - 1;
  draw();
}

function drawRail(top, height) {
  const ids = shelf().map((c) => c.id);
  const gap = ids.length * 2 - 1 <= height ? 2 : 1;
  const room = Math.floor((height + gap - 1) / gap);
  const from = Math.max(0, Math.min(ids.indexOf(state.id) - (room >> 1), ids.length - room));
  ids.slice(from, from + room).forEach((id, i) => {
    const [name, colour] = LOOKS[inside(id)];
    const on = id === state.id;
    const y = top + i * gap;
    const hover = state.mouse[1] === y && state.mouse[0] < RAIL;
    put(0, y, row(line([on ? "▌ " : "  ", accent()], [name.padEnd(RAIL - 2), on ? accent() : hover ? readable(theme[colour]) : paint.faint, on]), { click: () => openCourse(id) }), RAIL);
  });
}

function keysLine() {
  const keys = [];
  if (!state.id) {
    keys.push(["↑↓", "choose"], ["enter", "open"], ...(state.section ? [["esc", "main menu"]] : []), ["q", "quit"]);
  } else if (!state.lesson) {
    if (state.find === null) keys.push(["enter", "open"], ["/", "find"], ...(shelf().length > 1 ? [["tab", { lessons: "course", libraries: "manual", remember: "course" }[state.section]]] : []), ["esc", "back"], ["q", "quit"]);
    else keys.push(["enter", "open"], ["esc", "clear"]);
  } else if (reference()) {
    keys.push(["↑↓", "read"], ["→", "next page"], ["←", "back"], ["m", "pages"]);
  } else {
    const here = bench();
    const exercise = here && here.block.kind === "exercise" && !here.block.need;
    const passed = exercise && here.known.result && here.known.result.passed;
    if (here && here.block.trace) keys.push(["space", "step"]);
    if (indexOf("quiz") >= 0) keys.push(["1-9", "answer"]);
    if (exercise) keys.push(["e", "edit"], ...(passed ? [] : [["enter", "check"]]), ["h", "hint"], ["s", "solution"]);
    keys.push([exercise && !passed ? "→" : "enter", "next"], ["←", "back"], ["m", "lessons"]);
  }
  return line(...keys.flatMap(([name, what], i) => [[i ? "   " : "", null], [name, paint.soft, true], [` ${tr(what)}`, paint.faint]]));
}

// Rows of which one is picked (`on`), moved so that it is in view.
function putRows(rows, x, y, width, height) {
  const at = Math.max(0, rows.findIndex((r) => r.on));
  const from = Math.max(0, Math.min(at - (height >> 1), rows.length - height));
  putLines(rows, x, y, width, height, from);
}

// The main menu: the three parts, and the small things under them.
function menuEntries() {
  const { courses, manuals, memories, recent } = state.home;
  const sum = (of, what) => of.reduce((total, one) => total + one[what], 0);
  const counts = {
    lessons: `${sum(courses, "done")} ${tr("of")} ${sum(courses, "total")} ${tr("lessons")}`,
    libraries: `${sum(manuals, "total")} ${tr("pages")}`,
    remember: `${sum(memories, "total")} ${tr("pages")}`,
  };
  return [
    ...Object.entries(SECTIONS).map(([id, { name, about, colour }], i) => ({ key: String(i + 1), name: tr(name), about: tr(about), note: counts[id], colour: readable(theme[colour]), go: () => openMenu(id) })),
    { key: "4", name: tr("How to"), about: tr("One task at a time, step by step: read a file, sort a list."), note: tr("Coming soon"), colour: paint.faint, go() {} }, // nothing to open yet
    ...(recent ? [{ key: "c", name: tr("Continue"), note: `${recent.title}, ${tr("lesson")} ${recent.number}: ${recent.lesson}`, go: () => resume(recent) }] : []),
    { key: "u", name: tr("Check for updates"), note: state.home.version ? `${tr("this is version")} ${state.home.version}` : "", go: checkUpdates },
    { key: "l", name: pt.isPortuguese() ? "English" : "Português", go: changeLanguage },
    { key: "q", name: tr("Quit"), go: quit },
  ];
}

async function resume({ id, number }) {
  await openCourse(id);
  openLesson(number);
}

function drawHome(height) {
  const entries = menuEntries();
  const width = Math.min(76, page.width - 4);
  const x = (page.width - width) >> 1;
  const roomy = height >= 28;
  const rows = [];
  entries.forEach(({ key: name, name: title, about: text, note = "", colour = accent(), go }, i) => {
    const on = i === state.at[""];
    const look = { on, ground: on ? mix(theme.bg, colour, 0.14) : undefined, click: () => { state.at[""] = i; go(); } };
    const mark = [on ? "▌" : " ", colour];
    const first = (pieces) => rows.push(row(line(mark, ...pieces), look));
    if (!text) {
      if (entries[i - 1].about) rows.push(line());
      first([[`  ${name}  `, colour], [title, on ? null : paint.soft, on], ["   ", null], [note.slice(0, width - title.length - 10), paint.faint]]);
      return;
    }
    if (roomy) first([]);
    first([[`  ${name}  `, colour, true], [title, null, true], [" ".repeat(Math.max(1, width - 8 - title.length - note.length)), null], [note, colour]]);
    for (const l of wrap(text, width - 8, () => [paint.soft])) first([["     ", null], ...l]);
    if (roomy) first([]);
    if (height >= 20) rows.push(line());
  });
  if (state.updates) rows.push(line(), ...state.updates.split("\n").filter(Boolean).flatMap((text) => wrap(text.trim(), width - 6, () => [paint.soft]).map((l) => line(["      ", null], ...l))));
  const top = Math.max(0, (height - rows.length - 3) >> 1);
  put(x, top, line(["CodeLearner", null, true]));
  across(x, top + 1, width);
  putRows(rows, x, top + 3, width, height - top - 3);
}

// Every course, in Lessons or in Remember, or every manual.
function drawShelf(x, top, width, height) {
  const wide = Math.min(92, width - 2);
  const rows = [];
  shelf().forEach((one, i) => {
    const [short, colour] = LOOKS[inside(one.id)];
    const own = readable(theme[colour]);
    const on = i === state.at[state.section];
    if (one.heading) rows.push(...(i ? [line()] : []), line([`   ${one.heading}`, paint.faint]));
    const look = { on, ground: on ? mix(theme.bg, own, 0.14) : undefined, click: () => openCourse(one.id) };
    const start = [[on ? "▌  " : "   ", own], [short.padEnd(6), own, true], [one.title.padEnd(26), null, on]];
    if (state.section === "libraries") {
      rows.push(row(line(...start, [`${one.total} ${tr("pages")}`, paint.faint]), look), row(line([on ? "▌  " : "   ", own], [`      ${one.about}`, paint.soft]), look), line());
      return;
    }
    if (state.section === "remember") {
      rows.push(row(line(...start, [`${one.total} ${tr("pages")}  `, paint.faint]), look));
      return;
    }
    const filled = one.total ? Math.round((one.done / one.total) * 20) : 0;
    rows.push(row(line(...start, ["━".repeat(filled), own], ["━".repeat(20 - filled), paint.hair], [`  ${one.done}/${one.total} ${tr("lessons")}  `, paint.faint]), look));
  });
  putRows(rows, x, top, wide, height);
}

function drawList(x, top, width, height) {
  const split = page.width >= 96;
  const left = split ? Math.min(58, Math.floor(width * 0.5)) : width;
  const lessons = found();
  const head = state.find === null ? line([tr(reference() ? "Pages" : "Lessons"), null, true]) : line([`${tr("Find:")} `, paint.faint], [state.find, null, true], ["▏", accent()]);
  put(x + 2, top, head, left - 2);
  const done = state.course.lessons.filter((l) => l.done).length;
  const count = reference() ? String(lessons.length) : `${done}/${state.course.lessons.length}`;
  put(x + left - count.length - 2, top, line([count, paint.faint]));
  const at = Math.max(0, lessons.findIndex((l) => l.number - 1 === state.picked));
  const rows = [];
  lessons.forEach((l, i) => {
    const on = i === at;
    const look = { on, ground: on ? mix(theme.bg, accent(), 0.14) : undefined, click: () => openLesson(l.number) };
    const mark = [on ? "▌" : " ", accent()];
    if (state.section === "libraries") {
      if (l.group !== (lessons[i - 1] || {}).group) rows.push(...(i ? [line()] : []), line([`   ${l.group}`, paint.faint]));
      const name = l.title.slice(0, left - 6);
      rows.push(row(line(mark, ["  ", null], [name, null, on], ["  ", null], [l.about.slice(0, Math.max(0, left - name.length - 8)), paint.faint]), look));
      return;
    }
    const solved = l.exercises ? `${l.passed}/${l.exercises}` : "";
    const room = left - 10 - Math.max(4, solved.length);
    rows.push(row(line(mark, [String(l.number).padStart(3), on ? accent() : paint.faint], [l.done ? " ✓ " : "   ", paint.good], [l.title.slice(0, room).padEnd(room), on || !l.done ? null : paint.soft, on], [solved.padStart(Math.max(4, solved.length)), paint.faint]), look));
  });
  putRows(rows, x, top + 2, left - 1, height - 2);
  if (!lessons.length) put(x + 4, top + 2, line([tr(reference() ? "No page has that." : "No lesson has that in its title."), paint.faint]));
  if (!split || !lessons.length) return;
  bar(x + left, top - 2, height + 2);
  const pick = lessons[at];
  const w = Math.min(68, width - left - 7);
  const preview = [...title(pick.title, w), line()];
  const name = `${state.id}/${pick.number}`;
  if (!previews.has(name)) {
    previews.set(name, {});
    ask("lesson", state.id, pick.number).then((lesson) => { previews.set(name, lesson); draw(); });
  }
  const { recap = [], screens = [] } = previews.get(name);
  if (reference()) preview.push(...blockLines(screens.flat(), w));
  else for (const text of recap) preview.push(...wrap(text, w, () => [paint.soft]), line());
  putLines(preview, x + left + 4, top, w, height);
}
const previews = new Map();

function bar(x, top, height) {
  for (let y = top; y < top + height; y++) put(x, y, line([y === top ? "┬" : "│", paint.hair]));
}

// How wide the text is next to a program. Manuals have wider lines, and in
// Remember it is the program that needs the room, for its comments.
function textSide(width) {
  const [most, share] = { lessons: [74, 0.42], libraries: [86, 0.5], remember: [60, 0.36] }[state.section];
  return Math.max(46, Math.min(most, Math.floor(width * share)));
}

function drawLesson(x, top, width, height) {
  const split = page.width >= 110 && bench() && !bench().block.need;
  const left = split ? textSide(width) : width;
  const textWidth = Math.min(state.section === "libraries" ? 82 : 72, left - 5);
  const text = textLines(textWidth, !split);
  const most = Math.max(0, text.length - height);
  state.scroll = Math.min(state.scroll, most);
  const current = text.findIndex((l) => l.now);
  if (state.follow && current >= 0) state.scroll = Math.min(most, Math.max(0, current - 3));
  state.follow = false;
  putLines(text, x + 2, top, textWidth, height, state.scroll);
  state.more = state.scroll < most;
  if (!split) return;

  bar(x + left, top - 2, height + 2);
  const here = bench();
  const bx = x + left + 1;
  const width2 = page.width - bx;
  const code = programLines(here, width2);
  const memory = memoryLines(here, width2);
  const result = resultLines(here, width2 - 4);
  // The output gets what it needs up to a third, the program at least eight
  // lines, memory what it needs of the rest; what is left over stays at the
  // bottom.
  const third = Math.floor(height / 3);
  const resultRoom = Math.min(third, Math.max(3, result.length)) + 2;
  // As tall as the tallest step, so nothing jumps while stepping.
  let tallest = 0;
  if (memory.length || stepNow(here)) {
    for (const s of here.known.trace.steps) tallest = Math.max(tallest, memoryRows(s).length);
  }
  const memoryRoom = tallest ? Math.max(5, Math.min(height - 2 - resultRoom - Math.min(8, code.length + 1), tallest + 4)) : 0;
  const codeRoom = Math.max(4, Math.min(code.length + 1, height - 2 - resultRoom - memoryRoom));
  const { block, known } = here;
  const name = known.solution ? tr("One solution") : block.kind === "exercise" ? path.basename(known.file || "") : tr("Example");
  put(bx + 2, top, line([name, accent(), true]));
  const buttons = [];
  if (block.kind === "exercise") buttons.push([tr("edit"), edit], [tr("check"), check]);
  if (block.trace) buttons.push([tr("back"), () => step(-1)], [tr("step"), () => step(1)]);
  let end = page.width - 1;
  for (const [what, click] of buttons.reverse()) {
    const label = ` ${what} `;
    end -= label.length + 1;
    const hover = state.mouse[1] === top && state.mouse[0] >= end && state.mouse[0] < end + label.length;
    put(end, top, row(line([label, hover ? accent() : null, false, mix(theme.bg, hover ? accent() : theme.fg, 0.14)]), { click }), label.length);
  }
  const lit = code.findIndex((l) => l.now);
  const longest = Math.max(0, code.length - codeRoom);
  if (lit >= 0) state.codeScroll = Math.max(lit - codeRoom + 2, Math.min(state.codeScroll, lit - 1));
  state.codeScroll = Math.max(0, Math.min(state.codeScroll, longest));
  putLines(code, bx, top + 2, width2, codeRoom, state.codeScroll);
  if (state.codeScroll < longest) put(page.width - 4, top + 1 + codeRoom, line([" ↓ ", accent()]));
  let y = top + 2 + codeRoom;
  if (memoryRoom) {
    across(bx, y, width2);
    put(bx + 2, y + 1, memoryTitle(here));
    // SIMPLIFICATION: memory taller than its room is cut, and says so. Few
    // lessons get there; scrolling it would need a third place for the wheel.
    putLines(memory, bx, y + 3, width2, memoryRoom - 4);
    const hidden = memory.length - (memoryRoom - 4);
    if (hidden > 0) put(bx + 2, y + memoryRoom - 1, line([`↓ ${hidden} ${tr("more")}`, paint.faint]));
    y += memoryRoom;
  }
  across(bx, y, width2);
  put(bx + 2, y + 1, line([tr(block.kind === "exercise" ? "Check" : "Output"), null, true]));
  putLines(result, bx + 2, y + 2, width2 - 4, top + height - y - 2);
}

function drawNow() {
  startPage();
  const { width, height } = page;
  if (width < 40 || height < 12) {
    put(0, 0, line([tr("Make the terminal bigger."), null]));
    endPage();
    return;
  }
  const tall = height >= 30 ? 1 : 0;
  const top = tall + 3;
  if (state.failed || !state.home || (state.id && !state.course)) {
    put(2, 1, line([state.failed || "", paint.bad]));
    endPage();
    return;
  }
  if (!state.id) {
    if (state.section) {
      put(2, tall, line([tr(SECTIONS[state.section].name), null, true], [`  ${tr(SECTIONS[state.section].about)}`, paint.faint]));
      across(0, tall + 1, width);
      drawShelf(1, top, width, height - top - 2);
    } else {
      drawHome(height - 2);
    }
    across(0, height - 2, width);
    put(2, height - 1, keysLine());
    lightUnder(0, 0);
    endPage();
    return;
  }
  const x = width >= 72 && shelf().length > 1 ? RAIL : 0;
  const where = state.lesson ? [[`  /  ${reference() ? state.lesson.title : `${tr("Lesson")} ${state.lesson.number}`}`, paint.soft]] : [];
  const part = state.section === "remember" ? [[`${tr("Remember")}  /  `, paint.soft]] : [];
  put(x + 2, tall, line(...part, [state.course.title, null, true], ...where));
  if (state.lesson) {
    const all = lastScreen() ? lastScreen() + 1 : 0;
    const dash = all * 4 < width / 2 ? "━━━" : "━";
    const dots = Array.from({ length: all }, (_, i) => [[dash, i === state.screen ? accent() : i < state.screen ? mix(theme.bg, accent(), 0.5) : paint.hair], [" ", null]]).flat();
    put(width - all * (dash.length + 1) - 1, tall, dots);
  } else {
    const label = `/ ${tr(reference() ? "Search every page" : "Find a lesson")}`;
    put(width - label.length - 2, tall, row(line([label, paint.faint]), { click: () => search("") }), label.length);
  }
  across(x, tall + 1, width - x);
  const room = height - top - 2;
  state.more = false;
  (state.lesson ? drawLesson : drawList)(x, top, width - x, room);
  if (x) drawRail(top, room);
  across(x, height - 2, width - x);
  put(x + 2, height - 1, keysLine());
  const note = state.note || (state.more ? `↓ ${tr("more below")}` : "");
  if (note) put(width - note.length - 2, height - 1, line([note, accent()]));

  lightUnder(x, tall);
  endPage();
}

// What is under the mouse, if it can be clicked, lights up.
function lightUnder(x, tall) {
  const under = page.clicks.findLast((c) => c.y === state.mouse[1] && state.mouse[0] >= c.x && state.mouse[0] < c.end);
  if (under && under.x >= x && under.y > tall) {
    for (let i = under.x; i < under.end; i++) {
      const cell = page.cells[under.y][i];
      if (!/(^|;)48;/.test(cell[1])) cell[1] = cell[1] ? cell[1].replace(/49$/, colourCodes(mix(theme.bg, theme.fg, 0.08), true)) : `39;${colourCodes(mix(theme.bg, theme.fg, 0.08), true)}`;
    }
  }
}

// ---------------------------------------------------------------- movement

let timer = null;
let last = 0;

function follow(now, to, speed, time) {
  return Math.abs(to - now) < 0.01 ? to : to + (now - to) * Math.exp(-speed * time);
}

// Moves everything a little towards where it belongs, and draws. It goes on
// only while something is moving.
function draw() {
  if (timer || away) return;
  last = Date.now();
  timer = setTimeout(frame, 0);
}

function frame() {
  timer = null;
  if (away) return;
  const now = Date.now();
  const time = Math.min(0.05, Math.max(0.016, (now - last) / 1000));
  last = now;
  const before = JSON.stringify(moving);
  const to = readable(theme[state.id ? LOOKS[inside(state.id)][1] : SECTIONS[state.section || "lessons"].colour]);
  moving.accent = moving.accent.map((c, i) => (Math.abs(to[i] - c) < 1 ? to[i] : follow(c, to[i], 12, time)));
  const here = state.lesson && bench();
  const step = here && stepNow(here);
  if (step) moving.line = follow(moving.line, step.line, 18, time);
  moving.glow = follow(moving.glow, 0, 1.4, time);
  drawNow();
  if (JSON.stringify(moving) !== before) timer = setTimeout(frame, 16);
}

// ---------------------------------------------------------------- keys

function press(name) {
  if (name === "\x03") return quit();
  state.note = "";
  if (state.failed && !state.id) return name === "q" ? quit() : openMenu(state.section); // another try
  if (!state.home || (state.id && !state.course)) return name === "q" && quit();
  if (state.id && name === "\t") return turnCourse(1);
  if (state.id && name === "\x1b[Z") return turnCourse(-1);
  (!state.id ? menuKey : state.lesson ? lessonKey : listKey)(name);
  draw();
}

function menuKey(name) {
  const { section, at } = state;
  const entries = section ? shelf().map(({ id }) => ({ go: () => openCourse(id) })) : menuEntries();
  const move = (by) => { at[section] = Math.max(0, Math.min(entries.length - 1, at[section] + by)); };
  const named = entries.find((e) => e.key === name);
  if (named) named.go();
  else if (name === "\x1b[A" || name === "k") move(-1);
  else if (name === "\x1b[B" || name === "j" || name === "\t") move(1);
  else if (name === "\x1b[5~") move(-10);
  else if (name === "\x1b[6~") move(10);
  else if ((name === "\r" || name === "\x1b[C") && entries.length) entries[at[section]].go();
  else if (section && ["\x1b", "\x1b[D", "m", "\x7f"].includes(name)) openMenu("");
  else if (name === "q") quit();
}

function turnCourse(by) {
  const ids = shelf().map((c) => c.id);
  openCourse(ids[(ids.indexOf(state.id) + by + ids.length) % ids.length]);
}

function listKey(name) {
  const lessons = found();
  const at = Math.max(0, lessons.findIndex((l) => l.number - 1 === state.picked));
  const move = (by) => { if (lessons.length) state.picked = lessons[Math.max(0, Math.min(lessons.length - 1, at + by))].number - 1; };
  if (name === "\x1b[A") move(-1);
  else if (name === "\x1b[B") move(1);
  else if (name === "\x1b[5~") move(-10);
  else if (name === "\x1b[6~") move(10);
  else if (name === "\r" || name === "\x1b[C") lessons.length && openLesson(lessons[at].number);
  else if (state.find !== null) {
    if (name === "\x1b") state.find = null;
    else if (name === "\x7f") search(state.find ? state.find.slice(0, -1) : null);
    else if (name.length === 1 && name >= " ") search(state.find + name);
  } else if (name === "/") search("");
  else if (["\x1b", "\x1b[D", "m", "\x7f"].includes(name)) openMenu(state.section);
  else if (name === "k") move(-1);
  else if (name === "j") move(1);
  else if (name === "q") quit();
}

function lessonKey(name) {
  const here = bench();
  const exercise = here && here.block.kind === "exercise" && !here.block.need ? here : null;
  if (name === "m" || name === "\x1b") openList();
  else if (name === "q") quit();
  else if (name === "\x1b[A" || name === "k") state.scroll = Math.max(0, state.scroll - 1);
  else if (name === "\x1b[B" || name === "j") state.scroll++;
  else if (name === "\x1b[5~") state.scroll = Math.max(0, state.scroll - 10);
  else if (name === "\x1b[6~") state.scroll += 10;
  else if (name === "\x1b[D" || name === "b") goTo(state.screen - 1);
  else if (name === "\x1b[C" || name === "n") goTo(state.screen + 1);
  else if (name === " ") step(1);
  else if (name === "\x7f") step(-1);
  else if (exercise && name === "e") edit();
  else if (exercise && name === "h") exercise.known.hint = Math.min(exercise.block.hints.length, exercise.known.hint + 1);
  else if (exercise && name === "s") exercise.known.solution = !exercise.known.solution;
  else if (name === "\r") exercise && !(exercise.known.result && exercise.known.result.passed) ? check() : goTo(state.screen + 1);
  else if (name >= "1" && name <= "9") choose(Number(name));
}

function mouse(button, x, y, down) {
  state.mouse = [x, y];
  const by = button === 64 ? -3 : button === 65 ? 3 : 0;
  if (by && !state.home) return;
  if (by && !state.lesson) for (let i = 0; i < (state.id ? 3 : 1); i++) press(by < 0 ? "\x1b[A" : "\x1b[B");
  // Over the program the wheel moves the program, elsewhere the text.
  else if (by && page.width >= 110 && bench() && x > RAIL + textSide(page.width - RAIL)) state.codeScroll = Math.max(0, state.codeScroll + by);
  else if (by) state.scroll = Math.max(0, state.scroll + by);
  else if (button === 0 && down) {
    const hit = page.clicks.findLast((c) => c.y === y && x >= c.x && x < c.end);
    if (hit) hit.click();
  }
  draw();
}

// The terminal's answer about one of its colours, as 2 or 4 digits a part.
function themeAnswer(which, number, colour) {
  const parts = colour.split("/").map((h) => (parseInt(h, 16) / (16 ** h.length - 1)) * 255);
  if (which === "10") theme.fg = parts;
  else if (which === "11") theme.bg = parts;
  else theme[number] = parts;
  mixPaint();
  draw();
}

const INPUT = /\x1b\[<(\d+);(\d+);(\d+)([Mm])|\x1b\](10|11|4);(?:(\d+);)?rgb:([0-9a-fA-F/]+)(?:\x07|\x1b\\)|\x1b\[[0-9;?]*[A-Za-z~]|\x1bO[A-Z]|[\s\S]/gu;
let unread = "";

function input(text) {
  text = unread + text;
  // A sequence cut in two waits for its other half; Escape alone is a key.
  const cut = text.match(/\x1b(?:\[[<0-9;?]*|\][^\x07\x1b]*\x1b?|O)$/);
  unread = cut ? cut[0] : "";
  for (const m of text.slice(0, text.length - unread.length).matchAll(INPUT)) {
    if (m[1]) mouse(Number(m[1]), m[2] - 1, m[3] - 1, m[4] === "M");
    else if (m[5]) themeAnswer(m[5], m[6], m[7]);
    else press(m[0].replace("\x1bO", "\x1b[").replace("\n", "\r").replace("\b", "\x7f"));
  }
}

// ---------------------------------------------------------------- terminal

let away = true;

function enter() {
  away = false;
  page.shown = [];
  process.stdin.setRawMode(true);
  process.stdin.resume();
  // Its own screen, no cursor, no wrapping, and the mouse; then the colours.
  process.stdout.write("\x1b[?1049h\x1b[?25l\x1b[?7l\x1b[?1003h\x1b[?1006h\x1b[2J");
  process.stdout.write("\x1b]10;?\x07\x1b]11;?\x07" + [1, 2, 3, 4, 5, 6].map((i) => `\x1b]4;${i};?\x07`).join(""));
}

function leave() {
  if (away) return;
  away = true;
  process.stdout.write("\x1b[?1006l\x1b[?1003l\x1b[?7h\x1b[?25h\x1b[0m\x1b[?1049l");
  process.stdin.setRawMode(false);
  process.stdin.pause();
}

// A person at a terminal that can show it. CODELEARNER_PLAIN=1 asks for the
// line-by-line version, which is the one for screen readers.
function canShow() {
  const { stdin, stdout, env, platform } = process;
  return Boolean(stdin.isTTY && stdout.isTTY) && platform !== "win32" && !env.NO_COLOR && !env.CODELEARNER_PLAIN && env.TERM !== "dumb";
}

// Opens at a section, a course, a manual, or the main menu ("").
async function start(place) {
  mixPaint();
  process.on("exit", leave);
  process.on("SIGINT", quit); // not Ctrl+C, which arrives as a key
  process.on("SIGTERM", quit);
  process.on("SIGHUP", quit);
  process.on("uncaughtException", (err) => {
    leave();
    console.error(err);
    process.exit(1);
  });
  enter();
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", input);
  process.stdout.on("resize", () => { page.shown = []; if (!away) process.stdout.write("\x1b[2J"); draw(); });
  moving.accent = readable(theme[4]);
  if (!place || SECTIONS[place]) {
    openMenu(place);
    return;
  }
  const home = await ask("courses");
  if (home.failed) return openMenu("");
  state.home = home;
  openCourse(place);
}

module.exports = { canShow, start };

if (require.main === module) {
  const place = process.argv[2] || "";
  // 3 tells the launcher to use its own menu.
  if (canShow() && (!place || SECTIONS[place] || LOOKS[inside(place)])) start(place);
  else process.exitCode = 3;
}
