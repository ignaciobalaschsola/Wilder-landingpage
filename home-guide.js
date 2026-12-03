// The Home guide is a slideshow. When the sample phone is on screen it opens on the
// first step and waits. Each step is a sentence, a pink arrow on the thing to look at,
// and Next. Calendar → Preferences → Proposals → Reels → the wishlist → one Planning
// trip per stage. "End the tour" leaves early. The last step’s button says Done.
(() => {
  const frame = document.querySelector("#how .app-frame");
  const section = document.querySelector("#how");
  const intro = document.querySelector("#app-preview .preview-intro");
  const note = document.querySelector("#app-preview .mockup-note");
  if (!frame || !section || !intro || !note) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STAGES = ["Who & when", "Brief", "Questions", "Offers", "Vote", "Pay"];
  const STAGE_LINES = {
    "Who & when": "Who & when: the dates are still open. A trip at any stage can be opened.",
    "Brief": "Brief: the wish for the trip, before anyone books it.",
    "Questions": "Questions: what the group still has to ask.",
    "Offers": "Offers: what came back.",
    "Vote": "Vote: the group picks one.",
    "Pay": "Pay: your share is ready.",
  };

  const caption = document.createElement("div");
  caption.className = "home-guide";
  caption.hidden = true;
  caption.innerHTML = `
    <p class="hg-line" role="status"></p>
    <div class="hg-track" role="progressbar" aria-label="How far through the tour" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
    <div class="hg-actions">
      <button type="button" class="hg-next">Next</button>
      <button type="button" class="hg-end">End the tour</button>
    </div>`;
  intro.append(caption);

  const again = document.createElement("button");
  again.type = "button";
  again.className = "hg-again";
  again.hidden = true;
  again.textContent = "Show me again";
  intro.append(again);

  const arrow = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  arrow.setAttribute("class", "hg-arrow");
  arrow.setAttribute("aria-hidden", "true");
  arrow.hidden = true;
  arrow.innerHTML = `<circle class="hg-tail" r="3.5"></circle><path class="hg-shaft"></path><path class="hg-head"></path>`;
  section.append(arrow);
  const shaft = arrow.querySelector(".hg-shaft");
  const tail = arrow.querySelector(".hg-tail");
  const head = arrow.querySelector(".hg-head");

  const line = caption.querySelector(".hg-line");
  const track = caption.querySelector(".hg-track");
  const fill = track.firstElementChild;
  const next = caption.querySelector(".hg-next");

  let gen = 0;
  let touring = false;
  let narrowed = false;
  let begun = false;
  let synthetic = 0;
  let followEl = null;
  let followOn = false;
  let index = 0;

  function press(target) {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (!el) return null;
    synthetic++;
    el.click();
    synthetic--;
    return el;
  }

  function say(text) {
    if (!touring) return;
    line.textContent = text;
  }

  function progress(fraction) {
    const value = Math.round(Math.min(1, Math.max(0, fraction)) * 100);
    fill.style.transform = `scaleX(${value / 100})`;
    track.setAttribute("aria-valuenow", String(value));
  }

  function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async function shown(selector, mine) {
    for (let i = 0; i < 40; i++) {
      if (mine !== gen || !touring) return null;
      const el = document.querySelector(selector);
      if (el && !el.hidden && el.getClientRects().length) return el;
      await wait(50);
    }
    return mine === gen ? document.querySelector(selector) : null;
  }

  async function openFeed(name, mine) {
    if (mine !== gen) return false;
    press("#app-tab-feed");
    if (!await shown("#app-preview .reel-views", mine)) return false;
    if (mine !== gen) return false;
    press(`#app-preview [data-reel-view="${name}"]`);
    return true;
  }

  function scrollInside(el) {
    const scroller = el.closest(".trip-scroll, .prefs-body, .demo-screen, .reel-wishlist");
    if (!scroller) return;
    const delta = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 6;
    scroller.scrollBy({top: delta, behavior: reduce ? "auto" : "smooth"});
  }

  function clearArrow() {
    followEl = null;
    arrow.hidden = true;
  }

  function drawArrow(x1, y1, x2, y2, lane) {
    if (!followEl) return;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const size = 12;
    const c1x = Math.max(x1, lane);
    const c1y = y1 + Math.min(42, dy * 0.28);
    const c2x = lane;
    const c2y = y2 - Math.min(48, Math.max(16, dy * 0.22));
    const tip = Math.atan2(y2 - c2y, x2 - c2x);
    const ex = x2 - Math.cos(tip) * (size - 2);
    const ey = y2 - Math.sin(tip) * (size - 2);
    const spread = 0.46;
    const lx = x2 - Math.cos(tip - spread) * size;
    const ly = y2 - Math.sin(tip - spread) * size;
    const rx = x2 - Math.cos(tip + spread) * size;
    const ry = y2 - Math.sin(tip + spread) * size;
    shaft.setAttribute("d", `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
    head.setAttribute("d", `M ${x2.toFixed(1)} ${y2.toFixed(1)} L ${lx.toFixed(1)} ${ly.toFixed(1)} L ${rx.toFixed(1)} ${ry.toFixed(1)} Z`);
    tail.setAttribute("cx", x1.toFixed(1));
    tail.setAttribute("cy", y1.toFixed(1));
    arrow.hidden = false;
  }

  // The tail sits at the end of the sentence. The head lands on the thing this step is about.
  function moveArrow(el) {
    if (el !== followEl) return;
    const host = section.getBoundingClientRect();
    const sentence = line.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const phone = (el.closest(".tb-phone") || frame).getBoundingClientRect();
    const top = Math.max(box.top, phone.top + 6);
    const bottom = Math.min(box.bottom, phone.bottom - 6);
    const left = Math.max(box.left, phone.left + 8);
    const right = Math.min(box.right, phone.right - 8);
    if (right - left < 8 || bottom - top < 8) { arrow.hidden = true; return; }
    const into = Math.min(34, Math.max(12, (bottom - top) * 0.3));
    const x1 = Math.min(sentence.right - host.left + 6, host.width - 14);
    const y1 = sentence.bottom - host.top - 1;
    const x2 = (left + right) / 2 - host.left;
    const y2 = top + into - host.top;
    if (y2 - y1 < 28) { arrow.hidden = true; return; }
    const lane = Math.min(host.width - 12, phone.right - host.left - 22);
    drawArrow(x1, y1, x2, y2, lane);
  }

  function follow(el) {
    followEl = el || null;
    if (!followEl) { arrow.hidden = true; return; }
    if (followOn) return;
    followOn = true;
    const tick = () => {
      if (!followEl) { arrow.hidden = true; followOn = false; return; }
      moveArrow(followEl);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const slides = [
    {
      text: "You mark the days you could get away. Wilder lines them up with your friends.",
      async show() {
        press("#app-tab-calendar");
        return document.querySelector("[data-cal-grid]");
      },
    },
    {
      text: "9–11 July works for you, Ana and Lea.",
      async show() {
        document.querySelector("[data-demo-calendar]")?.dispatchEvent(
          new CustomEvent("wilder:guide-mark", {detail: {days: [9, 10, 11]}}));
        const matched = document.querySelector('.demo-result[data-state="match"]');
        if (matched && !matched.hidden) scrollInside(matched);
        return matched && !matched.hidden ? matched : document.querySelector("[data-cal-grid]");
      },
    },
    {
      text: "Preferences are the trips you’d like, the people you’d go with, and what you can spend.",
      async show() {
        press("#app-tab-prefs");
        return document.querySelector("#app-preview .prefs-kinds");
      },
    },
    {
      text: "Wilder then proposes the people and the dates. A destination comes later.",
      async show(mine) {
        window.wilderProposals?.restart();
        if (!await openFeed("proposals", mine)) return null;
        return await shown("#app-preview .prop-card", mine)
          || document.querySelector("#app-preview .reel-proposals");
      },
    },
    {
      text: "Reels are short looks at a place, or a way of travelling.",
      async show(mine) {
        if (!await openFeed("reels", mine)) return null;
        return document.querySelector("#app-preview [data-reel-view='reels']");
      },
    },
    {
      text: "Save one and it stays on your wishlist.",
      async show(mine) {
        const save = document.querySelector("#app-preview [data-reel-save]");
        if (save?.getAttribute("aria-pressed") !== "true") press(save);
        if (!await openFeed("wishlist", mine)) return null;
        return document.querySelector("#app-preview [data-reel-saved-items] button")
          || document.querySelector("#app-preview .reel-wishlist");
      },
    },
  ];

  for (const stage of STAGES) {
    slides.push({
      text: STAGE_LINES[stage],
      async show() {
        press("#app-tab-trips");
        window.wilderTripsDemo?.showPlanning(true);
        narrowed = true;
        const card = document.querySelector(`#app-screen-trips .trip-card[data-stage="${stage}"]`);
        if (card) scrollInside(card);
        return card;
      },
    });
  }

  slides.push({
    text: "That’s the core idea. You can explore the whole app.",
    async show() {
      if (narrowed) {
        narrowed = false;
        window.wilderTripsDemo?.showPlanning(false);
      }
      return null;
    },
  });

  async function showSlide(i) {
    const mine = ++gen;
    const slide = slides[i];
    index = i;
    say(slide.text);
    progress((i + 1) / slides.length);
    next.textContent = i === slides.length - 1 ? "Done" : "Next";
    clearArrow();
    const el = await slide.show(mine);
    if (mine !== gen || !touring) return;
    follow(el);
  }

  function finish() {
    touring = false;
    clearArrow();
    caption.hidden = true;
    note.hidden = false;
    again.hidden = false;
    if (narrowed) {
      narrowed = false;
      window.wilderTripsDemo?.showPlanning(false);
    }
  }

  function stop() {
    gen++;
    finish();
  }

  function start() {
    touring = true;
    note.hidden = true;
    again.hidden = true;
    caption.hidden = false;
    showSlide(0);
  }

  function begin() {
    if (begun) return;
    begun = true;
    start();
  }

  next.addEventListener("click", () => {
    if (!touring) return;
    if (index >= slides.length - 1) { stop(); return; }
    showSlide(index + 1);
  });
  caption.querySelector(".hg-end").addEventListener("click", stop);
  again.addEventListener("click", start);

  const box = frame.getBoundingClientRect();
  const viewH = window.innerHeight || 800;
  const onScreen = box.height > 0 && box.top < viewH * 0.75 && box.bottom > viewH * 0.2;
  if (onScreen) begin();
  else {
    const watch = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      watch.disconnect();
      begin();
    }, { threshold: 0.55 });
    watch.observe(frame);
  }
})();
