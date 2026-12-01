// The same four cords pass between the opening, the illustrated rooms, the film and the doors.
// Each scene owns the pixels inside its artwork. The connecting lengths use those scenes' actual
// viewport coordinates, so a scroll jump or a change of direction retraces exactly the same stitch.
(() => {
  const intro = document.querySelector(".intro");
  const mark = intro?.querySelector(".intro-mark");
  const brand = document.querySelector(".brand-block");
  const tagline = document.querySelector(".tagline-block");
  const beds = document.querySelector(".beds");
  const track = document.querySelector("#wilder-press .wp-track");
  const film = track?.querySelector(".wp-stage");
  const mission = document.querySelector(".mission-story");
  if (!mark || !brand || !tagline || !beds || !film || !mission) return;

  const colors = ["#648DE2", "#F59A6B", "#6BC4C0", "#C8A52E"];
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  canvas.className = "threads";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const clamp = n => Math.max(0, Math.min(1, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  let W = 0, H = 0, density = 0, raf = 0, painted = false;

  // Stop a downward-running Bézier precisely at the moving tip, with a round cap.
  function pointOn(a, b, c, d, t) {
    const s = 1 - t;
    return s*s*s*a + 3*s*s*t*b + 3*s*t*t*c + t*t*t*d;
  }
  function draw(start, curves, tipY, color, width) {
    if (tipY <= start[1] || start[1] > H + width) return;
    let [x, y] = start;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (const [ax, ay, bx, by, ex, ey] of curves) {
      if (tipY < ey) {
        let lo = 0, hi = 1;
        for (let n = 0; n < 13; n++) {
          const t = (lo + hi) / 2;
          if (pointOn(y, ay, by, ey, t) < tipY) lo = t;
          else hi = t;
        }
        const t = (lo + hi) / 2;
        const x1 = mix(x, ax, t), y1 = mix(y, ay, t);
        ctx.bezierCurveTo(x1, y1, mix(x1, mix(ax, bx, t), t), mix(y1, mix(ay, by, t), t),
          pointOn(x, ax, bx, ex, t), pointOn(y, ay, by, ey, t));
        break;
      }
      ctx.bezierCurveTo(ax, ay, bx, by, ex, ey);
      x = ex; y = ey;
      if (y > H + width) break;
    }
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  // The opening writes all four lanes from left to right. Continue each lane where it meets
  // the rounded end of the last upstroke. The fallback projects the same source SVG.
  function wOrigin(k) {
    const r = mark.getBoundingClientRect();
    const a = window.WilderOpeningAssets;
    const cap = a?.tipR ?? { c: [843.73, 310.48], dir: [.569435, -.822036], r: 26.9, off: -.534, hw: 27.39 };
    const [dx, dy] = cap.dir;
    const offset = cap.off + (k * .5 - .75) * cap.hw;
    const forward = Math.sqrt(cap.r * cap.r - offset * offset) - .8;
    const x = cap.c[0] + dx * forward - dy * offset;
    const y = cap.c[1] + dy * forward + dx * offset;
    if (a && mark.classList.contains("intro-ready")) {
      const unit = r.width / a.phone[0];
      return [r.left + (a.tx + a.k * x) * unit, r.top + (a.ty + a.k * y) * unit];
    }
    const w = r.width * .76, h = r.height * .39;
    const unit = Math.min(w / 797, h / 625);
    return [r.left + r.width / 2 + (x - 522.5) * unit,
      r.top + r.height * .59 + h / 2 + (y - 486.5) * unit];
  }

  // The first bend runs upward. Reveal it along its own curve until the tip has turned
  // back down, where the normal page-following stroke can pick it up.
  function leaveMark(start, right, lift, lane, progress, color, pen) {
    const [x, y] = start;
    const bottom = y + lift * .6;
    if (bottom < -pen || !progress) return bottom;
    const cx = x + lift * .693;
    const cy = y - lift;
    const crest = y - lift + lane;
    const t = Math.min(1, progress / .45);
    const ax = mix(x, cx, t), ay = mix(y, cy, t);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(ax, ay, mix(ax, mix(cx, right, t), t), mix(ay, mix(cy, crest, t), t),
      pointOn(x, cx, right, right, t), pointOn(y, cy, crest, bottom, t));
    ctx.strokeStyle = color; ctx.lineWidth = pen; ctx.stroke();
    return bottom;
  }

  function fromMark(k, room, all, b, tag, textLeft, unspool, bedProgress, pen) {
    const start = wOrigin(k);
    const gap = Math.max(3.9, Math.min(8, W * .009));
    const lane = (k - 1.5) * gap;
    const margin = Math.min(W * .068, 90);
    // Keep the text clear. The bundle crosses the paper in the space between the two headlines.
    const right = W - margin - lane;
    const spread = gap * 1.5;
    const left = Math.max(spread + pen, Math.min(margin, textLeft - spread - pen - 5)) + lane;
    const by = b.top + b.height * .50, ty = tag.top + tag.height * .50;
    const crown = all[0].rect.top;
    const fan = crown - H * .34;
    const stem = W * .50 + lane;
    const lift = Math.min(H * .16, (right - start[0]) * .86);
    const turned = leaveMark(start, right, lift, lane, unspool, colors[k], pen);
    if (unspool <= .45) return;
    const curves = [
      [right, mix(turned, by - H * .31, .3), right, by - H * .47, right, by - H * .31],
      [right, by - H * .07, right - W * .012, by + H * .16, right - W * .025, by + H * .23],
      [right - W * .12, by + H * .47, left + W * .11, ty - H * .47, left, ty - H * .28],
      [left, ty - H * .16, left, ty + H * .13, left, ty + H * .22],
      [left + W * .036, ty + H * .43, stem, fan - H * .11, stem, fan],
    ];
    const [ex, ey] = room.entry;
    // In a two-row layout, reach the bottom pair along the outside edge of their own pictures.
    const sideEntry = Math.abs(ex - room.rect.left) < 1 || Math.abs(ex - room.rect.right) < 1;
    if (sideEntry) {
      const sign = ex < W / 2 ? -1 : 1;
      const gutter = ex + sign * Math.min(W * .026, 16);
      curves.push([stem, fan + H * .1, gutter, crown - H * .18, gutter, crown - H * .035],
        [gutter, crown + H * .06, gutter, ey, ex, ey]);
    } else {
      curves.push([stem, fan + H * .13, ex, ey - H * .15, ex, ey]);
    }
    const readingLine = H * .70 + bedProgress * H * .65 - k * 2;
    const lead = mix(readingLine, Math.max(readingLine, ey + pen), room.reveal);
    const tip = mix(turned, Math.max(turned + H * .22, lead), (unspool - .45) / .55);
    draw([right, turned], curves, tip, colors[k], pen);
  }

  function toFilm(k, room, all, lane, section, stage, build, pen) {
    if (!room.onward) return;
    const start = room.exit, [sx, sy] = start;
    // The friends have to clear the bottom row before their paths can gather around the calendar.
    const floor = Math.max(...all.map(r => r.rect.bottom));
    const seam = (W < 700 ? 4.5 : 10) + k * (W < 700 ? 2.8 : 4.3);
    const collect = floor + H * .135 + k * 3;
    const curves = [];
    let x = sx, y = sy;
    const sideExit = Math.abs(sx - room.rect.left) < 1 || Math.abs(sx - room.rect.right) < 1;
    if (sideExit) {
      x = sx + (sx < W / 2 ? -1 : 1) * Math.min(W * .04, 25);
      y = floor + H * .037;
      curves.push([x, sy, x, y - H * .09, x, y]);
    }
    const bundle = W * .37 + (k - 1.5) * Math.min(6, W * .012);
    curves.push([x, mix(y, collect, .45), bundle, mix(y, collect, .73), bundle, collect]);
    // Use the track top for the approach and the pinned stage for the last turn into the rail.
    const bend = Math.max(collect + H * .12, section.top - H * .08);
    const railY = lane.top + lane.height / 2;
    const corner = Math.min(H * .105, Math.max(10, (railY - bend) * .34));
    curves.push([bundle, mix(collect, bend, .41), seam, mix(collect, bend, .48), seam, bend],
      [seam, bend + H * .12, seam, railY - corner, seam, railY - corner * .82],
      [seam, railY - corner * .25, seam, railY, lane.left, railY]);

    const tip = mix(sy, Math.max(sy, H * .84, stage.top + H * (.16 + build * .89)), room.onward);
    // While the room is pinned, its outgoing tip stays on this screen. The next section is still
    // far below it in document space; measuring that section must not pull the tip offscreen.
    const visibleTip = stage.top > H ? mix(sy, Math.max(sy, H * .86), room.onward) : tip;
    // The supply stays connected to the left side while progress moves across the rail.
    draw(start, curves, visibleTip, colors[k], pen);
  }

  // While the calendar board is up, the first three friends' threads end at the knot on their own
  // calendar (calendars.js lowers each strip on its thread). They come down the left of the board,
  // each in its own lane, and hook into the knot from the left, so no thread crosses a calendar.
  function toKnot(k, room, all, knot, pen) {
    if (!room.onward) return;
    const [sx, sy] = room.exit;
    const floor = Math.max(...all.map(r => r.rect.bottom));
    const hook = Math.min(H * .06, 30);
    const gutter = knot.x - Math.min(40, W * .03) - k * Math.min(7, W * .012);
    const collect = Math.min(floor + H * .09 + k * 3, knot.y - hook * 2);
    if (collect <= sy) return;
    const curves = [];
    let x = sx;
    if (Math.abs(sx - room.rect.left) < 1 || Math.abs(sx - room.rect.right) < 1) {
      x = sx + (sx < W / 2 ? -1 : 1) * Math.min(W * .04, 25);
      curves.push([x, sy, x, mix(sy, collect, .4), x, mix(sy, collect, .5)]);
    }
    const from = curves.length ? mix(sy, collect, .5) : sy;
    curves.push([x, mix(from, collect, .55), gutter, mix(from, collect, .45), gutter, collect],
      [gutter, mix(collect, knot.y, .5), gutter, knot.y - hook, gutter, knot.y - hook * .5],
      [gutter, knot.y - hook * .1, mix(gutter, knot.x, .45), knot.y, knot.x, knot.y]);
    draw([sx, sy], curves, mix(sy, knot.y + 1, room.onward), colors[k], pen);
  }

  function fromFilm(k, lane, entry, tools, tip) {
    if (!entry || !entry.opacity) return;
    const y = lane.top + lane.height / 2, x = lane.right;
    if (entry.y <= y || y >= H) return;
    const besidePicker = tools && tools.width && tools.left > x;
    const gutter = Math.min(28, (besidePicker ? tools.left : W) - x - 2);
    const radius = Math.max(2, gutter * (1 - .21 * k));
    const edge = x + radius;
    const turn = Math.min(radius, (entry.y - y) * .28);
    // Keep the outside bend in the gutter beside the controls. The rest falls
    // beyond the viewport until the four doorways themselves scroll into view.
    const straight = Math.min(entry.y, Math.max(y + turn, besidePicker ? tools.bottom + 3 : y + turn, entry.y - H * .14));
    const span = entry.y - straight;
    ctx.globalAlpha = entry.opacity;
    draw([x, y], [
      [x + radius * .55, y, edge, y + turn * .45, edge, y + turn],
      [edge, y + turn, edge, straight, edge, straight],
      [edge, straight + span * .48, entry.x, entry.y - span * .45, entry.x, entry.y],
    ], tip, colors[k], 2);
    ctx.globalAlpha = 1;
  }

  function sleepCanvas() {
    if (!density) return;
    canvas.width = canvas.height = 1;
    density = 0;
  }
  function frame() {
    raf = 0;
    if (painted) ctx.clearRect(0, 0, W, H);
    painted = false;
    const opening = intro.getBoundingClientRect(), end = mission.getBoundingClientRect();
    if (still.matches || opening.top > 0 || end.top < -1) return sleepCanvas();
    const w = document.documentElement.clientWidth, h = innerHeight, scale = window.WilderPaper.density(w, h);
    W = w; H = h;
    const p = clamp(-opening.top / Math.max(1, opening.height - H));
    const unspool = smooth((p - .81) / .19);
    if (!unspool) return sleepCanvas();
    const bed = window.wilderBedCords?.();
    if (!bed) return sleepCanvas();
    const section = track.getBoundingClientRect(), stage = film.getBoundingClientRect();
    const rail = window.wilderFilmRail;
    const progress = rail?.progress || 0;
    const pen = bed.width;
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const b = brand.getBoundingClientRect(), tag = tagline.getBoundingClientRect();
    const rooms = bed.rooms;
    const arrival = Math.max(...rooms.map(r => r.entry[1])) > -pen;
    const textLeft = arrival ? Math.min(...Array.from(tagline.querySelectorAll(".intro-head span"), el => el.getBoundingClientRect().left)) : 0;
    const outgoing = rooms[0].onward > 0 && stage.top < H * 3 && stage.bottom > 0;
    const build = window.wilderBuild || 0;
    const turnAt = window.WilderFilm?.railTurnAt ?? 1;
    const leaving = progress > turnAt && stage.top < H && stage.bottom > 0;
    if (!arrival && !outgoing && !leaving) return sleepCanvas();
    const pw = Math.round(W * scale), ph = Math.round(H * scale);
    if (canvas.width !== pw || canvas.height !== ph || density !== scale) {
      density = scale;
      canvas.style.width = W + "px"; canvas.style.height = H + "px";
      canvas.width = pw; canvas.height = ph;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    }
    const lanes = outgoing || leaving ? Array.from(film.querySelectorAll(".wp-cord-lane"), el => el.getBoundingClientRect()) : [];
    const entries = leaving ? window.wilderMissionCordEntry?.() : null;
    const knots = outgoing ? window.wilderCalendarKnots?.() : null;
    const tools = leaving ? film.querySelector(".wp-scene-tools")?.getBoundingClientRect() : null;
    ctx.save();
    // The whole room blocks the incoming run. Its canvas owns the cord leaving the handset.
    ctx.beginPath(); ctx.rect(0, 0, W, H);
    for (const {rect: r} of rooms) ctx.rect(r.left, r.top, r.right - r.left, r.bottom - r.top);
    ctx.clip("evenodd");
    rooms.forEach((room, k) => {
      if (arrival) fromMark(k, room, rooms, b, tag, textLeft, unspool, bed.progress, pen);
      const lane = lanes[k];
      if (!lane?.width) return;
      if (outgoing) {
        // Cross-fade between "tied to my calendar" and "running on to the film's rail".
        const knot = k < 3 ? knots?.[k] : null;
        const tied = knot ? clamp(knot.presence) : 0;
        if (tied < 1) {
          ctx.globalAlpha = 1 - tied;
          toFilm(k, room, rooms, lane, section, stage, build, pen);
        }
        if (tied > 0) {
          ctx.globalAlpha = tied;
          toKnot(k, room, rooms, knot, pen);
        }
        ctx.globalAlpha = 1;
      }
      if (entries) {
        const exit = clamp((progress - turnAt) / (1 - turnAt));
        const tip = exit === 1 ? entries[k].y + 2 : mix(lane.top + lane.height / 2, stage.bottom + 2, exit);
        fromFilm(k, lane, entries[k], tools, tip);
      }
    });
    ctx.restore();
    painted = true;
  }

  function schedule() { if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener("scroll", schedule, {passive: true});
  addEventListener("resize", schedule);
  window.WilderPaper.watchDensity(schedule);
  addEventListener("wilder:railchange", schedule);
  addEventListener("wilder:buildchange", schedule);
  still.addEventListener("change", schedule);
  new ResizeObserver(schedule).observe(document.body);
  new MutationObserver(schedule).observe(mark, {attributes: true, attributeFilter: ["class"]});
  schedule();
})();
