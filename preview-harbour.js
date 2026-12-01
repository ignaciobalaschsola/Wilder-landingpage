// The harbour shares the film's paper scenery. A swell plays as the visitor explores the phone.
(() => {
  const panel = document.getElementById("app-preview");
  const canvas = panel?.querySelector(".preview-harbour");
  if (!canvas || !window.drawWilderIsland) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const cycle = 4800;
  let visible = false;
  let elapsed = 0;
  let stopAt = 0;
  let previous = 0;
  let frame = 0;

  function paint() {
    window.drawWilderIsland(canvas, {place: "harbour", t: 1, pan: .5, harbourTime: elapsed * 2 * Math.PI / cycle});
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = previous = 0;
  }
  function tick(now) {
    if (now - previous >= 50) {
      elapsed += Math.min(now - previous, 75);
      previous = now;
      paint();
    }
    if (now < stopAt) frame = requestAnimationFrame(tick);
    else stop();
  }
  function wake() {
    if (!visible || motion.matches || document.hidden) { stop(); return; }
    stopAt = performance.now() + cycle;
    if (!frame) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  new ResizeObserver(paint).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  }).observe(panel);
  panel.addEventListener("scroll", wake, {capture: true, passive: true});
  panel.addEventListener("click", event => {
    if (event.target.closest("[data-reel-play]")) stop();
    else wake();
  });
  document.addEventListener("visibilitychange", wake);
  motion.addEventListener("change", wake);
})();
