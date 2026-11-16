/*
 * Question sets. Each set is an independent exam with its own question
 * files, progress, and saved results (results/<id>/).
 *
 *   id     required  URL/folder-safe slug (letters, digits, -). Never rename
 *                    it once used: progress and results are keyed by it.
 *   name   required  Shown in the set selector and the header.
 *   blurb  optional  One paragraph shown on the set's home page.
 *   tips   optional  Extra study tips (strings; `backticks` render as code).
 *   files  required  Question files for this set, relative to index.html.
 *
 * To add a topic to a set: create questions/<set-folder>/NN-topic.js
 * (start from questions/_template.js) and list it in that set's files.
 */
window.QUESTION_SETS = [
  {
    id: "cs431-midterm2",
    name: "CS431 - Midterm 2",
    blurb: "SML: types, evaluation, currying, map and folds, datatypes, and trees. Built from the Midterm 2 practice exam, HW 4–5, and Lectures 5–9.",
    tips: [
      "For folds, write the accumulator after each element on scratch paper.",
      "The real exam is free-response, so try to work out an answer before reading the options.",
    ],
    files: [
      "questions/cs431-midterm2/01-types.js",
      "questions/cs431-midterm2/02-evaluation.js",
      "questions/cs431-midterm2/03-currying.js",
      "questions/cs431-midterm2/04-map-fold-programming.js",
      "questions/cs431-midterm2/05-datatypes-options.js",
      "questions/cs431-midterm2/06-trees.js",
      "questions/cs431-midterm2/07-reading-code.js",
      "questions/cs431-midterm2/08-lecture-concepts.js",
    ],
  },
  {
    id: "cs361-final",
    name: "CS361 - Final Exam",
    blurb: "Intro to Software Engineering: SDLC, requirements, Agile and Scrum, OO design, databases, Django MVT, version control, testing, TDD, and SOLID.",
    tips: [
      "Part B asks you to apply concepts to a scenario with justification, so read every \"why\", not just the right answer.",
    ],
    files: [
      "questions/cs361-final/01-sdlc.js",
    ],
  },
];
