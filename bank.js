/*
 * Question bank registry.
 *
 * Each file in questions/ calls Bank.add({ topic, questions: [...] }).
 * See README.md for the question format.
 */
window.Bank = {
  topics: [],        // [{ name, blurb, questions: [...] }]
  all: [],           // flat list of every question
  problems: [],      // validation messages

  add(group) {
    const topic = group.topic;
    let entry = this.topics.find(t => t.name === topic);
    if (!entry) {
      entry = { name: topic, blurb: group.blurb || "", questions: [] };
      this.topics.push(entry);
    }
    for (const q of group.questions) {
      q.topic = topic;
      if (this.validate(q)) {
        entry.questions.push(q);
        this.all.push(q);
      }
    }
  },

  validate(q) {
    const where = q.id ? `"${q.id}"` : `(no id, prompt: ${String(q.prompt).slice(0, 40)})`;
    const bad = msg => { this.problems.push(`${where}: ${msg}`); return false; };
    if (!q.id) return bad("missing id");
    if (this.all.some(o => o.id === q.id)) return bad("duplicate id");
    if (!q.prompt) return bad("missing prompt");
    if (!Array.isArray(q.options) || q.options.length < 2) return bad("needs at least 2 options");
    const nCorrect = q.options.filter(o => o.correct).length;
    if (nCorrect !== 1) return bad(`needs exactly 1 correct option (has ${nCorrect})`);
    if (q.options.some(o => !o.text || !o.why)) return bad("every option needs text and why");
    return true;
  }
};
