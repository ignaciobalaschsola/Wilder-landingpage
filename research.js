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
  if (data.updated) {
    const date = new Date(data.updated).toLocaleDateString("en-GB", {
      day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
    });
    document.getElementById("updated").textContent = `Results last updated ${date}.`;
  }

  const count = (s) => s.sections.reduce((n, sec) => n + sec.questions.length, 0);

  function reveal(element) {
    element.focus({ preventScroll: true });
    element.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: "start"
    });
  }

  function surveyCard(s) {
    const dots = el("div", { class: "dots", "aria-hidden": "true" },
      ...Array.from({ length: MIN }, (_, i) => el("i", { class: i < s.responses ? "on" : "" })));
    const status = s.responses < MIN
      ? el("p", { class: "status" }, dots, `We publish breakdowns from ${MIN} responses.`)
      : el("p", { class: "status ready" }, "Answer breakdowns available below");
    return el("article", { class: "survey-card" },
      el("p", { class: "for" }, `Survey ${data.surveys.indexOf(s) + 1}`),
      el("h3", {}, s.name),
      el("p", { class: "meta" }, `For ${s.who.charAt(0).toLowerCase() + s.who.slice(1)}`),
      el("div", { class: "big" }, el("strong", {}, String(s.responses)), s.responses === 1 ? " response in this update" : " responses in this update"),
      status,
      el("div", { class: "actions" },
        el("a", { class: "wp-cta", href: s.answer_url, "data-survey": s.key }, s.key === "agencies" ? "Take the agency survey" : "Take the traveller survey"),
        Object.assign(el("button", { type: "button", class: "see" }, "See the questions"), { onclick: () => { show(s); reveal(document.getElementById("research-tab-" + s.key)); } })));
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
      el("h3", { tabindex: "-1" }, sec.title || "Questions"),
      el("p", { class: "sheet-why" }, why[sec.title] || ""),
      el("ol", { class: "qs" }, ...sec.questions.map((q, n) => question(q, n))));
  }
  function show(s) {
    for (const tab of tabs.children) {
      const selected = tab.dataset.key === s.key;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
    root.setAttribute("role", "tabpanel");
    root.setAttribute("aria-labelledby", "research-tab-" + s.key);
    root.replaceChildren();
    sheet.hidden = true;
    s.sections.forEach((sec, i) => {
      const n = sec.questions.length;
      const note = el("button", { type: "button", class: "note", "aria-pressed": "false", "aria-controls": "sheet" },
        el("span", { class: "num" }, String(i + 1).padStart(2, "0")),
        el("b", {}, sec.title || "Questions"),
        el("small", {}, why[sec.title] || ""),
        el("span", { class: "qn" }, `${n} ${n === 1 ? "question" : "questions"} →`));
      note.onclick = () => { open(s, i, note); reveal(sheet.querySelector("h3")); };
      root.append(note);
    });
  }

  for (const s of data.surveys) {
    const entryLink = document.querySelector(`.welcome-grid a[data-survey="${s.key}"]`);
    if (entryLink) entryLink.href = s.answer_url;
    cards.append(surveyCard(s));
    const b = el("button", { role: "tab", type: "button", id: "research-tab-" + s.key, "aria-controls": root.id, "data-key": s.key }, s.name, el("span", {}, `${count(s)} questions`));
    b.onclick = () => show(s);
    tabs.append(b);
  }
  tabs.addEventListener("keydown", event => {
    const buttons = Array.from(tabs.children);
    const index = buttons.indexOf(event.target);
    if (index < 0) return;
    const target = {
      ArrowLeft: (index + buttons.length - 1) % buttons.length,
      ArrowRight: (index + 1) % buttons.length,
      Home: 0,
      End: buttons.length - 1
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    buttons[target].click();
    buttons[target].focus();
  });
  show(data.surveys[0]);
})();
