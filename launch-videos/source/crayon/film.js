// Sipi v2, Crayon Picture Book. One big page in six parts, drawn live: an office so cold it snows, food apps that
// only know chicken and oats, a period week, the sea that hides "Sipi" in white wax, the meal said out loud, the pearls.
import { layer, clear, line, fill, dab, text, handCircle, ellipse, smooth, CAM, BOIL, W, H, sx, sy } from './crayon.js';
import { group, clearGroup, part, tube } from './rig.js';
import { clamp, lerp, hash, track, ss, eio, eo } from '/core/lib.js';

export const DUR = 53.0;
const K = {
  ink: '#2d3263', teal: '#2c9e92', turq: '#7fd3c8', sand: '#e8c98a', yellow: '#f5c63c', orange: '#ec8a3c',
  skin: '#b8784c', hair: '#3a2a24', pink: '#ee8ea4', green: '#62a24c', grey: '#a7adb4', lilac: '#b9a6d8', white: '#fbfaf4', ice: '#79acd9', shawl: '#8a6fb0',
};
const WASH = [0.17, 0.33, 0.62];
const pr = (t, a, b) => clamp((t - a) / (b - a));
const camT = track([
  [0, [540, 900, 1.0]], [7.8, [540, 930, 1.08]], [8.6, [1620, 960, 1.0]], [15.8, [1620, 1000, 1.02]],
  [16.7, [540, 2880, 1.0]], [21.8, [540, 2890, 1.02]], [22.6, [1620, 2860, 1.0]], [26.6, [1620, 2870, 1.03]],
  [27.4, [1620, 4780, 1.0]], [32.0, [1620, 4790, 1.02]], [32.8, [560, 4420, 1.25]], [37.0, [560, 4440, 1.28]],
  [37.8, [540, 5280, 1.0]], [42.0, [540, 5290, 1.0]], [43.6, [1080, 2880, .333]], [53.0, [1080, 2880, .333]],
]);
export const EV = [];
const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });
export const SUBS = [
  { t0: .4, t1: 4.1, l: ['My office AC was so cold,', 'I could freeze my eggs.'] },
  { t0: 4.3, t1: 7.8, l: ['Then I found out why.', "It was set for a man's body."] },
  { t0: 8.7, t1: 10.6, l: ['So were my food apps.'] },
  { t0: 10.7, t1: 12.7, l: ['They know chicken and oats.'] },
  { t0: 12.8, t1: 15.9, l: ["Not Maa's drumstick curry.", 'Not her sardi ke laddoo.'] },
  { t0: 16.8, t1: 18.95, l: ['On my period,', 'the scale went up.'] },
  { t0: 19.0, t1: 20.65, l: ['My app said: eat less.'] },
  { t0: 20.7, t1: 22.25, l: ['It was only water.'] },
  { t0: 23.0, t1: 26.7, l: ['So I made my own app.'] },
  { t0: 27.5, t1: 32.0, l: ['Tell it what you ate,', "the way you'd tell Maa."] },
  { t0: 33.0, t1: 37.0, l: ['Every bit of protein', 'becomes a pearl.'] },
  { t0: 38.0, t1: 42.0, l: ['Period week? Sipi knows', "it's only water."] },
];
SUBS.forEach(s => ev(s.t0, 'write', { dur: .5 }));
const BG = { f: layer(), l: layer() }, WAX = layer(), WASHL = layer(), FG = group(), MO = group(), FX = layer(), SUBK = layer(), SUBT = layer();
const rect = (x, y, w, h, r = 30) => smooth([[x + r, y], [x + w - r, y], [x + w, y + r], [x + w, y + h - r], [x + w - r, y + h], [x + r, y + h], [x, y + h - r], [x, y + r]], 6);
const circ = (x, y, r, seed = 1) => handCircle(x, y, r, seed, 0, 44);
const L = (lay, pts, o) => line(lay, pts, { col: K.ink, w: 6, p: .85, ...o });
const F = (lay, poly, o) => fill(lay, poly, { p: .78, gap: 10, w: 11, ...o });
const TW = (lay, str, x, y, o = {}) => text(lay, str, sx(x), sy(y), { ...o, size: (o.size || 56) * CAM.s });
// ---------- props ----------
function phone(C, x, y, t, o) {      // a phone with a face: the food app (grey) or Sipi (teal with a shell)
  const d = o.draw, body = rect(x - 150, y - 250, 300, 500, 46), scr = rect(x - 122, y - 200, 244, 380, 26);
  part(C, body, { col: o.sipi ? K.teal : K.grey, p: .8, draw: pr(d, .3, .8), seed: 3 }, { draw: pr(d, 0, .4), w: 7, seed: 4 });
  part(C, scr, { col: K.white, p: .9, draw: pr(d, .6, 1), seed: 5, gap: 9 }, { draw: pr(d, .3, .6), w: 5, seed: 6 }, { occ: false });
  if (d < 1) return;
  const ey = y - 70, m = o.mood;
  if (m === 'q') {         // puzzled: one eye squint, wobbly mouth, a question mark
    L(C.l, [[x - 60, ey], [x - 30, ey + 4]], { w: 7, seed: 7 }); dab(C.f, x + 45, ey, 13, { col: K.ink, seed: 8 });
    L(C.l, [[x - 40, y + 40], [x - 15, y + 30], [x + 10, y + 42], [x + 40, y + 32]], { w: 6, seed: 9 });
  } else {
    dab(C.f, x - 45, ey, 13, { col: K.ink, seed: 8 }); dab(C.f, x + 45, ey, 13, { col: K.ink, seed: 10 });
    L(C.l, ellipse(x, y + 10, 50, 36, 16, .3, Math.PI - .3), { w: 6, seed: 9 });
    if (o.sipi) { dab(C.f, x - 75, y - 10, 16, { col: K.pink, seed: 11, p: .6 }); dab(C.f, x + 75, y - 10, 16, { col: K.pink, seed: 12, p: .6 }); }
  }
}
function chickenLeg(lay, x, y, d, s = 1) {
  const meat = smooth([[x - 60 * s, y], [x - 10 * s, y - 60 * s], [x + 70 * s, y - 50 * s], [x + 90 * s, y + 20 * s], [x + 30 * s, y + 60 * s], [x - 40 * s, y + 40 * s]], 6);
  F(lay.f, meat, { col: K.orange, draw: pr(d, .3, 1), seed: 21 }); L(lay.l, [...meat, meat[1]], { draw: pr(d, 0, .4), seed: 22 });
  L(lay.l, [[x - 55 * s, y + 5 * s], [x - 120 * s, y - 40 * s]], { w: 14, col: K.white, p: .9, draw: pr(d, .2, .5), seed: 23 });
  L(lay.l, circ(x - 130 * s, y - 50 * s, 16 * s, 24), { w: 5, draw: pr(d, .4, .7), seed: 25 });
}
function oatBowl(lay, x, y, d, s = 1) {
  const bowl = smooth([[x - 110 * s, y], [x + 110 * s, y], [x + 80 * s, y + 80 * s], [x - 80 * s, y + 80 * s]], 6);
  F(lay.f, bowl, { col: '#79acd9', draw: pr(d, .3, .8), seed: 31 }); L(lay.l, [...bowl, bowl[1]], { draw: pr(d, 0, .4), seed: 32 });
  F(lay.f, ellipse(x, y, 108 * s, 26 * s, 20), { col: K.sand, draw: pr(d, .6, 1), seed: 33, gap: 7, w: 8 });
}
function bubble(lay, x, y, w, h, tx, ty, d, seed) {
  const b = rect(x - w / 2, y - h / 2, w, h, 60); line(lay, [...b, b[1]], { col: K.ink, w: 5, p: .8, draw: pr(d, 0, .7), seed });
  line(lay, [[x - w * .2, y + h / 2 - 4], [tx, ty], [x - w * .05, y + h / 2 - 2]], { col: K.ink, w: 5, p: .8, draw: pr(d, .6, 1), seed: seed + 1 });
}
// Moti: original girl. full = whole figure (holding the thali), portrait = head and shoulders with the necklace
function moti(C, x, y, s, t, o = {}) {
  const d = o.draw ?? 1, X = v => x + v * s, Y = v => y + v * s, Q = pts => pts.map(([a, b]) => [X(a), Y(b)]);
  const sd = o.seed ?? 50;
  // braids (behind; drawn again over a jacket)
  const braidsOn = () => {
  for (const k of [-1, 1]) {
    const br = Q(smooth([[k * 96, -40], [k * 122, 60], [k * 112, 170], [k * 128, 250], [k * 104, 250], [k * 88, 160], [k * 98, 60], [k * 76, -20]], 5));
    part(C, br, { col: K.hair, p: .95, draw: pr(d, .05, .3), seed: sd + k }, { draw: pr(d, 0, .2), seed: sd + 2 + k });
    for (let i = 0; i < 4; i++) L(C.l, Q([[k * 92, 30 + i * 52], [k * 120, 50 + i * 52]]), { w: 4, draw: pr(d, .2, .35), seed: sd + 10 + i + k * 5 });
    part(C, Q(circ(k * 116, 262, 20, sd + 20 + k)), { col: K.yellow, p: .9, draw: pr(d, .3, .45), seed: sd + 22 + k }, { w: 4, draw: pr(d, .3, .4), seed: sd + 24 + k });
  }
  };
  braidsOn();
  if (o.full) {
    // legs and feet
    for (const k of [-1, 1]) part(C, tube(Q([[k * 40, 400], [k * 44, 520]]), 34 * s, 30 * s), { col: K.skin, p: .8, draw: pr(d, .3, .5), seed: sd + 30 + k }, { w: 5, draw: pr(d, .25, .45), seed: sd + 32 + k });
    for (const k of [-1, 1]) part(C, Q(smooth([[k * 30, 512], [k * 74, 510], [k * 80, 545], [k * 26, 548]], 4)), { col: K.ink, p: .9, draw: pr(d, .4, .5), seed: sd + 34 + k }, { w: 5, seed: sd + 36 + k, draw: pr(d, .4, .5) });
  }
  // dress
  const dress = Q(o.full ? [[-70, 120], [70, 120], [150, 420], [-150, 420]] : [[-90, 150], [90, 150], [200, 420], [-200, 420]]);
  part(C, dress, { col: K.teal, p: .85, draw: pr(d, .3, .6), seed: sd + 40 }, { draw: pr(d, .25, .5), seed: sd + 41 });
  for (let i = 0; i < 9; i++) { const u = hash(sd + i * 3.1), v = hash(sd + i * 7.3); dab(C.f, X(lerp(-80, 80, u) * (1 + v * .6)), Y(lerp(200, 400, v)), 9 * s + 3, { col: K.white, seed: sd + 50 + i, p: .95 }); }
  for (const k of [-1, 1]) part(C, Q(circ(k * (o.full ? 78 : 110), o.full ? 140 : 170, o.full ? 42 : 58, sd + 60 + k)), { col: K.turq, p: .8, draw: pr(d, .4, .6), seed: sd + 62 + k }, { w: 5, draw: pr(d, .35, .55), seed: sd + 64 + k });
  if (o.shawl) {   // a thick quilted jacket, zipped to the chin
    const J = '#7b5ea7', J2 = '#5a4384';
    for (const k of [-1, 1]) part(C, tube(Q([[k * 92, 130], [k * 122, 318]]), 50 * s, 44 * s), { col: J, p: .9, draw: pr(d, .45, .62), seed: sd + 90 + k }, { w: 5, draw: pr(d, .42, .6), seed: sd + 92 + k });
    part(C, Q([[-84, 108], [84, 108], [124, 330], [-124, 330]]), { col: J, p: .9, draw: pr(d, .45, .66), seed: sd + 66 }, { w: 6, draw: pr(d, .42, .62), seed: sd + 67 });
    for (const k of [-1, 1]) part(C, Q([[k * 8, 110], [k * 62, 104], [k * 34, 162]]), { col: K.lilac, p: .9, draw: pr(d, .5, .66), seed: sd + 94 + k }, { w: 4, draw: pr(d, .5, .64), seed: sd + 96 + k });
    for (let i = 0; i < 3; i++) L(C.l, Q([[-96 - i * 8, 190 + i * 48], [96 + i * 8, 190 + i * 48]]), { w: 4, col: J2, draw: pr(d, .55, .7), seed: sd + 100 + i });
    L(C.l, Q([[0, 120], [0, 330]]), { w: 6, col: K.ink, draw: pr(d, .55, .7), seed: sd + 104 });
    for (let i = 0; i < 7; i++) L(C.l, Q([[-6, 132 + i * 28], [6, 132 + i * 28]]), { w: 3, col: K.ink, draw: pr(d, .6, .72), seed: sd + 105 + i });
    braidsOn();
  }
  // neck and head
  part(C, tube(Q([[0, 80], [0, 130]]), 52 * s, 56 * s), { col: K.skin, p: .85, draw: pr(d, .4, .6), seed: sd + 70 }, { w: 5, draw: pr(d, .35, .55), seed: sd + 71 });
  part(C, Q(circ(0, 0, 100, sd + 72)), { col: K.skin, p: .82, draw: pr(d, .45, .75), seed: sd + 73, gap: 9 }, { w: 7, draw: pr(d, .4, .6), seed: sd + 74 });
  // hair cap (outline on the outer edge only)
  const cap = Q(smooth([[-104, 10], [-100, -60], [-50, -104], [0, -110], [50, -104], [100, -60], [104, 10], [70, -40], [10, -62], [-40, -48], [-80, -20]], 5));
  part(C, cap, { col: K.hair, p: .95, draw: pr(d, .5, .75), seed: sd + 75 }, null);
  L(C.l, Q(ellipse(0, 0, 104, 110, 22, Math.PI * 1.02, Math.PI * 1.98)), { w: 7, draw: pr(d, .5, .7), seed: sd + 76 });
  // face
  if (d > .75) {
    const blink = o.blink ? .2 : 1;
    for (const k of [-1, 1]) {
      dab(C.f, X(k * 38), Y(8), 13 * s, { col: K.ink, seed: sd + 80 + k, sq: blink });
      dab(C.f, X(k * 64), Y(42), 16 * s, { col: K.pink, seed: sd + 82 + k, p: o.blush ? .95 : .55 });
      if (!o.blink) dab(C.f, X(k * 38 + 4), Y(3), 3.5 * s + 1, { col: K.white, seed: sd + 84 + k, p: 1 });
    }
    if (o.cold) L(C.l, Q([[-30, 44], [-15, 36], [0, 44], [15, 36], [30, 44]]), { w: 5, seed: sd + 86 }); else L(C.l, Q(ellipse(0, 38, 26, 18, 12, .35, Math.PI - .35)), { w: 5, seed: sd + 86 });
    // shell clip
    part(C, Q(smooth([[56, -84], [96, -96], [104, -64], [70, -56]], 4)), { col: '#f4b49a', p: .9, seed: sd + 87 }, { w: 4, seed: sd + 88 });
  }
  // arms and hands
  if (o.full && o.armsUp) {
    for (const k of [-1, 1]) part(C, tube(Q([[k * 86, 150], [k * 110, 230], [k * 60, 250]]), 28 * s, 24 * s), { col: K.skin, p: .82, draw: pr(d, .6, .8), seed: sd + 90 + k }, { w: 5, draw: pr(d, .55, .75), seed: sd + 92 + k });
  }
  // necklace (portrait): pearls coloured one by one
  if (o.pearls !== undefined) {
    const np = 10;
    for (let i = 0; i < np; i++) {
      const a = Math.PI * (.85 - .7 * i / (np - 1)), px = X(Math.cos(a) * 120), py = Y(150 + Math.sin(a) * 110), r = 17 * s;
      const c = clamp(o.pearls - i);
      if (c <= 0) { line(C.l, handCircle(px, py, r, sd + 100 + i, 0, 24), { col: K.ink, w: 3, p: .45, seed: sd + 120 + i }); continue; }
      part(C, handCircle(px, py, r, sd + 100 + i, 0, 30), { col: '#f7eef0', p: .95, draw: c, seed: sd + 140 + i, gap: 5, w: 7 }, { col: K.lilac, w: 5, p: .9, draw: c, seed: sd + 160 + i });
      if (c >= 1) dab(C.f, px - r * .3, py - r * .3, r * .28, { col: K.white, seed: sd + 180 + i, p: 1 });
    }
  }
}
// the thali she holds
function thali(C, x, y, d, s = 1) {
  const pl = handCircle(x, y, 150 * s, 301, 0, 56).map(([a, b]) => [a, y + (b - y) * .55]);
  part(C, pl, { col: K.grey, p: .7, draw: pr(d, .1, .4), seed: 302 }, { draw: pr(d, 0, .3), seed: 303 });
  const kt = handCircle(x - 60 * s, y - 10 * s, 52 * s, 304, 0, 40).map(([a, b]) => [a, y - 10 * s + (b - y + 10 * s) * .6]);
  part(C, kt, { col: K.orange, p: .9, draw: pr(d, .35, .6), seed: 305 }, { draw: pr(d, .3, .5), seed: 306 });
  for (let i = 0; i < 3; i++) L(C.l, [[x - 95 * s + i * 22 * s, y - 32 * s], [x - 50 * s + i * 22 * s, y + 6 * s]], { col: K.green, w: 10, p: .95, draw: pr(d, .55, .7), seed: 307 + i });
  part(C, handCircle(x + 50 * s, y - 20 * s, 52 * s, 310, 0, 40).map(([a, b]) => [a, y - 20 * s + (b - y + 20 * s) * .55]), { col: K.sand, p: .85, draw: pr(d, .5, .75), seed: 311 }, { draw: pr(d, .45, .65), seed: 312 });
  for (const [dx, dy] of [[20, 26], [70, 30]]) part(C, circ(x + dx * s, y + dy * s, 24 * s, 313 + dx), { col: K.yellow, p: .95, draw: pr(d, .7, .95), seed: 314 + dx }, { draw: pr(d, .65, .85), w: 5, seed: 315 + dx });
}
function scale(C, x, y, t, d, calm, label) {
  const body = rect(x - 230, y - 120, 460, 280, 50);
  part(C, body, { col: K.turq, p: .75, draw: pr(d, .3, .8), seed: 401 }, { draw: pr(d, 0, .4), seed: 402 });
  const disp = rect(x - 170, y - 90, 340, 120, 20);
  part(C, disp, { col: K.white, p: .95, draw: pr(d, .6, 1), seed: 403, gap: 8 }, { draw: pr(d, .4, .7), w: 5, seed: 404 }, { occ: false });
  if (d < 1) return;
  // the line in its window: wavy with a bump, then calm
  if (label) { TW(FX, label, x, y + 5, { size: 80, font: 'Gaegu', weight: 700, col: K.ink, seed: 410 }); } else {
  const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30, bump = Math.exp(-Math.pow((u - .6) / .09, 2)) * 55 * (1 - calm); pts.push([x - 150 + u * 300, y - 10 - u * 12 + Math.sin(u * 22) * 7 * (1 - calm) - bump]); }
  line(C.l, pts, { col: calm > .5 ? K.teal : '#79acd9', w: 7, p: .95, seed: 405 }); }
  // face below
  for (const k of [-1, 1]) dab(C.f, x + k * 60, y + 80, 11, { col: K.ink, seed: 406 + k });
  if (calm > .5) L(C.l, ellipse(x, y + 96, 36, 24, 12, .35, Math.PI - .35), { w: 5, seed: 409 });
  else L(C.l, [[x - 30, y + 112], [x + 30, y + 108]], { w: 5, seed: 409 });
}
function cloud(lay, x, y, d, seed) {
  const c = smooth([[x - 120, y + 30], [x - 110, y - 30], [x - 50, y - 60], [x + 10, y - 80], [x + 80, y - 50], [x + 130, y], [x + 100, y + 40]], 6);
  F(lay.f, c, { col: '#79acd9', p: .55, draw: pr(d, .3, 1), seed }); L(lay.l, [...c, c[1]], { draw: pr(d, 0, .5), seed: seed + 1 });
}

