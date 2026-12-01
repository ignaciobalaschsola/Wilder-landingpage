// Positions use thousandths of the illustration's width and height, independently of its rendered size.
// Fresh inks colour each still. The harbour, beach and mountain plates leave space for moving cutouts.
export const plates = {
  'preview-scenes/story-harbour': 'img/preview-scenes/motion-harbour.webp',
  'preview-scenes/story-beach': 'img/preview-scenes/motion-beach.webp',
  'preview-scenes/story-trail': 'img/preview-scenes/motion-trail.webp',
  'preview-scenes/story-midnight': 'img/preview-scenes/motion-midnight.webp',
  'preview-scenes/story-panorama': 'img/preview-scenes/motion-panorama.webp',
  'preview-scenes/story-mountains': 'img/preview-scenes/motion-mountains.webp'
};

const tau = Math.PI * 2;
const sin = Math.sin;
const cos = Math.cos;

function shape(c, colour, points) {
  c.beginPath();
  c.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
  c.closePath();
  c.fillStyle = colour;
  c.fill();
}

function line(c, colour, width, points) {
  c.beginPath();
  c.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.stroke();
}

function oval(c, colour, x, y, rx, ry) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, tau);
  c.fillStyle = colour;
  c.fill();
}

function glint(c, x, y, width, thickness, colour) {
  shape(c, colour, [
    [x - width, y], [x - width * 0.38, y - thickness * 0.55], [x + width * 0.48, y - thickness], [x + width, y],
    [x + width * 0.17, y + thickness * 0.42]
  ]);
}

function bird(c, x, y, size, wing, bank) {
  c.save();
  c.translate(x, y);
  c.scale(size, size * 0.82);
  c.rotate(bank);
  const lift = -3 - wing * 5;
  shape(c, '#405e59', [
    [-13, lift], [-5, lift * 0.8], [0, 0], [6, lift * 0.66], [13, lift - 1], [6, lift + 3], [1, 2], [-1, 2],
    [-6, lift + 2]
  ]);
  line(c, '#ede1bd', 0.65, [[0, 0.5], [6, lift * 0.66], [12, lift - 0.7]]);
  c.restore();
}

