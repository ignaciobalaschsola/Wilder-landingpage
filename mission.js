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
  const walking = (k, q) => ease(span(0.07 + k * 0.018, 0.17 + k * 0.018, q));
  const cordOpacity = p => 1 - ease(span(0.66, 1, p));
  const progress = r => still.matches ? 1 : clamp(-r.top / Math.max(1, r.height - innerHeight));

  // The free end crosses the gap below the rail before it can enter the doors artwork.
  const entrance = stageTop => clamp(1 - stageTop / innerHeight);
  const approach = .065;

  // The page-wide cords and this canvas meet at the same four points, even during reverse scrolling.
  window.wilderMissionCordEntry = () => {
    const r = stage.getBoundingClientRect(), q = progress(sec.getBoundingClientRect());
    return FRIENDS.map((_, k) => ({ x: r.left + entryX(k, r.width), y: r.top, arrival: ease(clamp(entrance(r.top) / approach)), opacity: cordOpacity(walking(k, q)) }));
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
  function doors(q, reach) {
    const wide = W / H > 1.05, cols = wide ? 4 : 2, rowsN = 4 / cols;
    const rw = Math.min(W * (wide ? 0.88 : 0.9) / (cols + (cols - 1) * 0.07), (H * (wide ? 0.5 : 0.56) / rowsN) / 0.87);
    const rh = rw * 0.8, gap = rw * 0.07;
    const x0 = (W - cols * rw - (cols - 1) * gap) / 2, y0 = H * 0.44 - (rowsN * rh + (rowsN - 1) * gap) / 2;
    c.save(); c.beginPath(); c.rect(0, 0, W, H * reach); c.clip();
    FRIENDS.forEach((col, k) => {
      const walk = walking(k, q), a = cordOpacity(walk);
      if (!a) return;
      const row = Math.floor(k / cols), x = x0 + (k % cols) * (rw + gap), y = y0 + row * (rh + gap);
      const start = entryX(k, W), end = x + rw * (k % 2 ? 0.78 : 0.22);
      c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = cordWidth(W); c.lineCap = "round";
      c.beginPath(); c.moveTo(start, 0);
      if (row === 0) {
        c.bezierCurveTo(start, y0 * (0.25 + k * 0.025), end, y0 * 0.37, end, y);
      } else {
        const side = k % 2 ? x + rw : x, lane = side + (k % 2 ? gap : -gap) * 0.72;
        const sideY = y + rw * 0.45;
        c.bezierCurveTo(start, y0 * 0.27, lane, y0 * 0.25, lane, y0);
        c.bezierCurveTo(lane, sideY - gap, lane, sideY, side, sideY);
      }
      c.stroke(); c.restore();
    });
    c.restore();
    FRIENDS.forEach((_, k) => {
      const o = ease(span(0.02 + k * 0.018, 0.09 + k * 0.018, q)), row = Math.floor(k / cols), u = rw / 100;
      c.save(); c.translate(x0 + (k % cols) * (rw + gap), y0 + row * (rh + gap)); c.scale(u, u);
      c.beginPath(); c.roundRect(0, 0, 100, 80, 2.4); c.save(); c.clip();
      const inkHeight = Math.max(0, (H * reach - y0 - row * (rh + gap)) / u);
      door(k, o, walking(k, q), row, u, inkHeight);
      c.shadowColor = "rgba(110,76,40,.4)"; c.shadowBlur = 5 * u * dpr; c.shadowOffsetY = 1.2 * u * dpr;
      c.lineWidth = 6; c.strokeStyle = "#f2e5cf"; c.beginPath(); c.roundRect(-3, -3, 106, 86, 4); c.stroke();
      c.restore(); c.restore();
    });
  }
  // One home's wall and front door, in 100 x 80 units: the door swings open onto light and green
  // hills and the friend walks out through it, getting smaller as they go.
  function door(k, o, p, row, u, inkHeight) {
    const dw = 26, dh = 48, dx = 37, dy = 16;
    const wall = c.createLinearGradient(0, 0, 0, 80); wall.addColorStop(0, WALLS[k][0]); wall.addColorStop(1, WALLS[k][1]);
    box(0, 0, 100, 80, wall);
    box(0, 64, 100, 16, "#c9ab86"); box(0, 63.4, 100, 1, "#d8bd98");
    // Something of each home on the wall: a coat hook, a mirror, a plant, a picture.
    [() => { box(12, 26, 10, 1.2, "#8f7056"); stroke([[15, 27], [14, 40]], 3, "#7f9a8a"); },
     () => { oval(17, 32, 6, 8, "#8f7056"); oval(17, 32, 5, 7, "#dfe9ea"); },
     () => { box(12, 52, 9, 12, "#b38d6b", 1); oval(16.5, 46, 6, 7, "#7ea36c"); },
     () => { box(10, 22, 14, 11, "#8f7056"); box(11, 23, 12, 9, "#e7b99a"); }][k]();
    // Outside, through the doorway.
    c.save(); c.beginPath(); c.rect(dx, dy, dw, dh); c.clip();
    const g = c.createLinearGradient(0, dy, 0, dy + dh); g.addColorStop(0, "#cfe3e6"); g.addColorStop(1, "#f6e6c4");
    box(dx, dy, dw, dh, g);
    shape([[dx, dy + 30], [dx + 8, dy + 24], [dx + 15, dy + 28], [dx + 21, dy + 22], [dx + dw, dy + 26], [dx + dw, dy + dh], [dx, dy + dh]], "#9fbf8a");
    shape([[dx, dy + 36], [dx + 13, dy + 33], [dx + dw, dy + 35], [dx + dw, dy + dh], [dx, dy + dh]], "#86a876");
    oval(dx + 19 - k * 2, dy + 10, 2.8, 2.8, "#f6c25a");
    c.restore();
    // Light spilling onto the floor.
    c.save(); c.globalAlpha *= 0.4 * o; shape([[dx, dy + dh], [dx + dw, dy + dh], [dx + dw + 14, 80], [dx - 14, 80]], "#fff4d8"); c.restore();
    // The door leaf, turning on its hinge (left), seen narrower as it opens.
    const leaf = dw * (1 - 0.86 * o), wood = ["#a57d5e", "#8f6f8a", "#6f8c80", "#b0805a"][k];
    box(dx, dy, leaf, dh, wood); c.save(); c.globalAlpha *= 0.25; box(dx + leaf * 0.12, dy + 3, leaf * 0.76, 19, "#ffffff"); box(dx + leaf * 0.12, dy + 25, leaf * 0.76, 20, "#ffffff"); c.restore();
    oval(dx + leaf * 0.86, dy + dh * 0.52, 0.9, 0.9, "#e3c47a");
    box(dx - 2, dy - 2, dw + 4, 2, "#8f7056"); box(dx - 2, dy, 2, dh, "#8f7056"); box(dx + dw, dy, 2, dh, "#8f7056");
    // The friend: from the front of the room into the doorway and out.
    if (p < 1) {
      const x = mix(50 + (k % 2 ? 6 : -6), 50, p), y = mix(78, dy + dh - 3, p), sc = mix(1.9, 1.05, p);
      const shoulder = y - sc * 8.3, edge = k % 2 ? 78 : 22;
      c.save(); c.beginPath(); c.rect(0, 0, 100, inkHeight); c.clip();
      c.globalAlpha *= cordOpacity(p); c.lineWidth = cordWidth(W) / u; c.strokeStyle = FRIENDS[k];
      c.beginPath();
      if (row === 0) { c.moveTo(edge, 0); c.bezierCurveTo(edge, 26, edge, shoulder + 11, x, shoulder); }
      else { c.moveTo(k % 2 ? 100 : 0, 45); c.bezierCurveTo(edge, 45, edge, shoulder + 13, x, shoulder); }
      c.stroke(); c.restore();
      c.save(); c.globalAlpha *= 1 - span(0.85, 1, p); fig(x, y, sc, FRIENDS[k], k, "walk"); c.restore();
    }
  }

  // ---- layout and the scroll timeline ---------------------------------------------------------------
  let W = 0, H = 0, dpr = 1;
  function layout() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = stage.clientWidth; H = stage.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
  }
  let visible = false, raf = 0, lastProgress = -1, lastReach = -1;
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
    const reach = q < .26 && window.wilderFilmRail?.complete
      ? clamp((entrance(stage.getBoundingClientRect().top) - approach) / .62) : 0;
    if (q === lastProgress && reach === lastReach && !resized) return;
    if (resized) layout();
    lastProgress = q; lastReach = reach;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    c.lineCap = "round"; c.lineJoin = "round";
    // 1. The door (fades as the first photo lands on it).
    const doorFade = 1 - span(0.2, 0.26, q);
    if (doorFade > 0) { c.save(); c.globalAlpha = doorFade; c.fillStyle = "#f2e5cf"; c.fillRect(0, 0, W, H); doors(q, reach); c.restore(); }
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
  addEventListener("wilder:railchange", schedule);
})();
