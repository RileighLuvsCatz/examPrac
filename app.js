/* Exam practice quiz app. Question sets are listed in questions/manifest.js. */
(function () {
  "use strict";

  const QUIZ_LENGTH = 10;
  const app = document.getElementById("app");
  const SETS = window.QUESTION_SETS || [];
  const setId = new URLSearchParams(location.search).get("set");
  const set = SETS.find(x => x.id === setId) || null;
  // Progress and prefs are stored per question set.
  const STATS_KEY = `examprac.${setId}.stats.v1`;
  const PREFS_KEY = `examprac.${setId}.prefs.v1`;

  /* ---------- storage (fails safely, e.g. in private windows) ---------- */
  function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  }
  // One-time migration: before sets existed, CS431 progress used these keys.
  if (setId === "cs431-midterm2") {
    try {
      [["m2practice.stats.v1", STATS_KEY], ["m2practice.prefs.v1", PREFS_KEY], ["m2practice.prefs.v1.known", PREFS_KEY + ".known"]]
        .forEach(([from, to]) => {
          const v = localStorage.getItem(from);
          if (v !== null && localStorage.getItem(to) === null) localStorage.setItem(to, v);
        });
    } catch { /* storage unavailable */ }
  }
  let stats = load(STATS_KEY, {});   // { [id]: { seen, correct, last: true|false } }
  let prefs = Object.assign({ topics: null, smart: true, length: QUIZ_LENGTH, timed: false, minutes: 15 },
    load(PREFS_KEY, {}));

  // m:ss (or h:mm:ss). Countdowns round up so "0:00" only shows when time is actually out.
  function fmtTime(ms, roundUp) {
    if (ms == null) return "—";
    const total = Math.max(0, roundUp ? Math.ceil(ms / 1000) : Math.floor(ms / 1000));
    const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
    const ss = String(s).padStart(2, "0");
    return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
  }

  /* ---------- helpers ---------- */
  const esc = s => String(s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  // Escape, then turn `backticks` into <code>.
  const fmt = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
  const shuffle = arr => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const optionHTML = (q, opt) => q.mono ? `<code class="opt-code">${esc(opt.text)}</code>` : fmt(opt.text);

  /* ---------- load question files listed in the manifest ---------- */
  function loadFiles(files) {
    return files.reduce((p, src) => p.then(() => new Promise(resolve => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = () => { Bank.problems.push(`Could not load ${src}`); resolve(); };
      document.body.appendChild(s);
    })), Promise.resolve());
  }

  /* ---------- question selection ---------- */
  function weight(q) {
    const s = stats[q.id];
    if (!s) return 3;               // never seen
    if (s.last === false) return 5; // missed last time
    if (s.correct < s.seen) return 2; // missed at some point
    return 1;                       // always correct
  }
  function pick(pool, n, smart) {
    if (!smart) return shuffle(pool).slice(0, n);
    // Weighted sampling without replacement.
    const items = pool.map(q => ({ q, key: Math.pow(Math.random(), 1 / weight(q)) }));
    items.sort((a, b) => b.key - a.key);
    return shuffle(items.slice(0, n).map(i => i.q));
  }
  const missedIds = () => Object.keys(stats).filter(id => stats[id].last === false);

  /* ---------- home ---------- */
  function renderHome() {
    const selected = new Set(prefs.topics || Bank.topics.map(t => t.name));
    const totalSeen = Object.keys(stats).length;
    const totalCorrect = Object.values(stats).reduce((n, s) => n + s.correct, 0);
    const totalAttempts = Object.values(stats).reduce((n, s) => n + s.seen, 0);
    const missed = missedIds().filter(id => Bank.all.some(q => q.id === id));
    // Small sets can have fewer questions than the saved or default quiz length.
    const quizLength = Math.min(prefs.length || QUIZ_LENGTH, Bank.all.length || QUIZ_LENGTH);

    const topicRows = Bank.topics.map(t => {
      const seen = t.questions.filter(q => stats[q.id]);
      const att = seen.reduce((n, q) => n + stats[q.id].seen, 0);
      const cor = seen.reduce((n, q) => n + stats[q.id].correct, 0);
      const pct = att ? Math.round(100 * cor / att) : null;
      return `
        <label class="topic">
          <input type="checkbox" name="topic" value="${esc(t.name)}" ${selected.has(t.name) ? "checked" : ""}>
          <span class="topic-main">
            <span class="topic-name">${esc(t.name)}</span>
            ${t.blurb ? `<span class="topic-blurb">${fmt(t.blurb)}</span>` : ""}
          </span>
          <span class="topic-meta">
            <span>${seen.length}/${t.questions.length} seen</span>
            ${pct === null ? "" : `<span class="meter" title="${pct}% correct"><span style="width:${pct}%"></span></span><span>${pct}%</span>`}
          </span>
        </label>`;
    }).join("");

    app.innerHTML = `
      <section class="hero">
        <h1>${esc(set.name)}</h1>
        ${set.blurb ? `<p>${fmt(set.blurb)}</p>` : ""}
        <p>Each quiz draws up to ${quizLength} question${quizLength === 1 ? "" : "s"} from a bank of <strong>${Bank.all.length}</strong>.
        After every answer you'll see why your choice was right or wrong.</p>
        ${totalAttempts ? `<p class="muted small">So far: ${totalSeen} different questions seen, ${totalCorrect}/${totalAttempts} answers correct (${Math.round(100 * totalCorrect / totalAttempts)}%).</p>` : ""}
      </section>

      ${Bank.problems.length ? `<div class="warn"><strong>Question bank problems (these questions were skipped):</strong><ul>${Bank.problems.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>` : ""}

      <section class="card">
        <div class="row-between">
          <h2>Topics</h2>
          <span class="small">
            <button class="linkish" id="selAll">All</button> ·
            <button class="linkish" id="selNone">None</button>
          </span>
        </div>
        <div class="topics">${topicRows}</div>

        <div class="settings">
          <label class="check"><input type="checkbox" id="smart" ${prefs.smart ? "checked" : ""}>
            Favor questions I've missed or haven't seen yet</label>
          <label class="check">Questions per quiz
            <input type="number" id="length" min="1" max="${Bank.all.length}" step="1" value="${quizLength}">
          </label>
          <span class="check">
            <label class="check"><input type="checkbox" id="timed" ${prefs.timed ? "checked" : ""}> Timed quiz</label>
            <label class="check" id="minutesWrap" ${prefs.timed ? "" : "hidden"}>
              <input type="number" id="minutes" min="1" max="600" step="1" value="${prefs.minutes || 15}"> minutes
            </label>
          </span>
        </div>

        <div class="actions">
          <button class="btn primary" id="start">Start quiz</button>
          ${missed.length ? `<button class="btn" id="startMissed">Redo my ${missed.length} missed question${missed.length === 1 ? "" : "s"}</button>` : ""}
        </div>
        <p class="error" id="homeError" hidden></p>
      </section>

      <section class="card tips">
        <h2>How to get the most out of this</h2>
        <ul>
          <li>Try to work out an answer <em>before</em> reading the options.</li>
          ${(set.tips || []).map(t => `<li>${fmt(t)}</li>`).join("")}
          <li>Keyboard: press <kbd>1</kbd>–<kbd>4</kbd> to answer, <kbd>Enter</kbd> for the next question.</li>
        </ul>
        ${totalAttempts ? `<button class="linkish small" id="reset">Reset my progress</button>` : ""}
      </section>`;

    const boxes = () => [...app.querySelectorAll('input[name="topic"]')];
    // Whole number in [min, max] from an input, or null if the field is blank/invalid.
    const readInt = (id, min, max) => {
      const n = Number(document.getElementById(id).value);
      return Number.isInteger(n) && n >= min && n <= max ? n : null;
    };
    const savePrefs = () => {
      prefs.topics = boxes().filter(b => b.checked).map(b => b.value);
      prefs.smart = document.getElementById("smart").checked;
      prefs.timed = document.getElementById("timed").checked;
      const len = readInt("length", 1, Bank.all.length);
      if (len) prefs.length = len;
      const mins = readInt("minutes", 1, 600);
      if (mins) prefs.minutes = mins;
      save(PREFS_KEY, prefs);
    };
    app.querySelectorAll("input, select").forEach(el => el.addEventListener("change", savePrefs));
    document.getElementById("timed").addEventListener("change", e => {
      document.getElementById("minutesWrap").hidden = !e.target.checked;
    });
    document.getElementById("selAll").onclick = () => { boxes().forEach(b => b.checked = true); savePrefs(); };
    document.getElementById("selNone").onclick = () => { boxes().forEach(b => b.checked = false); savePrefs(); };

    document.getElementById("start").onclick = () => {
      savePrefs();
      const e = document.getElementById("homeError");
      const fail = msg => { e.textContent = msg; e.hidden = false; };
      const pool = Bank.all.filter(q => prefs.topics.includes(q.topic));
      if (!pool.length) return fail("Pick at least one topic.");
      if (!readInt("length", 1, Bank.all.length)) return fail(`Questions per quiz must be a whole number from 1 to ${Bank.all.length}.`);
      if (prefs.timed && !readInt("minutes", 1, 600)) return fail("Enter a time limit in whole minutes (1–600).");
      startQuiz(pick(pool, prefs.length, prefs.smart));
    };
    const sm = document.getElementById("startMissed");
    if (sm) sm.onclick = () => startQuiz(shuffle(Bank.all.filter(q => missed.includes(q.id))));
    const rs = document.getElementById("reset");
    if (rs) rs.onclick = () => {
      if (rs.dataset.confirm) { stats = {}; save(STATS_KEY, stats); renderHome(); }
      else { rs.dataset.confirm = "1"; rs.textContent = "Click again to confirm reset"; }
    };
    window.scrollTo(0, 0);
  }

  /* ---------- quiz ---------- */
  // quiz = { questions, index, startedAt, deadline (ms epoch or null), endedAt, timedOut,
  //          answers: [{ q, order, chosen, start, time (ms on question), split (ms since quiz start) }] }
  let quiz = null;

  function startQuiz(questions) {
    const now = Date.now();
    quiz = {
      questions,
      index: 0,
      startedAt: now,
      deadline: prefs.timed ? now + prefs.minutes * 60000 : null,
      endedAt: null,
      timedOut: false,
      answers: questions.map(q => ({ q, order: shuffle(q.options), chosen: null, start: null, time: null, split: null })),
    };
    renderQuestion();
  }

  /* ---------- timers ---------- */
  function tick() {
    if (!quiz || quiz.endedAt) return;
    const now = Date.now();
    const a = quiz.answers[quiz.index];
    const qt = document.getElementById("qTimer");
    if (qt) qt.textContent = fmtTime(a.time != null ? a.time : a.start ? now - a.start : 0);
    const tt = document.getElementById("quizTimer");
    if (quiz.deadline) {
      const left = quiz.deadline - now;
      if (left <= 0) return timeUp();
      if (tt) {
        tt.textContent = fmtTime(left, true);
        tt.parentElement.classList.toggle("low", left <= 60000);
      }
    } else if (tt) {
      tt.textContent = fmtTime(now - quiz.startedAt);
    }
  }
  setInterval(tick, 250);

  function timeUp() {
    quiz.timedOut = true;
    const a = quiz.answers[quiz.index];
    if (!a.chosen && a.start) a.time = quiz.deadline - a.start; // partial time on the question in progress
    renderResults();
  }

  function renderQuestion() {
    const i = quiz.index;
    const a = quiz.answers[i];
    const q = a.q;
    const answered = a.chosen !== null;
    const score = quiz.answers.filter(x => x.chosen && x.chosen.correct).length;
    if (!answered && !a.start) a.start = Date.now();

    const opts = a.order.map((opt, k) => {
      let cls = "opt";
      if (answered) {
        if (opt.correct) cls += " correct";
        else if (opt === a.chosen) cls += " wrong";
        else cls += " dim";
      }
      return `<button class="${cls}" data-k="${k}" ${answered ? "disabled" : ""}>
        <span class="opt-key">${k + 1}</span><span class="opt-text">${optionHTML(q, opt)}</span></button>`;
    }).join("");

    app.innerHTML = `
      <div class="progress"><span style="width:${100 * (i + (answered ? 1 : 0)) / quiz.questions.length}%"></span></div>
      <div class="row-between small muted">
        <span>Question ${i + 1} of ${quiz.questions.length} · ${esc(q.topic)}</span>
        <span>Score: ${score}</span>
      </div>
      <div class="timers">
        <span class="timer" title="Time spent on this question">This question <strong id="qTimer">0:00</strong></span>
        <span class="timer${quiz.deadline ? " countdown" : ""}" title="${quiz.deadline ? "Time remaining in this quiz" : "Total time in this quiz"}">
          ${quiz.deadline ? "Time left" : "Quiz total"} <strong id="quizTimer">0:00</strong></span>
      </div>
      <article class="card question">
        <p class="prompt">${fmt(q.prompt)}</p>
        ${q.code ? `<pre class="code">${esc(q.code)}</pre>` : ""}
        <div class="opts">${opts}</div>
        <div id="feedback">${answered ? feedbackHTML(a) : ""}</div>
      </article>
      <div class="actions">
        <button class="btn" id="quit">Quit to home</button>
        ${answered ? `<button class="btn primary" id="next">${i + 1 < quiz.questions.length ? "Next question" : "See results"}</button>` : ""}
      </div>`;

    app.querySelectorAll(".opt").forEach(b => b.onclick = () => choose(Number(b.dataset.k)));
    document.getElementById("quit").onclick = () => { quiz = null; renderHome(); };
    const next = document.getElementById("next");
    if (next) { next.onclick = advance; next.focus({ preventScroll: true }); }
    tick();
  }

  function choose(k) {
    const a = quiz.answers[quiz.index];
    if (a.chosen) return;
    const now = Date.now();
    a.chosen = a.order[k];
    a.time = now - a.start;
    a.split = now - quiz.startedAt;
    const s = stats[a.q.id] || { seen: 0, correct: 0, last: null };
    s.seen += 1;
    if (a.chosen.correct) s.correct += 1;
    s.last = !!a.chosen.correct;
    stats[a.q.id] = s;
    save(STATS_KEY, stats);
    renderQuestion();
    document.getElementById("feedback").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function advance() {
    if (quiz.index + 1 < quiz.questions.length) { quiz.index += 1; renderQuestion(); window.scrollTo(0, 0); }
    else renderResults();
  }

  function feedbackHTML(a) {
    const q = a.q;
    const right = q.options.find(o => o.correct);
    if (!a.chosen) {
      return `
      <div class="fb fb-skip">
        <p class="fb-title">Not answered: time ran out.</p>
        <div class="fb-item">
          <p class="fb-label">The correct answer</p>
          <p class="fb-choice">${optionHTML(q, right)}</p>
          <p>${fmt(right.why)}</p>
        </div>
        ${q.explain ? `<div class="fb-item key"><p class="fb-label">Key idea</p><p>${fmt(q.explain)}</p></div>` : ""}
        ${q.source ? `<p class="source">Source: ${fmt(q.source)}</p>` : ""}
      </div>`;
    }
    const ok = a.chosen.correct;
    const others = a.order.filter(o => o !== a.chosen && !o.correct);
    return `
      <div class="fb ${ok ? "fb-ok" : "fb-bad"}">
        <p class="fb-title">${ok ? "Correct!" : "Not quite."}</p>
        <div class="fb-item">
          <p class="fb-label">${ok ? "Why your answer is right" : "Why your answer is wrong"}</p>
          <p class="fb-choice">${optionHTML(q, a.chosen)}</p>
          <p>${fmt(a.chosen.why)}</p>
        </div>
        ${ok ? "" : `
        <div class="fb-item">
          <p class="fb-label">The correct answer</p>
          <p class="fb-choice">${optionHTML(q, right)}</p>
          <p>${fmt(right.why)}</p>
        </div>`}
        ${q.explain ? `<div class="fb-item key"><p class="fb-label">Key idea</p><p>${fmt(q.explain)}</p></div>` : ""}
        ${others.length ? `<details><summary>Why the other options are wrong</summary>
          ${others.map(o => `<div class="fb-other"><p class="fb-choice">${optionHTML(q, o)}</p><p>${fmt(o.why)}</p></div>`).join("")}
        </details>` : ""}
        ${q.source ? `<p class="source">Source: ${fmt(q.source)}</p>` : ""}
      </div>`;
  }

  /* ---------- results ---------- */
  // result of one answer: "ok" | "bad" | "skip" (not answered before time ran out)
  const outcome = a => !a.chosen ? "skip" : a.chosen.correct ? "ok" : "bad";

  function timingHTML() {
    const total = (quiz.timedOut ? quiz.deadline : quiz.endedAt) - quiz.startedAt;
    const timed = quiz.answers.filter(a => a.time != null);
    const avg = list => list.length ? list.reduce((s, a) => s + a.time, 0) / list.length : null;
    const okList = quiz.answers.filter(a => outcome(a) === "ok");
    const badList = quiz.answers.filter(a => outcome(a) === "bad");
    const maxT = Math.max(1, ...timed.map(a => a.time));
    const label = { ok: "correct", bad: "incorrect", skip: "not answered" };
    const mark = { ok: "✓", bad: "✗", skip: "–" };

    const segs = quiz.answers.map((a, i) => a.time ? `<span class="seg seg-${outcome(a)}" style="flex-grow:${a.time}"
        title="Q${i + 1} · ${fmtTime(a.time)} · ${label[outcome(a)]}"></span>` : "").join("");

    const rows = quiz.answers.map((a, i) => `
      <li class="split-row">
        <span class="split-q"><span class="mark m-${outcome(a)}">${mark[outcome(a)]}</span> Q${i + 1}</span>
        <span class="split-bar"><span class="seg-${outcome(a)}" style="width:${a.time ? Math.max(2, 100 * a.time / maxT) : 0}%"></span></span>
        <span class="split-lap">${fmtTime(a.time)}</span>
        <span class="split-cum muted">${a.split != null ? fmtTime(a.split) : "—"}</span>
      </li>`).join("");

    return `
      <section class="card timing">
        <h2>Timing</h2>
        <div class="time-stats">
          <div><span class="stat">${fmtTime(total)}</span><span class="stat-label">total${quiz.deadline ? ` of ${fmtTime(quiz.deadline - quiz.startedAt)}` : ""}</span></div>
          <div><span class="stat">${fmtTime(avg(quiz.answers.filter(a => a.chosen)))}</span><span class="stat-label">avg per question</span></div>
          <div><span class="stat good">${fmtTime(avg(okList))}</span><span class="stat-label">avg when correct</span></div>
          <div><span class="stat bad">${fmtTime(avg(badList))}</span><span class="stat-label">avg when incorrect</span></div>
        </div>
        ${segs ? `<div class="splitbar" aria-label="Time per question, colored by result">${segs}</div>` : ""}
        <ol class="splits">
          <li class="split-row split-head muted small"><span>Question</span><span>Time on question</span><span>Lap</span><span>Split</span></li>
          ${rows}
        </ol>
        <p class="muted small">Lap = time spent answering that question. Split = quiz clock when you answered it (includes time reading feedback).</p>
      </section>`;
  }

  /* ---------- saving results to a file ---------- */
  function resultRecord() {
    const result = { ok: "correct", bad: "incorrect", skip: "unanswered" };
    return {
      set: set.id,
      setName: set.name,
      finishedAt: new Date(quiz.endedAt).toISOString(),
      score: quiz.answers.filter(a => outcome(a) === "ok").length,
      total: quiz.answers.length,
      timed: !!quiz.deadline,
      minutesLimit: quiz.deadline ? Math.round((quiz.deadline - quiz.startedAt) / 60000) : null,
      timedOut: quiz.timedOut,
      totalMs: (quiz.timedOut ? quiz.deadline : quiz.endedAt) - quiz.startedAt,
      topicsSelected: prefs.topics || Bank.topics.map(t => t.name),
      questions: quiz.answers.map(a => ({
        id: a.q.id,
        topic: a.q.topic,
        source: a.q.source || null,
        prompt: a.q.prompt,
        chosen: a.chosen ? a.chosen.text : null,
        correctAnswer: a.q.options.find(o => o.correct).text,
        result: result[outcome(a)],
        timeMs: a.time,
        splitMs: a.split,
      })),
    };
  }

  // Served by serve.py: POST to it, which writes results/*.json + results/quiz-log.md.
  // Opened as a file: offer a download instead.
  function saveResults() {
    const status = document.getElementById("saveStatus");
    const record = resultRecord();
    if (location.protocol.startsWith("http")) {
      fetch("api/results", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(record) })
        .then(r => r.ok ? r.json() : Promise.reject(r.status))
        .then(d => { status.innerHTML = `Saved to <code>${esc(d.saved)}</code> and <code>${esc(d.log)}</code>`; })
        .catch(() => offerDownload(status, record, "Couldn't reach serve.py to save this quiz."));
    } else {
      offerDownload(status, record, "Opened as a file, so results aren't saved automatically (run <code>python3 serve.py</code> for that).");
    }
  }
  function offerDownload(status, record, note) {
    status.innerHTML = `${note} <button class="linkish" id="dl">Download results file</button>`;
    document.getElementById("dl").onclick = () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(record, null, 2)], { type: "application/json" }));
      a.download = `${set.id}-quiz-${record.finishedAt.replace(/[:.]/g, "-")}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
  }

  function renderResults() {
    if (!quiz.endedAt) quiz.endedAt = Date.now();
    const n = quiz.answers.length;
    const right = quiz.answers.filter(a => a.chosen && a.chosen.correct);
    const wrong = quiz.answers.filter(a => !(a.chosen && a.chosen.correct));
    const skipped = quiz.answers.filter(a => !a.chosen).length;
    const pct = Math.round(100 * right.length / n);
    const msg = (quiz.timedOut ? `Time's up! ${skipped} question${skipped === 1 ? " was" : "s were"} left unanswered. ` : "") +
      (pct === 100 ? "Perfect score." : pct >= 80 ? "Strong work. Review the misses below."
      : pct >= 60 ? "Getting there. Read the explanations for each miss." : "Read through the explanations below, then try the missed ones again.");

    // Topic breakdown for this quiz
    const byTopic = {};
    quiz.answers.forEach(a => {
      const t = byTopic[a.q.topic] || (byTopic[a.q.topic] = { n: 0, ok: 0 });
      t.n++; if (a.chosen && a.chosen.correct) t.ok++;
    });

    app.innerHTML = `
      <section class="card result-head">
        <p class="big-score">${right.length}<span>/${n}</span></p>
        <p>${msg}</p>
        <ul class="breakdown">${Object.entries(byTopic).map(([t, v]) =>
          `<li><span>${esc(t)}</span><span class="${v.ok === v.n ? "good" : "bad"}">${v.ok}/${v.n}</span></li>`).join("")}</ul>
        <div class="actions">
          ${wrong.length ? `<button class="btn primary" id="retry">Retry the ${wrong.length} I missed</button>` : ""}
          <button class="btn ${wrong.length ? "" : "primary"}" id="again">New quiz</button>
          <button class="btn" id="home">Home</button>
        </div>
        <p class="muted small" id="saveStatus">Saving results…</p>
      </section>

      ${timingHTML()}

      <h2>Review</h2>
      ${quiz.answers.map((a, i) => `
        <details class="card review" ${outcome(a) === "ok" ? "" : "open"}>
          <summary><span class="mark m-${outcome(a)}">${{ ok: "✓", bad: "✗", skip: "–" }[outcome(a)]}</span> ${i + 1}. ${fmt(a.q.prompt)}
            <span class="muted small review-time">${fmtTime(a.time)}</span></summary>
          ${a.q.code ? `<pre class="code">${esc(a.q.code)}</pre>` : ""}
          ${feedbackHTML(a)}
        </details>`).join("")}`;

    const retry = document.getElementById("retry");
    if (retry) retry.onclick = () => startQuiz(shuffle(wrong.map(a => a.q)));
    document.getElementById("again").onclick = () => {
      const pool = Bank.all.filter(q => (prefs.topics || Bank.topics.map(t => t.name)).includes(q.topic));
      startQuiz(pick(pool.length ? pool : Bank.all, prefs.length || QUIZ_LENGTH, prefs.smart));
      window.scrollTo(0, 0);
    };
    document.getElementById("home").onclick = () => { quiz = null; renderHome(); };
    if (!quiz.saved) { quiz.saved = true; saveResults(); }
    window.scrollTo(0, 0);
  }

  /* ---------- keyboard ---------- */
  document.addEventListener("keydown", e => {
    if (!quiz || e.metaKey || e.ctrlKey || e.altKey) return;
    if (!document.querySelector(".question")) return;
    const a = quiz.answers[quiz.index];
    if (!a.chosen && /^[1-9]$/.test(e.key)) {
      const k = Number(e.key) - 1;
      if (k < a.order.length) choose(k);
    } else if (a.chosen && (e.key === "Enter" || e.key === "n" || e.key === "ArrowRight")) {
      e.preventDefault();
      advance();
    }
  });

  /* ---------- question set selector ---------- */
  function renderPicker() {
    document.title = "Exam Practice";
    document.getElementById("homeLink").textContent = "Exam Practice";
    document.getElementById("switchSet").hidden = true;
    app.innerHTML = `
      <section class="hero">
        <h1>Pick a question set</h1>
        ${setId ? `<div class="warn">No question set called <code>${esc(setId)}</code>. Pick one below.</div>` : ""}
      </section>
      ${SETS.length ? SETS.map(x => `
        <a class="card set-card" href="?set=${encodeURIComponent(x.id)}">
          <span class="topic-name">${esc(x.name)}</span>
          ${x.blurb ? `<span class="topic-blurb">${fmt(x.blurb)}</span>` : ""}
          <span class="muted small">${x.files.length} file${x.files.length === 1 ? "" : "s"}</span>
        </a>`).join("") : `<div class="warn">No question sets found in <code>questions/manifest.js</code>.</div>`}`;
  }

  if (!set) { renderPicker(); return; }

  document.title = `${set.name} Practice`;
  document.getElementById("homeLink").textContent = set.name;
  document.getElementById("homeLink").onclick = e => { e.preventDefault(); quiz = null; renderHome(); };

  /* ---------- boot ---------- */
  loadFiles(set.files || []).then(() => {
    if (prefs.topics) prefs.topics = prefs.topics.filter(t => Bank.topics.some(x => x.name === t));
    if (prefs.topics && !prefs.topics.length) prefs.topics = null;
    // Newly added topics are selected by default.
    if (prefs.topics) {
      const known = load(PREFS_KEY + ".known", []);
      Bank.topics.forEach(t => { if (!known.includes(t.name)) prefs.topics.push(t.name); });
    }
    save(PREFS_KEY + ".known", Bank.topics.map(t => t.name));
    document.getElementById("bankCount").textContent = `${Bank.all.length} questions`;
    renderHome();
  });
})();