// A moored cutter has one fixed point on the quay. Slack in the rope varies with the hull.
function harbour(c, t) {
  const swell = sin(t * 0.92 + 0.28),
    roll = swell * 0.02 + sin(t * 0.57 + 0.3) * 0.008;
  const x = 817 + 3.1 * sin(t * 0.51),
    y = 807 + 3.6 * swell + 1.3 * sin(t * 0.47);
  c.beginPath();
  c.moveTo(263, 856);
  c.quadraticCurveTo(480, 852 + 4 * swell, x - 115, y - 14 - 115 * roll);
  c.strokeStyle = '#7d7154';
  c.lineWidth = 1.65;
  c.stroke();
  for (let i = 0; i < 8; i++) {
    glint(c, x + sin(t * 0.7 + i) * 8 - i * 1.7, y + 35 + i * 2.9, 113 - i * 10 + 4 * sin(t + i), 1.7, i % 2 ? '#b98b7190' : '#34776b9c');
  }
  c.save();
  c.translate(x, y);
  c.scale(1.52, 1.28);
  c.rotate(roll);
  // Wheelhouse, glazing bars and running rigging retain the folded shapes of the film's fishing boat.
  shape(c, '#ba4c69', [
    [-103, -5], [-31, 2], [36, 1], [78, -5], [110, -19], [101, 0], [88, 13], [61, 24], [9, 29], [-51, 22],
    [-86, 12]
  ]);
  shape(c, '#334f4b', [[-87, 12], [-45, 17], [14, 20], [72, 12], [103, -3], [88, 13], [61, 25], [8, 30], [-51, 22]]);
  shape(c, '#ffe9bd', [
    [-103, -5], [-34, -1], [38, -1], [80, -7], [110, -19], [106, -12], [80, -1], [34, 7], [-59, 7], [-93, 1]
  ]);
  line(c, '#ed9193', 1.2, [[-75, 11], [-26, 16], [22, 16], [66, 11]]);
  shape(c, '#f1d8a4', [[-53, -3], [-48, -29], [-42, -39], [-5, -45], [16, -28], [18, -2]]);
  shape(c, '#bd986d', [[-5, -45], [18, -44], [33, -26], [35, -4], [18, -2], [14, -28]]);
  shape(c, '#638983', [[-47, -29], [-41, -38], [-7, -43], [5, -32], [3, -22], [-47, -21]]);
  for (const wx of [-35, -19])
    line(c, '#f8eaca', 2.1, [[wx, -39], [wx - 1, -21]]);
  shape(c, '#45655b', [[-52, -40], [-8, -49], [19, -48], [23, -44], [-5, -43], [-48, -35]]);
  shape(c, '#925747', [[-24, -46], [-23, -56], [-17, -57], [-16, -47]]);
  for (const wx of [-39, -24])
    shape(c, '#a16a62', [[wx, -15], [wx + 7, -15], [wx + 7, -7], [wx, -7]]);
  line(c, '#776447', 2.5, [[36, -1], [41, -101]]);
  line(c, '#9b8563', 0.95, [[-70, -1], [40, -79], [81, -3]]);
  line(c, '#8e7754', 0.85, [[-7, -45], [41, -97], [80, -4]]);
  line(c, '#876d4e', 1.7, [[23, -63], [57, -66]]);
  const flutter = sin(t * 2.3) * 2.5 + sin(t * 3.8 + 0.6) * 0.8;
  shape(c, '#d74874', [
    [41, -99], [53, -98], [66, -95 + flutter], [59, -91 + flutter * 0.7], [65, -87 + flutter], [52, -91],
    [41, -91]
  ]);
  shape(c, '#f28a94', [[41, -99], [51, -98], [52, -91], [41, -92]]);
  line(c, '#f6e5c4', 1.35, [[-80, -1], [-80, -13], [-53, -13]]);
  for (const fx of [-76, -59, 47]) {
    oval(c, '#415953', fx, 4, 4.4, 4.4);
    oval(c, '#af7867', fx, 4, 2, 2);
  }
  c.restore();
  for (let i = 0; i < 2; i++)
    bird(
      c,
      833 + i * 48 + 33 * sin(t * 0.15 + i * 0.45),
      287 - i * 17 + 10 * sin(t * 0.23 + i),
      1.1 - i * 0.27,
      sin(t * 1.8 + i * 2.7),
      sin(t * 0.32 + i) * 0.16
    );
  for (let i = 0; i < 13; i++) {
    const px = 34 + ((i * 137) % 540),
      py = 666 + ((i * 39) % 134);
    glint(c, px + 5 * sin(t * 0.5 + i), py, 9 + 4 * sin(t + i), 1.2, i % 3 ? '#e7d8aa9e' : '#547e6d9e');
  }
}

// Alpine willowherb grows in groups; nearby stems lean a moment after the same gust.
function willowherb(c, x, y, height, phase, t, bloom) {
  const bend = height * (0.13 * sin(t * 0.62 + phase) + 0.055 * sin(t * 1.04 + phase * 0.6));
  const at = (v) => [x + height * 0.14 * v + bend * v * v, y - height * v];
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(x, y - height * 0.45, ...at(1));
  c.strokeStyle = '#426c58';
  c.lineWidth = Math.max(1.1, height * 0.025);
  c.stroke();
  for (let i = 0; i < 5; i++) {
    const v = 0.23 + i * 0.11,
      side = i % 2 ? 1 : -1,
      [lx, ly] = at(v),
      w = height * (0.2 - i * 0.012);
    shape(c, i % 2 ? '#3f906d' : '#609d76', [
      [lx, ly], [lx + side * w * 0.49, ly - w * 0.84], [lx + side * w, ly - w],
      [lx + side * w * 0.58, ly - w * 0.32]
    ]);
  }
  for (let i = 0; i < 6; i++) {
    const v = 0.71 + i * 0.055,
      [px, py] = at(v),
      dir = i % 2 ? 1 : -1,
      w = (0.079 - i * 0.006) * height;
    shape(c, i % 3 ? bloom : '#f1ac9c', [
      [px, py], [px + dir * w * 0.5, py - w], [px + dir * w * 1.2, py - w * 0.82],
      [px + dir * w, py - w * 0.25], [px + dir * w * 0.4, py + 0.5]
    ]);
  }
}

