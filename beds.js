// Before the calendar board: four friends, each at home killing time on the phone, each their own way.
// The section stays pinned while scrolling through it (style.css .beds), and scrolling builds it:
//   1. the four rooms are cut into the paper one after another;
//   2. in each room the phone's screen lights up and scrolls on and on;
//   3. each cord slips behind its friend's framed picture and reaches the handset;
//   4. the same cord lifts off the glass and drops back out of the room.
// threads.js draws the connecting lengths on the page. wilderBedCords() supplies
// their endpoints from the same layout and scroll progress used to draw the rooms.
// Each room is drawn in its own 100 x 80 units, in the film's paper-cut style: flat shapes, no outlines.
(() => {
  const sec = document.querySelector(".beds");
  if (!sec) return;
  const stage = sec.querySelector(".beds-stage"), cv = sec.querySelector(".beds-art"), c = cv.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = v => Math.min(1, Math.max(0, v));
  const span = (a, b, v) => clamp((v - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;
  // The four friends, in the threads' order: blue, orange, teal, gold.
  const FRIENDS = [
    { cord: "#648DE2", duvet: "#86a4dc", fold: "#6f8dca", skin: "#d7a37f", hair: "#3a2a22", poster: "#9fb6d9" },
    { cord: "#F59A6B", duvet: "#efa781", fold: "#dc8f68", skin: "#a8724f", hair: "#1d1513", poster: "#e7b99a" },
    { cord: "#6BC4C0", duvet: "#82c4be", fold: "#68ada7", skin: "#e5bb98", hair: "#8a5a33", poster: "#a9d3cb" },
    { cord: "#C8A52E", duvet: "#d6b860", fold: "#c09f47", skin: "#8b5d44", hair: "#171111", poster: "#e3cf8f" },
  ];

  function shape(pts, fill) {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath(); c.fillStyle = fill; c.fill();
  }
  function oval(x, y, rx, ry, fill, a = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
  function box(x, y, w, h, fill, r = 0) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); }

  // One room. on = how far the phone has switched on (0 to 1), t = seconds, k = which friend.
  function room(f, k, t, on, drawing, handoff) {
    // A warm paper room, in the storybook's colours.
    const wall = c.createLinearGradient(0, 0, 0, 80);
    wall.addColorStop(0, "#f4e6cc"); wall.addColorStop(1, "#e6cfa9");
    box(0, 0, 100, 80, wall);
    box(0, 70, 100, 10, "#c9ab86"); box(0, 69.4, 100, 1, "#d8bd98");
    c.fillStyle = "#b89a76"; for (let i = 0; i < 6; i++) c.fillRect(i * 17 + (k * 5) % 17, 72, 0.5, 8);
    // The incoming cord runs on the back wall. The framed picture, furniture
    // and person cover it naturally as it travels toward the handset.
    strokeCord(drawing.arrival, handoff.incoming, f.cord, drawing.u);
    // A window onto the town: other people's windows.
    const sky = c.createLinearGradient(0, 8, 0, 34);
    sky.addColorStop(0, "#cfdcd9"); sky.addColorStop(1, "#f0dcbc");
    box(54, 8, 30, 25, sky);
    for (let i = 0; i < 4; i++) {
      const bx = 54 + i * 7.5, bh = 9 + ((i * 7 + k * 3) % 8);
      box(bx, 33 - bh, 7, bh, i % 2 ? "#c8b394" : "#d4c0a0");
      for (let j = 0; j < 3; j++) if ((i + j + k) % 3 === 0) box(bx + 1.5 + (j % 2) * 2.4, 33 - bh + 2 + j * 2.6, 1.4, 1.2, "#a8917a");
    }
    c.fillStyle = "#a6876a";
    c.fillRect(53, 7, 32, 1.4); c.fillRect(53, 32.6, 32, 1.4); c.fillRect(53, 7, 1.4, 27); c.fillRect(83.6, 7, 1.4, 27); c.fillRect(68.3, 7, 1.2, 27);
    box(51.5, 33.8, 35, 2, "#d6ba95");
    // A travel poster on the wall: a mountain and a sea he has never been to.
    box(23, 11, 13, 17, "#8f7056"); box(24, 12, 11, 15, f.poster);
    shape([[24, 24], [28.5, 16], [31, 20], [32.5, 18], [35, 22], [35, 24]], "#f6ecd8");
    box(24, 24, 11, 3, "#7fa6c4"); oval(32.4, 15, 1.2, 1.2, "#f3c35f");
    // Each friend killing time their own way, every one of them on the phone.
    SCENES[k](f, t);
    const P = PHONES[k], flicker = on * (0.9 + 0.1 * Math.sin(t * 5 + k * 2));
    // The phone, turned a little towards us: its screen scrolls on and on, one bright card after another.
    c.save(); c.translate(P[0], P[1]); c.rotate(P[2]);
    box(-1.9, -3.1, 3.8, 6.2, "#2b1219", 0.8);
    c.beginPath(); c.roundRect(-1.5, -2.7, 3, 5.4, 0.5); c.clip();
    box(-1.5, -2.7, 3, 5.4, "#f6efe2");
    if (on > 0) {
      // A new post slides up every couple of seconds, without end.
      const cards = ["#ec4274", "#648DE2", "#F59A6B", "#6BC4C0", "#C8A52E"];
      const s = t * 0.55 + k * 0.37, n = Math.floor(s), slide = ease(clamp((s - n) * 3));
      c.globalAlpha = flicker;
      for (let j = 0; j < 3; j++) box(-1.2, -2.4 + (j - slide) * 2.8, 2.4, 2.2, cards[(n + j + k) % 5], 0.3);
      c.globalAlpha = 1;
    }
    c.restore();
    if (on > 0) {
      // A little light from the screen on the face.
      c.save(); c.globalCompositeOperation = "screen";
      const g = c.createRadialGradient(P[0], P[1], 0.5, P[0], P[1], 9);
      g.addColorStop(0, hex("#ffffff", 0.35 * flicker)); g.addColorStop(1, hex("#ffffff", 0));
      c.fillStyle = g; c.fillRect(P[0] - 10, P[1] - 10, 20, 20);
      c.restore();
    }
    // The outgoing length sits in front, with its first bend lifting off the glass.
    strokeCord(drawing.departure, handoff.emerging, f.cord, drawing.u);
  }

  // A person drawn from joints: torso from shoulder to hip, limbs as round-capped strokes.
  function limb(pts, w, col) {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.lineWidth = w; c.strokeStyle = col; c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
  }
  function person(f, j) {
    const jeans = "#5d6b80", shoe = "#f4ece0";
    j.legs.forEach((L, i) => { limb(L, 4.2, i ? jeans : "#53607a"); oval(L[2][0] + 0.8, L[2][1], 1.9, 1.1, shoe, j.footA || 0); });
    if (j.backArm) { limb(j.backArm, 2.8, f.fold); }
    limb([j.shoulder, j.hip], 7, f.duvet);                       // a hoodie in the friend's colour
    limb([[j.shoulder[0], j.shoulder[1]], [j.head[0], j.head[1] + 3]], 2.2, f.skin);  // neck
    // Head bowed towards the phone: hair at the back, face towards the screen.
    const [hx, hy] = j.head, d = j.face || 1;
    oval(hx, hy, 3.9, 4.1, f.skin);
    oval(hx - 1.3 * d, hy - 1.6, 3.6, 3, f.hair, -0.4 * d);
    oval(hx - 2.4 * d, hy - 0.2, 1.8, 2.8, f.hair);
    limb(j.arm, 2.9, f.fold);
    oval(j.arm[2][0], j.arm[2][1], 1.3, 1.3, f.skin);
  }
  const bob = (t, k) => 0.35 * Math.sin(t * 1.3 + k * 2);
  const SCENES = [
    // Blue: slumped on the sofa, feet up on the coffee table, a bowl of crisps going stale.
    (f, t) => {
      box(14, 42, 44, 15, "#b98f6d", 3); box(12, 50, 7, 14, "#a57d5e", 2.5); box(53, 50, 7, 14, "#a57d5e", 2.5);
      box(16, 55, 40, 7, "#cfa684", 2); box(15, 62, 44, 3, "#9b7558"); box(17, 65, 2, 5, "#7a5c45"); box(54, 65, 2, 5, "#7a5c45");
      box(62, 60, 22, 2.2, "#8f7056"); box(64, 62, 1.6, 8, "#7a5c45"); box(80, 62, 1.6, 8, "#7a5c45");
      oval(78, 59, 3.2, 1.4, "#e8d4b2"); oval(78, 58.4, 2.2, 0.8, "#e6b450");
      const b = bob(t, 0);
      person(f, { head: [30, 41 + b], shoulder: [31, 47], hip: [37, 56],
        legs: [[[37, 56], [50, 55], [66, 57.5]], [[37, 56.5], [51, 56.5], [68, 58.5]]],
        arm: [[32, 48], [36, 54], [39.5, 47.5]] });
    },
    // Orange: on her front on the bed, feet kicking in the air.
    (f, t) => {
      box(10, 40, 5, 30, "#9a7556", 1.2); box(11, 62, 80, 5, "#8a6a4e"); box(12, 67, 2.4, 3, "#6f533c"); box(87, 67, 2.4, 3, "#6f533c");
      box(13, 56.5, 78, 6, "#efe2c9", 1.4); oval(21, 54, 7, 3, "#fbf4e6");
      const kick = 2.2 * Math.sin(t * 2.4), b = bob(t, 1);
      person(f, { head: [33, 46 + b], shoulder: [38, 52], hip: [58, 54.5], face: 1,
        legs: [[[58, 54.5], [72, 55.5], [66 + kick * .4, 44 + kick]], [[58, 55], [73, 56], [74 - kick * .4, 46 - kick]]],
        backArm: [[38, 52.5], [36, 56], [40, 52]],
        arm: [[39, 52], [41, 56], [42, 51]] });
    },
    // Teal: sunk into a beanbag on the floor; the guitar against the wall has not been played in months.
    (f, t) => {
      c.save(); c.translate(80, 52); c.rotate(-0.22);
      box(-0.8, -20, 1.6, 16, "#6f533c"); oval(0, 0, 5, 6.2, "#c58b52"); oval(0, -5, 3.8, 4.2, "#c58b52"); oval(0, -1.5, 1.4, 1.4, "#5b3f2b");
      c.restore();
      oval(36, 63, 15, 8, "#b59673"); oval(33, 60, 11, 6, "#c7a885");
      const b = bob(t, 2);
      person(f, { head: [28, 47 + b], shoulder: [30, 53], hip: [38, 62],
        legs: [[[38, 62], [50, 57], [57, 69]], [[38, 62.5], [52, 60], [60, 69.5]]],
        arm: [[31, 54], [36, 60], [42, 53.5]] });
    },
    // Gold: sideways in an armchair, legs over the armrest; the book on the table stays closed.
    (f, t) => {
      box(24, 40, 9, 26, "#7f9a8a", 2.5); box(26, 56, 30, 8, "#8fae9c", 2); box(50, 50, 8, 14, "#7f9a8a", 2.5); box(22, 52, 8, 12, "#7f9a8a", 2.5);
      box(27, 64, 2, 6, "#6f533c"); box(52, 64, 2, 6, "#6f533c");
      box(70, 58, 14, 2, "#8f7056"); box(76, 60, 2, 10, "#7a5c45");
      box(72, 55.6, 7, 2.4, "#c35b4b", 0.4); box(80, 55, 2.6, 3, "#f1e6d4", 0.6);
      box(90, 20, 1.2, 50, "#8f7056"); shape([[86, 22], [95, 22], [93, 15], [88, 15]], "#ecc98c");
      const swing = 1.2 * Math.sin(t * 1.6), b = bob(t, 3);
      person(f, { head: [31, 44 + b], shoulder: [33, 50], hip: [42, 57],
        legs: [[[42, 57], [55, 50], [61 + swing, 60]], [[42, 57.5], [56, 51.5], [64 - swing, 61]]],
        arm: [[34, 51], [38, 57], [41.5, 50]] });
    },
  ];
  // Where each phone is held, in room units, and how it is turned.
  const PHONES = [[41, 46, 0.25], [44, 49.5, 0.1], [43.5, 52, 0.3], [43, 48.5, 0.2]];
  function hex(h, a) {
    const n = parseInt(h.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
  }

  // Measure each curve once per layout so the reveal reaches the phone and
  // the edge of the room at the same moment as the connecting page paths.
  function curve(start, sections) {
    const path = new Path2D();
    path.moveTo(...start);
    let last = start, length = 0;
    for (const [a, b, end] of sections) {
      path.bezierCurveTo(...a, ...b, ...end);
      const origin = last;
      for (let i = 1; i <= 16; i++) {
        const t = i / 16, u = 1 - t;
        const point = [0, 1].map(d =>
          u*u*u*origin[d] + 3*u*u*t*a[d] + 3*u*t*t*b[d] + t*t*t*end[d]);
        length += Math.hypot(point[0] - last[0], point[1] - last[1]);
        last = point;
      }
    }
    return { path, length };
  }
  const strokeWidth = () => Math.min(4, Math.max(2.4, W * .0032));
  function strokeCord(cord, progress, color, scale) {
    if (progress <= 0) return;
    c.save();
    c.strokeStyle = color;
    c.lineWidth = strokeWidth() / scale;
    c.lineCap = "round";
    if (progress < 1) c.setLineDash([cord.length * progress, cord.length + 2]);
    c.stroke(cord.path);
    c.restore();
  }

  function roomCords(k, wide) {
    const lower = !wide && k >= 2, upper = !wide && k < 2;
    const left = k % 2 === 0;
    const [px, py, angle] = PHONES[k];
    // Travel starts near the upper edge of the actual, slightly rotated glass.
    const phone = [px + Math.sin(angle) * 2.45, py - Math.cos(angle) * 2.45];
    const entry = lower ? [left ? 0 : 100, 19] : [29, 0];
    const exit = upper ? [left ? 0 : 100, 73] : [left ? 58 : 67, 80];
    const arrival = curve(entry, [
      [lower ? [left ? 12 : 84, 19] : [29, 5], [29, 10], [29, 21]],
      [[29, 30], [28, 37], [31, 41]],
      [[32, 45], [px - 3, py + 1], phone],
    ]);
    const descentX = upper && left ? 47 : 67;
    const departure = curve(phone, [
      [[px, py - 9], [px + 8, py - 13], [px + 11, py - 8]],
      [[px + 16, py], [descentX, 62], [descentX, 68]],
      [[descentX, 73], upper ? [left ? 12 : 90, 73] : [exit[0], 76], exit],
    ]);
    return { entry, phone, exit, arrival, departure };
  }

  let W = 0, H = 0, dpr = 1, rooms = [];
  function layout() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = stage.clientWidth; H = stage.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    const wide = W / H > 1.05;
    // Rooms in one row on a wide screen, two by two on a tall one, in the middle of the screen. No
    // words: the reader makes of the scene what they will.
    const top = H * (wide ? 0.25 : 0.2), room_h = H * (wide ? 0.5 : 0.6);
    let rw, cols = wide ? 4 : 2;
    rw = Math.min(W * (wide ? 0.88 : 0.9) / (cols + (cols - 1) * 0.07), (room_h / (4 / cols)) / (0.8 + 0.07));
    const rh = rw * 0.8, gap = rw * 0.07, rowsN = 4 / cols;
    const x0 = (W - cols * rw - (cols - 1) * gap) / 2, y0 = top + (room_h - rowsN * rh - (rowsN - 1) * gap) / 2;
    rooms = FRIENDS.map((f, k) => ({
      x: x0 + (k % cols) * (rw + gap),
      y: y0 + Math.floor(k / cols) * (rh + gap),
      u: rw / 100,
      ...roomCords(k, wide),
    }));
  }
  function roomProgress(q, k) {
    const stagger = .035 * k;
    return {
      incoming: ease(span(.20 + stagger, .43 + stagger, q)),
      emerging: ease(span(.53 + stagger, .77 + stagger, q)),
      onward: ease(span(.77 + stagger, .98, q)),
    };
  }
  function progress() {
    if (still.matches) return 1;
    const section = sec.getBoundingClientRect();
    return clamp(-section.top / Math.max(1, section.height - H));
  }
  function ensureLayout() {
    if (stage.clientWidth !== W || stage.clientHeight !== H) layout();
  }
  window.wilderBedCords = () => {
    ensureLayout();
    const q = progress(), bounds = stage.getBoundingClientRect();
    return {
      progress: q,
      width: strokeWidth(),
      rooms: rooms.map((rm, k) => {
        const x = rm.x + bounds.left, y = rm.y + bounds.top;
        const project = ([px, py]) => [x + px * rm.u, y + py * rm.u];
        return {
          rect: { left: x, top: y, right: x + 100 * rm.u, bottom: y + 80 * rm.u },
          entry: project(rm.entry), phone: project(rm.phone), exit: project(rm.exit),
          ...roomProgress(q, k),
        };
      }),
    };
  };
  let visible = false, raf = 0;
  function schedule() {
    if (visible && !raf) raf = requestAnimationFrame(frame);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
  }).observe(sec);
  addEventListener("resize", schedule);
  still.addEventListener("change", schedule);

  function frame(now) {
    raf = 0;
    if (!visible) return;
    ensureLayout();
    const q = progress();
    // Uncover the frames as they enter the viewport, before the incoming cords reach them.
    const arrival = q - Math.max(0, sec.getBoundingClientRect().top) / H;
    const t = still.matches ? 0 : now / 1000;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    rooms.forEach((rm, k) => {
      const a = ease(span(-0.67 + k * 0.065, -0.22 + k * 0.065, arrival));   // the room is cut into the paper
      const on = ease(span(0.16 + k * 0.07, 0.24 + k * 0.07, q));  // then its phone switches on
      if (a <= 0) return;
      c.save();
      c.translate(rm.x, rm.y); c.scale(rm.u, rm.u);
      // The room opens top-down, like a blind going up; the paper it is cut out of throws a soft
      // shadow onto the night inside.
      c.beginPath(); c.roundRect(0, 0, 100, Math.max(0.5, 80 * a), 2.4); c.save(); c.clip();
      room(FRIENDS[k], k, t, on, rm, roomProgress(q, k));
      c.shadowColor = "rgba(110,76,40,.4)"; c.shadowBlur = 5 * rm.u * dpr; c.shadowOffsetY = 1.2 * rm.u * dpr;
      c.lineWidth = 6; c.strokeStyle = "#f2e5cf"; c.beginPath(); c.roundRect(-3, -3, 106, 80 * a + 6, 4); c.stroke();
      c.restore(); c.restore();
    });
    if (!still.matches) schedule();
  }
})();