// ---------- the page ----------
// ---------- the page ----------
function snow(lay, t, x0, x1, y0, y1, t0, t1) {           // crayon snowflakes from the AC, falling on twos
  if (t < t0 || t > t1) return;
  for (let i = 0; i < 18; i++) {
    const ph = (t * (.1 + hash(i) * .08) + hash(i * 3.3)) % 1, x = lerp(x0, x1, hash(i * 7.1)) + Math.sin(t * 1.2 + i) * 30, y = lerp(y0, y1, ph), r = 12 + hash(i * 5.7) * 10;
    for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + i; L(lay, [[x - Math.cos(a) * r, y - Math.sin(a) * r], [x + Math.cos(a) * r, y + Math.sin(a) * r]], { col: K.ice, w: 4, p: .9, seed: 1000 + i * 7 + k, taper: .1 }); }
  }
}
function drawPage(t) {
  for (const l of [BG.f, BG.l, WAX, WASHL, FX, SUBK, SUBT]) clear(l); clearGroup(FG); clearGroup(MO);
  const vis = (x0, y0, x1, y1) => { const hw = W / 2 / CAM.s, hh = H / 2 / CAM.s; return x1 > CAM.x - hw && x0 < CAM.x + hw && y1 > CAM.y - hh && y0 < CAM.y + hh; };
  // ===== 1 · the office: an AC that snows, a desk, a frosty mug, Moti in a thick jacket
  if (vis(0, 0, 1080, 1920)) {
    const ad = pr(t, .1, 1.0), ac = rect(140, 200, 800, 200, 40);
    part(FG, ac, { col: '#d6e2ea', p: .8, draw: pr(ad, .3, 1), seed: 101 }, { draw: pr(ad, 0, .5), seed: 102 });
    for (let i = 0; i < 4; i++) L(FG.l, [[200, 300 + i * 22], [880, 300 + i * 22]], { w: 4, draw: pr(ad, .5, 1), seed: 103 + i, p: .6 });
    for (let i = 0; i < 6; i++) L(BG.l, [[230 + i * 125, 420], [210 + i * 125 + 30 * Math.sin(t * 2 + i), 560]], { col: K.ice, w: 6, p: .7, seed: 110 + i, draw: pr(t, .9, 1.4) });
    snow(FX, t, 160, 920, 440, 1350, 1.0, 8.6);
    const shiver = t < 7.8 && t > 1.6 ? Math.sin(Math.floor(t * 12) * 2.1) * 5 : 0;
    moti(MO, 470 + shiver, 860, 1.25, t, { draw: pr(t, .6, 2.4), full: true, seed: 50, shawl: true, cold: true, blink: t > 6.0 && t < 6.15 });
    const desk = [[0, 1330], [1080, 1330], [1080, 1460], [0, 1460]];
    part(FG, desk, { col: '#c9925a', p: .8, draw: pr(t, .9, 1.6), seed: 120, ang: 0.05 }, { draw: pr(t, .8, 1.3), seed: 121 }, { occ: false });
    const mug = rect(800, 1200, 130, 135, 18);
    part(FG, mug, { col: K.white, p: .9, draw: pr(t, 1.2, 1.8), seed: 122 }, { draw: pr(t, 1.1, 1.6), seed: 123 });
    L(FG.l, ellipse(940, 1265, 34, 36, 14, -1.4, 1.4), { w: 6, seed: 124, draw: pr(t, 1.4, 1.8) });
    L(FG.l, [[808, 1215], [920, 1215]], { col: K.ice, w: 9, p: .9, seed: 125, draw: pr(t, 1.6, 1.9) });
    if (t > 4.5) {          // the sticky note on the AC: the reason
      const nt = rect(700, 420, 300, 200, 10);
      part(FG, nt, { col: '#f6e27a', p: .9, draw: pr(t, 4.5, 5.0), seed: 130 }, { draw: pr(t, 4.5, 4.8), w: 4, seed: 131 }, { occ: false });
      TW(FX, 'set for:', 850, 490, { size: 46, col: K.ink, reveal: pr(t, 5.0, 5.3), seed: 132 });
      TW(FX, "a man's body", 850, 570, { size: 50, font: 'Gaegu', weight: 700, col: K.ink, reveal: pr(t, 5.3, 6.0), seed: 133 });
    }
  }
  // ===== 2 · the food app: what it knows, Maa's thali, a puzzled phone
  if (vis(1080, 0, 2160, 1920)) {
    const q = t > 13.4;
    phone(FG, 1350, 600, t, { draw: pr(t, 8.5, 9.6), mood: q ? 'q' : 'happy' });
    if (q) TW(FX, "what's that?", 1370, 250, { size: 84, font: 'Gaegu', weight: 700, col: K.ink, reveal: pr(t, 13.4, 14.0), seed: 233 });
    bubble(BG.l, 1820, 520, 520, 360, 1560, 700, pr(t, 10.6, 11.2), 240);
    chickenLeg(BG, 1730, 510, pr(t, 10.8, 11.8), 1.0); oatBowl(BG, 1940, 520, pr(t, 11.3, 12.3), .95);
    thali(MO, 1620, 1300, pr(t, 12.8, 14.8), 1.7);
    TW(FX, "Maa's kitchen", 1620, 1000, { size: 60, col: K.ink, reveal: pr(t, 12.9, 13.6), seed: 241 });
  }
  // ===== 3 · the period week: the scale goes up, the app says eat less, it is only water
  if (vis(0, 1920, 1080, 3840)) {
    scale(FG, 480, 3060, t, pr(t, 16.7, 17.6), 0, t > 17.6 ? '+1 kg' : '+0 kg');
    if (t > 17.5) L(FX, [[790, 3120], [790, 2960]], { w: 10, p: .95, seed: 301, draw: pr(t, 17.5, 17.8) }), L(FX, [[750, 3000], [790, 2960], [830, 3000]], { w: 9, p: .95, seed: 302, draw: pr(t, 17.7, 17.9) });
    phone(FG, 850, 2420, t, { draw: pr(t, 18.5, 19.2), mood: 'q' });
    if (t > 19.0) { TW(FX, 'eat', 850, 2510, { size: 64, font: 'Gaegu', weight: 700, col: K.ink, reveal: pr(t, 19.0, 19.3), seed: 303 }); TW(FX, 'less.', 850, 2580, { size: 64, font: 'Gaegu', weight: 700, col: K.ink, reveal: pr(t, 19.2, 19.6), seed: 304 }); }
    if (t > 19.9) {
      const cy = 2370 - 8 * Math.sin(t * 2);
      cloud(BG, 330, cy, pr(t, 19.9, 20.5), 320);
      TW(FX, 'only water', 330, cy + 10, { size: 50, col: K.ink, reveal: pr(t, 20.3, 20.8), seed: 322 });
      if (t < 22.5) for (let i = 0; i < 6; i++) { const x = 250 + i * 32, ph = ((t * 2.2 + i * .37) % 1); L(FX, [[x, cy + 60 + ph * 300], [x - 6, cy + 90 + ph * 300]], { col: K.ice, w: 6, seed: 330 + i }); }
    }
    TW(FX, 'my weekly weigh-in', 360, 2140, { size: 50, col: K.ink, reveal: pr(t, 16.8, 17.4), seed: 340 });
  }
  // ===== 4 · the sea: a white-wax word nobody can see yet, an oyster, the wash
  if (vis(1080, 1920, 2160, 3840)) {
    TW(WAX, 'Sipi', 1620, 2680, { size: 330, font: 'Gaegu', weight: 700, col: K.white, seed: 401, boil: .6 });
    TW(WAX, 'सीपी', 1620, 2850, { size: 120, font: 'Tiro', col: K.white, seed: 402, boil: .6, whole: true });
    fill(WAX, circ(1620, 3170, 46, 403), { col: K.white, p: 1, gap: 5, w: 9, seed: 404 });
    const sd = pr(t, 22.4, 23.2);
    F(BG.f, [[1080, 3400], [2160, 3360], [2160, 3840], [1080, 3840]], { col: K.sand, draw: sd, seed: 405, boil: .4 }); L(BG.l, [[1080, 3402], [1600, 3378], [2160, 3362]], { draw: sd, seed: 406 });
    const od = pr(t, 22.6, 23.4), open = ss(pr(t, 23.6, 24.2));
    part(FG, smooth([[1440, 3210], [1800, 3210], [1760, 3290], [1620, 3320], [1480, 3290]], 5), { col: K.lilac, p: .85, draw: od, seed: 407 }, { draw: od, seed: 408 });
    const lift = 140 * open;
    part(FG, smooth([[1440, 3206], [1480, 3150 - lift], [1620, 3120 - lift * 1.4], [1760, 3150 - lift], [1800, 3206], [1620, 3190 - lift * .3]], 5), { col: '#9b88c4', p: .85, draw: od, seed: 409 }, { draw: od, seed: 410 });
    if (open > .3) line(FG.l, handCircle(1620, 3170, 47, 411, 0, 30), { col: K.lilac, w: 5, p: .9, seed: 412, draw: pr(t, 23.9, 24.2) });
    if (t > 23.8) {
      const g = WASHL.g; g.save(); g.setTransform(CAM.s, 0, 0, CAM.s, W / 2 - CAM.x * CAM.s, H / 2 - CAM.y * CAM.s);
      const front = lerp(1900, 3380, eio(pr(t, 23.8, 25.0)));
      g.beginPath(); g.moveTo(1060, 1900); for (let x = 1060; x <= 2180; x += 30) g.lineTo(x, Math.min(front, 3360 + 12 * Math.sin(x * .02)) + 30 * Math.sin(x * .011 + 1)); g.lineTo(2180, 1900); g.closePath();
      g.fillStyle = '#000'; g.globalAlpha = .82; g.fill(); g.restore();
    }
  }
  // ===== 5 · say it the way you'd say it to Maa; Sipi answers
  if (vis(1080, 3840, 2160, 5760)) {
    moti(MO, 1350, 5170, .62, t, { draw: pr(t, 27.2, 28.0), seed: 60 });
    bubble(BG.l, 1620, 4420, 900, 420, 1380, 4980, pr(t, 27.5, 28.0), 510);
    const r = pr(t, 28.0, 29.8);
    TW(FX, '2 chapati,', 1620, 4360, { size: 80, col: K.ink, reveal: clamp(r * 3), seed: 511 });
    TW(FX, 'drumstick curry,', 1620, 4455, { size: 80, col: K.ink, reveal: clamp(r * 3 - 1), seed: 512 });
    TW(FX, 'sardi ke laddoo', 1620, 4550, { size: 80, col: K.ink, reveal: clamp(r * 3 - 2), seed: 513 });
    phone(FG, 1860, 5180, t, { draw: pr(t, 27.4, 28.4), sipi: true, mood: 'happy' });
    if (t > 30.0) {
      TW(FX, 'got it!', 1860, 5000, { size: 70, font: 'Gaegu', weight: 700, col: K.teal, reveal: pr(t, 30.0, 30.4), seed: 514 });
      TW(FX, '508 kcal', 1860, 5420, { size: 50, col: K.ink, reveal: pr(t, 30.3, 30.7), seed: 515 });
      TW(FX, '13 g protein', 1860, 5480, { size: 44, col: K.teal, reveal: pr(t, 30.5, 31.0), seed: 516 });
      line(FX, [[1780, 5250], [1830, 5300], [1950, 5190]], { col: K.green, w: 14, p: .95, draw: pr(t, 30.6, 31.0), seed: 517 });
    }
  }
  // ===== 6 · warm now: the necklace, and the calm scale
  if (vis(0, 3840, 1080, 5760)) {
    const pearls = clamp((t - 34.1) / .3, 0, 7);
    moti(MO, 560, 4260, 1.45, t, { draw: pr(t, 32.6, 34.0), seed: 70, pearls: t > 33.9 ? pearls : -1, blush: t > 36.3, blink: t > 36.6 && t < 36.75 });
    if (t > 34.2) TW(FX, `${Math.min(7, Math.floor(pearls))} of 10 pearls`, 560, 4930, { size: 62, col: K.ink, reveal: pr(t, 34.2, 34.6), seed: 601 });
    const calm = ss(pr(t, 39.8, 40.5));
    scale(FG, 540, 5420, t, pr(t, 37.8, 38.8), calm);
    if (t > 38.9) {
      const cy = 5130 - 8 * Math.sin(t * 2);
      cloud(BG, 640, cy, pr(t, 38.9, 39.5), 620);
      TW(FX, 'water', 640, cy + 10, { size: 56, col: K.ink, reveal: pr(t, 39.3, 39.7), seed: 622 });
    }
    if (t > 40.6) TW(FX, 'trend: steady', 540, 5700, { size: 54, col: K.teal, reveal: pr(t, 40.6, 41.2), seed: 630 });
  }
  // ===== the end: a knock-out patch in the middle of the whole page
  if (t > 43.4) {
    const a = pr(t, 43.4, 43.8);
    const patch = smooth([[100, 2140], [1080, 2040], [2060, 2140], [2140, 2880], [2060, 3640], [1080, 3720], [100, 3640], [20, 2880]], 6);
    const g = SUBK.g; g.save(); g.setTransform(CAM.s, 0, 0, CAM.s, W / 2 - CAM.x * CAM.s, H / 2 - CAM.y * CAM.s); g.beginPath(); patch.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.globalAlpha = a; g.fillStyle = '#000'; g.fill(); g.restore();
    if (t > 43.8) {
      text(SUBT, 'Sipi', 540, 860, { size: 250, font: 'Gaegu', weight: 700, col: K.teal, reveal: pr(t, 43.8, 44.5), seed: 801 });
      text(SUBT, 'Made for her body,', 540, 1010, { size: 72, col: K.ink, reveal: pr(t, 44.4, 45.0), seed: 802 });
      text(SUBT, 'and Indian home-cooked food.', 540, 1100, { size: 68, col: K.ink, reveal: pr(t, 45.3, 46.0), seed: 803 });
      text(SUBT, 'free · works offline', 540, 1210, { size: 54, col: K.teal, reveal: pr(t, 47.6, 48.0), seed: 804 });
      text(SUBT, "(it still can't fix the office AC)", 540, 1330, { size: 52, col: K.shawl, reveal: pr(t, 49.5, 50.3), seed: 805 });
    }
  }
}
function subtitles(t) {
  for (const s of SUBS) {
    if (t < s.t0 || t > s.t1) continue;
    const y0 = 1610 - (s.l.length - 1) * 42;
    const g = SUBK.g; g.save(); g.fillStyle = '#000'; g.beginPath();
    const hw = 500, top = y0 - 74, bot = y0 + (s.l.length - 1) * 84 + 36;
    for (let i = 0; i <= 24; i++) g.lineTo(540 - hw + i * hw * 2 / 24, top + 8 * Math.sin(i * 1.7 + s.t0));
    for (let i = 24; i >= 0; i--) g.lineTo(540 - hw + i * hw * 2 / 24, bot + 8 * Math.sin(i * 2.3 + s.t0));
    g.closePath(); g.globalAlpha = .96; g.fill(); g.restore();
    s.l.forEach((ln, i) => text(SUBT, ln, 540, y0 + i * 84, { size: 70, col: K.ink, reveal: pr(t, s.t0 + i * .25, s.t0 + .3 + i * .25), seed: 900 + i + s.t0 * 10 }));
  }
}
export function frame(comp, t) {
  const [cx, cy, cs] = camT(t); CAM.x = cx; CAM.y = cy; CAM.s = cs;
  BOIL.amp = (t > 21.8 && t < 22.6) || (t > 40.5 && t < 42) ? .5 : 1;
  drawPage(t); subtitles(t);
  comp.paperCam(CAM.x * 0.6, CAM.y * 0.6, CAM.s / 0.6);
  comp.begin();
  comp.crayon(WAX.c); comp.crayon(BG.f.c); comp.crayon(BG.l.c);
  const go = [hash(BOIL.step) * 300, hash(BOIL.step + 7) * 300];
  comp.group(FG, { goff: go });
  if (t > 23.8) comp.wash(WASHL.c, { color: WASH });
  comp.group(MO, { goff: go });
  comp.crayon(FX.c, { goff: go });
  comp.knock(SUBK.c); comp.crayon(SUBT.c);
  comp.finish({ vig: .28 });
}
// ---------- sound cues ----------
[[.1, .9, 'draw', -.3], [.6, 1.6, 'scribble', 0], [.9, .7, 'draw', .4], [1.1, .7, 'scribble', .4]].forEach(([t, d, ty, pan]) => ev(t, ty, { dur: d, pan }));
ev(0, 'wind', { dur: 8.4 }); ev(1.6, 'shiver', { dur: 6.0 }); ev(4.5, 'scribble', { dur: .5, pan: .5 }); ev(4.4, 'boing');
ev(7.8, 'slide', { dur: .8 }); ev(8.5, 'draw', { dur: 1.1, pan: -.3 }); ev(10.6, 'draw', { dur: .6, pan: .4 }); ev(10.8, 'scribble', { dur: 1.0, pan: .3 }); ev(11.3, 'scribble', { dur: 1.0, pan: .5 });
ev(12.8, 'scribble', { dur: 2.0, pan: 0 }); ev(13.4, 'boing');
ev(15.9, 'slide', { dur: .8 }); ev(16.7, 'draw', { dur: .9 }); ev(17.6, 'thud'); ev(18.5, 'draw', { dur: .7, pan: .4 }); ev(19.9, 'scribble', { dur: .6, pan: -.3 }); ev(20.3, 'rain', { dur: 1.6 });
ev(21.9, 'slide', { dur: .7 }); ev(21.9, 'silence', { dur: .9 }); ev(22.4, 'scribble', { dur: .8, pan: .2 }); ev(22.6, 'draw', { dur: .8 }); ev(23.6, 'shell'); ev(23.8, 'brush', { dur: 1.2 });
['S', 'i', 'p', 'i'].forEach((c, i) => ev(24.25 + i * .16, 'glint', { i }));
ev(26.7, 'slide', { dur: .8 }); ev(27.2, 'draw', { dur: 1.0 }); ev(28.0, 'write', { dur: 1.8 }); ev(30.0, 'write', { dur: .8 }); ev(30.6, 'tick');
ev(32.1, 'slide', { dur: .8 }); ev(32.6, 'draw', { dur: 1.4 });
for (let i = 0; i < 7; i++) ev(34.1 + i * .3, 'pearl', { i });
ev(36.3, 'blush'); ev(37.1, 'slide', { dur: .8 }); ev(37.8, 'draw', { dur: 1.0 }); ev(38.9, 'scribble', { dur: .6 }); ev(39.8, 'calm');
ev(42.0, 'pull', { dur: 1.6 }); ev(43.8, 'write', { dur: .8 }); ev(44.4, 'write', { dur: 1.2 }); ev(47.6, 'write', { dur: .4 }); ev(49.5, 'write', { dur: .8 }); ev(49.8, 'wind', { dur: 1.8 });
