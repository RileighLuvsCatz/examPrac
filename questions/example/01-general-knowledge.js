/* Example topic: plain-text questions. See questions/_template.js for every field. */
Bank.add({
  topic: "General knowledge",
  blurb: "Plain questions with text answers.",

  questions: [
    {
      id: "general-seasons",
      source: "Example question",
      prompt: "What causes Earth's seasons?",
      options: [
        {
          text: "The tilt of Earth's axis",
          correct: true,
          why: "The tilt points each hemisphere toward the Sun for part of the year and away for the rest, changing the angle of sunlight and the length of the day.",
        },
        {
          text: "Earth's changing distance from the Sun",
          why: "The distance changes only slightly, and Earth is closest in early January, during the northern winter. It also can't explain why the hemispheres have opposite seasons.",
        },
        {
          text: "Earth's daily rotation",
          why: "Rotation causes day and night, not seasons.",
        },
        {
          text: "The Moon's orbit around Earth",
          why: "The Moon's orbit gives us its phases and drives most of the tides, but not the seasons.",
        },
      ],
      explain: "If an explanation of the seasons doesn't account for the two hemispheres being opposite, it can't be right.",
    },
    {
      id: "general-correlation",
      source: "Example question",
      prompt: "Ice cream sales and drownings rise and fall together over the year. What is the best explanation?",
      options: [
        {
          text: "Hot weather increases both",
          correct: true,
          why: "Heat sends more people to buy ice cream and more people into the water. It is a confounding variable that drives both numbers.",
        },
        {
          text: "Eating ice cream causes drownings",
          why: "This treats a correlation as a cause. Moving together doesn't show that one produces the other.",
        },
        {
          text: "Drownings cause ice cream sales",
          why: "This is the same mistake in the other direction. The correlation alone doesn't show cause either way.",
        },
        {
          text: "The two can't really be correlated, since neither causes the other",
          why: "Correlation only means they vary together, and they do. It doesn't require either one to cause the other.",
        },
      ],
      explain: "When two things are correlated, look for a third factor that could drive both.",
    },
  ],
});
