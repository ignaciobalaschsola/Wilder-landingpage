// Draws the research section from data/research.json, which scripts/sync-research writes.
// That file holds only totals: options and how many people picked each, never typed text.
//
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
    const format = { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" };
    if (data.updated.includes("T")) {
      Object.assign(format, { hour: "2-digit", minute: "2-digit", timeZoneName: "short" });
    }
    const date = new Intl.DateTimeFormat("en-GB", format).format(new Date(data.updated));
    document.getElementById("updated").textContent = `Results last updated ${date}.`;
  }

  // Keep the response count, form link and questions within the selected survey's tab panel.
  const panel = el("div", { id: "research-panel", role: "tabpanel" });
  tabs.after(panel);
  panel.append(cards, root);

  function surveyLink(s) {
    return el("a", { class: "wp-cta", href: s.answer_url, "data-survey": s.key },
      s.key === "agencies" ? "Take the agency survey" : "Take the traveller survey");
  }

  function surveyCard(s) {
    const pending = !Number.isInteger(s.responses);
    const summary = pending ? "Explore the survey questions and answer options." : s.responses < MIN
      ? `Answer breakdowns appear once this survey has ${MIN} responses.`
      : "Open a topic to see how people answered.";
    return el("div", { class: "survey-card" },
      el("div", {},
        el("h3", {}, pending ? "Results pending" : `${s.responses} ${s.responses === 1 ? "response" : "responses"} in this update`),
        el("p", {}, summary)),
      surveyLink(s));
  }

  function question(q, publish) {
    const reported = publish && Number.isInteger(q.answered);
    const kind = { multi: "Multiple choices allowed", single: "Single choice", text: "Written answers stay private" }[q.kind];
    const row = el("li", { class: "q" },
      el("h4", {}, q.title),
      el("p", { class: "q-meta" }, reported ? `${kind} · ${q.answered} answered` : kind));
    if (q.kind === "text") return row;

    if (!reported || !q.answered || !Array.isArray(q.options)) {
      // The public snapshot contains only the question and its fixed answer options below the threshold.
      const choices = q.choices || (reported ? q.options?.map(option => option.label) : []);
      if (choices?.length) {
        row.append(el("details", { class: "q-choices" },
          el("summary", {}, "View answer options"),
          el("ul", {}, ...choices.map(label => el("li", {}, label)))));
      }
      return row;
    }

    const top = Math.max(...q.options.map(option => option.count));
    const options = el("ul", { class: "opts" });
    for (const option of q.options) {
      const percent = Math.round(100 * option.count / q.answered);
      options.append(el("li", { class: "opt" + (top > 0 && option.count === top ? " top" : "") },
        el("span", { class: "l" }, option.label),
        el("span", { class: "n" }, `${option.count} (${percent}%)`),
        el("span", { class: "bar", "aria-hidden": "true" }, el("i", { style: `--w:${percent}%` }))));
    }
    row.append(options);
    return row;
  }

  function show(s) {
    for (const tab of tabs.children) {
      const selected = tab.dataset.key === s.key;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
    panel.setAttribute("aria-labelledby", "research-tab-" + s.key);
    cards.replaceChildren(surveyCard(s));
    root.replaceChildren();
    s.sections.forEach(section => {
      const n = section.questions.length;
      const topic = el("details", { class: "research-topic", name: "research-topic" });
      topic.append(el("summary", {},
        el("strong", {}, section.title || "Questions"),
        el("span", {}, `${n} ${n === 1 ? "question" : "questions"}`)));
      if (why[section.title]) topic.append(el("p", { class: "topic-intro" }, why[section.title]));
      topic.append(el("ol", { class: "qs" }, ...section.questions.map(q => question(q, s.responses >= MIN))),
        surveyLink(s));
      root.append(topic);
    });
  }

  for (const s of data.surveys) {
    const entryLinks = document.querySelectorAll(`a[data-survey="${s.key}"]`);
    for (const link of entryLinks) link.href = s.answer_url;
    const b = el("button", { role: "tab", type: "button", id: "research-tab-" + s.key, "aria-controls": panel.id, "data-key": s.key }, s.name);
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
  document.dispatchEvent(new Event("research-ready"));
})();
