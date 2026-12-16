# Exam Practice

A small practice-quiz site that runs on your own computer. You write multiple-choice questions for any subject, and it quizzes you, explains every answer, and brings back the ones you miss.

- **Explanations for every option**, not just the correct one
- **Smart question picking** that favors questions you've missed or haven't seen
- **Timed or untimed quizzes** of any length, with per-question timing
- **Separate question sets**, so each exam keeps its own progress and results
- **Nothing to install** beyond Python 3, with no accounts and no build step

## Getting started

You need [Git](https://git-scm.com/downloads), [Python](https://www.python.org/downloads/) 3.7 or newer, and a web browser.

This repository is a template. To make your own copy for your classes, click **Use this template** → **Create a new repository** at the top of its GitHub page. Make the new repository private if your questions come from class material. Then clone your copy (replace `YOUR-USERNAME` and `YOUR-REPO`):

```sh
git clone https://github.com/YOUR-USERNAME/YOUR-REPO.git
cd YOUR-REPO
python3 serve.py
```

You can also clone this repository directly if you don't need a copy on GitHub. On Windows, use `py serve.py` if `python3` isn't found.

The terminal shows the port the site is running on, and your browser opens http://localhost:8431. To use another port, pass `--port`, e.g. `python3 serve.py --port 9000` (then open http://localhost:9000). Pick **Example Set** and take a quiz to see how it works. Press Ctrl+C in the terminal to stop the site.

## Add your own questions

**1. Create a question set.** Pick a short id made of letters, digits, and hyphens, and a name to display:

```sh
python3 serve.py --new bio101-final --name "BIO 101 - Final"
```

This creates `questions/bio101-final/` with a starter question file, and adds the set to `questions/manifest.local.js`. That file lists your sets, and once it exists the site uses it instead of `questions/manifest.js`, so the example set no longer appears.

**2. Write your questions.** Open `questions/bio101-final/01-first-topic.js`. Change the `topic` and `blurb`, and replace the sample questions with yours.

**3. Fill in the details.** In `questions/manifest.local.js`, you can add a description and study tips. If you rename or add question files, update `files` to match:

```js
window.QUESTION_SETS = [
  {
    id: "bio101-final",
    name: "BIO 101 - Final",
    blurb: "Cells, genetics, and evolution.",   // optional
    tips: ["Draw the diagrams from memory."],   // optional
    files: [
      "questions/bio101-final/01-first-topic.js",
    ],
  },
];
```

**4. Start the site** with `python3 serve.py`, or reload the page if it's already running. Your set appears in the picker. If a question has a mistake, such as a duplicate id or no correct answer, it's skipped and a warning on the set's home page says why.

From there:

- **More questions:** add objects to the `questions` list in a topic's file.
- **More topics:** copy `questions/_template.js` into the set's folder and list the new file under `files`.
- **More exams:** run `--new` again with a different id.

If you use an AI assistant, you can give it `questions/_template.js` along with your notes and ask for a question file in that format. Check its answers before you study from them.

### Question format

```js
{
  id: "cells-atp-source",          // required, unique across the whole set
  prompt: "Which organelle produces most of an animal cell's ATP?",  // required
  source: "Lecture 3",             // optional, shown under the feedback
  code: "x = 1\nprint(x)",         // optional code block shown under the prompt
  mono: true,                      // optional, shows every option in monospace
  options: [                       // 2 or more, exactly one with correct: true
    { text: "Mitochondrion", correct: true, why: "Why this is right." },
    { text: "Ribosome", why: "Why someone might pick this, and why it's wrong." },
  ],
  explain: "Optional takeaway shown after answering.",
}
```

Text in `` `backticks` `` is shown as code. Options are shuffled every time, so their order doesn't matter. `questions/_template.js` documents every field, including how to escape quotes and backslashes.

Avoid renaming a set's or question's `id` after you've used it, because your progress is stored under it.

## Your questions and results stay on your machine

Git ignores your question sets, `questions/manifest.local.js`, and `results/`. You can pull updates without conflicts, and you won't publish class material by accident. It also means **git isn't backing them up**, so keep a copy somewhere else.

To commit a set to your own copy of the repository, add its folder at the end of `.gitignore` with a `!` in front, and list the set in `questions/manifest.js`:

```
!/questions/bio101-final/
```

## Results and progress

When you run `serve.py`, every finished quiz is saved to:

- `results/<set>/quiz-log.md`: a readable log, including what you picked on each miss
- `results/<set>/<date_time>.json`: full detail for every question

You can also open `index.html` directly, without Python. Everything works except automatic saving, and the results page offers a download button instead.

The progress used to favor missed questions is kept in your browser, separately from `results/`. Opening the site through `serve.py` and opening `index.html` directly keep separate progress. You can reset it from a set's home page.

## Troubleshooting

- **"Couldn't start the server on port 8431" / "Address already in use":** the site is probably already running in another terminal. Open http://localhost:8431, stop the other copy first, or start on another port with `python3 serve.py --port 8432`.
- **"Could not load questions/...":** the path in your manifest doesn't match the file's name, or the file is missing.
- **A topic is missing, or your sets don't appear:** there's probably a syntax error, such as a missing comma or an unescaped quote. Open the browser console (F12) to see the file and line.

## Files

```
index.html            page shell
style.css             styles (light/dark follows your system setting)
app.js                quiz logic
bank.js               question registry and validation
serve.py              local server that saves results and creates new sets
questions/
  manifest.js         default list of sets (just the example)
  manifest.local.js   your list of sets (made by --new; ignored by git)
  _template.js        copy this to start a new topic
  example/            sample questions
  <your-set>/         your question files (ignored by git)
results/              saved quizzes (ignored by git)
```

## License

[MIT](LICENSE)
