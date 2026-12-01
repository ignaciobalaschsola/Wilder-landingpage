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
  function threadLayer(parent, className) {
    const canvas = document.createElement("canvas");
    canvas.className = className; canvas.setAttribute("aria-hidden", "true");
    parent.appendChild(canvas);
    return canvas.getContext("2d");
  }
  const pageInk = threadLayer(document.body, "threads");
  const filmInk = threadLayer(film, "wp-threads");
  const clamp = n => Math.max(0, Math.min(1, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  let W = 0, H = 0, raf = 0;

  // Stop a downward-running Bézier precisely at the moving tip, with a round cap.
  function pointOn(a, b, c, d, t) {
    const s = 1 - t;
    return s*s*s*a + 3*s*s*t*b + 3*s*t*t*c + t*t*t*d;
  }
  function draw(ctx, start, curves, tipY, color, width) {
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
  function leaveMark(ctx, start, right, lift, lane, progress, color, pen) {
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
    const turned = leaveMark(pageInk, start, right, lift, lane, unspool, colors[k], pen);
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
    draw(pageInk, [right, turned], curves, tip, colors[k], pen);
  }

  function toFilm(ctx, k, room, all, lane, section, stage, build, knot, transfer, captionBottom, pen) {
    if (!room.onward) return;
    const start = room.exit, [sx, sy] = start;
    const floor = Math.max(...all.map(r => r.rect.bottom));
    const gap = Math.min(5, (lane.left - 4) / 5);
    // Blue peels off closest to the board. The other three stay to its left until their own turn.
    const seam = Math.max(2, Math.min(lane.left * .21, 12)) + (3 - k) * gap;
    const collect = floor + H * .135 + k * 3;
    const curves = [];
    let x = sx, y = sy;
    const sideExit = Math.abs(sx - room.rect.left) < 1 || Math.abs(sx - room.rect.right) < 1;
    if (sideExit) {
      x = sx + (sx < W / 2 ? -1 : 1) * Math.min(W * .04, 25);
      y = floor + H * .037;
      curves.push([x, sy, x, y - H * .09, x, y]);
    }
    const bundle = W * .37 - (k - 1.5) * Math.min(6, W * .012);
    const bend = Math.max(collect + H * .12, section.top - H * .08);
    curves.push([x, mix(y, collect, .45), bundle, mix(y, collect, .73), bundle, collect],
      [bundle, mix(collect, bend, .41), seam, mix(collect, bend, .48), seam, bend]);

    const railY = lane.top + lane.height / 2;
    if (knot && stage.height < 560 && stage.width / stage.height > 1.45) {
      // In landscape the title sits left of the board. Route below the copy and
      // return up the margin of the tickets instead of stringing through the letters.
      const dock = smooth((transfer - .86) / .14);
      const baseline = Math.max(captionBottom + 18, stage.top + stage.height * .80) + k * gap;
      const base = mix(baseline, railY, dock);
      const riser = Math.max(seam + 4, knot.restX - (4 - k) * gap - 10);
      const tipX = mix(mix(knot.restX, riser, smooth(transfer / .23)), seam + pen, smooth((transfer - .52) / .34));
      const endX = mix(tipX, lane.left, dock);
      const endY = mix(knot.y, base, smooth((transfer - .15) / .42));
      const riseX = Math.min(endX, riser), turn = Math.min(20, (riseX - seam) * .5, (base - bend) * .5);
      if (turn < 0) return;
      const visibleTip = mix(sy, base + pen, room.onward);
      curves.push([seam, bend, seam, base - turn, seam, base - turn]);
      draw(ctx, start, curves, visibleTip, colors[k], pen);
      if (visibleTip < base - turn) return;
      ctx.beginPath(); ctx.moveTo(seam, base - turn);
      ctx.arcTo(seam, base, riseX, base, turn);
      const up = Math.max(0, base - endY);
      ctx.arcTo(riseX, base, riseX, endY, Math.min(turn, up * .45));
      ctx.arcTo(riseX, endY, endX, endY, Math.min(10, up * .4, (endX - riseX) * .7));
      ctx.lineTo(endX, endY);
      ctx.lineWidth = pen; ctx.strokeStyle = colors[k]; ctx.stroke();
      return;
    }
    const lift = smooth(transfer / .53), lower = smooth((transfer - .45) / .55);
    const eyeX = knot ? mix(knot.x, seam + pen, lift) : lane.left;
    const endX = knot ? mix(eyeX, lane.left, lower) : lane.left;
    const endY = knot ? mix(knot.y, railY, lower) : railY;
    if (endY <= bend) return;
    const radius = Math.max(0, Math.min(H * .05, endX - seam, (endY - bend) * .5));
    const turnY = endY - radius, shoulder = seam + radius;
    curves.push([seam, bend, seam, turnY, seam, turnY],
      [seam, turnY + .5523 * radius, shoulder - .5523 * radius, endY, shoulder, endY],
      [shoulder, endY, endX, endY, endX, endY]);
    const lead = knot ? endY + 1 : Math.max(sy, H * .84, stage.top + H * (.16 + build * .89));
    const tip = mix(sy, stage.top > H ? Math.max(sy, H * .86) : lead, room.onward);
    draw(ctx, start, curves, tip, colors[k], pen);
  }

  function fromFilm(ctx, k, lane, entry, tip) {
    const y = lane.top + lane.height / 2, x = lane.right;
    if (!entry || entry.y <= y || y >= H) return;
    // A quarter-circle turns into the exact vertical strand that enters the next canvas.
    const radius = Math.min(entry.x - x, entry.y - y);
    const turnY = y + radius;
    draw(ctx, [x, y], [
      [x + radius * .5523, y, entry.x, turnY - radius * .5523, entry.x, turnY],
      [entry.x, turnY, entry.x, entry.y, entry.x, entry.y],
    ], tip, colors[k], lane.height);
  }

  function prepare(ctx, width, height, density) {
    const canvas = ctx.canvas;
    const pw = Math.max(1, Math.round(width * density)), ph = Math.max(1, Math.round(height * density));
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw; canvas.height = ph;
    } else {
      ctx.resetTransform(); ctx.clearRect(0, 0, pw, ph);
    }
    ctx.setTransform(pw / width, 0, 0, ph / height, 0, 0);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
  }
  function sleep(ctx) {
    if (ctx.canvas.width !== 1) ctx.canvas.width = ctx.canvas.height = 1;
  }
  function frame() {
    raf = 0;
    const opening = intro.getBoundingClientRect(), end = mission.getBoundingClientRect();
    if (still.matches || opening.top > 0 || end.top < -1) { sleep(pageInk); sleep(filmInk); return; }
    const w = document.documentElement.clientWidth, h = innerHeight, scale = window.WilderPaper.density(w, h);
    W = w; H = h;
    const p = clamp(-opening.top / Math.max(1, opening.height - H));
    const unspool = smooth((p - .81) / .19);
    if (!unspool) { sleep(pageInk); sleep(filmInk); return; }
    const bed = window.wilderBedCords?.();
    if (!bed) { sleep(pageInk); sleep(filmInk); return; }
    const section = track.getBoundingClientRect(), stage = film.getBoundingClientRect();
    const rail = window.wilderFilmRail;
    const progress = rail?.progress || 0;
    const pen = bed.width;
    const b = brand.getBoundingClientRect(), tag = tagline.getBoundingClientRect();
    const rooms = bed.rooms;
    const arrival = Math.max(...rooms.map(r => r.entry[1])) > -pen;
    const textLeft = arrival ? Math.min(...Array.from(tagline.querySelectorAll(".intro-head span"), el => el.getBoundingClientRect().left)) : 0;
    const outgoing = rooms[0].onward > 0 && stage.top < H * 3 && stage.bottom > 0;
    const build = window.wilderBuild || 0;
    const turnAt = window.WilderFilm?.railTurnAt ?? 1;
    const leaving = progress > turnAt && stage.top < H && stage.bottom > 0;
    if (!arrival && !outgoing && !leaving) { sleep(pageInk); sleep(filmInk); return; }
    const lanes = outgoing || leaving ? Array.from(film.querySelectorAll(".wp-cord-lane"), el => el.getBoundingClientRect()) : [];
    const entries = leaving ? window.wilderMissionCordEntry?.() : null;
    const knots = outgoing ? window.wilderCalendarKnots?.() : null;
    const transfer = film.wilderCordTransfer ?? 0;
    const captionBottom = knots && stage.height < 560 ? film.querySelector(".wp-copy").getBoundingClientRect().bottom : 0;
    function filmLengths(ctx) {
      rooms.forEach((room, k) => {
        const lane = lanes[k];
        if (!lane?.width) return;
        if (outgoing) toFilm(ctx, k, room, rooms, lane, section, stage, build, knots?.[k], transfer, captionBottom, pen);
        if (entries) {
          const exit = clamp((progress - turnAt) / (1 - turnAt));
          const tip = mix(lane.top + lane.height / 2, entries[k].y + 1, exit);
          fromFilm(ctx, k, lane, entries[k], tip);
        }
      });
    }

    if (arrival || stage.top > 0) {
      prepare(pageInk, W, H, scale);
      pageInk.save();
      // The room paintings own their cords. The page renderer stops at the film's upper edge.
      pageInk.beginPath(); pageInk.rect(0, 0, W, Math.min(H, Math.max(0, stage.top))); pageInk.clip();
      pageInk.beginPath(); pageInk.rect(0, 0, W, H);
      for (const {rect: r} of rooms) pageInk.rect(r.left, r.top, r.right - r.left, r.bottom - r.top);
      pageInk.clip("evenodd");
      if (arrival) rooms.forEach((room, k) => fromMark(k, room, rooms, b, tag, textLeft, unspool, bed.progress, pen));
      filmLengths(pageInk);
      pageInk.restore();
    } else sleep(pageInk);

    if (stage.top < H && stage.bottom > 0 && (outgoing || leaving)) {
      prepare(filmInk, stage.width, stage.height, scale);
      filmInk.save(); filmInk.translate(-stage.left, -stage.top);
      filmLengths(filmInk);
      filmInk.restore();
    } else sleep(filmInk);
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