function trail(c, t, image) {
  // The original gull is on unbroken horizontal sky. Borrow its neighbour so the bird can bank away.
  c.drawImage(image, image.naturalWidth * 0.52, image.naturalHeight * 0.328, image.naturalWidth * 0.043, image.naturalHeight * 0.035, 578, 328, 43, 35);
  bird(c, 615 + 138 * sin(0.115 * t + 0.7), 360 + 24 * sin(0.23 * t + 0.6), 1.03, sin(t * 1.4) * 0.45, cos(t * 0.115 + 0.7) * 0.23);
  for (const [x, y, h, seed] of [
    [15, 940, 57, 0.1], [31, 944, 88, 0.23], [51, 946, 64, 0.38], [72, 946, 32, 0.51], [148, 873, 21, 0.75],
    [169, 879, 31, 0.85], [794, 659, 14, 1.1], [865, 832, 32, 1.4], [908, 885, 55, 1.65], [931, 889, 72, 1.8],
    [953, 895, 49, 1.95], [991, 882, 86, 2.1]
  ]) {
    willowherb(c, x, y, h, seed, t, seed > 1 ? '#ca5274' : '#dc6484');
  }
  // Small far-off cloud ribbons ride the updraft independently of the summit.
  for (let i = 0; i < 2; i++) {
    const cx = 126 + i * 69 + 22 * sin(t * 0.09 + i),
      cy = 442 + i * 18;
    shape(c, i ? '#efe3c59c' : '#f6e9cda6', [
      [cx - 69, cy + 3], [cx - 35, cy], [cx - 20, cy - 5], [cx + 1, cy - 5], [cx + 16, cy - 9],
      [cx + 36, cy - 8], [cx + 48, cy - 3], [cx + 70, cy + 2], [cx + 21, cy + 3]
    ]);
  }
}

function midnight(c, t, image) {
  // Bend the reflected sun across successive bands of water; the seated friends stay anchored on the headland.
  c.save();
  c.beginPath();
  c.moveTo(463, 619);
  c.lineTo(781, 619);
  c.lineTo(777, 779);
  c.lineTo(694, 829);
  c.lineTo(631, 860);
  c.lineTo(568, 902);
  c.lineTo(478, 914);
  c.closePath();
  c.clip();
  for (let row = 0; row < 30; row++) {
    const y = 618 + row * 10,
      dx = sin(t * 0.75 + row * 0.53) * (1 + row * 0.18);
    c.drawImage(
      image,
      image.naturalWidth * 0.451,
      (image.naturalHeight * y) / 1000,
      image.naturalWidth * 0.344,
      image.naturalHeight * 0.011,
      451 + dx,
      y,
      344,
      11
    );
  }
  c.restore();
  for (let i = 0; i < 21; i++) {
    const v = i / 20,
      y = 625 + v * v * 215,
      x = 650 + sin(i * 6.86 + t * 0.41) * (12 + v * 54);
    glint(c, x, y, 4 + v * (8 + 5 * sin(i + t * 0.78)), 0.65 + v * 0.85, i % 3 ? '#ffd69d' : '#ef9b8c');
  }
  // A cutter of warm light at the edge of the inlet, with the sail reflected under its waterline.
  const x = 150 + 33 * sin(t * 0.059 - 0.35),
    y = 688 + 1.1 * sin(t * 0.64);
  glint(c, x, y + 5, 23, 1.2, '#947c7594');
  glint(c, x + 1, y + 9, 13, 1.1, '#e7ba8a9e');
  c.save();
  c.translate(x, y);
  c.rotate(0.025 * sin(t * 0.68));
  shape(c, '#d29968', [[-2, -30], [-17, -6], [-3, -7]]);
  shape(c, '#ffe1a3', [[0, -35], [0, -6], [13, -7], [7, -14]]);
  line(c, '#8a6f60', 1, [[0, -35], [0, -2]]);
  shape(c, '#805e61', [[-19, -4], [16, -4], [11, 1], [-13, 2]]);
  c.restore();
  for (let i = 0; i < 12; i++) {
    const k = 70 + ((i * 277) % 850),
      h = 663 + ((i * 31) % 110);
    glint(c, k + sin(t * 0.37 + i) * 5, h, 7 + 2.7 * sin(t * 0.71 + i * 1.8), 0.9, '#ebc19c9c');
  }
}

