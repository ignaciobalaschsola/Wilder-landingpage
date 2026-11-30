// Before the calendar board: four friends, each alone in bed late at night, lit only by a phone.
// The section stays pinned while scrolling through it (style.css .beds), and scrolling builds it:
//   1. the four rooms are cut into the paper one after another, each a little window onto the night;
//   2. in each room the phone switches on and lights its owner's face;
//   3. the title and the line rise in;
//   4. the four threads (threads.js) come down and each one ends in its friend's phone: the same four
//      lines that wrote the W, now apart. window.wilderBeds tells threads.js where the phones are
//      (window coordinates) and how strongly to pull the threads into them (0 to 1).
// Each room is drawn in its own 100 x 80 units, in the film's paper-cut style: flat shapes, no outlines.
(() => {
  const sec = document.querySelector(".beds");
  if (!sec) return;
  const stage = sec.querySelector(".beds-stage"), cv = sec.querySelector(".beds-art"), c = cv.getContext("2d");
  const head = sec.querySelector(".beds-head"), line = sec.querySelector(".beds-line");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = v => Math.min(1, Math.max(0, v));
  const span = (a, b, v) => clamp((v - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;
  // The four friends, in the threads' order: blue, orange, teal, gold.
  const FRIENDS = [
    { glow: "#cfdcff", duvet: "#3b5590", fold: "#4b67a6", skin: "#d7a37f", hair: "#3a2a22", poster: "#4a5f8f", moon: true },
    { glow: "#ffe0cc", duvet: "#94523a", fold: "#a8654a", skin: "#a8724f", hair: "#1d1513", poster: "#8a5a49" },
    { glow: "#d4fffb", duvet: "#33716e", fold: "#438582", skin: "#e5bb98", hair: "#8a5a33", poster: "#3e6d6a", moon: true },
    { glow: "#fff1c4", duvet: "#7a6424", fold: "#8d7631", skin: "#8b5d44", hair: "#171111", poster: "#6f6235" },
  ];

  function shape(pts, fill) {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath(); c.fillStyle = fill; c.fill();
  }
  function oval(x, y, rx, ry, fill, a = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
  function box(x, y, w, h, fill, r = 0) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); }

  // One room. on = how far the phone has switched on (0 to 1), t = seconds, k = which friend.
  function room(f, k, t, on) {
    // The night behind the paper.
    const wall = c.createLinearGradient(0, 0, 0, 80);
    wall.addColorStop(0, "#2e2a46"); wall.addColorStop(1, "#211e34");
    box(0, 0, 100, 80, wall);
    box(0, 70, 100, 10, "#1a1828");
    c.fillStyle = "#24223a"; for (let i = 0; i < 6; i++) c.fillRect(i * 17 + (k * 5) % 17, 72, 0.5, 8);
    // A window onto the city: other people's windows, a few still lit.
    const sky = c.createLinearGradient(0, 8, 0, 34);
    sky.addColorStop(0, "#2f3b66"); sky.addColorStop(1, "#4a4c78");
    box(54, 8, 30, 25, sky);
    if (f.moon) { oval(77 - k * 3, 14, 2.6, 2.6, "#f1e3c0"); oval(78.2 - k * 3, 13.4, 2.3, 2.3, k % 2 ? "#33406b" : "#30406a"); }
    for (let i = 0; i < 4; i++) {
      const bx = 54 + i * 7.5, bh = 9 + ((i * 7 + k * 3) % 8);
      box(bx, 33 - bh, 7, bh, "#262741");
      for (let j = 0; j < 3; j++) if ((i + j + k) % 3 === 0) box(bx + 1.5 + (j % 2) * 2.4, 33 - bh + 2 + j * 2.6, 1.4, 1.2, "#e8b75c");
    }
    c.fillStyle = "#17152a";
    c.fillRect(53, 7, 32, 1.4); c.fillRect(53, 32.6, 32, 1.4); c.fillRect(53, 7, 1.4, 27); c.fillRect(83.6, 7, 1.4, 27); c.fillRect(68.3, 7, 1.2, 27);
    box(51.5, 33.8, 35, 2, "#3a3654");
    // A travel poster on the wall: a mountain and a sea he has never been to.
    box(23, 11, 13, 17, "#1c1a2c"); box(24, 12, 11, 15, f.poster);
    shape([[24, 24], [28.5, 16], [31, 20], [32.5, 18], [35, 22], [35, 24]], "#2d2b45");
    box(24, 24, 11, 3, "#3b4a74"); oval(32.4, 15, 1.2, 1.2, "#d9c79f");
    // The bedside table and its clock: 23:47.
    box(2, 55, 11, 15, "#332d40"); box(2, 54, 11, 1.6, "#3d364b");
    box(4, 50.4, 7, 3.6, "#141221", 0.8);
    c.fillStyle = "#e5574f"; c.font = "600 2.8px WilderOutfit, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("23:47", 7.5, 52.3);
    // The bed, head on the left.
    box(14, 36, 5, 34, "#3f3242", 1.2);
    box(15, 62, 79, 5, "#3a2e3b"); box(16, 67, 2.4, 3, "#2a2230"); box(90, 67, 2.4, 3, "#2a2230");
    box(17, 56.5, 77, 6, "#56536c", 1.4);
    oval(27, 53.4, 8, 3.4, "#77748f");
    // Breathing: the duvet over the chest rises and falls.
    const breath = 0.55 * Math.sin(t * 1.4 + k * 1.9);
    c.beginPath(); c.moveTo(31, 58);
    c.quadraticCurveTo(33, 47.6 - breath, 43, 48.2 - breath);
    c.quadraticCurveTo(56, 49.6, 66, 50.6); c.quadraticCurveTo(80, 51.6, 89, 53.2);
    c.quadraticCurveTo(94.5, 54.4, 94.5, 59); c.lineTo(94.5, 63); c.lineTo(31, 63); c.closePath();
    c.fillStyle = f.duvet; c.fill();
    c.beginPath(); c.moveTo(44, 49.4 - breath * .6); c.quadraticCurveTo(58, 52, 74, 56); c.lineWidth = .7; c.strokeStyle = f.fold; c.stroke();
    // Hair spread on the pillow, then the face, turned up to the phone.
    oval(25.4, 49.2, 5.2, 4.8, f.hair, -0.3);
    oval(28.6, 49.6, 4.3, 4.6, f.skin);
    oval(26.6, 46.6, 3.6, 2.2, f.hair, -0.5);
    // The arm: elbow on the duvet, the hand holding the phone above the face.
    const thumb = 0.25 * Math.sin(t * 3 + k);
    c.lineCap = "round";
    c.beginPath(); c.moveTo(35, 52); c.lineTo(41, 47.5 - breath); c.lineWidth = 3.4; c.strokeStyle = f.fold; c.stroke();
    c.beginPath(); c.moveTo(41, 47.5 - breath); c.lineTo(34.5 + thumb, 38.6); c.lineWidth = 2.6; c.strokeStyle = f.skin; c.stroke();
    // The phone, its screen facing down at the face.
    c.save(); c.translate(32.5, 37.4); c.rotate(-0.12);
    box(-4, -1.2, 8, 2.4, "#121020", 0.6);
    const flicker = on * (0.86 + 0.09 * Math.sin(t * 6.3 + k * 2) + 0.05 * Math.sin(t * 17 + k * 5));
    c.globalAlpha = flicker; box(-3.5, 0.8, 7, 0.7, f.glow, 0.3); c.globalAlpha = 1;
    c.restore();
    if (on > 0) {
      // The only light in the room: a cone from the screen down onto the face and pillow.
      c.save(); c.globalCompositeOperation = "screen";
      const g = c.createRadialGradient(31, 41, 0.5, 30, 45, 13);
      g.addColorStop(0, hex(f.glow, 0.55 * flicker)); g.addColorStop(0.45, hex(f.glow, 0.16 * flicker)); g.addColorStop(1, hex(f.glow, 0));
      c.fillStyle = g; c.fillRect(10, 30, 36, 30);
      oval(29.4, 48.4, 2.6, 2.2, hex("#fff6e6", 0.28 * flicker));
      c.restore();
    }
  }
  function hex(h, a) {
    const n = parseInt(h.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
  }

  let W = 0, H = 0, dpr = 1, rooms = [];
  function layout() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = stage.clientWidth; H = stage.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    const wide = W / H > 1.05;
    // Rooms in one row on a wide screen, two by two on a tall one; the title sits under them, so the
    // threads come down into the rooms without crossing any words.
    const top = H * (wide ? 0.1 : 0.07), room_h = H * (wide ? 0.5 : 0.6);
    let rw, cols = wide ? 4 : 2;
    rw = Math.min(W * (wide ? 0.88 : 0.9) / (cols + (cols - 1) * 0.07), (room_h / (4 / cols)) / (0.8 + 0.07));
    const rh = rw * 0.8, gap = rw * 0.07, rowsN = 4 / cols;
    const x0 = (W - cols * rw - (cols - 1) * gap) / 2, y0 = top + (room_h - rowsN * rh - (rowsN - 1) * gap) / 2;
    rooms = FRIENDS.map((f, k) => ({ x: x0 + (k % cols) * (rw + gap), y: y0 + Math.floor(k / cols) * (rh + gap), u: rw / 100 }));
  }
  layout();
  addEventListener("resize", layout);

  function frame(now) {
    const r = sec.getBoundingClientRect();
    const visible = r.bottom > 0 && r.top < innerHeight;
    if (!visible) { window.wilderBeds = null; requestAnimationFrame(frame); return; }
    if (stage.clientWidth !== W || stage.clientHeight !== H) layout();
    const q = still.matches ? 0.6 : clamp(-r.top / Math.max(1, r.height - innerHeight));
    const t = now / 1000, st = stage.getBoundingClientRect().top;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    rooms.forEach((rm, k) => {
      const a = ease(span(0.02 + k * 0.07, 0.17 + k * 0.07, q));   // the room is cut into the paper
      const on = ease(span(0.16 + k * 0.07, 0.24 + k * 0.07, q));  // then its phone switches on
      if (a <= 0) return;
      c.save();
      c.translate(rm.x, rm.y); c.scale(rm.u, rm.u);
      // The room opens top-down, like a blind going up; the paper it is cut out of throws a soft
      // shadow onto the night inside.
      c.beginPath(); c.roundRect(0, 0, 100, Math.max(0.5, 80 * a), 2.4); c.save(); c.clip();
      room(FRIENDS[k], k, t, on);
      c.shadowColor = "rgba(10,8,20,.65)"; c.shadowBlur = 5 * rm.u * dpr; c.shadowOffsetY = 1.2 * rm.u * dpr;
      c.lineWidth = 6; c.strokeStyle = "#f2e5cf"; c.beginPath(); c.roundRect(-3, -3, 106, 80 * a + 6, 4); c.stroke();
      c.restore(); c.restore();
    });
    const h = ease(span(0.3, 0.44, q)), l = ease(span(0.4, 0.54, q));
    head.style.opacity = String(h); head.style.transform = `translateY(${((1 - h) * 3).toFixed(2)}vh)`;
    line.style.opacity = String(l); line.style.transform = `translateY(${((1 - l) * 2).toFixed(2)}vh)`;
    // For the threads: where each phone is on the window, how strongly each thread is pulled into its
    // phone (once that phone has lit up; all let go at the end), and the rooms' roof line, where the
    // threads wait until then.
    const release = 1 - ease(span(0.86, 1, q));
    window.wilderBeds = {
      pull: rooms.map((rm, k) => ease(span(0.2 + k * 0.07, 0.32 + k * 0.07, q)) * release),
      phones: rooms.map(rm => [rm.x + 32.5 * rm.u, st + rm.y + 37.4 * rm.u]),
      top: st + rooms[0].y - 0.025 * H, wait: 1 - span(0.86, 0.95, q),
    };
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
