// The four friends' threads after the W: the same four colours as Wilder's opening (intro.js).
//
// The W stays made and scrolls away; then "Wilder" and its line are seen alone. Once they have gone up
// the screen, the four threads come down again from the top of the window, so it reads as if they had
// left the W, and walk on down the page:
//   1. past the tagline "Trips, friends, hassle", on the right;
//   2. into the night scene (beds.js), where each thread ends in its own friend's phone;
//   3. into the storybook: when it pins and builds itself (window.wilderBuild, film/landing.js) they
//      walk into the scene and fade into it.
// Each thread is a spring-driven head that draws its trail behind it; scroll back up and the trail rolls
// back, and above "Wilder" the threads pull back up out of the window.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const COLORS = ["#648DE2", "#F59A6B", "#6BC4C0", "#C8A52E"]; // the opening's four friends
  const SOUL = [
    { k: 70, c: 11, sway: 1.15, amp: 6, ride: 0.56 },
    { k: 48, c: 9, sway: 0.85, amp: 8, ride: 0.6 },
    { k: 40, c: 8.5, sway: 1.0, amp: 5, ride: 0.58 },
    { k: 26, c: 7, sway: 0.7, amp: 9, ride: 0.63 },
  ];
  const brand = document.querySelector(".brand-block");
  const beds = document.querySelector(".beds");
  const press = document.getElementById("wilder-press");
  const canvas = document.createElement("canvas");
  canvas.className = "threads";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const g = canvas.getContext("2d");
  const clamp = v => Math.min(1, Math.max(0, v));
  const mix = (a, b, t) => a + (b - a) * t;

  let W = 0, H = 0, dpr = 1;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
  }
  const lineWidth = () => Math.max(2.5, Math.min(5, W / 390 * 1.15));
  const side = () => W * (W < 700 ? 0.95 : 0.93);   // clear of the tagline's words

  const threads = SOUL.map((sl, i) => ({ ...sl, i, x: 0, y: 0, vx: 0, vy: 0, trail: [], on: false, top: 0 }));
  let last = performance.now(), raf = 0, painted = false;
  function schedule() {
    if (!raf && (!still.matches || painted)) raf = requestAnimationFrame(frame);
  }
  function frame(now) {
    raf = 0;
    const out = brand ? brand.getBoundingClientRect().bottom < innerHeight * 0.4 : true;
    const build = window.wilderBuild || 0;
    if (still.matches || build >= 0.9 || (!out && !threads.some(th => th.on))) {
      if (painted) g.clearRect(0, 0, W, H);
      painted = false;
      for (const th of threads) th.on = false;
      return;
    }
    if (W !== innerWidth || H !== innerHeight) size();
    painted = true;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = now / 1000;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.lineCap = "round"; g.lineJoin = "round";

    const fade = 1 - clamp((build - 0.45) / 0.45);
    const bedsTop = beds ? beds.getBoundingClientRect().top : H;
    const pressTop = press ? press.getBoundingClientRect().top : H;
    // On the right beside the tagline; drifting to the middle as the night scene comes up the window
    // (tied to scrolling, so the trail bends gently along the page instead of jumping sideways).
    const toMiddle = Math.max(clamp((H * 1.4 - bedsTop) / (H * 1.2)), clamp((H - pressTop) / H));
    const laneX = mix(side(), W * 0.5, toMiddle * toMiddle * (3 - 2 * toMiddle));
    const bed = window.wilderBeds;
    for (const th of threads) {
      if (!th.on && !out) continue;
      if (!th.on) {
        // Come down from just above the window's top edge.
        th.top = scrollY - 30;
        th.x = laneX + (th.i - 1.5) * 9; th.y = th.top; th.vx = th.vy = 0;
        th.trail = [[th.x, th.top - 160], [th.x, th.top]];
        th.on = true;
      }
      const sway = 0.35 * th.amp * (Math.sin(t * th.sway + th.i * 1.7) + 0.45 * Math.sin(t * th.sway * 2.3 + th.i * 3.4));
      const bob = 4 * Math.sin(t * th.sway * 1.3 + th.i * 1.7);
      let tx, ty;
      if (!out) { tx = th.x; ty = th.top - 220; }   // scrolled back above "Wilder": pull back up
      else if (build > 0) { tx = W * 0.5 + (th.i - 1.5) * 22 + sway; ty = scrollY + H * 0.6 + bob; }
      else {
        tx = laneX + (th.i - 1.5) * 9 + sway; ty = Math.max(th.top, scrollY + H * th.ride + bob);
        if (bed) {
          // In the night scene the threads stop at the rooms' roof line (holding still on the page,
          // like strings from a ceiling), and each one drops into its own friend's phone as it lights up.
          ty = Math.min(ty, scrollY + mix(H * 3, bed.top, bed.wait));
          const [px, py] = bed.phones[th.i], pull = bed.pull[th.i];
          tx = mix(tx, px, pull); ty = mix(ty, scrollY + py, pull);
        }
      }
      th.vx += (th.k * (tx - th.x) - th.c * th.vx) * dt;
      th.vy += (th.k * (ty - th.y) - th.c * th.vy) * dt;
      th.x += th.vx * dt; th.y += th.vy * dt;
      if (!out && th.y < th.top - 150) { th.on = false; continue; }
      const tr = th.trail;
      while (tr.length > 2 && tr[tr.length - 1][1] > th.y + 1) tr.pop();
      const end = tr[tr.length - 1];
      if (Math.hypot(th.x - end[0], th.y - end[1]) > 3 && th.y > end[1] - 1) tr.push([th.x, th.y]);
      if (tr.length > 6000) tr.splice(2, tr.length - 6000);
      g.globalAlpha = fade;
      g.strokeStyle = COLORS[th.i];
      g.lineWidth = lineWidth() * (1 + 0.12 * Math.sin(t * 1.7 + th.i));
      g.beginPath();
      let started = false;
      for (let j = 0; j < tr.length; j++) {
        const y = tr[j][1] - scrollY;
        if (y < -60 && j < tr.length - 1 && tr[j + 1][1] - scrollY < -60) continue;
        if (y > H + 60 && j > 0 && tr[j - 1][1] - scrollY > H + 60) continue;
        const x = tr[j][0] + (j > 1 ? 1.4 * Math.sin(tr[j][1] * 0.018 - t * 2 + th.i) : 0);
        if (!started) { g.moveTo(x, y); started = true; } else g.lineTo(x, y);
      }
      g.lineTo(th.x, th.y - scrollY);
      g.stroke();
    }
    g.globalAlpha = 1;
    schedule();
  }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  still.addEventListener("change", schedule);
  schedule();
})();
