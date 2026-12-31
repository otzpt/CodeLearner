// Follows a C program line by line under gdb (memory.py) and gives back what
// was in memory before each line. The GUI draws it.

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const WRAPPED = ["malloc", "calloc", "realloc", "free", "strdup"];

// { steps, ended } or { error, line }. `parseError` is the course's own.
function trace(cc, parseError, code, input) {
  if (process.platform !== "linux") return { error: "gdb: not available here, this needs Linux" };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "codelearner-memory-"));
  try {
    const inDir = (name) => path.join(dir, name);
    fs.writeFileSync(inDir("main.c"), code.endsWith("\n") ? code : code + "\n");
    fs.writeFileSync(inDir("input"), input.map((line) => line + "\n").join(""));
    const env = { ...process.env, LC_ALL: "C", DEBUGINFOD_URLS: "" };
    const builds = [
      ["-c", path.join(__dirname, "heap.c"), "-o", "heap.o"],
      ["-std=gnu17", "-g", "-O0", ...WRAPPED.map((name) => `-fno-builtin-${name}`), ...WRAPPED.map((name) => `-Wl,--wrap=${name}`), "-pthread", "-o", "program", "main.c", "heap.o", "-lm"],
    ];
    for (const args of builds) {
      const built = spawnSync(cc, args, { cwd: dir, encoding: "utf8", timeout: 60000, env });
      if (built.error) return { error: `${cc}: not installed` };
      if (built.status !== 0) {
        const { errorLine, line } = parseError(built.stderr);
        return { error: errorLine, line };
      }
    }
    const run = spawnSync("gdb", ["-q", "-nx", "-batch", "-x", path.join(__dirname, "memory.py"), "./program"], { cwd: dir, encoding: "utf8", timeout: 20000, killSignal: "SIGKILL", env });
    if (run.error && run.error.code === "ENOENT") return { error: "gdb: not installed" };
    if (!fs.existsSync(inDir("steps.json"))) {
      return { error: run.error ? "the program took too long to follow" : `gdb could not follow it: ${run.stderr.trim().split("\n").pop()}` };
    }
    return JSON.parse(fs.readFileSync(inDir("steps.json"), "utf8"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

module.exports = { trace };