function shoreWave(c, t, x0, x1, set) {
  const crest = [],
    rim = [],
    base = [],
    count = 32;
  for (let i = 0; i <= count; i++) {
    const v = i / count,
      x = x0 + (x1 - x0) * v,
      bend = 37 * sin((Math.PI * (x + 35)) / 1070),
      envelope = sin(Math.PI * v);
    const pulse = 0.5 + 0.5 * sin(0.7 * t - x * 0.01 + set * 1.35);
    const seaLevel = 683 + bend + set * 19 + 3.4 * sin(0.68 * t + set + 0.008 * x) + 1.4 * sin(0.041 * x + t * 0.5);
    const lift = (3 + 6 * pulse) * envelope,
      y = seaLevel - lift;
    crest.push([x, y]);
    rim.push([x, y + (1 + pulse) * envelope]);
    base.push([x, seaLevel + 1.6 * envelope]);
  }
  shape(c, set ? '#82baa0' : '#54a98f', [...crest, ...base.reverse()]);
  shape(c, '#f9eed1', [...crest, ...rim.reverse()]);
}

function beach(c, t) {
  const breath = sin(t * 0.72),
    slip = 4 * sin(t * 0.4);
  c.save();
  c.translate(slip, 2.1 * breath);
  // The curl rises off its dark underside, while a few fragments peel away from the foam.
  const h = 7 * breath;
  shape(c, '#55a28d', [
    [-20, 671], [14, 663], [39, 643], [67, 624 - h], [91, 615 - h], [113, 618 - h], [134, 631 - h * 0.6],
    [148, 650], [169, 663], [206, 671], [145, 676], [72, 674]
  ]);
  shape(c, '#78bba1', [[5, 666], [41, 642], [66, 628 - h], [86, 619 - h], [78, 645], [64, 664], [47, 672]]);
  shape(c, '#3f827a', [
    [86, 622 - h], [106, 622 - h], [123, 631 - h], [135, 649], [125, 663], [116, 649], [114, 636], [99, 631 - h]
  ]);
  shape(c, '#fbedd1', [
    [56, 633 - h * 0.5], [76, 618 - h], [91, 613 - h], [109, 615 - h], [122, 622 - h], [132, 632 - h * 0.6],
    [122, 628 - h * 0.7], [111, 621 - h], [94, 619 - h], [76, 624 - h]
  ]);
  shape(c, '#e8e5c4', [
    [119, 665], [139, 657], [150, 656], [162, 660], [178, 658], [190, 665], [213, 667], [191, 671], [159, 668],
    [132, 672]
  ]);
  c.restore();
  shoreWave(c, t, -36, 675, -1);
  shoreWave(c, t, 310, 1040, -1);
  shoreWave(c, t, -56, 690, 1);
  shoreWave(c, t, 620, 1040, 1);
  const canopyX = 803 + 1.2 * sin(t * 0.64),
    canopyY = 680 + 0.8 * sin(t * 0.87);
  const fabric = ['#e95c81', '#f6d2a3', '#e74472', '#f2aa8e', '#ef7c84', '#f8ddae', '#bf4669', '#ee9e89'];
  const rim = Array.from({length: 8}, (_, i) => {
    const a = (i * tau) / 8 + 0.15,
      flutter = sin(t * 1.2 + i * 0.64) * 1.8;
    return [canopyX + 66 * cos(a), canopyY + 24 + 11 * sin(a) + flutter];
  });
  for (let i = 0; i < 8; i++) shape(c, fabric[i], [[canopyX, canopyY], rim[i], rim[(i + 1) % 8]]);
  line(c, '#fce5cc', 1, [[canopyX, canopyY], rim[4]]);
  for (let i = 0; i < 2; i++)
    bird(
      c,
      751 + 56 * sin(t * 0.14 + i * 0.34) + i * 39,
      481 + 12 * sin(t * 0.21 + i * 0.8) - i * 9,
      0.74 - i * 0.16,
      sin(t * 1.7 + i * 2.7),
      0.12 * sin(t * 0.17)
    );
}

