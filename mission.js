// Wilder's mission, told in pictures: "Get people out into the world on as many adventures as they
// can, meeting new people and building bonds that last."
// The section stays pinned while scrolling through it (style.css .mission-story) and scrolling plays four
// parts, each with its words fading in underneath:
//   1. "Get people out into the world": four homes, one per friend (they live apart and only meet on
//      the trip); one after another each front door swings open onto a bright landscape and its friend
//      walks out.
//   2. "on as many adventures as they can": photos of trips are dealt onto a pile, fast, every one a
//      different kind of trip (hiking, surfing, skiing, a city, a road trip, sailing, camping, a
//      festival, cycling, kayaking, a train, a market): any kind of travel counts.
//   3. "meeting new people": the last photo, the four friends round a fire with new people.
//   4. "building bonds that last": every photo flies up and hangs on strings in the friends' four
//      colours, like a garland in a shared room.
// Every picture is drawn in its own 100 x 75 units, in the storybook's flat paper-cut style.
(() => {
  const sec = document.querySelector(".mission-story");
  if (!sec) return;
  const stage = sec.querySelector(".ms-stage"), cv = sec.querySelector(".ms-art"), c = cv.getContext("2d");
  const parts = [...sec.querySelectorAll(".ms-line span")];
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = v => Math.min(1, Math.max(0, v));
  const span = (a, b, v) => clamp((v - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;
  const rand = k => { const n = Math.sin(k * 91.7 + 3.1) * 43758.5; return n - Math.floor(n); };
  const FRIENDS = ["#648DE2", "#F59A6B", "#6BC4C0", "#C8A52E"];
  const NEW = ["#9b7fc4", "#e0697f", "#7fae6a", "#d98f3c"];          // people they meet on the way
  const SKIN = ["#d7a37f", "#a8724f", "#e5bb98", "#8b5d44", "#c99272", "#6f4a36", "#e2b08c", "#9a6a4c"];
  const HAIR = ["#3a2a22", "#1d1513", "#8a5a33", "#171111", "#5a3a22", "#2a1e18", "#b07a3c", "#1d1513"];
  const cordWidth = w => Math.max(2.5, Math.min(4, w / 350 + 1));
  const entryX = (k, w) => w * 0.84 + (k - 1.5) * (cordWidth(w) + 2);
  const doorShut = .167;
  const progress = r => still.matches ? 1 : clamp(-r.top / Math.max(1, r.height - innerHeight));

  // The connecting page canvas meets the entering artwork at these exact four points.
  window.wilderMissionCordEntry = () => {
    const r = stage.getBoundingClientRect(), q = progress(sec.getBoundingClientRect());
    return FRIENDS.map((_, k) => ({x: r.left + entryX(k, r.width), y: r.top, arrival: 1,
      opacity: q < doorShut + k * .012 ? 1 : 0}));
  };

  // ---- drawing helpers -------------------------------------------------------------------------
  function shape(pts, fill) {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath(); c.fillStyle = fill; c.fill();
  }
  function oval(x, y, rx, ry, fill) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
  function box(x, y, w, h, fill, r = 0) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); }
  function stroke(pts, w, col) {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.lineWidth = w; c.strokeStyle = col; c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
  }
  function sky(a, b, h = 75) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); box(0, 0, 100, 75, g); }
  // A small person standing at (x, y) = between the feet, s = scale (1 = 13 units tall).
  // pose: walk, up (arms raised), sit; n picks skin and hair.
  function fig(x, y, s, col, n = 0, pose = "", extra) {
    const sk = SKIN[n % SKIN.length], hr = HAIR[n % HAIR.length], leg = "#5d6b80";
    c.save(); c.translate(x, y); c.scale(s, s);
    if (pose === "sit") {
      stroke([[-1, -3.5], [2.5, -3.5], [3, 0]], 1.6, leg);
      box(-2.4, -9.5, 3.6, 6.5, col, 1.4);
      stroke([[0, -8], [2.4, -5]], 1.1, col);
      oval(-0.6, -11.2, 1.9, 1.9, sk); oval(-1, -12.2, 1.9, 1.1, hr);
    } else {
      const w = pose === "walk" ? 1.4 : 0.6;
      stroke([[-w * 0.4, -5.5], [-w, 0]], 1.5, leg); stroke([[w * 0.4, -5.5], [w, 0]], 1.5, leg);
      if (extra) extra();
      box(-1.8, -10.6, 3.6, 5.6, col, 1.4);
      if (pose === "up") { stroke([[-1.4, -9.8], [-2.8, -13.2]], 1.1, col); stroke([[1.4, -9.8], [2.8, -13.2]], 1.1, col); }
      else { stroke([[-1.6, -9.6], [-2.2, -6.4]], 1.1, col); stroke([[1.6, -9.6], [2.2, -6.4]], 1.1, col); }
      oval(0, -12.4, 1.9, 1.9, sk); oval(-0.3, -13.4, 1.9, 1.1, hr);
    }
    c.restore();
  }
  const four = (xs, y, s, pose, extra) => xs.forEach((x, i) => fig(x, y, s, FRIENDS[i], i, pose, extra && (() => extra(i))));

  // ---- the trips: each draws a 100 x 75 photograph -----------------------------------------------
  const TRIPS = [
    // Hiking: a ridge line, a path, four walkers with rucksacks.
    t => { sky("#cfe0e2", "#f2dfbf"); shape([[0, 50], [18, 22], [30, 36], [48, 12], [66, 34], [80, 20], [100, 42], [100, 75], [0, 75]], "#8fa89a");
      shape([[42, 18], [48, 12], [54, 19], [50, 17]], "#f6efe2"); shape([[0, 58], [30, 48], [60, 54], [100, 46], [100, 75], [0, 75]], "#a9bf8e");
      stroke([[20, 75], [40, 62], [62, 58], [80, 52]], 3, "#e3cd9f");
      four([40, 48, 56, 64], 64 - 0, 1, "walk", i => box(1.4, -10, 2, 4, "#7a5c45", 0.6)); },
    // Surfing: sun, sea in bands, boards under arms.
    t => { sky("#bfe0e8", "#f7e3bd"); oval(80, 16, 6, 6, "#f6c25a");
      box(0, 38, 100, 14, "#6fb0c4"); box(0, 46, 100, 8, "#8cc4cf");
      for (let i = 0; i < 6; i++) stroke([[i * 18, 44 + (i % 2) * 3], [i * 18 + 8, 43 + (i % 2) * 3]], 0.8, "#eaf6f4");
      box(0, 54, 100, 21, "#ecd3a2"); oval(70, 47, 6, 1, "#F59A6B"); fig(70, 46.5, 0.7, NEW[1], 5, "up");
      four([22, 32, 42, 52], 66, 1, "", i => oval(2.6, -8, 1, 5, ["#f6efe2", "#e0697f", "#f6c25a", "#7fb3c4"][i])); },
    // Skiing: a white slope, pines, skis.
    t => { sky("#c8dcec", "#eef1f0"); shape([[0, 30], [40, 18], [100, 34], [100, 75], [0, 75]], "#f6f4ee");
      for (let i = 0; i < 7; i++) { const x = 6 + i * 15, y = 34 + (i % 3) * 4; shape([[x, y], [x + 3, y - 9], [x + 6, y]], "#5f8a72"); }
      shape([[0, 75], [100, 44], [100, 75]], "#e8edf0");
      [[30, 60], [44, 55], [58, 50], [72, 45]].forEach(([x, y], i) => { stroke([[x - 4, y + 1.5], [x + 4, y - 1]], 0.8, "#2b1219"); fig(x, y, 0.95, FRIENDS[i], i); }); },
    // A city: a skyline, a tram, a map held open.
    t => { sky("#d9e4e4", "#f4e2c4"); [[2, 24], [14, 14], [24, 30], [36, 8], [46, 22], [60, 16], [72, 28], [84, 12]].forEach(([x, h], i) =>
        { box(x, h + 10, 12, 60, i % 2 ? "#d4bfa0" : "#c8b394"); for (let j = 0; j < 5; j++) box(x + 3, h + 14 + j * 7, 2, 3, "#f6efe2"); });
      box(0, 58, 100, 17, "#cfc1a8"); box(56, 44, 34, 13, "#e0697f", 2); for (let j = 0; j < 4; j++) box(59 + j * 7.5, 47, 5, 4, "#f6efe2", 0.6);
      stroke([[56, 40], [90, 40]], 0.5, "#5b483a");
      four([14, 22, 30, 38], 68, 1); box(18, 54, 8, 5, "#f6efe2", 0.4); },
    // A road trip: a desert road to the horizon and a camper van.
    t => { sky("#f3d2a8", "#f6e6c8"); shape([[0, 40], [20, 30], [34, 38], [100, 36], [100, 75], [0, 75]], "#d9a874");
      shape([[46, 40], [54, 40], [80, 75], [20, 75]], "#8a7a6a"); stroke([[50, 42], [50, 75]], 0.8, "#f6efe2");
      box(58, 46, 28, 14, "#6BC4C0", 3); box(58, 52, 28, 3, "#f6efe2"); box(62, 48, 6, 4, "#e6f1f0", 0.6); box(71, 48, 6, 4, "#e6f1f0", 0.6);
      oval(64, 61, 2.6, 2.6, "#2b1219"); oval(80, 61, 2.6, 2.6, "#2b1219");
      four([10, 18, 26, 34], 66, 1, "up"); },
    // Sailing: open sea, a white sail, everyone on deck.
    t => { sky("#c7e1ea", "#eef3ec"); box(0, 46, 100, 29, "#6aa6bd"); for (let i = 0; i < 8; i++) stroke([[i * 13, 56 + (i % 3) * 5], [i * 13 + 6, 55 + (i % 3) * 5]], 0.7, "#d9eef0");
      shape([[24, 48], [78, 48], [70, 56], [30, 56]], "#f6efe2"); stroke([[50, 48], [50, 8]], 0.9, "#7a5c45");
      shape([[51, 10], [51, 46], [74, 46]], "#fbf5ea"); shape([[49, 14], [49, 46], [32, 46]], "#f1e6d4");
      four([34, 40, 60, 66], 48, 0.8); },
    // Camping: a lake at golden hour, a tent, a small fire.
    t => { sky("#f2c79a", "#f6e2c0"); shape([[0, 36], [24, 24], [44, 34], [70, 20], [100, 34], [100, 75], [0, 75]], "#9a8a76");
      box(0, 40, 100, 12, "#e3b98a"); box(0, 52, 100, 23, "#a7b88a");
      shape([[56, 66], [66, 46], [76, 66]], "#F59A6B"); shape([[64, 66], [66, 50], [68, 66]], "#c8744c");
      shape([[38, 66], [40, 60], [42, 66]], "#f6a64a"); oval(40, 66.5, 3, 0.8, "#6f533c");
      [[26, 68], [32, 70], [48, 70], [52, 68]].forEach(([x, y], i) => fig(x, y, 0.9, FRIENDS[i], i, "sit")); },
    // A festival: a stage, beams of light, hands up.
    t => { sky("#e9c9b4", "#f3dcc0"); box(18, 14, 64, 30, "#5b483a", 1); box(20, 16, 60, 26, "#6e5a4a");
      ["#f6c25a", "#e0697f", "#6BC4C0"].forEach((col, i) => { c.globalAlpha = 0.35; shape([[30 + i * 20, 16], [24 + i * 20, 75], [40 + i * 20, 75]], col); c.globalAlpha = 1; });
      for (let i = 0; i < 12; i++) fig(4 + i * 8.4, 75, 1.05, i % 3 ? "#b59673" : NEW[i % 4], i, "up");
      four([30, 42, 54, 66], 75, 1.15, "up"); },
    // Cycling: fields in stripes and a long, flat road.
    t => { sky("#d4e6e0", "#f3e5c6"); for (let i = 0; i < 5; i++) box(0, 34 + i * 6, 100, 6, ["#c9d79a", "#a9bf8e", "#e3cd8a", "#b7c98e", "#d8c78a"][i]);
      box(0, 62, 100, 13, "#cdbfa5"); stroke([[0, 68], [100, 68]], 0.6, "#f6efe2");
      [18, 38, 58, 78].forEach((x, i) => { stroke([[x - 4, 66], [x + 4, 66]], 0.6, "#2b1219");
        c.lineWidth = 0.7; c.strokeStyle = "#2b1219"; c.beginPath(); c.arc(x - 4, 66, 2.6, 0, 7); c.stroke(); c.beginPath(); c.arc(x + 4, 66, 2.6, 0, 7); c.stroke();
        fig(x, 64, 0.9, FRIENDS[i], i, "sit"); }); },
    // Kayaking: a canyon river.
    t => { sky("#cfe2e4", "#f3e2c4"); shape([[0, 0], [30, 0], [24, 40], [34, 75], [0, 75]], "#c98d5e"); shape([[100, 0], [72, 0], [78, 36], [66, 75], [100, 75]], "#b97c50");
      shape([[30, 40], [76, 38], [70, 75], [30, 75]], "#6fb0c4"); for (let i = 0; i < 5; i++) stroke([[36 + i * 6, 48 + i * 5], [42 + i * 6, 48 + i * 5]], 0.6, "#dff0f2");
      [[44, 50], [58, 56], [42, 64], [56, 70]].forEach(([x, y], i) => { oval(x, y, 7, 1.4, FRIENDS[i]); stroke([[x - 5, y - 6], [x + 5, y - 1]], 0.6, "#7a5c45"); fig(x, y, 0.75, FRIENDS[i], i, "sit"); }); },
    // A train: green hills, a carriage, faces at the windows.
    t => { sky("#d4e6e6", "#f2e4c6"); shape([[0, 44], [26, 30], [52, 42], [78, 28], [100, 40], [100, 75], [0, 75]], "#9fbf8a"); shape([[0, 58], [100, 54], [100, 75], [0, 75]], "#86a876");
      box(6, 40, 88, 16, "#C8A52E", 3); box(6, 50, 88, 2.4, "#8d7631"); stroke([[0, 59], [100, 59]], 1, "#7a5c45");
      for (let j = 0; j < 6; j++) { box(10 + j * 14, 42, 10, 6, "#e6f1f0", 1); if (j > 0 && j < 5) { oval(15 + j * 14, 45.6, 1.6, 1.6, SKIN[j]); box(13 + j * 14, 46.8, 4, 1.4, FRIENDS[j - 1], 0.4); } }
      for (let j = 0; j < 7; j++) oval(14 + j * 12, 57, 1.8, 1.8, "#2b1219"); },
    // A market abroad: striped awnings and strings of lanterns.
    t => { sky("#f3d9b8", "#f6e6cc"); stroke([[0, 10], [50, 18], [100, 10]], 0.4, "#5b483a");
      for (let i = 0; i < 9; i++) oval(6 + i * 11, 12 + Math.sin(i / 8 * Math.PI) * 6, 1.8, 2.2, ["#e0697f", "#f6c25a", "#6BC4C0"][i % 3]);
      [[4, "#e0697f"], [36, "#6BC4C0"], [68, "#f6c25a"]].forEach(([x, col]) => { box(x, 30, 28, 30, "#d8c2a0"); for (let j = 0; j < 7; j++) box(x + j * 4, 26, 2, 8, j % 2 ? "#fbf5ea" : col);
        for (let j = 0; j < 5; j++) oval(x + 4 + j * 5, 50, 2, 1.6, ["#e0697f", "#f6c25a", "#7fae6a", "#F59A6B", "#9b7fc4"][(j + x) % 5]); });
      box(0, 62, 100, 13, "#d9c7a6"); four([22, 34, 58, 70], 72, 1.05); fig(46, 72, 1, NEW[0], 6, "", null); },
  ];
  // Meeting new people: the four friends round a fire with people they met on the way.
  const campRing = [[22, 58, FRIENDS[0], 0], [34, 52, NEW[0], 4], [48, 50, FRIENDS[1], 1], [62, 51, NEW[1], 5], [76, 56, FRIENDS[2], 2],
    [72, 70, NEW[2], 6], [30, 70, FRIENDS[3], 3], [52, 73, NEW[3], 7]];
  const seatedScale = y => y < 62 ? 1.05 : 1.15;
  function campfire(t) {
    sky("#f0c6a0", "#f6dfbf"); shape([[0, 34], [30, 22], [56, 32], [80, 18], [100, 30], [100, 75], [0, 75]], "#a1907a");
    box(0, 44, 100, 31, "#b9a27e");
    campRing.filter(r => r[1] < 62).forEach(([x, y, col, n]) => fig(x, y, seatedScale(y), col, n, "sit"));
    oval(50, 63, 7, 1.8, "#6f533c");
    const fl = 1 + 0.12 * Math.sin(t * 9);
    shape([[45, 63], [50, 63 - 9 * fl], [55, 63]], "#f6a64a"); shape([[47.5, 63], [50, 63 - 5 * fl], [52.5, 63]], "#f6d36a");
    campRing.filter(r => r[1] >= 62).forEach(([x, y, col, n]) => fig(x, y, seatedScale(y), col, n, "sit"));
  }
  const PHOTOS = [...TRIPS, campfire];
  const paperHeight = w => w * 0.855;

  // A photograph: paper border, the picture, a soft shadow under it.
  function photo(k, x, y, w, rot, t) {
    const m = w * 0.05, iw = w - 2 * m, ih = iw * 0.75, h = paperHeight(w);
    c.save(); c.translate(x, y); c.rotate(rot);
    c.shadowColor = "rgba(90,60,30,.28)"; c.shadowBlur = w * 0.05 * dpr; c.shadowOffsetY = w * 0.015 * dpr;
    box(-w / 2, -h / 2, w, h, "#fbf6ec", w * 0.008);
    c.shadowColor = "transparent";
    c.translate(-w / 2 + m, -h / 2 + m);
    c.beginPath(); c.rect(0, 0, iw, ih); c.clip();
    c.scale(iw / 100, ih / 75);
    PHOTOS[k](t);
    c.restore();
  }

  // ---- the door (part 1) --------------------------------------------------------------------------
  // Four homes, one per friend: they live apart and only meet on the trip. Laid out like the rooms of
  // the scene before (beds.js): one row on a wide screen, two by two on a tall one.
  const WALLS = [["#f3e3c8", "#e6cfa9"], ["#f4dccb", "#e8c6ad"], ["#e3ece0", "#cfdcc9"], ["#f3e6c0", "#e4d29f"]];
  function ground(k, p) {
    // Put the feet in the middle of the opening before turning onto the path outside.
    const sill = ease(span(0, .56, p)), outside = ease(span(.55, 1, p));
    return {x: mix(mix([33, 72, 36, 69][k], 52.8, sill), 60.7, outside), y: mix(77, 52.4, p)};
  }
  function crossing(k, q) {
    const t = q - k * .012, travel = ease(span(.027, .154, t));
    const phase = travel * 8, step = Math.min(7, Math.floor(phase)), swing = phase - step;
    const stride = (step % 2 ? -1 : 1) * Math.sin(swing * Math.PI);
    // Each sole stays planted while the opposite foot advances to its next foothold.
    const feet = [-1, 1].map((side, i) => {
      const moves = i === step % 2;
      const progress = moves ? mix(clamp((step - 1) / 7), clamp((step + 1) / 7), ease(swing)) : step / 7;
      const point = ground(k, progress), scale = mix(1.86, .98, progress);
      return {x: point.x + side * scale * 1.1, y: point.y, lift: moves ? Math.abs(stride) * 1.28 : 0, progress};
    });
    const walk = (feet[0].progress + feet[1].progress) / 2, size = mix(1.86, .98, walk);
    const x = (feet[0].x + feet[1].x) / 2, y = (feet[0].y + feet[1].y) / 2 - Math.abs(stride) * .45;
    const side = k % 2 ? 1 : -1;
    return {k, walk, stride, feet, size, x, y, side, ringX: x + side * size * 1.65, ringY: y - 8.15 * size,
      inside: feet.every(foot => foot.y <= 63.6), takeUp: ease(span(.097, .155, t)),
      open: ease(span(.006, .054, t)) * (1 - ease(span(.119, doorShut, t))), shut: t >= doorShut};
  }

  function doors(q) {
    const wide = W / H > 1.05, cols = wide ? 4 : 2, rows = 4 / cols;
    const rw = Math.min(W * (wide ? 0.88 : 0.9) / (cols + (cols - 1) * 0.07), H * (wide ? 0.50 : 0.56) / (rows * 0.87));
    const rh = rw * 0.8, gap = rw * 0.07, u = rw / 100;
    const x0 = (W - cols * rw - (cols - 1) * gap) / 2, y0 = H * .44 - (rows * rh + (rows - 1) * gap) / 2;
    const homes = FRIENDS.map((_, k) => ({...crossing(k, q), row: Math.floor(k / cols), u,
      left: x0 + (k % cols) * (rw + gap), top: y0 + Math.floor(k / cols) * (rh + gap)}));
    for (const h of homes) {
      c.save(); c.translate(h.left, h.top); c.scale(u, u);
      c.beginPath(); c.roundRect(0, 0, 100, 80, 2.4); c.clip();
      hallway(h.k, h.open);
      if (!h.inside) doorLeaf(h.k, h.open);
      box(36, 64, 28, .8, "#a88767");
      c.restore();
    }
    for (const h of homes) {
      c.save(); c.translate(h.left, h.top); c.scale(u, u);
      if (!h.shut) {
        residentCord(h, y0);
        c.save();
        if (h.inside) { c.beginPath(); c.rect(37, 16, 26, 48); c.clip(); }
        walker(h);
        c.restore();
      }
      if (h.inside) doorLeaf(h.k, h.open);
      c.restore();
    }
  }

  function hallway(k, opening) {
    const wall = c.createLinearGradient(0, 0, 0, 80); wall.addColorStop(0, WALLS[k][0]); wall.addColorStop(1, WALLS[k][1]);
    box(0, 0, 100, 80, wall);
    box(0, 64, 100, 16, "#c9ab86"); box(0, 63.4, 100, 1, "#d8bd98");
    [() => { box(12, 26, 10, 1.2, "#8f7056"); stroke([[15, 27], [14, 40]], 3, "#7f9a8a"); },
     () => { oval(17, 32, 6, 8, "#8f7056"); oval(17, 32, 5, 7, "#dfe9ea"); },
     () => { box(12, 52, 9, 12, "#b38d6b", 1); oval(16.5, 46, 6, 7, "#7ea36c"); },
     () => { box(10, 22, 14, 11, "#8f7056"); box(11, 23, 12, 9, "#e7b99a"); }][k]();
    const sky = c.createLinearGradient(0, 16, 0, 64); sky.addColorStop(0, "#cfe3e6"); sky.addColorStop(1, "#f6e6c4");
    box(37, 16, 26, 48, sky);
    shape([[37, 46], [45, 40], [52, 44], [58, 38], [63, 42], [63, 64], [37, 64]], "#9fbf8a");
    shape([[37, 52], [50, 49], [63, 51], [63, 64], [37, 64]], "#86a876");
    oval(56 - k * 2, 26, 2.8, 2.8, "#f6c25a");
    c.save(); c.globalAlpha *= .40 * opening;
    shape([[37, 64], [63, 64], [77, 80], [23, 80]], "#fff4d8"); c.restore();
  }

  function doorLeaf(k, opening) {
    // The hinge stays fixed. The free edge moves outward into the landscape, then back across it.
    const width = mix(26, 2.85, opening), depth = 3.2 * Math.sqrt(1 - (width / 26) ** 2);
    const corner = (x, y) => [37 + x * width, 16 + y + (1 - 2 * y / 48) * x * depth];
    const panel = (x1, y1, x2, y2, color) => shape([corner(x1, y1), corner(x2, y1), corner(x2, y2), corner(x1, y2)], color);
    panel(0, 0, 1, 48, ["#a57d5e", "#8f6f8a", "#6f8c80", "#b0805a"][k]);
    panel(.12, 3.5, .88, 21, "rgba(253,245,226,.23)"); panel(.12, 26, .88, 44.5, "rgba(253,245,226,.23)");
    const [x, y] = corner(.84, 25);
    oval(x, y, Math.max(.3, width * .034), .86, "#edce88");
    box(35, 14, 30, 2, "#8f7056"); box(35, 16, 2, 48, "#8f7056"); box(63, 16, 2, 48, "#8f7056");
  }

  function walker(h) {
    const {k, x, y, size, stride, side} = h;
    c.save(); c.translate(x, y); c.scale(size, size);
    oval(0, .35, 2.8, .66, "rgba(92,64,42,.16)");
    h.feet.forEach((foot, i) => {
      const s = i ? 1 : -1, fx = (foot.x - x) / size, fy = (foot.y - y) / size - foot.lift;
      stroke([[s * .85, -5.35], [mix(s * .85, fx, .52) + s * .23, -2.7 + fy * .46], [fx, fy - .38]], 1.55, i ? "#647184" : "#516073");
      stroke([[fx, fy - .44], [fx + .48, fy - .22]], 1.45, "#564b48");
    });
    for (const s of [-1, 1]) {
      const swing = s * stride;
      stroke([[s * 1.55, -9.25], [s * 2.3 + swing * .5, -7.65], [s * 2.55 + swing * .77, -6.35 - swing * .34]], 1.1, SKIN[k]);
      stroke([[s * 1.4, -9.55], [s * 2.2 + swing * .4, -8]], 1.67, FRIENDS[k]);
    }
    box(-1.9, -10.2, 3.8, 5.42, FRIENDS[k], 1.3);
    oval(0, -11.9, 1.79, 2.05, SKIN[k]); oval(-.12, -12.56, 1.88, 1.55, HAIR[k]);
    if (k === 2) oval(-1.38, -13.27, 1, .95, HAIR[k]);
    const bag = ["#354f76", "#9a5837", "#416f67", "#897141"][k];
    stroke([[-.74, -9.76], [-.63, -8.73]], .58, bag); stroke([[.82, -9.77], [1.01, -8.68]], .58, bag);
    box(-1.47, -9, 3.05, 3.26, bag, .72);
    stroke([[-.96, -7.55], [.93, -7.55]], .24, "#e4d3b3");
    oval(side * 1.65, -8.15, .41, .47, "#d8bd8b");
    c.restore();
  }

  function residentCord(h, topRowY) {
    // One continuous doubled luggage cord: both sides of the fold return to the bag loop. As the
    // walker takes up slack the bend runs along the actual curve, including around the lower cards.
    const {k, row, u, left, top, side, takeUp, walk, ringX, ringY} = h;
    const x = (entryX(k, W) - left) / u, y = -top / u, edge = side > 0 ? 78 : 22;
    const pen = cordWidth(W) / u;
    const points = [[x, y - pen * 4, 0]];
    function curve(ax, ay, bx, by, ex, ey) {
      const [sx, sy] = points[points.length - 1];
      const length = Math.hypot(ax - sx, ay - sy) + Math.hypot(bx - ax, by - ay) + Math.hypot(ex - bx, ey - by);
      const steps = Math.max(12, Math.min(120, Math.ceil(length * u / 9)));
      for (let j = 1; j <= steps; j++) {
        const t = j / steps, v = 1 - t;
        const px = v*v*v*sx + 3*v*t*(v*ax + t*bx) + t*t*t*ex;
        const py = v*v*v*sy + 3*v*t*(v*ay + t*by) + t*t*t*ey;
        const [lx, ly, length] = points[points.length - 1];
        points.push([px, py, length + Math.hypot(px - lx, py - ly)]);
      }
    }
    if (!row) {
      curve(x, y * .74, edge, y * .60, edge, 0);
    } else {
      const entry = side > 0 ? 100 : 0, lane = entry + side * 4.9, upper = (topRowY - top) / u;
      curve(x, y + topRowY / u * .27, lane, y + topRowY / u * .25, lane, upper);
      curve(lane, 40, lane, 45, entry, 45);
    }
    // The cord rounds the jamb at floor level. Its last bit of slack lies behind the walker outside.
    const sill = ease(span(.20, .58, walk)), outside = ease(span(.77, 1, takeUp));
    const floorX = side < 0 ? 31 : 71.5, floorY = mix(73.5, 68.5, sill);
    const foldX = mix(mix(h.x + side * 6, 55 + side * 2, sill), 62.5, outside);
    const foldY = mix(mix(h.y - 2.5, 66.7, sill), 56.9, outside);
    if (!row) curve(edge, 25, floorX + side * 6.2, floorY - 1.7, floorX, floorY);
    else curve(edge, 45, floorX + side * 6.2, floorY - 1.7, floorX, floorY);
    curve(floorX - side * 4.2, floorY + 1.2, foldX, foldY + 3.3, foldX, foldY);
    const endOfSlack = points[points.length - 1][2];
    curve(foldX, foldY - 2.7, ringX + side * 3.2, ringY + 1.7, ringX, ringY);
    const offset = endOfSlack * takeUp;
    const index = points.findIndex(p => p[2] > offset), a = points[index - 1], b = points[index];
    const t = (offset - a[2]) / (b[2] - a[2]);
    const rest = [[mix(a[0], b[0], t), mix(a[1], b[1], t), offset], ...points.slice(index)];
    const total = rest[rest.length - 1][2];
    // A round hairpin travelling along the supply has two visible sides. Both end at the bag.
    const radius = pen * 2.1 * ease(span(.002, .055, takeUp));
    const sides = rest.map(([px, py, distance], i) => {
      const prev = rest[Math.max(0, i - 1)], next = rest[Math.min(rest.length - 1, i + 1)];
      const dx = next[0] - prev[0], dy = next[1] - prev[1], length = Math.hypot(dx, dy) || 1;
      const distanceFromFold = (distance - offset) / pen;
      const separation = radius * Math.min(1, (total - distance) / (pen * 3)) *
        (.04 + .96 * Math.exp(-distanceFromFold / 23));
      const nx = -dy / length * separation, ny = dx / length * separation;
      return [px - nx, py - ny, px + nx, py + ny];
    });
    c.save();
    if (takeUp === 1) { c.beginPath(); c.rect(37, 16, 26, 48); c.clip(); }
    c.beginPath(); c.moveTo(ringX, ringY);
    for (let i = sides.length - 2; i >= 0; i--) c.lineTo(sides[i][0], sides[i][1]);
    if (radius) {
      const direction = Math.atan2(rest[1][1] - rest[0][1], rest[1][0] - rest[0][0]);
      c.arc(rest[0][0], rest[0][1], radius, direction - Math.PI / 2, direction + Math.PI / 2, true);
    }
    for (const [, , px, py] of sides) c.lineTo(px, py);
    c.lineWidth = pen; c.strokeStyle = FRIENDS[k]; c.stroke(); c.restore();
  }

  // ---- layout and the scroll timeline ---------------------------------------------------------------
  let W = 0, H = 0, dpr = 1;
  function layout() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = stage.clientWidth; H = stage.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
  }
  let visible = false, raf = 0, lastProgress = -1;
  function schedule() {
    if (visible && !raf) raf = requestAnimationFrame(frame);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
  }).observe(sec);
  addEventListener("resize", schedule);
  still.addEventListener("change", schedule);
  const N = PHOTOS.length;
  // Four cords on every screen. In landscape they form two pairs of clotheslines.
  function garland(wide) {
    const columns = wide ? 2 : 1, rows = 4 / columns;
    const margin = W * 0.04, gutter = W * 0.04, width = (W - 2 * margin - (columns - 1) * gutter) / columns;
    const small = Math.min(width / 4.55, H * 0.60 / rows / 1.05);
    const gap = small * 1.02 + H * 0.023, firstY = H * 0.40 - ((rows - 1) * gap + small) / 2;
    const lines = FRIENDS.map((color, i) => ({
      color, left: margin + (i % columns) * (width + gutter), width,
      top: firstY + Math.floor(i / columns) * gap, dip: small * 0.14,
    }));
    return {small, lines};
  }
  const sag = (line, u) => line.top + Math.sin(u * Math.PI) * line.dip;
  function hangCord(line, p) {
    if (p <= 0) return;
    c.beginPath(); c.moveTo(line.left, line.top);
    for (let j = 1; j <= 32; j++) {
      const u = p * j / 32;
      c.lineTo(line.left + line.width * u, sag(line, u));
    }
    c.strokeStyle = line.color; c.lineWidth = cordWidth(W); c.lineCap = "round"; c.stroke();
    oval(line.left, line.top, 2.8, 2.8, "#8f7056");
    if (p > 0.99) oval(line.left + line.width, line.top, 2.8, 2.8, "#8f7056");
  }

  // Let the colours return with their owners at the fire. As the friends' picture lifts,
  // each loose end reaches a wall pin and pays out the line the other photographs will hang on.
  function unspool(q, lines, x, y, w, rot) {
    if (q <= 0.675 || q >= 0.845) return;
    const cs = Math.cos(rot), sn = Math.sin(rot);
    for (const [px, py, color, k] of campRing) {
      if (k >= FRIENDS.length) continue;
      const offset = k * 0.007, p = ease(span(0.675 + offset, 0.756 + offset, q));
      if (!p) continue;
      const scale = seatedScale(py);
      const localX = w * (-0.45 + 0.009 * (px - scale * 0.6));
      const localY = -paperHeight(w) / 2 + w * (0.05 + 0.009 * (py - scale * 7));
      const x0 = x + cs * localX - sn * localY, y0 = y + sn * localX + cs * localY;
      const line = lines[k], x3 = line.left, y3 = line.top;
      const x1 = x0 + (k === 2 ? 1 : -1) * w * (0.29 + k * 0.025), y1 = y0 - w * 0.12;
      const x2 = x3 - Math.min(W * 0.036, 24), y2 = mix(y0, y3, 0.65);
      c.save(); c.globalAlpha *= 1 - ease(span(0.779 + offset, 0.824 + offset, q));
      c.beginPath(); c.moveTo(x0, y0);
      // de Casteljau subdivision gives the exact prefix of the curve at the current scroll position.
      const ax = mix(x0, x1, p), ay = mix(y0, y1, p), bx = mix(x1, x2, p), by = mix(y1, y2, p);
      const cx = mix(x2, x3, p), cy = mix(y2, y3, p), dx = mix(ax, bx, p), dy = mix(ay, by, p);
      c.bezierCurveTo(ax, ay, dx, dy, mix(dx, mix(bx, cx, p), p), mix(dy, mix(by, cy, p), p));
      c.strokeStyle = color; c.lineWidth = cordWidth(W); c.lineCap = "round"; c.stroke(); c.restore();
    }
  }
  // Part 2 deals photos from q 0.2 to 0.62, fast; the fire photo lands at 0.66; at 0.8 they hang up.
  const dealAt = k => k < N - 1 ? 0.2 + k * 0.035 : 0.62;
  function frame() {
    raf = 0;
    if (!visible) return;
    const q = progress(sec.getBoundingClientRect()), t = q * 12;
    const resized = stage.clientWidth !== W || stage.clientHeight !== H || dpr !== Math.min(devicePixelRatio || 1, 2);
    if (q === lastProgress && !resized) return;
    if (resized) layout();
    lastProgress = q;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    c.lineCap = "round"; c.lineJoin = "round";
    // 1. The door (fades as the first photo lands on it).
    const doorFade = 1 - span(.207, .26, q);
    if (doorFade > 0) { c.save(); c.globalAlpha = doorFade; c.fillStyle = "#f2e5cf"; c.fillRect(0, 0, W, H); doors(q); c.restore(); }
    // 2-4. The photos: dealt onto the pile, then flown up onto the strings.
    const wide = W > H * 1.1, big = Math.min(W * (wide ? 0.42 : 0.8), H * 0.62 / 0.88);
    const {small, lines} = garland(wide);
    const hang = ease(span(0.76, 0.92, q));
    lines.forEach((line, i) => hangCord(line, ease(span(0.756 + i * 0.007, 0.837 + i * 0.007, q))));
    for (let k = 0; k < N; k++) {
      const d = ease(span(dealAt(k), dealAt(k) + (k < N - 1 ? 0.04 : 0.05), q));
      if (d <= 0) continue;
      // Only the top few photos of the pile need drawing until they are hung up.
      if (hang <= 0 && k + 4 < N && dealAt(k + 4) <= q) continue;
      const jx = (rand(k) - 0.5) * W * 0.06, jy = (rand(k + 9) - 0.5) * H * 0.04, jr = (rand(k + 3) - 0.5) * 0.16;
      const fromX = W * (k % 2 ? 1.35 : -0.35), fromY = H * 1.2;
      let x = mix(fromX, W / 2 + jx, d), y = mix(fromY, H * 0.42 + jy, d), rot = mix(k % 2 ? 0.8 : -0.8, jr, d), w = big * (k === N - 1 ? 1.08 : 1);
      const hk = ease(clamp(hang * 1.6 - (k / N) * 0.6));
      const group = k < 4 ? 0 : 1 + Math.floor((k - 4) / 3), line = lines[group];
      const slot = k < 4 ? k : (k - 4) % 3, u = (slot + 0.5) / (group === 0 ? 4 : 3);
      const gx = line.left + u * line.width, gy = sag(line, u);
      const angle = 0.075 * Math.sin(t + k * 1.7), half = paperHeight(small) / 2;
      x = mix(x, gx - Math.sin(angle) * half, hk); y = mix(y, gy + Math.cos(angle) * half, hk);
      w = mix(w, small, hk); rot = mix(rot, angle, hk);
      photo(k, x, y, w, rot, t);
      if (k === N - 1) unspool(q, lines, x, y, w, rot);
      if (hk > 0.92) {
        c.save(); c.globalAlpha = ease(span(0.92, 1, hk));
        c.translate(gx, gy); c.rotate(angle); box(-2.2, -3.2, 4.4, 8, "#9d704d", 0.9);
        box(-1.5, -2.7, 1.4, 6, "#d4ad80", 0.7); c.restore();
      }
    }
    // The words, one part at a time.
    const show = [span(0.04, 0.12, q), span(0.24, 0.32, q), span(0.64, 0.7, q), span(0.82, 0.9, q)];
    parts.forEach((el, i) => { const a = ease(show[i]); el.style.opacity = String(0.12 + 0.88 * a); });
  }
  addEventListener("scroll", schedule, {passive: true});
})();
