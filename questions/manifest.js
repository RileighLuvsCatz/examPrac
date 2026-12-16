/*
 * Question sets. Each set is an independent exam with its own question
 * files, progress, and saved results (results/<id>/).
 *
 * This file ships with the project and only lists the example set. To add
 * your own, run `python3 serve.py --new <id>`, which lists the new set in
 * questions/manifest.local.js (or copy this file there and edit the copy).
 * When that file exists its list replaces this one, and git ignores it, so
 * pulling updates never conflicts with your sets.
 *
 *   id     required  URL/folder-safe slug (letters, digits, -; 64 max).
 *                    Never rename it once used: progress and results are
 *                    keyed by it.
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
    id: "example",
    name: "Example Set",
    blurb: "A few sample questions to show how everything works. See the README to add your own.",
    tips: [
      "Tips for a specific exam go here, using the `tips` list in the manifest.",
    ],
    files: [
      "questions/example/01-general-knowledge.js",
      "questions/example/02-reading-code.js",
    ],
  },
];
