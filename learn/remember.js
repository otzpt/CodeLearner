#!/usr/bin/env node
// Remember: short questions about lessons already done, then a recap. The
// questions come first on purpose: recalling something fixes it better than
// reading it again. The texts are in each lesson's `remember`, next to the
// lesson they belong to; the answers are kept in the course's progress file.

const fs = require("node:fs");
const path = require("node:path");
const app = require("./app.js");
const { loadCourse } = require("./main.js");
const { record, dueDay, lessonState } = require("./remember-state.js");

const pick = (en, pt) => (app.PT && pt ? pt : en);

// Every course next to learn/ that has at least one lesson with questions.
function findCourses() {
  const root = path.join(__dirname, "..");
  return fs
    .readdirSync(root)
    .filter((name) => fs.existsSync(path.join(root, name, "learn.js")))
    .map((name) => loadCourse(path.join(root, name)))
    .map((course) => ({ ...course, lessons: course.lessons.map((lesson, i) => ({ ...lesson, number: i + 1 })).filter((lesson) => lesson.remember) }))
    .filter((course) => course.lessons.length > 0);
}

function heading(text) {
  app.clear();
  console.log();
  console.log("  " + app.bold(text));
  app.rule();
  console.log();
}

async function recap(course, lesson) {
  heading(`${app.tr("RECAP")}: ${app.lessonTitle(lesson).toUpperCase()}`);
  for (const line of pick(lesson.recap, lesson.recapPt)) {
    console.log(app.wrap("- " + line, "    ").replace(/^ {4}/, "  "));
  }
  console.log();
  await app.codeBlock(course, lesson.remember.example, lesson);
  app.say(app.yellow(app.tr("The trap: ")) + pick(lesson.remember.trap, lesson.remember.trapPt));
}

async function askQuestions(course, lesson) {
  const { questions } = lesson.remember;
  let forgot = false;
  for (const [i, question] of questions.entries()) {
    heading(`${app.lessonTitle(lesson).toUpperCase()}   ${app.tr("Question")} ${i + 1}/${questions.length}`);
    app.say(pick(question.q, question.qPt));
    await app.ask(app.tr("  Answer it from memory, then press [ENTER]: "));
    console.log();
    app.say(app.green(app.tr("Answer: ")) + pick(question.a, question.aPt));
    let key = "";
    while (key !== "k" && key !== "f") {
      key = (await app.ask(app.tr("  [k] knew it   [f] forgot it: "))).toLowerCase();
    }
    forgot = forgot || key === "f";
    const progress = app.loadProgress(course);
    record(progress, lesson, question, key === "k", new Date());
    app.saveProgress(course, progress);
  }
  return forgot;
}

async function openLesson(course, lesson) {
  heading(app.lessonTitle(lesson).toUpperCase());
  const key = (await app.ask(app.tr("  [ENTER] questions   [r] only the recap   [m] back: "))).toLowerCase();
  if (key === "m") {
    return;
  }
  const forgot = key === "r" ? false : await askQuestions(course, lesson);
  await recap(course, lesson);
  if (forgot) {
    app.say(app.tr("It will come back in 2 days."));
  }
  await app.ask(app.tr("  [ENTER] back: "));
}

async function openCourse(course) {
  for (;;) {
    const progress = app.loadProgress(course);
    const today = new Date();
    const states = course.lessons.map((lesson) => lessonState(progress, lesson, today));
    const next = states.includes("due") ? states.indexOf("due") : states.indexOf("new");
    heading(`${app.tr("REMEMBER")}: ${pick(course.title, course.titlePt)}`);
    course.lessons.forEach((lesson, i) => {
      const note = {
        due: app.yellow(`   ${app.tr("to repeat")}`),
        waiting: app.dim(`   ${app.tr("comes back on")} ${dueDay(progress, lesson)}`),
        known: app.green(`   ${app.tr("knew it")}`),
        new: "",
        later: "",
      }[states[i]];
      const title = states[i] === "later" ? app.dim(app.lessonTitle(lesson)) : app.lessonTitle(lesson);
      console.log(`   ${String(lesson.number).padStart(2)}  ${title}${note}${i === next ? app.bold(app.tr("  <- now")) : ""}`);
    });
    console.log();
    const choice = await app.ask(app.tr("  Lesson number, [ENTER] for the marked one, [m] courses: "));
    if (choice.toLowerCase() === "m" || choice.toLowerCase() === "q") {
      return;
    }
    const lesson = choice === "" ? course.lessons[next] : course.lessons.find((l) => l.number === Number(choice));
    if (lesson) {
      await openLesson(course, lesson);
    }
  }
}

async function main() {
  const courses = findCourses();
  for (;;) {
    heading(app.tr("REMEMBER"));
    app.say(app.tr("Short questions about lessons you have done. Answer from memory first, then look."));
    courses.forEach((course, i) => {
      const progress = app.loadProgress(course);
      const due = course.lessons.filter((lesson) => lessonState(progress, lesson, new Date()) === "due").length;
      console.log(`   [${i + 1}]  ${pick(course.title, course.titlePt)}${due ? app.yellow(`   ${due} ${app.tr("to repeat")}`) : ""}`);
    });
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

main()
  .catch((err) => {
    if (err instanceof app.InputClosed) {
      return;
    }
    console.error(`\n  ${app.tr("Something went wrong:")} ${err.message}`);
    process.exitCode = 1;
  })
  .finally(app.close);
