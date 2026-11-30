// The opening before the film: a big Wilder W, then "Trips, friends, hassle", then the story.
// On load, Wilder's own opening plays (opening/opening.js, chosen 10 Nov 2026): four friends' lines
// write the W side by side and swell into the pink N1 logo, and "Wilder" fades up under it. Scrolling through the tall #intro section then drives three moves, by how far
// through it you are (0 = top, 1 = the film starts):
//   0.02-0.30  the opening plays backwards: the W un-writes and the four friends' lines leave through
//              the edges they came in from (threads.js then brings them back as the live threads);
//   0.30-0.62  the headline rises in, very large;
//   0.50-0.70  the pink line strikes through "hassle";
//   0.86-1.00  the headline fades as the film's first scene comes up.
(() => {
  const intro = document.getElementById("intro");
  if (!intro) return;
  const mark = intro.querySelector(".intro-mark"), head = intro.querySelector(".intro-head"), cue = intro.querySelector(".intro-cue");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const W = window.WilderOpening;
  if (W) { mark.style.position = "absolute"; }
  // Play the opening once on load; scrolling then scrubs it backwards (renderAt draws any moment).
  const start = () => { if (!ready) return setTimeout(start, 50); if (still.matches) W.renderAt(W.duration + 600); else W.play(); setTimeout(() => { played = true; draw(); }, W.duration + 80); };
  if (W) setTimeout(start, 250);
  const clamp = v => Math.min(1, Math.max(0, v));
  const span = (a, b, v) => clamp((v - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  let frame = 0, ready = false, played = false, lastMs = -1;
  if (W) W.mount(mark, { word: false, maxDpr: 1.5 }).then(() => { ready = true; });
  function draw() {
    frame = 0;
    const travel = intro.offsetHeight - innerHeight;
    const p = still.matches ? 0.65 : clamp(-intro.getBoundingClientRect().top / Math.max(1, travel));
    if (W && ready && played && !still.matches) {
      const ms = Math.round(W.duration * (1 - ease(span(0.02, 0.3, p))));
      if (ms !== lastMs) { W.renderAt(ms); lastMs = ms; }
    }
    const rise = ease(span(0.30, 0.62, p));
    head.style.opacity = String(rise * (1 - span(0.86, 1, p)));
    head.style.transform = `translateY(${(1 - rise) * 8}vh) scale(${0.92 + 0.08 * rise})`;
    head.style.setProperty("--strike", String(ease(span(0.5, 0.7, p))));
    cue.style.opacity = String(1 - span(0, 0.06, p));
  }
  const ask = () => { if (!frame) frame = requestAnimationFrame(draw); };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  still.addEventListener("change", ask);
  draw();
})();
