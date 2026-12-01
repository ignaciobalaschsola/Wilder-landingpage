// A brief swell moves the painted reflections while the shore and the phone stay still.
(() => {
  const panel = document.getElementById("app-preview");
  const water = panel?.querySelector(".harbour-water");
  if (!water?.animate) return;

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let swell;

  function settle() {
    swell?.cancel();
  }
  function ripple() {
    if (!visible || motion.matches || document.hidden) { settle(); return; }
    if (swell?.playState === "running") return;
    swell = water.animate([
      { opacity: 0, transform: "translate(0, 0)" },
      { opacity: .8, transform: "translate(2px, .7px)", offset: .36 },
      { opacity: .6, transform: "translate(-1px, .4px)", offset: .72 },
      { opacity: 0, transform: "translate(0, 0)" }
    ], { duration: 4600, easing: "ease-in-out" });
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    ripple();
  }).observe(panel);
  panel.addEventListener("scroll", ripple, { capture: true, passive: true });
  panel.addEventListener("click", event => {
    if (event.target.closest("[data-reel-play]")) settle();
    else ripple();
  });
  document.addEventListener("visibilitychange", ripple);
  motion.addEventListener("change", ripple);
})();
