/* Example topic: questions with a code block and monospace options. */
Bank.add({
  topic: "Reading code",
  blurb: "Questions that use the `code` and `mono` fields.",

  questions: [
    {
      id: "code-range-sum",
      source: "Example question",
      prompt: "What does this Python program print?",
      code: "total = 0\nfor i in range(1, 4):\n    total += i\nprint(total)",
      mono: true,
      options: [
        {
          text: "6",
          correct: true,
          why: "`range(1, 4)` produces 1, 2, 3, and 1 + 2 + 3 = 6.",
        },
        {
          text: "10",
          why: "This includes 4, but `range` stops before its end value.",
        },
        {
          text: "3",
          why: "This is the last value of `i`, or the number of times the loop runs, rather than the running total.",
        },
        {
          text: "0",
          why: "`total` starts at 0, but `+=` updates it on every pass through the loop.",
        },
      ],
      explain: "`range(a, b)` includes `a` and excludes `b`, so it produces `b - a` values.",
    },
  ],
});
