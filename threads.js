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
  const openingCanvas = document.createElement('canvas');
  openingCanvas.className = 'threads';
  openingCanvas.setAttribute('aria-hidden', 'true');
  document.body.append(openingCanvas);
  const pageInk = openingCanvas.getContext('2d');

  // Each set of paths travels with its own sheet of paper, including between scroll events.
  // Their coordinates are CSS pixels. Browser zoom and display density cannot separate the ends.
  function stitches(parent, name, reveal = false) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.classList.add(name); svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('fill', 'none'); svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round'); parent.append(svg);
    return colors.map(color => {
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('stroke', color);
      if (reveal) {
        path.setAttribute('pathLength', 1);
        path.setAttribute('stroke-dasharray', 1);
      }
      svg.append(path);
      return path;
    });
  }
  const bedrooms = beds.querySelector('.beds-stage');
  const bedPaths = stitches(bedrooms, 'bed-stitches', true);
  const filmPaths = stitches(film, 'wp-threads');
  const pinPaths = stitches(film, 'wp-pin-threads');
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

  // The gutter follows the order in which the strands leave the rooms. On a
  // phone, the two upper rooms feed around the outside of the two lower prints.
  function layout() {
    const rect = film.getBoundingClientRect();
    const wide = rect.width / rect.height > 1.05;
    const ranks = wide ? [0, 1, 2, 3] : [0, 3, 1, 2];
    const rail = film.querySelector('.wp-cord-rail');
    const strip = rail?.getBoundingClientRect();
    const pen = rail?.firstElementChild?.getBoundingClientRect().height
      || Math.max(2.4, Math.min(4, rect.width * .0032));
    const gap = pen + 1;
    const hasRail = strip && strip.width > 0;
    const x = hasRail ? strip.left - rect.left : rect.width * .04;
    const end = hasRail ? strip.right - rect.left : rect.width * .79;
    const top = hasRail ? strip.top - rect.top + pen / 2 : rect.height * .93;
    // Leave room for all four concentric bends, including on narrow screens.
    const outer = Math.min(38, rect.width - end - pen, rect.height - top - pen);
    return ranks.map((rank, k) => ({
      gutter: Math.min(12, rect.width * .009) + rank * gap,
      railY: top + (3 - rank) * gap,
      start: Math.max(x, Math.min(12, rect.width * .009) + 3 * gap + 8),
      end, radius: Math.max(pen / 2, outer - (3 - rank) * gap), pen,
      slot: wide ? k : [2, 0, 1, 3][rank]
    }));
  }

  window.wilderMissionCordEntry = () => {
    const stage = film.getBoundingClientRect(), paper = mission.getBoundingClientRect();
    return layout().map(lane => ({x: stage.left + lane.end + lane.radius,
      y: Math.max(0, paper.top), width: lane.pen, slot: lane.slot}));
  };

  function stroke(path, d, width) {
    if (path.getAttribute('d') !== d) path.setAttribute('d', d);
    if (+path.getAttribute('stroke-width') !== width) path.setAttribute('stroke-width', width);
  }

  function fromBedroom(path, room, all, rect, lane) {
    const [ex, ey] = room.exit;
    const startX = ex - rect.left, startY = ey - rect.top;
    const floor = Math.max(...all.map(r => r.rect.bottom)) - rect.top;
    const side = Math.abs(ex - room.rect.left) < 1 || Math.abs(ex - room.rect.right) < 1;
    let x = startX, y = startY;
    let d = 'M ' + x + ' ' + y;
    if (side) {
      const sign = startX < rect.width / 2 ? -1 : 1;
      x += sign * Math.min(rect.width * .032, 18);
      y = floor + 4;
      d += ' Q ' + x + ' ' + startY + ' ' + x + ' ' + (startY + 18) + ' V ' + y;
    }
    const finish = Math.max(y + 1, rect.height * .95);
    const fall = finish - y;
    d += ' C ' + x + ' ' + (y + fall * .49) + ' ' + lane.gutter + ' ' +
      (finish - fall * .45) + ' ' + lane.gutter + ' ' + finish + ' V ' + (rect.height + 1);
    stroke(path, d, lane.pen);
    path.setAttribute('stroke-dashoffset', 1 - room.onward);
    path.style.visibility = room.onward > 0 ? 'visible' : 'hidden';
  }

  function throughFilm(path, lane, height, progress, nextOnScreen) {
    const turnAt = window.WilderFilm?.railTurnAt || 1;
    const along = nextOnScreen ? 1 : clamp(progress / turnAt);
    const r = lane.start - lane.gutter;
    let d = 'M ' + lane.gutter + ' -1 V ' + (lane.railY - r) +
      ' Q ' + lane.gutter + ' ' + lane.railY + ' ' + lane.start + ' ' + lane.railY +
      ' H ' + mix(lane.start, lane.end, along);
    if (along === 1) {
      // Draw the far corner and the rail in a single stroke, all the way to
      // the lower edge. The door scene begins at exactly this x and thickness.
      const exit = lane.end + lane.radius;
      d += ' Q ' + exit + ' ' + lane.railY + ' ' + exit + ' ' +
        (lane.railY + lane.radius) + ' V ' + (height + 1);
    }
    stroke(path, d, lane.pen);
  }

  function toPin(path, lane, point, stage, copy, k) {
    if (!point) { path.removeAttribute('d'); return; }
    const x = point.x - stage.left, y = point.y - stage.top;
    if (x < 0 || y < 0 || y > stage.height) { path.removeAttribute('d'); return; }
    const clearY = copy.bottom - stage.top + 10;
    const startY = Math.max(clearY + k * lane.pen, y - 21 * point.scale);
    const dx = x - lane.gutter;
    // Keep both ends fastened while the camera moves. When the pin is above the
    // controls' lower edge, stay below the copy and turn up beside the board.
    const rise = Math.max(0, startY - y);
    const bend = Math.min(Math.abs(dx) * .25, 16 * point.scale);
    const start = `M ${lane.gutter} ${startY}`;
    const d = rise > 0
      ? `${start} C ${lane.gutter + dx * .2} ${startY} ${x - bend} ${startY} ${x - bend} ${startY - rise * .5} Q ${x - bend} ${y} ${x} ${y}`
      : `${start} C ${lane.gutter + dx * .25} ${startY} ${x - dx * .25} ${y} ${x} ${y}`;
    stroke(path, d, Math.max(.8, Math.min(lane.pen * .83, 3 * point.scale)));
    path.setAttribute('stroke-opacity', point.opacity);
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
    const opening = intro.getBoundingClientRect(), stage = film.getBoundingClientRect();
    W = document.documentElement.clientWidth; H = innerHeight;
    const bed = window.wilderBedCords?.();
    if (!bed || !W || !H) return;
    const rooms = bed.rooms, bedroom = bedrooms.getBoundingClientRect();
    const p = clamp(-opening.top / Math.max(1, opening.height - H));
    const unspool = smooth((p - .81) / .19);
    const arrival = Math.max(...rooms.map(room => room.rect.bottom)) > -bed.width;
    if (!still.matches && unspool && arrival && opening.top <= 0) {
      prepare(pageInk, W, H, window.WilderPaper.density(W, H));
      pageInk.save();
      pageInk.beginPath(); pageInk.rect(0, 0, W, H);
      for (const {rect: r} of rooms) pageInk.rect(r.left, r.top, r.right - r.left, r.bottom - r.top);
      pageInk.clip('evenodd');
      const b = brand.getBoundingClientRect(), tag = tagline.getBoundingClientRect();
      const left = Math.min(...Array.from(tagline.querySelectorAll('.intro-head span'), el => el.getBoundingClientRect().left));
      rooms.forEach((room, k) => fromMark(k, room, rooms, b, tag, left, unspool, bed.progress, bed.width));
      pageInk.restore();
    } else sleep(pageInk);

    const lanes = layout();
    if (bedroom.bottom >= 0 && bedroom.top <= H) {
      rooms.forEach((room, k) => fromBedroom(bedPaths[k], room, rooms, bedroom, lanes[k]));
    }
    if (stage.top <= H && stage.bottom >= 0) {
      const rail = window.wilderFilmRail;
      const nextOnScreen = mission.getBoundingClientRect().top <= H && film.dataset.scene === 'midnight';
      const progress = rail?.progress || 0;
      const points = window.wilderCalendarKnots?.();
      const copy = film.querySelector('.wp-copy').getBoundingClientRect();
      for (const [k, lane] of lanes.entries()) {
        throughFilm(filmPaths[k], lane, stage.height, progress, nextOnScreen);
        toPin(pinPaths[k], lane, points?.[k], stage, copy, k);
      }
    }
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
