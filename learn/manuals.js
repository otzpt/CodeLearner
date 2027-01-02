// The Libraries reference (libraries/) for the window and the terminal page:
// reads its pages and runs their examples. The pages' form is described in
// libraries/README.md; libraries/src/main.c is the line-by-line browser.

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.join(__dirname, "..", "libraries");

// How each manual's programs are made and run, with the page as `file`.
const MANUALS = {
  c: {
    title: "C library",
    about: ["ISO C, POSIX and Linux: headers, functions and system files", "ISO C, POSIX e Linux: cabeçalhos, funções e ficheiros do sistema"],
    steps: (file, libs) => [["cc", "-std=gnu11", "-Wall", "-Wextra", file, "-o", "program", ...libs], ["./program"]],
  },
  python: {
    title: "Python standard library",
    about: ["Every module worth knowing, with Python's own descriptions", "Os módulos que vale a pena conhecer, com as descrições do próprio Python"],
    steps: (file) => [["python3", file]],
  },
};

// ---------------------------------------------------------------- pages

const HEADER = {
  ".c": /^\s*\/\*([\s\S]*?)\*\/[ \t]*\n/,
  ".py": /^\s*"""([\s\S]*?)"""[ \t]*\n/,
  ".txt": /^([\s\S]*?)\n---\n/,
};

// The header's fields: { TITLE: [lines], ... }, with one list for each ENTRY.
function readPage(file) {
  const source = fs.readFileSync(file, "utf8").replaceAll("\r\n", "\n");
  const kind = path.extname(file);
  const header = source.match(HEADER[kind]);
  if (!header) throw new Error(`${file} has no header`);
  const fields = { ENTRY: [] };
  let now = null;
  for (const raw of header[1].split("\n")) {
    const line = (kind === ".c" ? raw.replace(/^\s*\*/, "") : raw).replace(/^ /, "").trimEnd();
    const start = line.match(/^([A-Z]+): *(.*)$/);
    if (start) {
      now = [];
      if (start[1] === "ENTRY") fields.ENTRY.push(now);
      else fields[start[1]] = now;
    }
    const text = start ? start[2] : line;
    if (now && text.trim()) now.push(text);
  }
  const [name, ...about] = fields.TITLE.join(" ").split(": ");
  return { file, name, about: about.join(": "), group: (fields.GROUP || [""])[0], fields, body: source.slice(header[0].length).replace(/^\s*\n/, "").trimEnd(), runs: kind !== ".txt", source: source.toLowerCase() };
}

const read = new Map();

function pages(manual) {
  if (!Object.hasOwn(MANUALS, manual)) throw new Error(`no manual called ${manual}`);
  if (!read.has(manual)) {
    const folder = path.join(ROOT, manual);
    read.set(manual, fs.readdirSync(folder).filter((name) => HEADER[path.extname(name)]).sort().map((name) => readPage(path.join(folder, name))));
  }
  return read.get(manual);
}

function page(manual, number) {
  const found = pages(manual)[Number(number) - 1];
  if (!found) throw new Error(`no page ${number} in ${manual}`);
  return found;
}

const list = () => Object.keys(MANUALS).filter((id) => fs.existsSync(path.join(ROOT, id)));

// ---------------------------------------------------------------- what a page shows

// Lines as one. A word cut at its hyphen ("Linux-", "specific") is one word.
const joined = (lines) => lines.map((l) => l.trim()).join("\n").replace(/(\w-)\n(?=\w)/g, "$1").replace(/\s+/g, " ");

// "- text", where a deeper line goes on with the one before.
function items(lines) {
  const out = [];
  for (const line of lines) {
    if (/^ *- /.test(line) || !out.length) out.push([line.replace(/^ *- /, "")]);
    else out.at(-1).push(line);
  }
  return out.map((of) => ({ kind: "item", text: joined(of) }));
}

// Lines set out in columns keep them, without the margin they share.
function fixed(lines) {
  const margin = Math.min(...lines.map((l) => l.match(/^ */)[0].length));
  return lines.map((l) => l.slice(margin)).join("\n");
}

