// The four live threads: the four friends' lines from Wilder's opening, living on the page.
//
// After the W un-writes itself (intro.js plays the opening backwards as you scroll), each friend's
// line comes back in from the edge it first arrived from (blue from the right, orange and teal from
// the top, gold from the left) and walks down the page beside the story. Each thread has:
//   - a head: a small dot that follows a target point with its own spring (blue quick, gold lazy),
//     sways, bobs and breathes, so it never sits perfectly still;
//   - a trail: the path the head has drawn on the page so far, kept in page coordinates, so it
//     scrolls away like ink left behind. It only grows when the head moves down; scrolling back up
//     rolls it back. The trail ripples very slightly so the line itself feels alive.
// The threads act out the film (window.wilderStep, set by film/landing.js): apart while each friend
// marks their own days, touching when Wilder finds the window, travelling as a group once the trip
// forms, braided together once it is booked and they are on the trip. At the page's end they join.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const COLORS = ["#648DE2", "#F59A6B", "#6BC4C0", "#C8A52E"]; // the opening's four friends
  // Personalities: spring stiffness, damping, sway speed and size, where on the screen the head rides.
  const SOUL = [
    { k: 70, c: 11, sway: 1.15, amp: 6, ride: 0.56 },
    { k: 48, c: 9, sway: 0.85, amp: 8, ride: 0.6 },
    { k: 40, c: 8.5, sway: 1.0, amp: 5, ride: 0.58 },
    { k: 26, c: 7, sway: 0.7, amp: 9, ride: 0.63 },
  ];
  const canvas = document.createElement("canvas");
  canvas.className = "threads";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const g = canvas.getContext("2d");
  const intro = document.getElementById("intro");
  let W = 0, H = 0, dpr = 1;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
  }
  size();
  addEventListener("resize", size);

  const threads = SOUL.map((s, i) => ({ ...s, i, color: COLORS[i], x: 0, y: 0, vx: 0, vy: 0, trail: [], born: false, ph: i * 1.7 }));
  const gutter = () => Math.min(80, Math.max(22, W * 0.04));
  const introEnd = () => intro ? intro.offsetTop + intro.offsetHeight - H : 0;
  // Where each friend's line left the screen when the W un-wrote (the opening's arrival edges).
  function entry(i) {
    return [[W + 24, H * 0.18], [W * 0.5, -24], [W * 0.1, -24], [-24, H * 0.14]][i];
  }
  // How far apart the four lanes are (1 = apart, 0 = one line), from the film's step.
  function spacing() {
    const step = window.wilderStep || 0;
    const press = document.getElementById("wilder-press");
    const filmEnd = press ? press.offsetTop + press.querySelector(".wp-track").offsetHeight : 0;
    const pageEnd = document.documentElement.scrollHeight - H;
    if (scrollY > filmEnd) return scrollY > pageEnd - H * 0.8 ? Math.max(0, (pageEnd - scrollY) / (H * 0.8)) : 0.85;
    if (step === 0 || step === 1) return 1;
    if (step === 2) return 0.12;
    if (step <= 4) return 0.75;
    if (step <= 11) return 0.42;
    return 0.1;
  }
  let lanes = 1, baseX = 80, gap = 15;
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = now / 1000;
    const alive = scrollY > (intro ? intro.offsetTop + (intro.offsetHeight - H) * 0.17 : 0);
    lanes += (spacing() - lanes) * Math.min(1, dt * 2.2);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    // Before the film they walk further in and wider apart; in the film they keep to the margin.
    const press = document.getElementById("wilder-press");
    const inFilm = press ? scrollY > press.offsetTop - H * 0.4 : true;
    baseX += ((inFilm ? gutter() * 0.5 : Math.max(60, W * 0.09)) - baseX) * Math.min(1, dt * 1.5);
    gap += ((inFilm ? 8 : 15) - gap) * Math.min(1, dt * 1.5);
    const base = baseX;
    for (const th of threads) {
      if (!alive) { if (scrollY < introEnd() * 0.2) { th.born = false; th.trail.length = 0; } if (!th.born) continue; }
      if (!th.born) {
        const [ex, ey] = scrollY > introEnd() ? [base, H * th.ride] : entry(th.i);
        th.x = ex; th.y = scrollY + ey; th.vx = th.vy = 0; th.born = true; th.trail = [[th.x, th.y]];
      }
      // Target: the thread's lane in the left margin, swaying; braided around each other when close.
      const lane = (th.i - 1.5) * gap * lanes;
      const braid = (1 - lanes) * 4.5 * Math.sin(t * 1.6 + th.i * Math.PI / 2);
      const sway = th.amp * (Math.sin(t * th.sway + th.ph) + 0.45 * Math.sin(t * th.sway * 2.3 + th.ph * 2)) * (0.4 + 0.6 * lanes);
      const tx = base + lane + braid + sway;
      const ty = scrollY + H * th.ride + 7 * Math.sin(t * th.sway * 1.3 + th.ph);
      th.vx += (th.k * (tx - th.x) - th.c * th.vx) * dt;
      th.vy += (th.k * (ty - th.y) - th.c * th.vy) * dt;
      th.x += th.vx * dt; th.y += th.vy * dt;
      // Trail: grows only as the head moves down the page; rolls back when it moves up.
      const tr = th.trail;
      while (tr.length > 1 && tr[tr.length - 1][1] > th.y + 1) tr.pop();
      if (th.y - tr[tr.length - 1][1] > 3) tr.push([th.x, th.y]);
      if (tr.length > 6000) tr.splice(0, tr.length - 6000);
      // Draw the visible part of the trail, rippling a little, then the living tip to the head.
      g.strokeStyle = th.color; g.lineCap = "round"; g.lineJoin = "round";
      g.lineWidth = 2.9 + 0.45 * Math.sin(t * 1.7 + th.ph);
      g.beginPath();
      let started = false;
      for (let j = 0; j < tr.length; j++) {
        const y = tr[j][1] - scrollY;
        if (y < -40) continue;
        const ripple = 1.6 * Math.sin(tr[j][1] * 0.018 - t * 2 + th.ph);
        if (!started) { g.moveTo(tr[j][0] + ripple, y); started = true; } else g.lineTo(tr[j][0] + ripple, y);
      }
      if (!started) g.moveTo(th.x, th.y - scrollY);
      g.lineTo(th.x, th.y - scrollY);
      g.stroke();
      g.fillStyle = th.color;
      g.beginPath(); g.arc(th.x, th.y - scrollY, 4.6 + 0.7 * Math.sin(t * 2.4 + th.ph), 0, Math.PI * 2); g.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
