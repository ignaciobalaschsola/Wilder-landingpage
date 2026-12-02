// The Home guide: one tap on the sample phone, then a short tour of how Wilder works.
// Calendar → Preferences → Feed › Proposals → a look at Reels and the wishlist → Trips › Planning,
// one trip at each stage. Example: press "Show me how it works" and the phone marks 9–11 July,
// the days Ana and Lea can also make, then walks on by itself. Any tap inside the phone hands it back.
(() => {
  const preview = document.querySelector("#app-preview");
  const frame = document.querySelector("#how .app-frame");
  const intro = document.querySelector("#app-preview .preview-intro");
  const note = document.querySelector("#app-preview .mockup-note");
  if (!preview || !frame || !intro || !note) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STAGES = ["Who & when", "Brief", "Questions", "Offers", "Vote", "Pay"];

  const invite = document.createElement("div");
  invite.className = "hg-invite";
  invite.innerHTML = `
    <button type="button" class="hg-start">
      <i aria-hidden="true"></i>
      <span>Show me how it works</span>
    </button>
    <button type="button" class="hg-look">I’ll look myself</button>`;
  frame.append(invite);

  const caption = document.createElement("div");
  caption.className = "home-guide";
  caption.hidden = true;
  caption.innerHTML = `
    <p class="hg-line" role="status"></p>
    <div class="hg-track" role="progressbar" aria-label="How far through the tour" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
    <div class="hg-actions">
      <button type="button" class="hg-play" aria-label="Pause the tour"><i aria-hidden="true"></i><span></span></button>
      <button type="button" class="hg-look">I’ll look myself</button>
    </div>`;
  intro.append(caption);

  const again = document.createElement("button");
  again.type = "button";
  again.className = "hg-again";
  again.hidden = true;
  again.textContent = "Show me again";
  intro.append(again);

  const ring = document.createElement("div");
  ring.className = "hg-ring";
  ring.hidden = true;
  ring.setAttribute("aria-hidden", "true");
  preview.append(ring);

  const line = caption.querySelector(".hg-line");
  const track = caption.querySelector(".hg-track");
  const fill = track.firstElementChild;
  const play = caption.querySelector(".hg-play");
  const playWord = play.querySelector("span");

  let run = 0;
  let touring = false;
  let paused = false;
  let driving = false;
  let release = null;
  let token = null;
  let synthetic = 0;
  let stepLine = "";
  let narrowed = false;
  let followEl = null;
  let followOn = false;

  function press(target) {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (!el) return null;
    synthetic++;
    el.click();
    synthetic--;
    return el;
  }

  function say(text) {
    stepLine = text;
    if (!touring || driving) return;
    line.textContent = text;
  }

  function progress(fraction) {
    const value = Math.round(Math.min(1, Math.max(0, fraction)) * 100);
    fill.style.transform = `scaleX(${value / 100})`;
    track.setAttribute("aria-valuenow", String(value));
  }

  function paintPlay() {
    const running = touring && !paused && !reduce;
    caption.classList.toggle("hg-on", running);
    playWord.textContent = reduce ? "Next" : "";
    play.setAttribute("aria-label", reduce ? "Next step" : paused ? "Continue the tour" : "Pause the tour");
  }

  function makeToken() {
    let cut = false;
    const waits = new Set();
    return {
      get cut() { return cut; },
      stop() { cut = true; for (const end of waits) end(); waits.clear(); },
      wait(ms) {
        if (cut) return Promise.resolve("cut");
        return new Promise(resolve => {
          const timer = setTimeout(() => { waits.delete(end); resolve("ok"); }, ms);
          function end() { clearTimeout(timer); resolve("cut"); }
          waits.add(end);
        });
      }
    };
  }

  // True while this tour is still the one on screen. A skip or a new run makes it false.
  async function beat(ms) {
    const why = await hold(ms);
    return why !== "cut" && touring;
  }

  function hold(ms) {
    if (reduce) return waitForNext();
    let left = ms;
    const step = () => {
      if (!token || token.cut) return Promise.resolve("cut");
      if (paused) return new Promise(resolve => { release = () => resolve("pause"); }).then(step);
      const slice = Math.min(80, left);
      return token.wait(slice).then(why => {
        if (why === "cut") return "cut";
        left -= slice;
        return left > 0 ? step() : "ok";
      });
    };
    return step();
  }

  function waitForNext() {
    if (!token || token.cut) return Promise.resolve("cut");
    return new Promise(resolve => {
      release = () => resolve(token.cut ? "cut" : "ok");
    });
  }

  function moveRing(el) {
    const host = preview.getBoundingClientRect();
    const phone = el.closest(".tb-phone") || frame;
    const box = el.getBoundingClientRect();
    const limit = phone.getBoundingClientRect();
    const top = Math.max(box.top, limit.top);
    const left = Math.max(box.left, limit.left);
    const right = Math.min(box.right, limit.right);
    const bottom = Math.min(box.bottom, limit.bottom);
    if (right - left < 10 || bottom - top < 10) { ring.hidden = true; return; }
    const pad = 5;
    ring.hidden = false;
    ring.style.left = (left - host.left - pad) + "px";
    ring.style.top = (top - host.top - pad) + "px";
    ring.style.width = (right - left + pad * 2) + "px";
    ring.style.height = (bottom - top + pad * 2) + "px";
  }

  function follow(el) {
    if (!touring) return;
    followEl = el || null;
    if (!followEl) { ring.hidden = true; return; }
    if (followOn) return;
    followOn = true;
    const tick = () => {
      if (!followEl) { ring.hidden = true; followOn = false; return; }
      moveRing(followEl);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function clearRing() { followEl = null; }

  function scrollInside(el) {
    const scroller = el.closest(".trip-scroll, .prefs-body, .demo-screen, .reel-wishlist");
    if (!scroller) return;
    const delta = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 6;
    scroller.scrollBy({top: delta, behavior: reduce ? "auto" : "smooth"});
  }

  async function shown(selector) {
    for (let i = 0; i < 40; i++) {
      const el = document.querySelector(selector);
      if (el && !el.hidden && el.getClientRects().length) return el;
      if (!token || (await token.wait(50)) === "cut") return null;
    }
    return document.querySelector(selector);
  }

  async function openFeed(name, sentence) {
    press("#app-tab-feed");
    if (sentence) say(sentence);
    if (!await shown("#app-preview .reel-views")) return false;
    press(`#app-preview [data-reel-view="${name}"]`);
    return true;
  }

  async function calendar() {
    press("#app-tab-calendar");
    say("You mark the days you could get away. Wilder lines them up with your friends.");
    follow(document.querySelector("[data-cal-grid]"));
    if (!await beat(1600)) return;
    document.querySelector("[data-demo-calendar]")?.dispatchEvent(
      new CustomEvent("wilder:guide-mark", {detail: {days: [9, 10, 11]}}));
    if (!token || (await token.wait(reduce ? 0 : 350)) === "cut" || !touring) return;
    const matched = document.querySelector('.demo-result[data-state="match"]');
    if (matched && !matched.hidden) {
      say("9–11 July works for you, Ana and Lea.");
      scrollInside(matched);
      follow(matched);
    }
    await beat(2400);
  }

  async function preferences() {
    press("#app-tab-prefs");
    say("Preferences are the trips you’d like, the people you’d go with, and what you can spend.");
    follow(document.querySelector("#app-preview .prefs-kinds"));
    await beat(3800);
  }

  async function proposals() {
    window.wilderProposals?.restart();
    if (!await openFeed("proposals", "Wilder then proposes the people and the dates. A destination comes later.")) return;
    const card = await shown("#app-preview .prop-card");
    if (!touring) return;
    follow(card || document.querySelector("#app-preview .reel-proposals"));
    if (!await beat(1800)) return;
    const yes = document.querySelector("#app-preview .prop-yes");
    if (yes) follow(yes);
    if (!await beat(700)) return;
    press(yes);
    if (!token || (await token.wait(reduce ? 0 : 320)) === "cut" || !touring) return;
    const next = document.querySelector("#app-preview .prop-card");
    if (next) follow(next);
    await beat(1600);
  }

  async function reels() {
    if (!await openFeed("reels", "Reels are short looks at a place, or a way of travelling.")) return;
    follow(document.querySelector("#app-preview [data-reel-view='reels']"));
    const save = document.querySelector("#app-preview [data-reel-save]");
    if (save?.getAttribute("aria-pressed") !== "true") press(save);
    await beat(3000);
  }

  async function wishlist() {
    if (!await openFeed("wishlist", "Save one and it stays on your wishlist.")) return;
    follow(document.querySelector("#app-preview [data-reel-saved-items] button")
      || document.querySelector("#app-preview .reel-wishlist"));
    await beat(2800);
  }

  async function planning() {
    press("#app-tab-trips");
    window.wilderTripsDemo?.showPlanning(true);
    narrowed = true;
    say("In Planning, a trip can be at any stage. Open any of them.");
    const cards = STAGES.map(stage => document.querySelector(`#app-screen-trips .trip-card[data-stage="${stage}"]`)).filter(Boolean);
    if (reduce || cards.length < 2) {
      follow(document.querySelector("#app-screen-trips .trip-scroll") || cards[0]);
      await beat(4200);
      return;
    }
    for (const card of cards) {
      if (!touring || token?.cut) return;
      scrollInside(card);
      if (!token || (await token.wait(260)) === "cut" || !touring) return;
      follow(card);
      if (!await beat(1150)) return;
    }
  }

  async function ending() {
    clearRing();
    if (narrowed) {
      narrowed = false;
      window.wilderTripsDemo?.showPlanning(false);
    }
    say("That’s the core idea. You can explore the whole app.");
    await beat(4200);
  }

  const steps = [calendar, preferences, proposals, reels, wishlist, planning, ending];

  function finish() {
    touring = false;
    paused = false;
    driving = false;
    clearRing();
    caption.hidden = true;
    note.hidden = false;
    again.hidden = false;
    if (narrowed) {
      narrowed = false;
      window.wilderTripsDemo?.showPlanning(false);
    }
  }

  function stop() {
    run++;
    paused = false;
    driving = false;
    token?.stop();
    release?.();
    release = null;
    finish();
  }

  async function runTour() {
    const mine = ++run;
    touring = true;
    paused = false;
    driving = false;
    token?.stop();
    token = makeToken();
    invite.hidden = true;
    note.hidden = true;
    again.hidden = true;
    caption.hidden = false;
    paintPlay();
    for (let i = 0; i < steps.length; i++) {
      if (mine !== run || token.cut) return;
      progress((i + 1) / steps.length);
      await steps[i]();
    }
    if (mine === run && !token.cut) finish();
  }

  function resume() {
    if (!touring) return;
    paused = false;
    driving = false;
    line.textContent = stepLine;
    paintPlay();
    release?.();
    release = null;
  }

  function takeover() {
    if (!touring || driving) return;
    driving = true;
    paused = true;
    clearRing();
    line.textContent = "You’re driving. Press play to continue the tour.";
    paintPlay();
  }

  invite.querySelector(".hg-start").addEventListener("click", runTour);
  invite.querySelector(".hg-look").addEventListener("click", () => { invite.hidden = true; again.hidden = false; });
  caption.querySelector(".hg-look").addEventListener("click", stop);
  play.addEventListener("click", () => {
    if (!touring) return;
    if (reduce || paused) resume();
    else { paused = true; paintPlay(); }
  });
  again.addEventListener("click", runTour);
  frame.addEventListener("click", event => {
    if (synthetic || event.target.closest(".hg-invite, .home-guide")) return;
    if (!touring) {
      if (!invite.hidden) { invite.hidden = true; again.hidden = false; }
      return;
    }
    takeover();
  });
  paintPlay();
})();