function paddle(c, x, y, phase, far) {
  const dx = 8 * sin(phase),
    dy = 6 * cos(phase);
  const top = [x - 5 - dx, y - 14 - dy],
    tip = [x + 7 + dx, y + 9 + dy];
  line(c, '#705a49', 1.45, [top, tip]);
  shape(c, far ? '#c29863' : '#e5ad64', [
    [tip[0] - 2, tip[1] - 5], [tip[0] + 1, tip[1] - 4], [tip[0] + 4, tip[1] + 1], [tip[0] + 3, tip[1] + 4],
    [tip[0], tip[1] + 3]
  ]);
}

function kayak(c, x, y, k, t, colour) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const stroke = t * 1.45,
    bounce = 1.1 * sin(t * 0.71);
  glint(c, 2, 5 + bounce, 35, 1.3, '#467e6e75');
  for (let i = 0; i < 3; i++) {
    const age = (t * 0.22 + 0.32 * i) % 1;
    c.globalAlpha = (1 - age) * 0.72;
    glint(c, -39 - age * 28, 3 + bounce + i * 1.7, 3 + age * 7, 0.7, '#eee0b7');
  }
  c.globalAlpha = 1;
  c.translate(0, bounce);
  c.rotate(0.013 * sin(t * 1.41));
  paddle(c, -8, -4, stroke + 0.21, true);
  shape(c, '#396959', [[-12, 0], [-13, -11], [-8, -15], [-3, -12], [0, -3]]);
  oval(c, '#b78367', -8, -17, 3.8, 4.2);
  shape(c, '#48635a', [[-12, -17], [-12, -20], [-8, -22], [-4, -20], [-3, -18]]);
  shape(c, '#c45b6c', [[6, 0], [6, -10], [11, -13], [15, -11], [19, -2]]);
  oval(c, '#98674f', 11, -16, 3.5, 4);
  shape(c, '#f1cb85', [[7, -17], [8, -20], [14, -19], [16, -17], [18, -16]]);
  shape(c, colour, [
    [-44, -4], [-28, -5], [-10, -2], [12, -2], [32, -4], [46, -7], [36, 0], [16, 4], [-14, 4], [-32, 1]
  ]);
  shape(c, '#885251', [[-40, -3], [-13, 1], [14, 2], [36, -2], [45, -6], [35, 0], [16, 5], [-15, 5], [-33, 1]]);
  paddle(c, 13, -5, stroke, false);
  c.restore();
}

