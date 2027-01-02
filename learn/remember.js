#!/usr/bin/env node
// Remember: the lessons as a reference. Each one is a page to look something
// up in: what it taught in a few lines, a short commented program with its
// output, and, where the lesson has them, a common mistake and questions with
// their answers. The program is the course's snippets/<lesson id> file.

const fs = require("node:fs");
const path = require("node:path");
const app = require("./app.js");
const screen = require("./screen.js");
const { loadCourse } = require("./main.js");

const pick = (en, pt) => (app.PT && pt ? pt : en);

// A page, in the blocks a page of Libraries has. The program is as the course
// has it, for the one who shows it to run.
function blocks(lesson) {
  const { questions = [], trap, trapPt } = lesson.remember || {};
  return [
    ...app.lessonRecap(lesson).map((text) => ({ kind: "item", text })),
    lesson.snippet,
    ...(trap ? [{ kind: "heading", text: app.tr("The trap") }, { kind: "text", text: pick(trap, trapPt) }] : []),
    ...(questions.length ? [{ kind: "heading", text: app.tr("Common questions") }] : []),
    ...questions.map((q) => ({ kind: "entry", name: pick(q.q, q.qPt), text: pick(q.a, q.aPt) })),
  ];
}

// The numbers of the lessons that have `text` anywhere on their page.
function find(course, text) {
  const wanted = text.toLowerCase();
  return course.lessons.flatMap((lesson, i) => {
    const concepts = ((lesson.remember || {}).questions || []).map((q) => pick(q.concept, q.conceptPt));
    const all = [app.lessonTitle(lesson), ...concepts, ...blocks(lesson).flatMap((b) => [b.name, b.text, b.code])];
    return all.join("\n").toLowerCase().includes(wanted) ? [i + 1] : [];
  });
}

// ---------------------------------------------------------------- line by line

function heading(text) {
  app.clear();
  console.log();
  console.log("  " + app.bold(text));
  app.rule();
  console.log();
}

async function openPage(course, lesson) {
  heading(app.lessonTitle(lesson).toUpperCase());
  for (const block of blocks(lesson)) {
    if (block.code) {
      console.log();
      await app.codeBlock(course, block, lesson);
    } else if (block.kind === "item") console.log(app.wrap("- " + block.text, "    ").replace(/^ {4}/, "  "));
    else if (block.kind === "heading") console.log("  " + app.bold(block.text));
    else if (block.kind === "entry") app.say(`${app.yellow(block.name)} ${block.text}`);
    else app.say(block.text);
  }
  await app.ask(app.tr("  [ENTER] back: "));
}

async function openCourse(course) {
  for (let found = null; ; ) {
    heading(`${app.tr("REMEMBER")}: ${pick(course.title, course.titlePt)}`);
    course.lessons.forEach((lesson, i) => {
      if (!found || found.includes(i + 1)) console.log(`   ${String(i + 1).padStart(2)}  ${app.lessonTitle(lesson)}`);
    });
    if (found && !found.length) console.log(`   ${app.tr("No page has that.")}`);
    console.log();
    const choice = await app.ask(app.tr("  Lesson number, a word to find, [ENTER] all, [m] courses: "));
    if (/^[mq]$/i.test(choice)) return;
    const lesson = course.lessons[Number(choice) - 1];
    if (lesson) await openPage(course, lesson);
    else found = choice ? find(course, choice) : null;
  }
}

async function main() {
  // In the order of the other menus. Not every system has all the courses.
  const { NAMES } = require("./gui.js");
  const courses = Object.keys(NAMES).map((id) => path.join(__dirname, "..", id)).filter((dir) => fs.existsSync(path.join(dir, "learn.js"))).map(loadCourse);
  for (;;) {
    heading(app.tr("REMEMBER"));
    app.say(app.tr("Every lesson on one page: quick explanation, commented example."));
    courses.forEach((course, i) => console.log(`   [${String(i + 1).padStart(2)}]  ${pick(course.title, course.titlePt)}`));
    console.log();
    const choice = await app.ask(app.tr("  Course number, [q] quit: "));
    if (choice.toLowerCase() === "q" || choice === "0") {
      console.log(`\n  ${app.tr("See you next time.")}\n`);
      return;
    }
    const course = courses[Number(choice) - 1];
    if (course) {
      await openCourse(course);
    }
  }
}

module.exports = { blocks, find };

if (require.main === module) {
  if (screen.canShow()) screen.start("remember");
  else main()
    .catch((err) => {
      if (err instanceof app.InputClosed) {
        return;
      }
      console.error(`\n  ${app.tr("Something went wrong:")} ${err.message}`);
      process.exitCode = 1;
    })
    .finally(app.close);
}
