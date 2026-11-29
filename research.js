// Draws the research section from data/research.json, which scripts/sync-research writes.
// That file holds only totals: options and how many people picked each, never typed text.
(async function () {
  const root = document.getElementById("survey");
  const tabs = document.getElementById("tabs");
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) k === "class" ? (n.className = v) : n.setAttribute(k, v);
    for (const k of kids) n.append(k);
    return n;
  };
  let data;
  try {
    data = await (await fetch("data/research.json", { cache: "no-cache" })).json();
  } catch {
    root.textContent = "The research could not be loaded.";
    return;
  }
  const travellers = data.surveys.find((s) => s.key === "travellers");
  if (travellers) document.getElementById("cta-try").href = travellers.answer_url;
  if (data.updated) document.getElementById("updated").textContent = `Totals last refreshed ${new Date(data.updated).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.`;

  function question(q, total) {
    const card = el("div", { class: "q" + (q.kind === "text" ? " text" : "") }, el("p", { class: "t" }, q.title));
    const meta = q.kind === "multi" ? "Tick all that apply" : q.kind === "text" ? "Written answer" : "One answer";
    card.append(el("div", { class: "meta" }, q.answered == null ? meta : `${meta} · ${q.answered} answered`));
    if (q.kind === "text") {
      card.append(el("p", { class: "private" }, "People tell us their own story here. We keep these private."));
    } else if (q.options) {
      const base = Math.max(q.answered, 1);
      for (const o of q.options) {
        const pct = Math.round((100 * o.count) / base);
        const bar = el("div", { class: "bar" }, el("i", { style: `width:${pct}%` }));
        card.append(el("div", { class: "opt" }, el("span", {}, o.label), el("span", { class: "n" }, `${o.count} · ${pct}%`), bar));
      }
    } else {
      card.append(el("div", { class: "chips" }, ...(q.choices || []).map((c) => el("span", {}, c))));
    }
    return card;
  }

  function show(s) {
    for (const b of tabs.children) b.setAttribute("aria-selected", b.dataset.key === s.key);
    root.replaceChildren();
    const top = el("div", { class: "survey-top" },
      el("div", {}, el("h3", {}, s.title), el("p", { class: "who" }, `For: ${s.who} · about ${s.minutes} minutes`)),
      el("div", { class: "count" }, el("strong", {}, String(s.responses)), s.responses === 1 ? "answer" : "answers"));
    root.append(top);
    const answer = el("a", { href: s.answer_url, target: "_blank", rel: "noopener" }, "Answer the survey →");
    const msg = s.responses < 5
      ? el("p", { class: "waiting" }, `Totals appear once there are 5 answers, so no one can be picked out. `, answer)
      : el("p", { class: "waiting" }, `Not answered yet? `, answer);
    root.append(msg);
    for (const sec of s.sections) {
      const box = el("div", { class: "sec" });
      if (sec.title) box.append(el("h4", {}, sec.title));
      box.append(el("div", { class: "qs" }, ...sec.questions.map((q) => question(q, s.responses))));
      root.append(box);
    }
  }

  for (const s of data.surveys) {
    const b = el("button", { role: "tab", "data-key": s.key }, s.name, el("span", {}, String(s.responses)));
    b.onclick = () => show(s);
    tabs.append(b);
  }
  show(data.surveys[0]);
})();
