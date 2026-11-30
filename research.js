// Draws the research section from data/research.json, which scripts/sync-research writes.
// That file holds only totals: options and how many people picked each, never typed text.
//
// Layout, top to bottom:
//   1. one card per survey: who it is for, how many answered, how far from the 5 answers
//      needed before totals show, and a button to answer it;
//   2. tabs to pick a survey;
//   3. the survey's themes as notes on a cork board ("What gets in the way · 6 questions"). Opening a
//      theme lays its questions out as cards: filled bars when there are totals, empty dashed bars
//      while waiting.
(async function () {
  const MIN = 5; // same threshold as scripts/sync_research/count.py
  const root = document.getElementById("survey");
  const tabs = document.getElementById("tabs");
  const cards = document.getElementById("surveys");
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) k === "class" ? (n.className = v) : n.setAttribute(k, v);
    for (const k of kids) n.append(k);
    return n;
  };
  // One line per theme saying what it tests, keyed by the theme titles in research/config.json.
  const why = {
    "Who answered": "Who these answers come from.",
    "The last trip that happened": "How groups organise a trip today, and what it costs.",
    "What gets in the way": "Whether trips with friends really fall apart, and at which step.",
    "Beyond close friends": "Whether a friend of a friend could fill an empty seat.",
    "Tools, fees and points": "What groups already use, and what they would pay for.",
    "Would Wilder help?": "Which parts of Wilder people want, and what would stop them.",
    "How agencies win customers": "Where agencies find customers today, and what that costs them.",
    "Groups of friends aged 18 to 35": "Whether agencies want group requests like Wilder's brief.",
    "Discounts": "Whether agencies would offer groups a better price.",
  };

  let data;
  try {
    data = await (await fetch("data/research.json", { cache: "no-cache" })).json();
  } catch {
    root.textContent = "The research could not be loaded.";
    return;
  }
  const travellers = data.surveys.find((s) => s.key === "travellers");
  const cta = document.getElementById("cta-try");
  if (travellers && cta) cta.href = travellers.answer_url;
  if (data.updated) document.getElementById("updated").textContent = `Totals last refreshed ${new Date(data.updated).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.`;

  const count = (s) => s.sections.reduce((n, sec) => n + sec.questions.length, 0);

  function surveyCard(s) {
    const left = Math.max(0, MIN - s.responses);
    const dots = el("div", { class: "dots", "aria-hidden": "true" },
      ...Array.from({ length: MIN }, (_, i) => el("i", { class: i < s.responses ? "on" : "" })));
    const status = left
      ? el("p", { class: "status" }, dots, `${left} more ${left === 1 ? "answer" : "answers"} until the totals show`)
      : el("p", { class: "status ready" }, "Totals are live below");
    return el("article", { class: "survey-card" },
      el("p", { class: "for" }, `Survey ${data.surveys.indexOf(s) + 1}`),
      el("h3", {}, s.name),
      el("p", { class: "meta" }, `For ${s.who.charAt(0).toLowerCase() + s.who.slice(1)} · ${count(s)} questions · about ${s.minutes} minutes`),
      el("div", { class: "big" }, el("strong", {}, String(s.responses)), s.responses === 1 ? " answer so far" : " answers so far"),
      status,
      el("div", { class: "actions" },
        el("a", { class: "wp-cta", href: s.answer_url, target: "_blank", rel: "noopener" }, "Answer it"),
        Object.assign(el("button", { type: "button", class: "see" }, "See the questions"), { onclick: () => { show(s); tabs.scrollIntoView({ behavior: "smooth", block: "start" }); } })));
  }

  // One question as a small card. Its options are always drawn as bars, so the chart's shape is
  // there before the answers are: while waiting (under 5 answers) each bar is an empty dashed
  // outline; with totals it fills, and the most picked option is drawn in pink, the rest in plum.
  // Example: "How old are you?" with 8 answers, 5 of them 21-24: that bar is pink and reads 63%.
  function question(q, i) {
    const kind = q.kind === "multi" ? "Tick all that apply" : q.kind === "text" ? "Written answer" : "One answer";
    const live = q.answered != null && Array.isArray(q.options);
    const li = el("li", { class: "q" + (q.kind === "text" ? " text" : "") + (live ? " live" : "") },
      el("p", { class: "qhead" }, el("span", { class: "qn" }, `Q${i + 1}`),
        el("span", { class: "meta" }, live ? `${kind} · ${q.answered} answered` : kind)),
      el("p", { class: "t" }, q.title));
    if (q.kind === "text") {
      li.append(el("p", { class: "private" }, "People tell us their own story here. We keep these private."));
      return li;
    }
    const opts = live ? q.options : (q.choices || []).map((label) => ({ label, count: null }));
    const base = Math.max(q.answered || 0, 1);
    const top = live ? Math.max(...opts.map((o) => o.count)) : -1;
    const rows = el("div", { class: "opts" });
    for (const o of opts) {
      const pct = live ? Math.round((100 * o.count) / base) : 0;
      rows.append(el("div", { class: "opt" + (live && o.count === top && top > 0 ? " top" : "") },
        el("span", { class: "l" }, o.label),
        el("span", { class: "n" }, live ? `${pct}%` : "–"),
        el("div", { class: "bar" }, el("i", { style: `--w:${pct}%` }))));
    }
    li.append(rows);
    if (!live) li.append(el("p", { class: "wait" }, `Bars fill in at ${MIN} answers`));
    return li;
  }

  // The survey's themes are notes pinned on the board. Clicking one lays its questions out on a
  // sheet of paper under the board.
  const sheet = document.getElementById("sheet");
  function open(s, i, note) {
    const sec = s.sections[i];
    for (const n of root.children) n.setAttribute("aria-pressed", n === note);
    sheet.hidden = false;
    sheet.replaceChildren(
      el("p", { class: "sheet-k" }, `${s.name} · theme ${i + 1} of ${s.sections.length}`),
      el("h3", {}, sec.title || "Questions"),
      el("p", { class: "sheet-why" }, why[sec.title] || ""),
      el("ol", { class: "qs" }, ...sec.questions.map((q, n) => question(q, n))));
  }
  function show(s) {
    for (const b of tabs.children) b.setAttribute("aria-selected", b.dataset.key === s.key);
    root.replaceChildren();
    sheet.hidden = true;
    s.sections.forEach((sec, i) => {
      const n = sec.questions.length;
      const note = el("button", { type: "button", class: "note", "aria-pressed": "false", "aria-controls": "sheet" },
        el("span", { class: "num" }, String(i + 1).padStart(2, "0")),
        el("b", {}, sec.title || "Questions"),
        el("small", {}, why[sec.title] || ""),
        el("span", { class: "qn" }, `${n} ${n === 1 ? "question" : "questions"} →`));
      note.onclick = () => { open(s, i, note); sheet.scrollIntoView({ behavior: "smooth", block: "nearest" }); };
      root.append(note);
    });
  }

  for (const s of data.surveys) {
    cards.append(surveyCard(s));
    const b = el("button", { role: "tab", type: "button", "data-key": s.key }, s.name, el("span", {}, `${count(s)} questions`));
    b.onclick = () => show(s);
    tabs.append(b);
  }
  show(data.surveys[0]);
})();