function rowan(c, t) {
  // A low rowan frames the exposed shore. Each compound leaf follows its own flexible stem.
  shape(c, '#699380', [[-5, 939], [38, 938], [69, 950], [94, 965], [143, 979], [167, 1002], [-5, 1002]]);
  shape(c, '#527d69', [[-5, 949], [28, 946], [62, 958], [83, 974], [122, 982], [143, 1002], [-5, 1002]]);
  for (const [x, y, length, angle] of [
    [-8, 984, 112, 0.58], [2, 984, 164, 0.29], [28, 979, 88, 0.78], [47, 982, 78, 1.1]
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(angle + 0.035 * sin(t * 0.69 + x * 0.07));
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(-3, -length * 0.48, 8, -length);
    c.strokeStyle = '#625e45';
    c.lineWidth = 2.2;
    c.stroke();
    for (let i = 1; i <= 5; i++) {
      const v = i / 6,
        ly = -v * length,
        lw = (1 - v * 0.55) * length * 0.23;
      for (const sign of [-1, 1]) {
        const lx = sign * lw,
          jy = ly + sign * 2,
          veinEnd = [lx, jy - lw * 0.65];
        shape(c, (i + (sign + 1) / 2) % 3 ? '#3e8061' : '#5e9d74', [
          [v * 5, jy + 2],
          [lx * 0.4, jy - lw * 0.56],
          veinEnd,
          [lx * 0.68, jy + 3],
          [lx * 0.27, jy + 5]
        ]);
        line(c, '#b9bd898c', 0.75, [[v * 5, jy + 1], veinEnd]);
      }
    }
    for (let i = 0; i < 5; i++) {
      const bx = 7 + sin(i * 2.4) * 7,
        by = -length + cos(i * 2.4) * 4;
      oval(c, i % 2 ? '#d66075' : '#ba5263', bx, by, 2.8, 2.6);
    }
    c.restore();
  }
}

function panorama(c, t) {
  const dx = 22 * sin(t * 0.09 + 0.4);
  shape(c, '#f8eaca', [
    [36 + dx, 440], [66 + dx, 436], [91 + dx, 428], [108 + dx, 428], [122 + dx, 421], [147 + dx, 420],
    [167 + dx, 429], [192 + dx, 429], [222 + dx, 437], [249 + dx, 441]
  ]);
  shape(c, '#e8ccb0', [
    [57 + dx, 441], [109 + dx, 439], [132 + dx, 436], [161 + dx, 436], [191 + dx, 440], [221 + dx, 441],
    [164 + dx, 442]
  ]);
  for (let i = 0; i < 27; i++) {
    const x = (i * 173 + 42) % 1000,
      v = ((i * 41) % 97) / 97;
    glint(c, x + 6 * sin(t * 0.46 + i), 704 + v * v * 277, 5 + v * 12 + sin(i + t * 0.53) * 3, 1 + v * 0.45, i % 4 ? '#cedac09c' : '#82ad948c');
  }
  kayak(c, 810 + 81 * sin(t * 0.046 + 0.55), 752 + 2 * sin(t * 0.16), 1.04, t, '#ea795f');
  kayak(c, 165 + 57 * sin(t * 0.052 - 0.4), 714 + sin(t * 0.19), 0.54, t + 0.6, '#debc6e');
  rowan(c, t);
}

function fjordSail(c, x, y, k, t, colour) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const swell = 1.8 * sin(t * 0.76),
    heel = 0.037 * sin(t * 0.59 + 0.8);
  for (let i = 0; i < 4; i++) glint(c, 3 * sin(i + t * 0.55), 4 + i * 3 + swell, 17 - i * 2.7 + 2 * sin(i + t), 1, i % 2 ? '#a7857994' : '#e6d7a4aa');
  c.translate(0, swell);
  c.rotate(heel);
  const billow = 2.2 * sin(t * 0.83 + 0.4);
  shape(c, colour, [[-1, -43], [-19 + billow, -14], [-30, -6], [-10, -8], [-1, -11]]);
  shape(c, '#f8e7bf', [[2, -38], [7 + billow, -21], [21, -8], [2, -9]]);
  shape(c, '#edc3a0', [[-1, -43], [-2, -10], [-8, -9], [-6 + billow * 0.5, -25]]);
  line(c, '#645f4c', 1.25, [[0, -46], [0, -1]]);
  shape(c, '#dd6080', [[0, -45], [11, -43 + billow], [0, -40]]);
  shape(c, '#71445a', [[-30, -5], [-6, -2], [19, -3], [31, -6], [21, 1], [-13, 3], [-23, 0]]);
  line(c, '#f0d7ae', 1.2, [[-26, -5], [-5, -2], [20, -3], [30, -6]]);
  c.restore();
}

function mountains(c, t) {
  // A lifted mist ribbon thins into two warm facets before the ridgeline.
  const drift = 16 * sin(t * 0.105);
  shape(c, '#f5e1baae', [
    [18 + drift, 432], [51 + drift, 426], [92 + drift, 424], [115 + drift, 416], [147 + drift, 415],
    [160 + drift, 419], [185 + drift, 418], [213 + drift, 424], [246 + drift, 425], [262 + drift, 428],
    [201 + drift, 432], [110 + drift, 432]
  ]);
  for (let i = 0; i < 24; i++) {
    const x = 28 + ((i * 137) % 943),
      y = 723 + ((i * 37) % 85) * 2;
    glint(c, x + 4.5 * sin(t * 0.54 + i * 0.8), y, 6 + 3 * sin(i + t * 0.58), 1.25, i % 3 ? '#cfe4c2b5' : '#e9c2a395');
  }
  fjordSail(c, 190 + 25 * sin(t * 0.087), 722, 0.95, t, '#e9877c');
  fjordSail(c, 893 + 35 * sin(t * 0.074 + 0.7), 757, 1.28, t + 1.8, '#e6b868');
}

export const scenes = {
  'preview-scenes/story-harbour': harbour,
  'preview-scenes/story-trail': trail,
  'preview-scenes/story-midnight': midnight,
  'preview-scenes/story-beach': beach,
  'preview-scenes/story-panorama': panorama,
  'preview-scenes/story-mountains': mountains
};
