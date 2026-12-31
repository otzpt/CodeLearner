// What Remember stores, and when a question comes back. In a course's
// progress file:
//
//   "remember": { "<lesson id>": { "<concept>": { "knew": false, "on": "2027-01-05" } } }

const DAYS_BEFORE_ASKING_AGAIN = 2;

// The local date as 2027-01-05, which also sorts by date as text.
function day(date) {
  const two = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

function entry(progress, lesson, question) {
  return ((progress.remember || {})[lesson.id] || {})[question.concept];
}

function conceptState(progress, lesson, question) {
  const found = entry(progress, lesson, question);
  return !found ? "new" : found.knew ? "knew" : "forgot";
}

function record(progress, lesson, question, knew, today) {
  progress.remember = progress.remember || {};
  const answers = (progress.remember[lesson.id] = progress.remember[lesson.id] || {});
  answers[question.concept] = { knew, on: day(today) };
}

// The first day a forgotten question of this lesson is asked again, or null
// when none was forgotten.
function dueDay(progress, lesson) {
  const days = lesson.remember.questions
    .filter((q) => conceptState(progress, lesson, q) === "forgot")
    .map((q) => {
      const [y, m, d] = entry(progress, lesson, q).on.split("-").map(Number);
      return day(new Date(y, m - 1, d + DAYS_BEFORE_ASKING_AGAIN));
    });
  return days.length ? days.sort()[0] : null;
}

// What a lesson needs now: "due" (a forgotten question is back), "waiting"
// (forgotten, but too soon), "new" (finished, never asked), "known", or
// "later" (the lesson itself is not finished).
function lessonState(progress, lesson, today) {
  const due = dueDay(progress, lesson);
  if (due) {
    return due <= day(today) ? "due" : "waiting";
  }
  if (lesson.remember.questions.every((q) => conceptState(progress, lesson, q) === "knew")) {
    return "known";
  }
  return progress.done.includes(lesson.id) ? "new" : "later";
}

module.exports = { conceptState, record, dueDay, lessonState };
