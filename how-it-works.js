// Home › How it works.
// 1. Mark each step "in" once it is on screen, so its photograph and words build themselves.
// 2. A step's photograph is img/photos/<shot>.jpg (H1–H6, see storyboard/shots.js). When the file exists it
//    replaces the grey frame; until then the frame names the shot. No code changes when a picture lands.
(() => {
  const root = document.querySelector(".hiw");
  if (!root) return;
  for (const step of root.querySelectorAll(".hiw-step[data-shot]")) {
    const fig = step.querySelector(".hiw-photo");
    const img = new Image();
    img.decoding = "async";
    img.alt = "";
    img.onload = () => { fig.classList.add("has-photo"); fig.prepend(img); };
    img.src = `img/photos/${step.dataset.shot}.jpg`;
  }
  if (!("IntersectionObserver" in window)) return;
  root.classList.add("js");
  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }, { threshold: 0.25 });
  root.querySelectorAll(".hiw-step").forEach(step => io.observe(step));
})();
