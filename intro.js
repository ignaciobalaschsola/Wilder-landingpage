// The opening is one animation, told by scrolling:
//   1. On load the four friends' threads are arriving from the edges of the screen: this is Wilder's
//      own opening (Wilder Style, opening/opening.js, chosen 10 Nov 2026) held at an early frame, and
//      it creeps back and forth a little so the threads look alive while waiting.
//   2. Scrolling through #intro (which stays pinned) plays that opening forward: the threads weave
//      side by side, write the W and swell into the pink logo.
//   3. The W comes apart: it fades into four coloured bands that thin into threads and slide out of the
//      W's right end, like yarn being pulled (threads.js), and walk on down the page.
//   4. The tagline "Trips, friends, hassle" rises in as it reaches the middle of the screen and the
//      line strikes through "hassle". It then stays as it is.
(() => {
  const intro = document.getElementById("intro");
  if (!intro) return;
  const mark = intro.querySelector(".intro-mark"), cue = intro.querySelector(".intro-cue");
  const tag = document.querySelector(".tagline-block"), head = tag && tag.querySelector(".intro-head");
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
      const ms = p >= 1 ? W.duration : Math.round(FIRST - BREATHE + alive + (W.duration - FIRST + BREATHE) * ease(span(0, 0.55, p)));
      if (ms !== lastMs && intro.getBoundingClientRect().bottom > 0) { W.renderAt(ms); lastMs = ms; }
    }
    // The camera follows the threads down: at the top the view is on the arriving threads (high on
    // the opening's screen), and it tilts down onto the W as they write it (190 phone units).
    mark.style.setProperty("--tilt", (190 * innerWidth / 390 * (1 - ease(span(0, 0.45, p)))).toFixed(1) + "px");
    // Then the pink W comes apart into the four threads again (threads.js draws them): it fades as they appear.
    mark.style.opacity = String(1 - span(0.6, 0.68, p));
    if (cue) cue.style.opacity = String(1 - span(0, 0.06, p));
    if (head) {
      const r = tag.getBoundingClientRect(), mid = r.top + r.height / 2, H = innerHeight;
      const q = still.matches ? 1 : clamp((H - mid) / (H * 0.5));   // 0 = its middle at the bottom, 1 = mid-screen
      const rise = ease(span(0, 0.7, q));
      head.style.opacity = String(rise);
      head.style.transform = `translateY(${(1 - rise) * 6}vh)`;
      head.style.setProperty("--strike", String(ease(span(0.65, 1, q))));
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
