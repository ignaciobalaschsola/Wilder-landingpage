// The opening is one animation, told by scrolling:
//   1. On load the page is empty paper and the Scroll cue (Ignacio, 5 Dec 2026: the lines appear after you
//      start scrolling, not before). The first scroll starts Wilder's own opening (Wilder Style,
//      opening/opening.js, chosen 10 Nov 2026) from its first frame: the threads arrive from the edges.
//   2. Scrolling through #intro (which stays pinned) plays that opening forward: the threads weave
//      side by side, write the W and swell into the pink logo.
//   3. Only once the finished W is fully off the top of the screen do its four cords fall back in from the top edge, past the wordmark and the tagline.
//      threads.js connects them to each room, the film's chapter rail and the mission artwork.
(() => {
  const intro = document.getElementById("intro");
  if (!intro) return;
  const mark = intro.querySelector(".intro-mark"), cue = intro.querySelector(".intro-cue");
  const tag = document.querySelector(".tagline-block"), head = tag && tag.querySelector(".intro-head");
  const brand = document.querySelector(".brand-block");
  const letters = brand ? [...brand.querySelectorAll(".brand-word span")] : [], line = brand && brand.querySelector(".brand-line");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = v => Math.min(1, Math.max(0, v));
  const span = (a, b, v) => clamp((v - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const FIRST = 0;
  let opening, loading = false, lastMs = -1, raf = 0;
  const nearby = new Set();
  function schedule() {
    if (!raf && nearby.size) raf = requestAnimationFrame(frame);
  }
  async function loadOpening() {
    if (loading || still.matches || !nearby.has(intro)) return;
    loading = true;
    try {
      if (!window.WilderOpening) {
        await Promise.all([import("./opening/assets.js"), import("./opening/timing.js")]);
        await import("./opening/opening.js?v=14e2d9b71");
      }
      window.WilderOpeningAssets.colors.paper = "#F6F2EA";
      await window.WilderOpening.mount(mark, { word: false, viewport: intro.querySelector(".intro-stage") });
      opening = window.WilderOpening;
      mark.classList.add("intro-ready");
      schedule();
    } catch {
      // The static Wilder mark also works when WebGL is unavailable.
      mark.replaceChildren();
    } finally {
      mark.style.removeProperty("position");
    }
  }
  function frame() {
    raf = 0;
    const rect = intro.getBoundingClientRect();
    const p = still.matches ? 1 : clamp(-rect.top / Math.max(1, rect.height - innerHeight));
    window.wilderWritten = p;
    // Nothing is drawn until the visitor has scrolled; then the threads fade in over the first few pixels.
    mark.style.opacity = still.matches ? "1" : String(span(0, 0.015, p));
    // The camera follows the threads down: at the top the view is on the arriving threads (high on
    // the opening's screen), and it tilts down onto the W as they write it (190 phone units).
    mark.style.setProperty("--tilt", (190 * innerWidth / 390 * (1 - ease(span(0, 0.7, p)))).toFixed(1) + "px");
    if (opening && !still.matches && rect.bottom > 0 && rect.top < innerHeight) {
      const ms = Math.round(FIRST + (opening.duration - FIRST) * ease(span(0, 0.82, p)));
      if (ms !== lastMs) { opening.renderAt(ms); lastMs = ms; }
    }
    if (opening && lastMs >= 0 && !nearby.has(intro)) { opening.suspend(); lastMs = -1; }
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
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) nearby.add(entry.target);
      else nearby.delete(entry.target);
    }
    loadOpening();
    schedule();
  }, { rootMargin: "240px 0px" });
  [intro, brand, tag].filter(Boolean).forEach(el => observer.observe(el));
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  window.WilderPaper.watchDensity(() => { lastMs = -1; schedule(); });
  still.addEventListener("change", () => { loadOpening(); schedule(); });
})();