// The same lines for a narrow place: a remark set out in a column of its own
// goes under what it is about.
function narrow(text, width = 36) {
  const cut = (line, margin) => {
    const out = [];
    for (let rest = line; rest; margin = "    ") {
      const room = width - margin.length;
      const at = rest.length <= room ? rest.length : Math.max(rest.lastIndexOf(" ", room), 0) || rest.length;
      out.push(margin + rest.slice(0, at));
      rest = rest.slice(at).trim();
    }
    return out;
  };
  if (text.split("\n").every((line) => line.length <= width)) return text;
  return text.split("\n").flatMap((line) => {
    const margin = " ".repeat(Math.min(4, line.match(/^ */)[0].length));
    const [what, ...remark] = line.trim().split(/ {3,}/);
    if (line.length <= width) return [margin + line.trim()];
    return [...cut(what, margin), ...remark.flatMap((r) => cut(r, "    "))];
  }).join("\n");
}

// The sections of a manual page, in its usual order, as blocks of a lesson.
function blocks({ about, fields, body, runs }) {
  const out = about ? [{ kind: "text", text: `${about[0].toUpperCase()}${about.slice(1)}.` }] : [];
  const section = (name, ...of) => of.length && out.push({ kind: "heading", text: name }, ...of);
  const prose = (key) => (fields[key] ? [{ kind: "text", text: joined(fields[key]) }] : []);
  const listed = (key) => (fields[key] ? items(fields[key]) : []);

  if (fields.LIBS) section("Library", ...prose("LIBRARY"), { kind: "text", text: `Link with ${joined(fields.LIBS)}.` });
  else section("Library", ...prose("LIBRARY"));
  const synopsis = [fields.USES, fields.SIGNATURE, fields.PROVIDES].filter(Boolean).map(fixed);
  if (runs && synopsis.length) section("Synopsis", { kind: "fixed", text: synopsis.join("\n\n"), narrow: narrow(synopsis.join("\n\n")) });
  section("Description", ...prose("SUMMARY"));
  section("Reference", ...fields.ENTRY.map(([name, ...text]) => ({ kind: "entry", name, text: joined(text) })));
  section("Parameters", ...listed("PARAMETERS"));
  section("Return value", ...prose("RETURNS"));
  section("Errors", ...listed("ERRORS"));
  section("Standards", ...prose("STANDARD"));
  section("Notes", ...listed("NOTES"));
  section("Application usage", ...listed("USEDFOR"));
  if (!runs) out.push({ kind: "fixed", text: fixed(body.split("\n")) });
  section("See also", ...prose("SEE"));
  if (runs) out.push({ kind: "code", code: body, run: true, trace: false });
  return out;
}

// The numbers of the pages that have `text` anywhere, their program included.
// Not the index: it has the name of every page.
function find(manual, text) {
  const wanted = text.toLowerCase();
  return pages(manual).flatMap((p, i) => (p.runs && p.source.includes(wanted) ? [i + 1] : []));
}

// ---------------------------------------------------------------- examples

// Makes and runs a page's program in a folder of its own. What a step says
// on both its outputs comes together, in order, as a terminal shows it.
function run({ file, fields }, manual) {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "codelearner-"));
  const steps = MANUALS[manual].steps(file, (fields.LIBS || []).join(" ").split(" ").filter(Boolean));
  const command = steps.map((words) => words.join(" ").replace(file, path.basename(file))).join(" && ");
  let output = "";
  try {
    for (const words of steps) {
      const done = spawnSync("sh", ["-c", 'exec "$@" 2>&1', "sh", ...words], { cwd: scratch, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 20000, killSignal: "SIGKILL" });
      output += done.stdout || "";
      if (done.error || done.status !== 0) return { command, output, status: done.status, stopped: Boolean(done.error), at: words[0] };
    }
    return { command, output, status: 0 };
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}

module.exports = { MANUALS, list, pages, page, blocks, find, run };
