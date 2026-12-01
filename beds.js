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
    handset(f, k, t, on, handoff);
    // The outgoing length sits in front, with its first bend lifting off the glass.
    strokeCord(drawing.departure, handoff.emerging, f.cord, drawing.u);
  }

  // Every visible screen has its own moving feed, even when scrolling stops. The room's
  // reveal controls the light; scrolling only controls the length of the physical cord.
  const GLASS_TIP = 3.42;
  function handset(f, k, t, light, handoff) {
    const [x, y, angle] = PHONES[k];
    const beat = t * (.66 + k * .055) + k * .31;
    const phase = beat - Math.floor(beat);
    const swipe = .45 * phase + .55 * ease(span(.12, .82, phase));
    const touch = ease(span(.08, .35, phase)) * (1 - ease(span(.61, .91, phase)));
    const lift = handoff.emerging;
    const seam = ease(span(.65, 1, handoff.incoming)) * (1 - ease(span(.05, .70, lift)));

    c.save(); c.translate(x, y); c.rotate(angle);
    // Warm light on the hand and face makes a six-pixel screen readable in the two-row picture.
    const radius = 8.5 + 2.5 * touch + 2 * seam;
    const glow = c.createRadialGradient(0, -.5, .5, 0, -.5, radius);
    glow.addColorStop(0, hex("#fff5d8", light * (.72 + .15 * touch)));
    glow.addColorStop(.46, hex(f.cord, light * (.19 + .18 * seam)));
    glow.addColorStop(1, hex(f.cord, 0));
    c.fillStyle = glow; c.fillRect(-radius, -radius - 1, radius * 2, radius * 2 + 1);
    box(-2.44, -4.10, 4.88, 8.20, "#30252b", .91);
    c.save();
    c.beginPath(); c.roundRect(-1.96, -3.50, 3.92, 6.85, .55); c.clip();
    box(-1.96, -3.50, 3.92, 6.85, "#524750");
    c.globalAlpha = light;
    for (let j = 0; j < 3; j++) {
      const row = -3.44 + (j - swipe) * 4.15;
      const isPhoto = (Math.floor(beat) + j) % 2 === 0;
      box(-1.80, row, 3.60, 3.80, isPhoto ? f.cord : "#f7edd6", .36);
      box(-1.36, row + .52, isPhoto ? 1.2 : 2.40, isPhoto ? 1.15 : .60,
        isPhoto ? "#fcf3dc" : f.fold, .2);
      box(-1.34, row + 2.59, 2.20, .43, isPhoto ? "#f8f2e7" : f.cord, .14);
    }
    c.restore();
    // The thumb rides the lower edge of the glass, returning for the next swipe.
    const side = k === 1 ? 1 : -1;
    oval(side * 2.03, 1.64 - touch * 1.48, .64, .90, f.skin, side * .28);
    c.restore();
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
    // Orange lies on his stomach. His cheek rests on his far arm; the near arm hangs over the
    // mattress, with his fingers holding the phone just above the floor.
    (f, t) => {
      oval(51, 70.7, 40, 1.3, "#b99b78");
      box(13, 61, 2.7, 9.5, "#806148", .6); box(86, 61, 2.7, 9.5, "#806148", .6);
      box(10.5, 46, 3.8, 19, "#a17b5c", 1.1); box(11, 60, 80, 4.4, "#987455", 1);
      box(13, 54.8, 78.3, 5.9, "#ddceb5", 1.8); box(13, 53.8, 78.3, 3.5, "#f3ead8", 1.7);
      oval(28, 53.4, 10.1, 2.6, "#e5d7bd", -.03); oval(27.5, 52.5, 9.4, 2.6, "#fbf3e3", -.03);
      // One leg lies along the bed; the other bends lazily at the knee.
      const rock = .8 * Math.sin(t * 1.35);
      limb([[54, 51.2], [68.8, 52.1], [76.3 + rock, 43.9]], 4.2, "#506077");
      limb([[75.1 + rock, 45.3], [77 + rock, 43.3], [80.2 + rock, 43.8]], 2.8, "#f5ebd7");
      limb([[54.3, 51.9], [69.2, 52.8], [81.2, 53.3]], 4.8, "#65778c");
      limb([[79.9, 53.1], [83.7, 53.6], [86.4, 53.1]], 3, "#f5ebd7");
      // His far forearm supports his face at the edge of the pillow.
      limb([[39.8, 50.7], [36.2, 54.1], [28.8, 52.9]], 2.5, "#986647");
      oval(28.3, 52.5, 1.8, 1.1, f.skin, .28);
      // The broad shoulder tapers into the waist, resting against the top of the mattress.
      c.beginPath(); c.moveTo(36.8, 50.4);
      c.bezierCurveTo(37.8, 46.4, 42.6, 46.7, 46.1, 47.6);
      c.bezierCurveTo(50.7, 49.2, 53.8, 48, 56.6, 49.4);
      c.lineTo(56.2, 53.7); c.bezierCurveTo(50, 54.5, 42, 54.7, 38.1, 53.7);
      c.closePath(); c.fillStyle = "#e88e5e"; c.fill();
      shape([[52.3, 49], [56.7, 49.4], [56.2, 53.7], [53.8, 53.9]], "#d47e53");
      const breathe = .16 * Math.sin(t * 1.5);
      limb([[38.5, 50.1], [34.4, 49.1 + breathe]], 3, f.skin);
      // Side profile tipped towards the screen, with a visible nose, brow and ear.
      c.save(); c.translate(32.4, 47.2 + breathe); c.rotate(-.64);
      c.beginPath(); c.moveTo(-2.8, -2.7); c.quadraticCurveTo(-3.9, -1.6, -3.8, -.3);
      c.lineTo(-4.8, 1.1); c.lineTo(-3.8, 1.5); c.quadraticCurveTo(-3.6, 3.8, -1.5, 3.9);
      c.quadraticCurveTo(3.2, 4, 3.7, .4); c.quadraticCurveTo(4, -4.4, -.1, -4.6);
      c.closePath(); c.fillStyle = f.skin; c.fill();
      c.beginPath(); c.moveTo(-4.1, -1.5); c.quadraticCurveTo(-5.1, -3.9, -2.6, -4.8);
      c.quadraticCurveTo(-.5, -6.2, 2.4, -4.7); c.quadraticCurveTo(5.4, -3.5, 4.3, .7);
      c.lineTo(3.3, 2.6); c.lineTo(1.7, 1.5); c.lineTo(.9, -.9);
      c.quadraticCurveTo(-.9, -.5, -1.5, -2.3); c.quadraticCurveTo(-3.2, -1, -4.1, -1.5);
      c.closePath(); c.fillStyle = f.hair; c.fill();
      oval(.7, .4, .9, 1.05, "#c18a65"); limb([[-3.4, -.3], [-2.7, 0]], .55, "#52372c");
      c.restore();
      // The near arm breaks the straight edge of the bed and puts the weight of the phone in his hand.
      limb([[40, 50.7], [39.2, 57.4]], 4.7, "#db8457");
      limb([[39.1, 56.6], [38, 61.2], [33.3, 66.4]], 2.8, f.skin);
      limb([[33.5, 66.2], [32.2, 68], [31.3, 69.1]], 2, f.skin);
      oval(31.5, 69.3, 1.1, 1.45, "#ae7a56", .3);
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
  const PHONES = [[41, 46, 0.25], [30.4, 69, -0.23], [43.5, 52, 0.3], [43, 48.5, 0.2]];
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
    const phone = [px + Math.sin(angle) * GLASS_TIP, py - Math.cos(angle) * GLASS_TIP];
    const entry = lower ? [left ? 0 : 100, 19] : [29, 0];
    const exit = upper ? [left ? 0 : 100, 73] : [left ? 58 : 67, 80];
    // Reach orange from the side of the mattress. His handset sits near the floor.
    const arrival = curve(entry, [
      [lower ? [left ? 12 : 84, 19] : [29, 5], [29, 10], [29, 21]],
      [[29, 30], k === 1 ? [22, 38] : [28, 37], k === 1 ? [23, 45] : [31, 41]],
      [k === 1 ? [22, py - 9] : [32, 45], [px - 3, py - 2], phone],
    ]);
    // Send each cord clear of the face and the colour of the friend's clothes. Orange's
    // loop slips around his hanging hand, then follows the floor underneath the bed.
    const departure = k === 1 ? curve(phone, [
      [[px - 1, py - 11], [px - 11, py - 12], [px - 10, py - 2]],
      [[px - 9, 75], [45, 75], [55, 74]],
      [[67, 73], upper ? [91, 73] : [exit[0], 76], exit],
    ]) : curve(phone, [
      [[px + 1, py - 13], [px + 14, py - 15], [px + 17, py - 8]],
      [[px + 23, py + 1], [left ? 52 : 70, 63], [left ? 52 : 70, 68]],
      [[left ? 52 : 70, 74], upper ? [left ? 12 : 90, 73] : [exit[0], 76], exit],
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
    const delay = k * .045;
    return {
      incoming: ease(span(.01 + delay, .28 + delay, q)),
      emerging: ease(span(.28 + delay, .62 + delay, q)),
      onward: ease(span(.62 + delay, .85 + delay, q)),
    };
  }
  function progress() {
    if (still.matches) return 1;
    const section = sec.getBoundingClientRect();
    const approach = .12 * H;
    return clamp((approach - section.top) / Math.max(1, section.height - H + approach));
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
    const arrival = still.matches ? 1 : -sec.getBoundingClientRect().top / H;
    const t = still.matches ? 0 : now / 1000;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    rooms.forEach((rm, k) => {
      const a = ease(span(-0.67 + k * 0.065, -0.22 + k * 0.065, arrival));   // the room is cut into the paper
      const on = ease(span(.25, .53, a));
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
