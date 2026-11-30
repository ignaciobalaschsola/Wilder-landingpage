// The opening before the film: a big Wilder W, then "Trips, friends, hassle", then the story.
// On load, Wilder's own opening plays (opening/opening.js, chosen 10 Nov 2026): four friends' lines
// write the W side by side and swell into the pink N1 logo, and "Wilder" fades up under it. Scrolling through the tall #intro section then drives three moves, by how far
// through it you are (0 = top, 1 = the film starts):
//   0.00-0.42  the W grows until you fly through the notch in its middle;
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
  if (W) W.mount(mark, { word: false, maxDpr: 1.5 }).then(() => {
    if (still.matches) W.renderAt(W.duration + 600);   // no motion: show the finished logo
    else setTimeout(() => W.play(), 250);
  });
  const clamp = v => Math.min(1, Math.max(0, v));
  const span = (a, b, v) => clamp((v - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  let frame = 0;
  function draw() {
    frame = 0;
    const travel = intro.offsetHeight - innerHeight;
    const p = still.matches ? 0.65 : clamp(-intro.getBoundingClientRect().top / Math.max(1, travel));
    const zoom = span(0, 0.42, p);
    mark.style.transform = `scale(${1 + Math.pow(zoom, 3) * 46})`;
    mark.style.opacity = String(1 - span(0.32, 0.42, p));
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
