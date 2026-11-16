/* Placeholder questions to test the CS361 set. Replaced by the full bank. */
Bank.add({
  topic: "SDLC and process models",
  blurb: "SDLC phases, Waterfall, and Agile.",
  questions: [
    {
      id: "sdlc-waterfall-fit",
      source: "Lec 3",
      prompt: "Which project is the best fit for the Waterfall model?",
      options: [
        { text: "Firmware for a medical device with fixed, regulator-approved requirements", correct: true, why: "Waterfall works when requirements are stable and well understood up front, and heavy documentation and sign-off at each phase are a benefit, as they are under regulation." },
        { text: "A startup's mobile app whose features change after every user interview", why: "Changing requirements are Waterfall's weak spot: going back to an earlier phase is expensive. An iterative or Agile process fits this better." },
        { text: "A research prototype where nobody knows yet what is feasible", why: "With unknown requirements, you need fast feedback loops such as prototyping or Agile, not a single pass through fixed phases." },
        { text: "Any project with a team larger than ten people", why: "Team size alone doesn't decide the model. What matters most is how stable and well understood the requirements are." },
      ],
      explain: "Choose Waterfall when requirements are stable and change is costly to absorb late. Choose iterative or Agile when requirements are expected to evolve.",
    },
    {
      id: "sdlc-phase-order",
      source: "Lec 1",
      prompt: "Which is the usual order of SDLC phases?",
      options: [
        { text: "Requirements → Design → Implementation → Testing → Deployment → Maintenance", correct: true, why: "You decide what to build, then how, then build it, verify it, release it, and keep it running." },
        { text: "Design → Requirements → Implementation → Testing → Deployment → Maintenance", why: "You can't design a solution before you know what problem it must solve. Requirements come first." },
        { text: "Requirements → Implementation → Design → Testing → Deployment → Maintenance", why: "Coding before designing is \"code and fix\". The SDLC puts design before implementation." },
        { text: "Requirements → Design → Testing → Implementation → Deployment → Maintenance", why: "Tests can be planned early (and TDD writes them first), but in the classic SDLC the testing phase verifies an implementation that already exists." },
      ],
    },
  ],
});
