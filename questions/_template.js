/*
 * TEMPLATE — copy this file to start a new problem set.
 *
 * This file is intentionally NOT listed in questions/manifest.js, so it is
 * never loaded by the app. To turn it into a real topic:
 *
 *   1. Copy it into the folder of the question set it belongs to, e.g.
 *      questions/cs361-final/02-your-topic.js (next free number).
 *   2. Change `topic` and `blurb`, and replace the example questions.
 *   3. Add its path to that set's `files` list in questions/manifest.js.
 *      (A new exam = a new entry in window.QUESTION_SETS + a new folder.)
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
 *                        "<topic>-<what-it-tests>", e.g. "types-twice".
 *   prompt     required  The question text. `backticks` render as inline code.
 *   source     optional  Where it came from, shown under the feedback, e.g.
 *                        "HW 5 B2.4" or "Lecture 8 notes".
 *   code       optional  Plain-text block shown above the options. Use "\n"
 *                        for line breaks; no markdown or backticks inside.
 *   mono       optional  true = render every option in monospace (types,
 *                        values, SML snippets). Backticks are literal here.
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
 *   - Wrong options are real mistakes people make (tuple vs. curried,
 *     'a vs. ''a, warning vs. error), not obvious filler.
 *   - Option order does not matter: options are shuffled on every quiz, so
 *     the correct answer is usually written first.
 *   - Escape quotes inside SML strings:
 *         "twice (fn x => x ^ \"!\") \"hi\""
 *   - Backslashes need doubling (tree drawings, lambdas):
 *         "    5\n   / \\\n  3   8"
 *   - Reused snippets go in a const at the top of the IIFE (see CODE below,
 *     and questions/06-trees.js for the full pattern).
 */
(function () {
  // Shared snippet, reused in the `code` fields below.
  const CODE = "fun twice f x = f (f x);";

  Bank.add({
    topic: "Template topic",
    blurb: "Replace with one line describing what this set covers.",

    questions: [
      /* ---- Minimum viable question: everything required, nothing else ---- */
      {
        id: "template-minimal",
        prompt: "What type does ML report for `fn x => (x, x)`?",
        mono: true,
        options: [
          {
            text: "'a -> 'a * 'a",
            correct: true,
            why: "Nothing constrains `x`, so it gets one type variable, and the pair repeats it: input `'a`, output `'a * 'a`.",
          },
          {
            text: "'a * 'a -> 'a * 'a",
            why: "That would be `fn (x, y) => (x, y)` with a pair parameter. This function takes a single argument `x`, so there is no `*` before the arrow.",
          },
          {
            text: "'a -> 'a",
            why: "The body builds a pair, so the result is a product type, not a single value of the same type as `x`.",
          },
          {
            text: "''a -> ''a * ''a",
            why: "Equality type variables (`''a`) appear only when values are compared with `=`. Nothing is compared here, so plain `'a` is enough.",
          },
        ],
      },

      /* ---- Full question: code block, explain panel, extra source ---- */
      {
        id: "template-code",
        source: "HW 4 A8",
        prompt: "What type does ML infer for `twice`?",
        code: CODE,
        mono: true,
        options: [
          {
            text: "('a -> 'a) -> 'a -> 'a",
            correct: true,
            why: "`f x` is fed back into `f`, so `f`'s output type must equal its input type. With `x : 'a`, that forces `f : 'a -> 'a`.",
          },
          {
            text: "('a -> 'b) -> 'a -> 'b",
            why: "If `f : 'a -> 'b`, then `f x : 'b`, and `f (f x)` needs `'b = 'a`. ML unifies them, leaving one type variable.",
          },
          {
            text: "('a -> 'a) * 'a -> 'a",
            why: "`twice f x` uses space-separated parameters, so `f` and `x` are curried and joined with `->`, not `*`.",
          },
          {
            text: "'a -> 'a",
            why: "This drops the `f` parameter. `twice` takes `f` and `x`, so there are two arrows at the top level.",
          },
        ],
        explain: "When a function's output is fed back into itself, input and output types must be equal: `('a -> 'a)`.",
      },

      /* ---- Conceptual question: no code, no mono, backticks in options ---- */
      {
        id: "template-conceptual",
        source: "Lecture 7",
        prompt: "What is the difference between `foldl` and `foldr`?",
        options: [
          {
            text: "They visit the list from opposite ends; the callback and result types are the same.",
            correct: true,
            why: "Both have type `('a * 'b -> 'b) -> 'b -> 'a list -> 'b`. Only the order of visiting elements differs, which matters for non-commutative operations like `op ::` and `op -`.",
          },
          {
            text: "`foldl` returns a list and `foldr` returns a single value.",
            why: "Both collapse the list into one accumulator value. Neither returns a list unless the accumulator happens to be a list, e.g. `foldr (op ::) [] xs`.",
          },
          {
            text: "`foldr`'s callback takes two curried arguments instead of a pair.",
            why: "In SML both folds pass one pair `(element, accumulator)`. That is why `op +` and `op ::` drop straight in as callbacks.",
          },
          {
            text: "`foldl` is tail recursive and `foldr` is not, so their types differ.",
            why: "Evaluation strategy is not part of the type. Both share the same type; the difference is which end of the list each starts from.",
          },
        ],
      },
    ],
  });
})();
