// The app's five tabs (index.html #how): the phones rise in one after another the first time the row
// comes into view (style.css .tabs-row.in).
(() => {
  const row = document.querySelector(".tabs-row");
  if (!row) return;
  if (!("IntersectionObserver" in window)) { row.classList.add("in"); return; }
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { row.classList.add("in"); io.disconnect(); } }, { threshold: 0.2 });
  io.observe(row);
})();
