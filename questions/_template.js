/*
 * TEMPLATE — copy this file to start a new topic.
 *
 * This file is intentionally NOT listed in a manifest, so it is never
 * loaded by the app. To turn it into a real topic:
 *
 *   1. Copy it into the folder of the question set it belongs to, e.g.
 *      questions/bio101-final/01-your-topic.js (next free number).
 *   2. Change `topic` and `blurb`, and replace the example questions.
 *   3. Add its path to that set's `files` list in
 *      questions/manifest.local.js (see the README if you don't have one).
 *      A new exam = a new entry in window.QUESTION_SETS + a new folder.
 *   4. Reload the page. Anything malformed is skipped and listed in a
 *      warning banner on the home page.
 *
 * ---------------------------------------------------------------------------
 * FIELD REFERENCE
 * ---------------------------------------------------------------------------
 * Bank.add({ topic, blurb, questions: [...] })
 *   topic      required  Topic name. Calling Bank.add again with the same
 *                        name merges into that existing topic.
 *   blurb      optional  One line shown under the topic on the home page.
 *   questions  required  Array of question objects (below).
 *
 * Question object
 *   id         required  Unique across the WHOLE set, not just this file.
 *                        Duplicates are skipped. Convention:
 *                        "<topic>-<what-it-tests>", e.g. "cells-atp-source".
 *   prompt     required  The question text. `backticks` render as inline code.
 *   source     optional  Where it came from, shown under the feedback, e.g.
 *                        "HW 5 B2.4" or "Lecture 8 notes".
 *   code       optional  Plain-text block shown above the options. Use "\n"
 *                        for line breaks; no markdown or backticks inside.
 *   mono       optional  true = render every option in monospace (types,
 *                        values, code snippets). Backticks are literal here.
 *   options    required  At least 2; exactly one has correct: true.
 *   explain    optional  "Key idea" panel shown after answering. Put the
 *                        general rule here, not the answer to this one case.
 *
 * Option object
 *   text       required  The answer. `backticks` render as inline code
 *                        unless the question sets mono.
 *   correct    optional  Exactly one option per question must set it.
 *   why        required  On EVERY option, right or wrong. For the right one,
 *                        say why it works; for the wrong ones, say why
 *                        someone would pick it and why it fails.
 *
 * ---------------------------------------------------------------------------
 * CONVENTIONS IN THIS FOLDER
 * ---------------------------------------------------------------------------
 *   - Wrong options are real mistakes people make (off-by-one,
 *     mixing up two similar terms), not obvious filler.
 *   - Option order does not matter: options are shuffled on every quiz, so
 *     the correct answer is usually written first.
 *   - Escape double quotes inside strings:
 *         "print(\"hi\")"
 *   - Backslashes need doubling (tree drawings, LaTeX, regexes):
 *         "    5\n   / \\\n  3   8"
 *   - Reused snippets go in a const at the top of the IIFE (see CODE below).
 */
(function () {
  // Shared snippet, reused in the `code` fields below.
  const CODE = "def twice(f, x):\n    return f(f(x))";

  Bank.add({
    topic: "Template topic",
    blurb: "Replace with one line describing what this topic covers.",

    questions: [
      /* ---- Minimum viable question: everything required, nothing else ---- */
      {
        id: "template-minimal",
        prompt: "Which organelle produces most of an animal cell's ATP?",
        options: [
          {
            text: "Mitochondrion",
            correct: true,
            why: "Most ATP comes from oxidative phosphorylation, which happens across the inner mitochondrial membrane.",
          },
          {
            text: "Ribosome",
            why: "Ribosomes build proteins. That process uses energy rather than producing it.",
          },
          {
            text: "Chloroplast",
            why: "Chloroplasts do make ATP, but they are found in plants and algae, not animal cells.",
          },
        ],
      },

      /* ---- Full question: source, code block, mono options, key idea ---- */
      {
        id: "template-code",
        source: "Homework 4, question 8",
        prompt: "What does `twice(lambda n: n * 3, 2)` return?",
        code: CODE,
        mono: true,
        options: [
          {
            text: "18",
            correct: true,
            why: "The inner call gives 2 * 3 = 6, and the outer call gives 6 * 3 = 18.",
          },
          {
            text: "6",
            why: "This applies the function only once. `twice` feeds the result back in for a second call.",
          },
          {
            text: "12",
            why: "This doubles the result of one call (6 * 2). `twice` calls the function again instead of multiplying by two.",
          },
          {
            text: "36",
            why: "This multiplies two separate results together (6 * 6). The calls are nested, so the second one starts from 6.",
          },
        ],
        explain: "Evaluate nested calls from the inside out: the inner result becomes the outer argument.",
      },
    ],
  });
})();
