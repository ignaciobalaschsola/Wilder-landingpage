// The four friends' threads after the W: the same four lines as Wilder's opening (intro.js), going on.
//
// 1. Coming apart (while #intro is still pinned, window.wilderWritten 0.6 to 1). The opening ended
//    with four coloured lines side by side swelling into one pink W. Here that is played backwards:
//    four coloured bands, each a quarter of the stroke wide, appear where the pink W fades
//    (intro.js), thin down to threads, and then slide along the W's own path and out of its right
//    end, like yarn being pulled, curving down the screen.
// 2. Walking (after the pin). The threads walk on down the page beside the tagline, each drawing its
//    trail (scroll back up and it rolls back).
// 3. Into the story. When the storybook pins and builds itself (window.wilderBuild, film/landing.js)
//    they walk into the scene towards the calendar board and fade into it.
// Geometry: opening/w-centreline.js is the W's centre line with the stroke's half-width, in the N1
// mark's 0-1024 units; the opening draws that mark at phone (45 + 0.293 x, 208 + 0.293 y) on a 390-wide
// phone screen that style.css stretches to the window's width.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const C = window.W_CENTRELINE;
  const COLORS = ["#648DE2", "#F59A6B", "#6BC4C0", "#C8A52E"]; // the opening's four friends
  const LANES = [-0.75, -0.25, 0.25, 0.75];                     // across the stroke, as in the opening
  const SOUL = [
    { k: 70, c: 11, sway: 1.15, amp: 6, ride: 0.56 },
    { k: 48, c: 9, sway: 0.85, amp: 8, ride: 0.6 },
    { k: 40, c: 8.5, sway: 1.0, amp: 5, ride: 0.58 },
    { k: 26, c: 7, sway: 0.7, amp: 9, ride: 0.63 },
  ];
  const intro = document.getElementById("intro");
  const press = document.getElementById("wilder-press");
  const canvas = document.createElement("canvas");
  canvas.className = "threads";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const g = canvas.getContext("2d");
  const clamp = v => Math.min(1, Math.max(0, v));
  const span = (a, b, v) => clamp((v - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;

  // The four lanes through the W in mark units: the centre line moved sideways by lane x half-width.
  const laneMark = LANES.map(v => C.map((p, j) => {
    const a = C[Math.max(0, j - 1)], b = C[Math.min(C.length - 1, j + 1)];
    const tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty) || 1;
    return [p[0] - ty / L * v * p[2], p[1] + tx / L * v * p[2], p[2], tx / L, ty / L];
  }).filter((q, j, all) => {
    // At the W's tight bottom turns an inner lane would loop back on itself (a small knot): drop any
    // point that would make the lane run backwards against the W's own direction.
    if (!j) return true;
    const prev = all[j - 1];
    return (q[0] - prev[0]) * q[3] + (q[1] - prev[1]) * q[4] > 0;
  }));

  let W = 0, H = 0, dpr = 1, s = 1, boxTop = 0, ropes = [];
  // Each thread's rope on the pinned screen: its lane through the W, then a curve out of the W's right
  // end and down to where it will walk. Points carry [x, y, band width].
  function build() {
    s = W / 390; boxTop = 0.5 * H - 0.782 * (W * 450 / 390);
    const toScreen = q => [(45 + 0.293 * q[0]) * s, boxTop + (208 + 0.293 * q[1]) * s, 0.293 * q[2] * s * 0.5];
    ropes = laneMark.map((lane, i) => {
      const pts = lane.map(toScreen);
      const n = pts.length, P0 = pts[n - 1], d = [P0[0] - pts[n - 4][0], P0[1] - pts[n - 4][1]];
      const dl = Math.hypot(d[0], d[1]);
      const P1 = [P0[0] + d[0] / dl * 70 * s / 3.7, P0[1] + d[1] / dl * 70 * s / 3.7];
      const end = [W * (W < 700 ? 0.9 : 0.8) + (i - 1.5) * 9, H * SOUL[i].ride];
      const P2 = [end[0] + 30, mix(P1[1], end[1], 0.4)];
      const laneLen = pts.length;
      for (let k = 1; k <= 40; k++) {
        const u = k / 40, v = 1 - u;
        pts.push([v * v * v * P0[0] + 3 * v * v * u * P1[0] + 3 * v * u * u * P2[0] + u * u * u * end[0],
          v * v * v * P0[1] + 3 * v * v * u * P1[1] + 3 * v * u * u * P2[1] + u * u * u * end[1], 0]);
      }
      // Distance along the rope at each point.
      const at = [0];
      for (let k = 1; k < pts.length; k++) at.push(at[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
      return { pts, at, laneEnd: at[laneLen - 1], total: at[at.length - 1], end };
    });
  }
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    build();
  }
  size();
  addEventListener("resize", size);
  const lineWidth = () => Math.max(2.5, Math.min(5, W / 390 * 1.15));
  const pinEnd = () => intro.offsetTop + intro.offsetHeight - H;

  // The part of a rope between distances a and b, as points.
  function slice(r, a, b) {
    const out = [];
    const lerp = d => {
      let k = 1; while (k < r.at.length - 1 && r.at[k] < d) k++;
      const t = clamp((d - r.at[k - 1]) / Math.max(1e-6, r.at[k] - r.at[k - 1]));
      const p = r.pts[k - 1], q = r.pts[k];
      return [mix(p[0], q[0], t), mix(p[1], q[1], t), mix(p[2], q[2], t)];
    };
    out.push(lerp(a));
    for (let k = 0; k < r.pts.length; k++) if (r.at[k] > a && r.at[k] < b) out.push(r.pts[k]);
    out.push(lerp(b));
    return out;
  }

  const threads = SOUL.map((sl, i) => ({ ...sl, i, x: 0, y: 0, vx: 0, vy: 0, trail: [], on: false }));
  let laneX = 0, last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = now / 1000, p = window.wilderWritten || 0;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.lineCap = "round"; g.lineJoin = "round";

    // 1. Coming apart, drawn on the pinned screen.
    if (p > 0.6 && p < 1) {
      const show = span(0.6, 0.66, p), thin = ease(span(0.64, 0.74, p)), pull = ease(span(0.72, 1, p));
      ropes.forEach((r, i) => {
        // The visible stretch slides from "the whole lane" to "the whole curve out of the W".
        const pts = slice(r, pull * r.laneEnd, r.laneEnd + pull * (r.total - r.laneEnd));
        g.strokeStyle = COLORS[i]; g.globalAlpha = show;
        for (let k = 1; k < pts.length; k++) {
          const band = pts[k][2] || pts[k - 1][2];
          // Each piece of the curve sways a little more the further it is from the W.
          g.lineWidth = mix(Math.max(band, lineWidth()), lineWidth(), thin);
          g.beginPath(); g.moveTo(pts[k - 1][0], pts[k - 1][1]); g.lineTo(pts[k][0], pts[k][1]); g.stroke();
        }
      });
      g.globalAlpha = 1;
    }

    // 2 and 3. Walking, from the end of each rope, once the pin is over.
    const build = window.wilderBuild || 0;
    const walking = p >= 1 && build < 1;
    const fade = 1 - clamp((build - 0.45) / 0.45);
    const pressTop = press ? press.getBoundingClientRect().top : H;
    const wantX = pressTop < H * 0.55 ? W * 0.5 : W * (W < 700 ? 0.9 : 0.8);
    laneX += (wantX - laneX) * Math.min(1, dt * 1.2);
    const top = pinEnd();
    for (const th of threads) {
      if (!walking) { th.on = false; continue; }
      const r = ropes[th.i];
      if (!th.on) {
        // Hand over: the curve out of the W becomes the start of the trail, in page coordinates.
        th.trail = r.pts.slice(r.pts.length - 41).map(q => [q[0], q[1] + top]);
        [th.x, th.y] = [r.end[0], r.end[1] + top]; th.vx = th.vy = 0; th.on = true;
        laneX = W * (W < 700 ? 0.9 : 0.8);
      }
      const sway = 0.35 * th.amp * (Math.sin(t * th.sway + th.i * 1.7) + 0.45 * Math.sin(t * th.sway * 2.3 + th.i * 3.4));
      const bob = 4 * Math.sin(t * th.sway * 1.3 + th.i * 1.7);
      let tx, ty;
      if (build > 0) { tx = W * 0.5 + (th.i - 1.5) * 22 + sway; ty = scrollY + H * 0.6 + bob; }
      else { tx = laneX + (th.i - 1.5) * 9 + sway; ty = Math.max(r.end[1] + top, scrollY + H * th.ride + bob); }
      th.vx += (th.k * (tx - th.x) - th.c * th.vx) * dt;
      th.vy += (th.k * (ty - th.y) - th.c * th.vy) * dt;
      th.x += th.vx * dt; th.y += th.vy * dt;
      const tr = th.trail;
      while (tr.length > 41 && tr[tr.length - 1][1] > th.y + 1) tr.pop();
      if (th.y - tr[tr.length - 1][1] > 3) tr.push([th.x, th.y]);
      if (tr.length > 6000) tr.splice(41, tr.length - 6000);
      g.globalAlpha = fade;
      g.strokeStyle = COLORS[th.i];
      g.lineWidth = lineWidth() * (1 + 0.12 * Math.sin(t * 1.7 + th.i));
      g.beginPath();
      let started = false;
      for (let j = 0; j < tr.length; j++) {
        const y = tr[j][1] - scrollY;
        if (y < -60 && j < tr.length - 1 && tr[j + 1][1] - scrollY < -60) continue;
        const x = tr[j][0] + (j > 40 ? 1.4 * Math.sin(tr[j][1] * 0.018 - t * 2 + th.i) : 0);
        if (!started) { g.moveTo(x, y); started = true; } else g.lineTo(x, y);
      }
      g.lineTo(th.x, th.y - scrollY);
      g.stroke();
    }
    g.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
