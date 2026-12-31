// The Portuguese text of a lesson. lessons/05-loops.js has its translation in
// pt/05-loops.js: { source, texts }, where texts are in the order textsOf()
// gives them and source is a fingerprint of the English they were made from.
// check.js compares it, so a lesson that changes cannot keep an old
// translation without anybody noticing.
//
//   node learn/translation.js <course>/lessons/<file>    the texts to translate

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

// Visits every text of a lesson and replaces it with what `change` returns.
// Code, expected output and what programs print are not texts.
function mapTexts(lesson, change) {
  const block = (b) => {
    if (typeof b === "string") return change(b);
    if (b.quiz) return { ...b, quiz: change(b.quiz), choices: b.choices.map(change), why: change(b.why) };
    if (b.tip) return { ...b, tip: change(b.tip) };
    if (b.exercise) return { ...b, task: change(b.task), hints: b.hints.map(change) };
    return b;
  };
  return { ...lesson, screens: lesson.screens.map((screen) => screen.map(block)) };
}

function textsOf(lesson) {
  const texts = [];
  mapTexts(lesson, (text) => {
    texts.push(text);
    return text;
  });
  return texts;
}

function fingerprint(lesson) {
  return crypto.createHash("sha256").update(JSON.stringify(textsOf(lesson))).digest("hex").slice(0, 12);
}

function translate(lesson, texts) {
  let next = 0;
  return mapTexts(lesson, () => texts[next++]);
}

// What is wrong with a translation, as a list of sentences. Quoted text in a
// task is what the program prints or asks, so it must stay as it is.
function problems(lesson, translation) {
  const english = textsOf(lesson);
  if (translation.source !== fingerprint(lesson)) {
    return [`the English text changed; check the translation, then set source to "${fingerprint(lesson)}"`];
  }
  if (translation.texts.length !== english.length) {
    return [`${translation.texts.length} texts, not ${english.length}`];
  }
  const found = [];
  for (const block of lesson.screens.flat().filter((b) => b.exercise)) {
    const task = translation.texts[english.indexOf(block.task)];
    for (const quoted of block.task.match(/"[^"\n]*"/g) || []) {
      if (!task.includes(quoted)) found.push(`the task of ${block.exercise} lost ${quoted}`);
    }
  }
  translation.texts.forEach((text, i) => {
    if (!text) found.push(`text ${i + 1} is empty`);
  });
  return found;
}

module.exports = { textsOf, fingerprint, translate, problems };

if (require.main === module) {
  const file = path.resolve(process.argv[2] || "");
  if (!process.argv[2] || !fs.existsSync(file)) {
    console.error("usage: node learn/translation.js <course>/lessons/<file>");
    process.exit(2);
  }
  const lesson = require(file);
  console.log(JSON.stringify({ source: fingerprint(lesson), texts: textsOf(lesson) }, null, 2));
}
