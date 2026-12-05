// Home › How it works: mark each step "in" once it is on screen, so its photograph and words build themselves.
(() => {
  const root = document.querySelector(".hiw");
  if (!root || !("IntersectionObserver" in window)) return;
  root.classList.add("js");
  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }, { threshold: 0.25 });
  root.querySelectorAll(".hiw-step").forEach(step => io.observe(step));
})();
