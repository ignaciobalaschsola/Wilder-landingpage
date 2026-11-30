// The opening is one animation, told by scrolling:
//   1. On load the four friends' threads are arriving from the edges of the screen: this is Wilder's
//      own opening (Wilder Style, opening/opening.js, chosen 10 Nov 2026) held at an early frame, and
//      it creeps back and forth a little so the threads look alive while waiting.
//   2. Scrolling through #intro (which stays pinned) plays that opening forward: the threads weave
//      side by side, write the W and swell into the pink logo.
//   3. The W stays made. The pin ends and the W scrolls away upwards with the page.
//   4. "Wilder" and "A social network for travel" rise in, letter by letter, with no threads around.
//   5. The four threads come back down from the top of the screen (threads.js), as if they had left the
//      W, and the tagline "Trips, friends, hassle" rises in as it reaches the middle of the screen; the
//      line strikes through "hassle". It then stays as it is.
(() => {
  const intro = document.getElementById("intro");
  if (!intro) return;
  const mark = intro.querySelector(".intro-mark"), cue = intro.querySelector(".intro-cue");
  const tag = document.querySelector(".tagline-block"), head = tag && tag.querySelector(".intro-head");
  const brand = document.querySelector(".brand-block");
  const letters = brand ? [...brand.querySelectorAll(".brand-word span")] : [], line = brand && brand.querySelector(".brand-line");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const W = window.WilderOpening;
  const clamp = v => Math.min(1, Math.max(0, v));
  const span = (a, b, v) => clamp((v - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  // One paper colour for the whole page, so the opening has no edge.
  if (window.WilderOpeningAssets) window.WilderOpeningAssets.colors.paper = "#F2E5CF";
  // At 220 ms the four threads are on screen, curving in from the edges, before they meet.
  const FIRST = 250, BREATHE = 30;
  let ready = false, lastMs = -1;
  if (W) { mark.style.position = "absolute"; W.mount(mark, { word: false, maxDpr: 1.5 }).then(() => { ready = true; }); }
  const progress = () => still.matches ? 1 : clamp(-intro.getBoundingClientRect().top / Math.max(1, intro.offsetHeight - innerHeight));
  function frame(now) {
    const p = progress();
    window.wilderWritten = p;   // threads.js: 1 = the W is written
    if (W && ready) {
      // Waiting at the top, the threads creep in and out a little; scrolling then plays the rest.
      const alive = (1 - span(0, 0.04, p)) * BREATHE * (0.5 + 0.5 * Math.sin(now / 900));
      const ms = p >= 1 ? W.duration : Math.round(FIRST - BREATHE + alive + (W.duration - FIRST + BREATHE) * ease(span(0, 0.82, p)));
      if (ms !== lastMs && intro.getBoundingClientRect().bottom > 0) { W.renderAt(ms); lastMs = ms; }
    }
    // The camera follows the threads down: at the top the view is on the arriving threads (high on
    // the opening's screen), and it tilts down onto the W as they write it (190 phone units).
    mark.style.setProperty("--tilt", (190 * innerWidth / 390 * (1 - ease(span(0, 0.7, p)))).toFixed(1) + "px");
    // How far an element's middle has come up the screen: 0 at the bottom edge, 1 at mid-screen.
    const H = innerHeight, risen = el => { const r = el.getBoundingClientRect(); return still.matches ? 1 : clamp((H - (r.top + r.height / 2)) / (H * 0.5)); };
    if (brand) {
      // "Wilder" sets itself letter by letter, each one rising and settling; then the line under it.
      const q = risen(brand);
      letters.forEach((el, k) => {
        const a = ease(span(0.1 + k * 0.07, 0.45 + k * 0.07, q));
        el.style.opacity = String(a);
        el.style.transform = `translateY(${((1 - a) * 0.35).toFixed(3)}em)`;
      });
      const b = ease(span(0.6, 0.95, q));
      line.style.opacity = String(b);
      line.style.transform = `translateY(${((1 - b) * 14).toFixed(1)}px)`;
    }
    if (cue) cue.style.opacity = String(1 - span(0, 0.06, p));
    if (head) {
      const q = risen(tag);
      const rise = ease(span(0, 0.7, q));
      head.style.opacity = String(rise);
      head.style.transform = `translateY(${(1 - rise) * 6}vh)`;
      head.style.setProperty("--strike", String(ease(span(0.65, 1, q))));
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
