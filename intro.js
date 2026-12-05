// The opening is one animation, told by scrolling:
//   1. On load the page is empty paper and the Scroll cue (Ignacio, 5 Dec 2026: the lines appear after you
//      start scrolling, not before). The first scroll starts Wilder's own opening (Wilder Style,
//      opening/opening.js, chosen 10 Nov 2026) from its first frame: the threads arrive from the edges.
//   2. The first part of the scroll is a prelude (Ignacio, 5 Dec 2026: let the threads move about more
//      before they make the W): the four threads drift in from the edges and weave around the screen,
//      each on its own path, then shoot up off the top. Then the opening plays forward: the threads drop
//      in, weave side by side, write the W and swell into the pink logo.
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
  const FIRST = 140; // the opening's first frames are empty paper; start where its threads arrive
  // The prelude takes the first PRE of the pinned scroll; the opening plays over the rest.
  const PRE = 0.34;
  const prelude = makePrelude(intro.querySelector(".intro-stage"));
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
    mark.style.opacity = still.matches ? "1" : String(span(PRE, PRE + 0.01, p));
    prelude.draw(still.matches ? 1 : span(0, PRE, p));
    const o = still.matches ? 1 : span(PRE, 1, p);
    // The camera follows the threads down: at the top the view is on the arriving threads (high on
    // the opening's screen), and it tilts down onto the W as they write it (190 phone units).
    mark.style.setProperty("--tilt", (190 * innerWidth / 390 * (1 - ease(span(0, 0.7, o)))).toFixed(1) + "px");
    if (opening && !still.matches && rect.bottom > 0 && rect.top < innerHeight) {
      const ms = Math.round(FIRST + (opening.duration - FIRST) * ease(span(0, 0.82, o)));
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
    if (cue) cue.style.opacity = String(1 - span(0, 0.04, p));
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

  // The prelude: four threads on their own wandering paths, a pure function of the scroll, so scrolling
  // back retraces them exactly. Each path enters from off-screen, loops around the screen, and leaves
  // through the top. A thread is drawn as the last stretch of its path behind its tip.
  function makePrelude(stage) {
    const cv = document.createElement("canvas");
    cv.className = "intro-prelude";
    cv.setAttribute("aria-hidden", "true");
    stage.prepend(cv);
    const g = cv.getContext("2d");
    const COLORS = ["#648DE2", "#F59A6B", "#6BC4C0", "#C8A52E"];
    // Where each enters (x, y as shares of the screen), and the shape of its wandering.
    const P = [
      { in: [-0.12, 0.30], cx: 0.36, cy: 0.46, ax: 0.26, ay: 0.24, fx: 0.83, fy: 1.31, ph: 0.4, ps: 1.9 },
      { in: [1.12, 0.22], cx: 0.62, cy: 0.42, ax: 0.27, ay: 0.22, fx: 0.71, fy: 1.17, ph: 2.6, ps: 0.3 },
      { in: [0.20, 1.12], cx: 0.44, cy: 0.58, ax: 0.30, ay: 0.20, fx: 0.94, fy: 1.42, ph: 4.1, ps: 3.2 },
      { in: [1.10, 0.86], cx: 0.58, cy: 0.56, ax: 0.24, ay: 0.25, fx: 0.77, fy: 1.23, ph: 5.3, ps: 4.6 },
    ];
    const EXIT = 6.8, LEAVE = 1.0, TRAIL = 2.4, S = EXIT + LEAVE + TRAIL, STEPS = 90;
    const ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
    function wander(q, s) {
      return [q.cx + q.ax * Math.sin(q.fx * s + q.ph), q.cy + q.ay * Math.sin(q.fy * s + q.ps)];
    }
    function at(q, s) {
      const w = wander(q, s);
      const enter = ease(Math.min(1, Math.max(0, s / 1.6)));
      let x = mix(q.in[0], w[0], enter), y = mix(q.in[1], w[1], enter);
      const leave = ease(Math.min(1, Math.max(0, (s - EXIT) / LEAVE)));
      const top = wander(q, EXIT);
      return [mix(x, top[0], leave), mix(y, -0.25, leave)];
    }
    let W = 0, H = 0, last = -1, idle = 0, raf = 0, q0 = 0;
    function size() {
      const r = stage.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      if (r.width === W && r.height === H) return;
      W = r.width; H = r.height;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      g.setTransform(d, 0, 0, d, 0, 0);
    }
    function paint(q) {
      size();
      g.clearRect(0, 0, W, H);
      if (q <= 0 || q >= 1) return;
      // A slow breath while the reader rests, so the threads never stand dead still.
      const s = q * S + 0.12 * Math.sin(idle);
      const pen = Math.max(2.6, Math.min(5, W * 0.0034));
      g.lineCap = g.lineJoin = "round";
      g.lineWidth = pen;
      P.forEach((p, k) => {
        const from = Math.max(0, s - TRAIL);
        g.beginPath();
        for (let i = 0; i <= STEPS; i++) {
          const [x, y] = at(p, mix(from, s, i / STEPS));
          i ? g.lineTo(x * W, y * H) : g.moveTo(x * W, y * H);
        }
        g.strokeStyle = COLORS[k];
        g.stroke();
      });
    }
    function tick(now) {
      raf = 0;
      idle = now / 1400;
      paint(q0);
      if (q0 > 0 && q0 < 1 && !still.matches) raf = requestAnimationFrame(tick);
    }
    return {
      draw(q) {
        q0 = q;
        if (q !== last) { last = q; paint(q); }
        if (!raf && q > 0 && q < 1 && !still.matches) raf = requestAnimationFrame(tick);
      },
    };
  }
})();
