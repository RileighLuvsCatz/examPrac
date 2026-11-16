# Exam Practice Site

Opening the site shows a picker for each **question set** (one per exam: currently *CS431 - Midterm 2* and *CS361 - Final Exam*). Each set has its own questions, progress, and saved results. The set is chosen by the `?set=<id>` in the URL, so you can bookmark a set directly.

**Recommended:** run `python3 serve.py` from this folder. It opens the site at http://localhost:8431 and saves every finished quiz to `results/`:

- `results/<set>/<date_time>.json`: full detail (each question, your answer, the correct answer, your time)
- `results/<set>/quiz-log.md`: a readable log of every quiz in that set, including what you picked on each miss

Stop it with Ctrl+C. You can also just double-click `index.html`. Everything works, but results aren't saved automatically; the results page offers a "Download results file" button instead.

Progress tracking for the "favor missed questions" option is stored per browser address. Quizzes taken via `serve.py` and via a double-clicked `index.html` keep separate histories.

Each quiz draws questions from the bank (type any count; the default is 10). Tick **Timed quiz** and enter a number of minutes for a countdown. When it hits zero the quiz ends, and unanswered questions count as missed. A per-question timer and a quiz timer show above every question. The results page has a timing panel with your total time, average time when correct vs. incorrect, and per-question lap and split times, colored by whether you got each one right.

By default it favors questions you missed or haven't seen yet. After each answer you'll see:

- why your choice is right or wrong
- the correct answer and why, if you missed it
- a "key idea" for the question, when it has one
- a dropdown explaining why each of the other options is wrong

Your progress is saved in your browser's localStorage. You can reset it from the home page.

## Files

```
index.html          page shell
style.css           styles (light/dark follows your system setting)
app.js              quiz logic
bank.js             question registry + validation
questions/
  manifest.js       list of question sets and each set's files
  cs431-midterm2/   01-types.js ... 08-lecture-concepts.js
  cs361-final/      01-sdlc.js ...
  _template.js      copy this to start a new topic (not loaded)
```

## Adding questions

**New exam:** add an entry to `window.QUESTION_SETS` in `questions/manifest.js` (`id`, `name`, `blurb`, `tips`, `files`) and create `questions/<id>/`. Never rename a set's `id` once used: progress and results are keyed by it.

**Start from the template:** copy `questions/_template.js` into the set's folder, e.g. `questions/cs361-final/02-your-topic.js`. It documents every field, the conventions this folder follows, and how to escape quotes and backslashes.

**To an existing topic:** add an object to the `questions: [...]` array in that topic's file.

**As a new topic:** create a file in the set's folder and add its path to that set's `files` in `questions/manifest.js`:

```js
Bank.add({
  topic: "New topic name",
  blurb: "Short description shown on the home page.",
  questions: [ /* ... */ ],
});
```

You can also call `Bank.add` with an existing topic name from a new file. The questions are merged into that topic.

### Question format

```js
{
  id: "unique-id",                 // required, must be unique across the whole set
  source: "HW 5 B3.1",             // optional, shown under the feedback
  prompt: "What is `foldl (op -) 0 [1, 2]`?",   // required; `backticks` render as code
  code: "fun f x = ...",           // optional code block shown under the prompt
  mono: true,                      // optional: show every option in monospace (for types/values/code)
  options: [                       // 2+ options, exactly one with correct: true
    { text: "1", correct: true, why: "Why this is right." },
    { text: "~3", why: "Why someone might pick this, and why it's wrong." },
  ],
  explain: "Optional general takeaway shown after answering.",
}
```

Option order is shuffled every time. If a question is malformed (duplicate id, no correct option, missing `why`, ...), it is skipped and a warning appears at the top of the home page.

SML strings inside JS strings need escaped quotes: `"twice (fn x => x ^ \"!\") \"hi\""`.
