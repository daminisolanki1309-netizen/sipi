// Sipi v2, Watercolor Brush. One tall journal page in Damini's voice: a freezing office, food apps built for someone
// else, Maa's cooking, a period week read as failure, then Sipi. The ending calls back to the cold office.
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
window.DUR = 53.0;
let PAPER_IMG;
const TEAL = '#2a8f86', TEAL2 = '#5fb3a8', ICE = '#9cc3dd', ICE2 = '#6f9fc2', SHAWL = '#8a6fb0';
const EV = []; const ev = (t, type, o = {}) => EV.push(Object.assign({ t, type }, o));

// ---------- the page, top to bottom (camera = world y at the top of the frame) ----------
const CAM = monotone([[0, 0], [7.8, 30], [8.6, 1660], [12.6, 1740], [15.8, 2150], [16.7, 3800], [21.8, 3840], [22.6, 5560], [26.6, 5600],
  [27.4, 7380], [32.0, 7420], [32.8, 9100], [37.0, 9140], [37.8, 10600], [53.0, 10640]]);

// ---------- stroke helpers ----------
function fillPoly(poly, col, step, ang = 0, o = {}) {
  const S = [], ca = Math.cos(ang), sa = Math.sin(ang);
  const R = poly.map(([x, y]) => [x * ca + y * sa, -x * sa + y * ca]);
  let y0 = 1e9, y1 = -1e9; for (const p of R) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  let row = 0;
  for (let y = y0 + step * .5; y < y1; y += step, row++) {
    const xs = [];
    for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length]; if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      let xa = xs[k] + rnd(-2, 3), xb = xs[k + 1] - rnd(-2, 3); if (xb - xa < 4) continue;
      if (row % 2) [xa, xb] = [xb, xa];
      const n = Math.max(3, Math.round(Math.abs(xb - xa) / 22)), pts = [];
      for (let i = 0; i <= n; i++) { const x = lerp(xa, xb, i / n), yy = y + rnd(-1.2, 1.2); pts.push([x * ca - yy * sa, x * sa + yy * ca]); }
      S.push(mk(pts, step * (o.wk ?? 2.3), col, { prof: 'even', nb: o.nb ?? 3, a: (o.a ?? .55) * .8, rough: .3 }));
    }
  }
  return S;
}
const ell = (cx, cy, rx, ry, n = 40, a0 = 0, a1 = Math.PI * 2) => { const P = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); P.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return P; };
const rrPoly = (x, y, w, h, r) => [...ell(x + w - r, y + r, r, r, 6, -Math.PI / 2, 0), ...ell(x + w - r, y + h - r, r, r, 6, 0, Math.PI / 2), ...ell(x + r, y + h - r, r, r, 6, Math.PI / 2, Math.PI), ...ell(x + r, y + r, r, r, 6, Math.PI, Math.PI * 1.5)];
const arcStroke = (cx, cy, rx, ry, a0, a1, w, col, o = {}) => mk(ell(cx, cy, rx, ry, o.n ?? 26, a0, a1), w, col, { prof: o.prof ?? 'even', nb: o.nb ?? 0, a: o.a ?? .8, rough: o.rough ?? .3 });
const line = (pts, w, col, o = {}) => mk(pts, w, col, { prof: o.prof ?? 'even', nb: o.nb ?? 0, a: o.a ?? .85, rough: o.rough ?? .3 });

// ---------- specimens ----------
const OBJ = {};
function mkMoti(cx, cy, seed, shawl) {
  return withSeed(seed, () => {
    const S = [];
    for (const sd of [-1, 1]) {
      for (let i = 0; i < 7; i++) { const x = cx + sd * (150 + i * 4), y = cy + 40 + i * 52; S.push(mk(qcurve(x - 26 * sd, y - 20, x + 26 * sd, y + 30, 10 * sd, 6), 40, '#2a211c', { prof: 'leaf', nb: 3, a: .85 })); }
      S.push(...fillPoly(ell(cx + sd * 175, cy + 420, 34, 22, 16), '#f0c43a', 8, 0, { a: .85 }));
    }
    const dress = [[cx - 120, cy + 230], [cx + 120, cy + 230], [cx + 250, cy + 640], [cx - 250, cy + 640]];
    S.push(...fillPoly(dress, '#2fa79a', 18, .15, { a: .6 }));
    S.push(...fillPoly([[cx - 60, cy + 300], [cx + 230, cy + 640], [cx + 250, cy + 640], [cx + 120, cy + 230]], '#1f7f76', 16, -.4, { a: .4 }));
    for (const sd of [-1, 1]) S.push(...fillPoly(ell(cx + sd * 150, cy + 270, 80, 62, 24), '#3dbbad', 13, .3, { a: .55 }));
    if (shawl) {         // a thick quilted jacket, zipped to the chin: she is cold
      const J = '#7b5ea7', J2 = '#5e4588', J3 = '#a58fcb';
      S.push(...fillPoly([[cx - 125, cy + 222], [cx + 125, cy + 222], [cx + 205, cy + 545], [cx - 205, cy + 545]], J, 15, .15, { a: .72 }));
      for (const sd of [-1, 1]) {      // puffy sleeves, cuffs
        S.push(...fillPoly([[cx + sd * 120, cy + 225], [cx + sd * 205, cy + 250], [cx + sd * 250, cy + 520], [cx + sd * 175, cy + 535]], J, 14, .5 * sd, { a: .68 }));
        S.push(...fillPoly(ell(cx + sd * 212, cy + 535, 46, 22, 14), J2, 8, 0, { a: .7 }));
        S.push(...fillPoly([[cx + sd * 20, cy + 222], [cx + sd * 92, cy + 218], [cx + sd * 60, cy + 300]], J3, 8, 0, { a: .75 }));   // collar
      }
      for (let i = 0; i < 4; i++) { const y = cy + 300 + i * 62, w = 140 + i * 18; S.push(line(qcurve(cx - w, y, cx + w, y, 10, 10), 4, J2, { a: .6 })); }   // quilting
      S.push(line([[cx, cy + 238], [cx, cy + 545]], 5, '#3e2d5c', { a: .8 }));                      // zip
      for (let i = 0; i < 10; i++) S.push(line([[cx - 7, cy + 250 + i * 29], [cx + 7, cy + 250 + i * 29]], 2.5, '#3e2d5c', { a: .6 }));
      S.push(...fillPoly(ell(cx, cy + 250, 9, 14, 10), '#d8d0e6', 4, 0, { a: .9 }));                  // zip pull
      for (const sd of [-1, 1]) {      // the two braids sit on top of the jacket
        for (let i = 0; i < 7; i++) { const x = cx + sd * (150 + i * 4), y = cy + 40 + i * 52; S.push(mk(qcurve(x - 26 * sd, y - 20, x + 26 * sd, y + 30, 10 * sd, 6), 40, '#2a211c', { prof: 'leaf', nb: 3, a: .9 })); }
        S.push(...fillPoly(ell(cx + sd * 175, cy + 420, 34, 22, 16), '#f0c43a', 8, 0, { a: .9 }));
      }
    }
    S.push(...fillPoly(ell(cx, cy + 200, 46, 50, 16), '#a8673f', 10, 0, { a: .7 }));
    S.push(...fillPoly(ell(cx, cy, 150, 158, 44), '#bf7b4e', 13, .2, { a: .62 }));
    S.push(...fillPoly(ell(cx + 40, cy + 50, 100, 90, 30), '#a8673f', 12, -.3, { a: .3 }));
    S.push(...fillPoly([...ell(cx, cy - 20, 162, 160, 30, Math.PI * 1.02, Math.PI * 1.98), [cx + 80, cy - 70], [cx, cy - 130], [cx - 80, cy - 70]], '#2a211c', 13, .1, { a: .85 }));
    for (const sd of [-1, 1]) {
      S.push(...fillPoly(ell(cx + sd * 82, cy + 52, 28, 18, 14), shawl ? '#c98aa0' : '#e38f86', 8, 0, { a: .45 }));
      S.push(...fillPoly(ell(cx + sd * 54, cy + 6, 20, 27, 16), '#2b2520', 6, 0, { a: .92, nb: 0 }));
    }
    if (shawl) S.push(line([[cx - 36, cy + 78], [cx - 18, cy + 70], [cx, cy + 78], [cx + 18, cy + 70], [cx + 36, cy + 78]], 5, '#5a2e1e', { a: .85 }));   // teeth chattering
    else S.push(line(qcurve(cx - 34, cy + 70, cx + 34, cy + 70, 16, 10), 6, '#5a2e1e', { a: .85 }));
    S.push(...fillPoly(ell(cx + 112, cy - 102, 40, 30, 18), '#f2b49a', 8, 0, { a: .8 }));
    for (let i = 0; i < 5; i++) S.push(line(qcurve(cx + 112, cy - 80, cx + 82 + i * 15, cy - 128, 0, 4), 2.5, '#b9705a', { a: .6 }));
    return S;
  });
}
function build() {
  // E1 the office: an AC blowing ice, a desk, a frosted mug, Moti in a thick jacket
  OBJ.ac = withSeed(101, () => { const S = [];
    S.push(...fillPoly(rrPoly(150, 230, 780, 190, 40), '#c9d6df', 16, 0, { a: .6 }));
    for (let i = 0; i < 4; i++) S.push(line([[210, 340 + i * 18], [870, 340 + i * 18]], 4, '#7f97a8', { a: .6 }));
    S.push(arcStroke(540, 325, 392, 97, 0, 6.3, 4, '#6f8796', { a: .5, n: 40 }));
    for (let i = 0; i < 7; i++) { const x = 220 + i * 105; S.push(mk(qcurve(x, 440, x + rnd(-40, 40), 640, rnd(-30, 30), 10), 10, ICE, { prof: 'tip', nb: 2, a: .55 })); }
    return S; });
  OBJ.desk = withSeed(102, () => [...fillPoly([[40, 1430], [1040, 1430], [1040, 1520], [40, 1520]], '#b98a5a', 14, 0, { a: .55 }), line([[40, 1432], [1040, 1430]], 4, '#7a5530', { a: .6 })]);
  OBJ.mug = withSeed(103, () => [...fillPoly(rrPoly(800, 1300, 120, 130, 18), '#e7eef3', 12, 0, { a: .7 }), arcStroke(930, 1360, 34, 36, -1.4, 1.4, 9, '#9ab3c4', { a: .7 }), line([[800, 1306], [920, 1306]], 7, ICE2, { a: .7 }), ...[0, 1, 2].map(i => line(qcurve(820 + i * 35, 1300, 830 + i * 35, 1330, 3, 4), 4, '#ffffff', { a: .8 }))]);
  OBJ.moti1 = mkMoti(420, 820, 51, true);
  // E2 the food app: a phone with a face; what it knows; Maa's thali
  OBJ.phone = withSeed(201, () => [...fillPoly(rrPoly(130, 1960, 300, 520, 46), '#aab2b8', 16, .2, { a: .65 }), ...fillPoly(rrPoly(160, 2010, 240, 400, 24), '#f4efe6', 14, 0, { a: .9, nb: 0 }), mk(ell(280, 2220, 152, 262, 40), 4, '#6c757b', { prof: 'even', nb: 0, a: .5 })]);
  OBJ.chicken = withSeed(11, () => { const cx = 330, cy = 920, S = [];
    S.push(...fillPoly(ell(cx + 40, cy + 30, 120, 85, 30), '#c98a4e', 13, -.5, { a: .55 }));
    S.push(line(qcurve(cx - 40, cy - 30, cx - 150, cy - 120, 6, 10), 30, '#e6dccb', { a: .7 }));
    S.push(...fillPoly(ell(cx - 165, cy - 132, 24, 20, 16), '#d9cdb8', 8, 0, { a: .6 }), ...fillPoly(ell(cx - 145, cy - 150, 20, 18, 16), '#d9cdb8', 8, 0, { a: .6 }));
    return S; });
  OBJ.oats = withSeed(12, () => { const cx = 760, cy = 1000, S = [];
    S.push(...fillPoly(ell(cx, cy, 150, 48, 30), '#e2d6bd', 11, 0, { a: .55 }));
    S.push(...fillPoly([...ell(cx, cy, 160, 52, 20, 0, Math.PI), [cx - 160, cy]].map(([x, y]) => [x, y + (y > cy ? (y - cy) * 2.4 : 0)]), '#b8c0c4', 12, 0, { a: .5 }));
    return S; });
  OBJ.plate = withSeed(21, () => [...fillPoly(ell(540, 2480, 440, 440, 60), '#c3ccd2', 22, .3, { a: .32 }), arcStroke(540, 2480, 438, 438, 0, 6.3, 18, '#8e9aa3', { a: .5, n: 60, nb: 4 })]);
  OBJ.katori = withSeed(22, () => { const cx = 380, cy = 2330, S = [];
    S.push(...fillPoly(ell(cx, cy, 175, 175, 40), '#a9b4bb', 16, 0, { a: .45 }), ...fillPoly(ell(cx, cy, 148, 148, 40), '#e0a43a', 14, .4, { a: .62 }));
    for (let i = 0; i < 5; i++) { const a = -.6 + i * .32, x = cx + rnd(-60, 40), y = cy + rnd(-60, 50), L = rnd(110, 150); const st = mk(polar(x - Math.cos(a) * L / 2, y - Math.sin(a) * L / 2, a, L, rnd(-4, 4), 10), 17, '#6f8b3a', { prof: 'even', nb: 3, a: .85 }); S.push(st, edgeOf(st, 1, 3, '#3f5520', .7)); }
    return S; });
  OBJ.roti = withSeed(23, () => { const S = []; for (const [cx, cy, r] of [[700, 2290, 150], [760, 2370, 140]]) { S.push(...fillPoly(ell(cx, cy, r, r * .92, 36), '#e8c98f', 14, rnd(0, 3), { a: .6 })); for (let i = 0; i < 14; i++) { const a = rnd(0, 6.28), rr = Math.sqrt(rnd()) * r * .8; S.push(mk(polar(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, rnd(0, 6), rnd(10, 22), 2, 4), rnd(6, 10), '#9a6a2c', { prof: 'leaf', nb: 0, a: .45 })); } } return S; });
  OBJ.laddoo = withSeed(24, () => { const S = []; for (const [cx, cy] of [[470, 2700], [640, 2730]]) { S.push(...fillPoly(ell(cx, cy, 92, 88, 34), '#e3a944', 12, rnd(0, 3), { a: .68 }), ...fillPoly(ell(cx + 14, cy + 30, 70, 46, 26), '#a8661c', 11, .4, { a: .45 })); for (let i = 0; i < 22; i++) { const a = rnd(0, 6.28), rr = Math.sqrt(rnd()) * 70; S.push(mk(polar(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, rnd(0, 6), rnd(6, 11)), rnd(5, 8), pick(['#7a4a1a', '#b9852f', '#5d6b2e']), { prof: 'leaf', nb: 0, a: .7 })); } } return S; });
  // E3 the bathroom scale
  OBJ.scale = withSeed(301, () => [...fillPoly(rrPoly(240, 4500, 600, 560, 80), '#bcd3cf', 18, .2, { a: .6 }), ...fillPoly(rrPoly(340, 4570, 400, 170, 30), '#f4efe6', 14, 0, { a: .9, nb: 0 }), mk(ell(540, 4780, 300, 280, 40), 4, '#6c8a86', { prof: 'even', nb: 0, a: .45 })]);
  OBJ.phoneS = withSeed(302, () => [...fillPoly(rrPoly(720, 4080, 210, 360, 34), '#aab2b8', 14, .2, { a: .65 }), ...fillPoly(rrPoly(742, 4116, 166, 280, 18), '#f4efe6', 12, 0, { a: .9, nb: 0 })]);
  // E4 the oyster (built where it sits on the page)
  OBJ.shellB = withSeed(31, () => { const cx = 540, cy = 6500, S = [];
    const P = [...ell(cx, cy, 300, 120, 30, 0, Math.PI)]; P.push([cx - 300, cy - 10], [cx + 300, cy - 10]);
    S.push(...fillPoly(P, '#9c93a8', 15, .2, { a: .5 }), ...fillPoly(ell(cx, cy - 4, 250, 70, 30), '#e9e1e6', 14, 0, { a: .45 }));
    for (let i = 0; i < 9; i++) { const a = Math.PI * (.08 + i * .105); S.push(line(qcurve(cx + Math.cos(a) * 60, cy + Math.sin(a) * 25, cx + Math.cos(a) * 290, cy + Math.sin(a) * 115, 8, 8), 4, '#6d6480', { a: .45 })); }
    S.push(arcStroke(cx, cy, 302, 122, .05, 3.1, 5, '#5c536e', { a: .6 })); return S; });
  OBJ.shellT = withSeed(32, () => { const S = [];
    const P = [...ell(300, 0, 300, 110, 30, Math.PI, Math.PI * 2)]; P.push([600, 6], [0, 6]);
    S.push(...fillPoly(P, '#8f86a0', 15, -.2, { a: .55 }));
    for (let i = 0; i < 10; i++) { const a = Math.PI * (1.06 + i * .09); S.push(line(qcurve(300 + Math.cos(a) * 40, Math.sin(a) * 16, 300 + Math.cos(a) * 292, Math.sin(a) * 104, -8, 8), 5, '#5c536e', { a: .45 })); }
    S.push(arcStroke(300, 0, 302, 112, Math.PI, Math.PI * 2, 6, '#4f4762', { a: .65 })); return S; });
  // E6 Moti, warm now, with her necklace
  OBJ.moti2 = mkMoti(540, 9440, 52, false);
  OBJ.pearlPos = []; for (let i = 0; i < 10; i++) { const a = Math.PI * (.86 - .72 * i / 9); OBJ.pearlPos.push([540 + Math.cos(a) * 190, 9440 + 170 + Math.sin(a) * 190]); }
  OBJ.cord = withSeed(53, () => [mk(ell(540, 9610, 190, 190, 30, Math.PI * .1, Math.PI * .9), 2.6, '#8a7a5a', { prof: 'even', nb: 0, a: .7 })]);
  // E7 the weight chart
  OBJ.chart = withSeed(61, () => { const S = [], x0 = 130, x1 = 950, y = 11000;
    S.push(line([[x0, y + 300], [x1, y + 300]], 3, '#6b5d50', { a: .55 }));
    const pts = []; for (let i = 0; i <= 60; i++) { const x = lerp(x0, x1, i / 60), u = i / 60, bump = Math.exp(-Math.pow((u - .62) / .07, 2)) * 150; pts.push([x, y + 120 - u * 60 + Math.sin(u * 40) * 14 - bump]); }
    S.push(mk(pts, 7, '#7d8fa0', { prof: 'even', nb: 2, a: .8 })); return S; });
  OBJ.trend = withSeed(62, () => { const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([lerp(130, 950, u), 11000 + 120 - u * 60]); } return [mk(pts, 12, TEAL, { prof: 'even', nb: 4, a: .85 })]; });
  for (const k in OBJ) if (Array.isArray(OBJ[k]) && OBJ[k].length && OBJ[k][0].pts) OBJ[k].spr = sprite(OBJ[k]);
}

// ---------- annotation ----------
function hand(txt, x, y, p, o = {}) {
  if (p <= 0) return;
  ctx.save(); ctx.font = `${o.w || 500} ${o.size || 46}px ${o.font || 'Caveat'}`; ctx.textAlign = o.align || 'left'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width, x0 = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  ctx.beginPath(); ctx.rect(x0 - 8, y - 70, (w + 16) * eo(p), 140); ctx.clip();
  ctx.shadowColor = rgba(PAPER, .95); ctx.shadowBlur = 14; ctx.fillStyle = rgba(o.col || INK, o.a ?? .9);
  if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot); ctx.translate(-x, -y); }
  ctx.fillText(txt, x, y); ctx.fillText(txt, x, y); ctx.restore();
}
function leader(x0, y0, x1, y1, p, bend = 20, a = .75) {
  if (p <= 0) return;
  const pts = qcurve(x0, y0, x1, y1, bend, 16), m = Math.max(1, Math.round(16 * clamp(p)));
  ctx.beginPath(); for (let i = 0; i <= m; i++) i ? ctx.lineTo(pts[i][0], pts[i][1]) : ctx.moveTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = rgba(INK, a); ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.stroke();
  if (p >= 1) { ctx.beginPath(); ctx.arc(x1, y1, 4, 0, 7); ctx.fillStyle = rgba(INK, a); ctx.fill(); }
}
function note(t, t0, ax, ay, lx, ly, txt, o = {}) { if (t < t0) return; leader(lx + (o.lead ?? 0), ly + (o.ly ?? 26), ax, ay, seg(t, t0, t0 + .6), o.bend ?? 18); hand(txt, lx, ly, seg(t, t0 + .3, t0 + 1.2), o); }
function mono(txt, x, y, a, o = {}) { ctx.save(); ctx.font = `500 ${o.size || 30}px "Plex Mono"`; ctx.letterSpacing = (o.track || 6) + 'px'; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = rgba(PAPER, .95); ctx.shadowBlur = 10; ctx.fillStyle = rgba(o.col || INK2, a * .9); ctx.fillText(txt, x, y); ctx.restore(); }
// the story, in her words, at the foot of the frame
const LINES = [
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
function caption(t) {
  for (const c of LINES) {
    const a = ss(seg(t, c.t0, c.t0 + .35)) * (1 - ss(seg(t, c.t1 - .3, c.t1))); if (a <= 0) continue;
    ctx.save(); ctx.font = 'italic 600 80px "Cormorant Garamond"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const y0 = 1580 - (c.l.length - 1) * 46 + (1 - ss(seg(t, c.t0, c.t0 + .5))) * 14;
    ctx.shadowColor = rgba(PAPER, 1); ctx.shadowBlur = 24; ctx.fillStyle = rgba(INK, a * .86);
    c.l.forEach((s, i) => { ctx.fillText(s, 540, y0 + i * 92); ctx.fillText(s, 540, y0 + i * 92); });
    ctx.restore();
  }
}
// paint a stroke list with progress; o = {dx, dy, s, ox, oy} places a list built elsewhere
function paint(L, p, cam, o = {}) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(o.dx ?? 0, (o.dy ?? 0) - cam);
  if (o.s) { ctx.translate(o.ox, o.oy); ctx.scale(o.s, o.s); ctx.translate(-o.ox, -o.oy); }
  if (p >= 1) ctx.drawImage(L.spr.cv, L.spr.x0, L.spr.y0); else drawList(ctx, L, p);
  ctx.restore();
}
function pearl(x, y, p, r = 21) {
  if (p <= 0) return; const k = eo(p);
  ctx.save(); ctx.globalAlpha = k; ctx.beginPath(); ctx.arc(x, y, r * (.6 + .4 * k), 0, 7); ctx.fillStyle = '#f6efe2'; ctx.fill();
  withSeed(Math.round(x * 7 + y), () => { drawS(ctx, mk(ell(x, y, r * .78, r * .78, 14, .2, 2.6), r * .42, '#9aaebf', { prof: 'leaf', nb: 0, a: .7 }), k); drawS(ctx, mk(ell(x, y, r, r, 14, -.4, 1.2), 2.4, '#8a7a5a', { prof: 'even', nb: 0, a: .6 }), k); });
  ctx.restore();
}
function mist(edgeY, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 20) ctx.lineTo(x, edgeY + Math.sin(x * .013) * 26 + Math.sin(x * .031 + 2) * 12);
  ctx.lineTo(W, H); ctx.closePath();
  const g = ctx.createLinearGradient(0, edgeY - 40, 0, edgeY + 160); g.addColorStop(0, rgba(PAPER, 0)); g.addColorStop(.5, rgba(PAPER, .9 * a)); g.addColorStop(1, rgba(PAPER, a));
  ctx.fillStyle = g; ctx.fill(); ctx.restore();
}
function snow(t, cam, t0, t1, x0 = 160, x1 = 920, y0 = 440, y1 = 1400) {     // snowflakes from the AC: painted six-armed flakes, falling
  if (t < t0 || t > t1 + 1) return;
  const a = ss(seg(t, t0, t0 + .6)) * (1 - ss(seg(t, t1, t1 + 1)));
  for (let i = 0; i < 22; i++) {
    const ph = (t * (.12 + hash(i) * .1) + hash(i * 3.3)) % 1, x = lerp(x0, x1, hash(i * 7.1)) + Math.sin(t * 1.3 + i) * 30, y = lerp(y0, y1, ph) - cam, r = 9 + hash(i * 5.7) * 9;
    ctx.save(); ctx.globalAlpha = a * (1 - ph * .6); ctx.strokeStyle = rgba(ICE2, .8); ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { const an = k * Math.PI / 3 + t * .5 + i; ctx.beginPath(); ctx.moveTo(x - Math.cos(an) * r, y - Math.sin(an) * r); ctx.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); ctx.stroke(); }
    ctx.restore();
  }
}

// ---------- the frame ----------
function render(t) {
  const cam = CAM(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  const ph = 3840, k0 = Math.floor(cam / ph);
  for (let k = k0; k <= k0 + 1; k++) { const y = k * ph - cam; ctx.save(); if (k % 2) { ctx.translate(0, y + ph); ctx.scale(1, -1); ctx.drawImage(PAPER_IMG, 0, 0); } else ctx.drawImage(PAPER_IMG, 0, y); ctx.restore(); }

  // E1 the freezing office
  if (cam < 2000) {
    paint(OBJ.ac, seg(t, .1, 1.1), cam);
    const shiver = t < 7.8 ? Math.sin(t * 55) * 3.5 * ss(seg(t, 1.6, 2.0)) : 0;
    paint(OBJ.moti1, seg(t, .6, 2.2), cam, { dx: shiver });
    paint(OBJ.desk, seg(t, .5, 1.2), cam); paint(OBJ.mug, seg(t, 1.0, 1.8), cam);
    snow(t, cam, .9, 7.6);
    if (t > 4.5) {          // a sticky note on the AC: the reason
      ctx.save(); ctx.translate(800, 470 - cam); ctx.rotate(.06); const a = ss(seg(t, 4.5, 4.9));
      ctx.globalAlpha = a; withSeed(104, () => drawList(ctx, fillPoly(rrPoly(-140, 0, 280, 190, 10), '#f3df8e', 14, 0, { a: .85 }), seg(t, 4.5, 5.0))); ctx.restore();
      hand('set for:', 690, 520 - cam, seg(t, 5.0, 5.4), { size: 46, rot: .06 });
      hand("a man's body", 690, 580 - cam, seg(t, 5.3, 6.0), { size: 50, w: 700, rot: .06 });
    }
    hand('my old office desk', 120, 170 - cam, seg(t, .2, .8), { size: 46, col: INK2 });
  }
  // E2 the food app
  if (cam > 900 && cam < 3600) {
    paint(OBJ.phone, seg(t, 8.5, 9.5), cam);
    if (t > 9.4) {
      const q = t > 13.4, f = withSeed(205, () => q
        ? [line([[220, 2140], [262, 2148]], 9, INK, { a: .9 }), ...fillPoly(ell(338, 2142, 14, 19, 12), INK, 6, 0, { a: .95, nb: 0 }), line([[220, 2290], [250, 2270], [280, 2292], [310, 2272], [340, 2290]], 6, INK, { a: .85 })]
        : [...fillPoly(ell(232, 2142, 14, 19, 12), INK, 6, 0, { a: .95, nb: 0 }), ...fillPoly(ell(328, 2142, 14, 19, 12), INK, 6, 0, { a: .95, nb: 0 }), line(qcurve(230, 2262, 330, 2262, 26, 12), 6, INK, { a: .85 })]);
      ctx.save(); ctx.translate(0, -cam); drawList(ctx, f, seg(t, 9.4, 9.8)); ctx.restore();
      if (q) hand("what's that?", 280, 2580 - cam, seg(t, 13.4, 14.0), { size: 72, w: 700, align: 'center', col: INK2 });
    }
    paint(OBJ.chicken, seg(t, 10.7, 11.6), cam, { dx: 350, dy: 1180, s: .8, ox: 330, oy: 920 });
    paint(OBJ.oats, seg(t, 11.2, 12.1), cam, { dx: 110, dy: 1360, s: .72, ox: 760, oy: 1000 });
    note(t, 11.6, 690, 2030 - cam, 600, 1880 - cam, 'what it knows', { size: 48, bend: 10 });
    const T = { dx: 0, dy: 650, s: .72, ox: 540, oy: 2480 };
    paint(OBJ.plate, seg(t, 12.8, 13.6), cam, T); paint(OBJ.katori, seg(t, 13.1, 14.1), cam, T); paint(OBJ.roti, seg(t, 13.5, 14.3), cam, T); paint(OBJ.laddoo, seg(t, 13.9, 14.9), cam, T);
    hand("Maa's kitchen", 600, 2700 - cam, seg(t, 12.9, 13.6), { size: 50, col: INK2 });
  }
  // E3 the period week, the scale, the app's verdict, the water
  if (cam > 2600 && cam < 5200) {
    paint(OBJ.scale, seg(t, 16.7, 17.6), cam);
    if (t > 17.4) { const k = ss(seg(t, 17.4, 17.9)); mono(k > .5 ? '+1 KG' : '+0 KG', 540, 4660 - cam, 1, { size: 64, track: 4, col: INK }); withSeed(310, () => { ctx.save(); ctx.translate(0, -cam); drawS(ctx, mk([[870, 4700], [870, 4560]], 10, INK2, { prof: 'tip', nb: 2, a: .8 }), seg(t, 17.6, 17.9)); drawS(ctx, mk([[840, 4600], [870, 4560], [900, 4600]], 8, INK2, { prof: 'even', nb: 0, a: .8 }), seg(t, 17.8, 18.0)); ctx.restore(); }); }
    paint(OBJ.phoneS, seg(t, 18.6, 19.1), cam);
    hand('eat', 825, 4200 - cam, seg(t, 18.9, 19.2), { size: 58, w: 700, align: 'center' }); hand('less.', 825, 4270 - cam, seg(t, 19.1, 19.5), { size: 58, w: 700, align: 'center' });
    if (t > 20.0) for (let i = 0; i < 5; i++) { const x = 330 + i * 105, y = 5110 + (i % 2) * 40; withSeed(320 + i, () => { ctx.save(); ctx.translate(0, -cam); drawS(ctx, mk(qcurve(x, y - 40, x, y + 30, 0, 8), 34, ICE2, { prof: 'leaf', nb: 2, a: .75 }), seg(t, 20.0 + i * .08, 20.4 + i * .08)); ctx.restore(); }); }
    if (t > 20.4) hand('only water', 540, 5240 - cam, seg(t, 20.4, 21.0), { size: 56, w: 700, align: 'center', col: TEAL });
    hand('my weekly weigh-in', 120, 4000 - cam, seg(t, 16.7, 17.3), { size: 46, col: INK2 });
  }
  // E4 the oyster opens, and the app has a name
  if (cam > 4300 && cam < 7000) {
    const open = ss(seg(t, 23.8, 24.8));
    paint(OBJ.shellB, seg(t, 22.6, 23.4), cam);
    if (open > .02) pearl(540, 6468 - cam, seg(t, 24.4, 24.9), 44);
    if (t > 22.8) { ctx.save(); ctx.translate(240, 6496 - cam); ctx.rotate(-open * .72); if (t < 23.6) drawList(ctx, OBJ.shellT, seg(t, 22.8, 23.6)); else ctx.drawImage(OBJ.shellT.spr.cv, OBJ.shellT.spr.x0, OBJ.shellT.spr.y0); ctx.restore(); }
    if (t > 24.6) {
      const a = ss(seg(t, 24.6, 25.2));
      ctx.save(); ctx.font = '600 250px "Cormorant Garamond"'; ctx.textAlign = 'center'; ctx.fillStyle = rgba(TEAL, a * .92); ctx.shadowColor = rgba(PAPER, 1); ctx.shadowBlur = 16; ctx.fillText('Sipi', 540, 5960 - cam); ctx.restore();
      hand('सीपी', 540, 6040 - cam, seg(t, 25.0, 25.6), { size: 70, font: 'Tiro', w: 400, align: 'center', col: INK2 });
      note(t, 25.3, 560, 6458 - cam, 540, 6760 - cam, 'the shell that grows a pearl', { size: 44, ly: -30, align: 'center', bend: 10 });
    }
  }
  // E5 say it like you'd say it to Maa
  if (cam > 6200 && cam < 8800) {
    hand('what I ate:', 110, 7560 - cam, seg(t, 27.6, 28.0), { size: 50, col: INK2 });
    hand('2 chapati, drumstick curry,', 110, 7700 - cam, seg(t, 28.0, 29.1), { size: 76, w: 700 });
    hand('sardi ke laddoo', 110, 7810 - cam, seg(t, 29.1, 29.8), { size: 76, w: 700 });
    if (t > 30.0) {
      withSeed(41, () => { ctx.save(); ctx.translate(0, -cam); drawS(ctx, mk(qcurve(150, 7960, 950, 7960, 3, 30), 3, INK2, { prof: 'even', nb: 0, a: .5 }), seg(t, 30.0, 30.5)); ctx.restore(); });
      mono('508 KCAL  ·  13 G PROTEIN', 540, 8040 - cam, ss(seg(t, 30.1, 30.5)), { size: 40, track: 5 });
      hand('got it!', 800, 8160 - cam, seg(t, 30.9, 31.4), { size: 64, w: 700, col: TEAL });
      if (t > 30.5) withSeed(42, () => { ctx.save(); ctx.translate(900, 7830 - cam); drawS(ctx, mk([[-34, 4], [-10, 28], [40, -34]], 18, TEAL, { prof: 'brush', nb: 4, a: .9 }), seg(t, 30.5, 30.9)); ctx.restore(); });
    }
  }
  // E6 the necklace
  if (cam > 7900 && cam < 10400) {
    paint(OBJ.moti2, seg(t, 32.7, 33.9), cam); paint(OBJ.cord, seg(t, 33.7, 34.0), cam);
    if (t > 33.9) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(540 + sd * 54 + 7, 9440 - 4 - cam, 6, 0, 7); ctx.fillStyle = rgba('#f6efe2', ss(seg(t, 33.9, 34.2))); ctx.fill(); }
    OBJ.pearlPos.forEach(([x, y], i) => { if (i < 7) pearl(x, y - cam, seg(t, 34.1 + i * .3, 34.4 + i * .3), 22); else if (t > 34.0) { ctx.beginPath(); ctx.arc(x, y - cam, 22, 0, 7); ctx.strokeStyle = rgba('#8a7a5a', .45 * ss(seg(t, 34.0, 34.4))); ctx.setLineDash([4, 6]); ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); } });
    if (t > 34.2) mono(`${Math.min(7, Math.floor((t - 34.1) / .3) + 1)} OF 10 PEARLS`, 540, 10180 - cam, ss(seg(t, 34.2, 34.6)), { size: 36 });
    hand('Moti, warm now', 140, 9180 - cam, seg(t, 33.0, 33.6), { size: 54, col: INK2 });
  }
  // E7 the trend that stays calm
  if (cam > 9600) {
    hand('my weight, this month', 120, 10950 - cam, seg(t, 37.9, 38.5), { size: 50, col: INK2 });
    paint(OBJ.chart, seg(t, 37.9, 39.0), cam);
    if (t > 39.0 && t < 41.2) note(t, 39.0, 640, 10940 - cam, 470, 10770 - cam, 'period week · water', { size: 42 });
    if (t > 40.0) {
      const m = ss(seg(t, 40.0, 40.8));
      ctx.save(); ctx.globalAlpha = m * .92; ctx.fillStyle = PAPER; ctx.beginPath();
      for (let i = 0; i <= 40; i++) ctx.lineTo(lerp(480, 820, i / 40), 10730 - cam + Math.sin(i * .7) * 10);
      for (let i = 40; i >= 0; i--) ctx.lineTo(lerp(480, 820, i / 40), 11070 - cam + Math.sin(i * .9) * 10);
      ctx.closePath(); ctx.filter = 'blur(10px)'; ctx.fill(); ctx.restore();
      paint(OBJ.trend, seg(t, 40.5, 41.5), cam);
      if (t > 41.0) hand('trend: steady', 620, 11190 - cam, seg(t, 41.0, 41.6), { size: 46, col: TEAL });
    }
  }
  caption(t);
  // the end: mist washes the page, the name, the promise, and the shawl
  if (t > 42.0) {
    mist(lerp(H + 200, -260, ss(seg(t, 42.0, 43.0))), 1);
    if (t > 42.9) {
      const a = ss(seg(t, 42.9, 43.5));
      pearl(540, 520, seg(t, 42.9, 43.4), 40);
      ctx.save(); ctx.textAlign = 'center'; ctx.shadowColor = rgba(PAPER, 1); ctx.shadowBlur = 14; ctx.font = '600 230px "Cormorant Garamond"'; ctx.fillStyle = rgba(TEAL, a * .95); ctx.fillText('Sipi', 540, 800); ctx.restore();
      hand('सीपी', 540, 890, seg(t, 43.2, 43.8), { size: 62, font: 'Tiro', w: 400, align: 'center', col: INK2 });
      const b = ss(seg(t, 44.4, 44.9)), c2 = ss(seg(t, 45.3, 45.8));
      ctx.save(); ctx.textAlign = 'center'; ctx.font = 'italic 600 74px "Cormorant Garamond"'; ctx.shadowColor = rgba(PAPER, 1); ctx.shadowBlur = 14;
      ctx.fillStyle = rgba(INK, b * .86); ctx.fillText('Made for her body,', 540, 1080); ctx.fillStyle = rgba(INK, c2 * .86); ctx.fillText('and Indian home-cooked food.', 540, 1170); ctx.restore();
      mono('FREE  ·  WORKS OFFLINE', 540, 1320, ss(seg(t, 47.6, 48.1)), { size: 38, track: 8 });
      hand('(it still can\'t fix the office AC)', 540, 1500, seg(t, 49.5, 50.5), { size: 52, align: 'center', col: SHAWL });
      withSeed(71, () => drawS(ctx, mk(qcurve(380, 1245, 700, 1245, 2, 20), 5, TEAL2, { prof: 'brush', nb: 2, a: .8 }), seg(t, 47.6, 48.2)));
    }
  }
}
window.render = render;
window.TEXTS = t => {
  const out = [];
  for (const [i, c] of LINES.entries()) if (t >= c.t0 + .35 && t <= c.t1 - .3) out.push({ id: 'line' + i, text: c.l.join(' '), x0: 40, y0: 1480, x1: 1040, y1: 1700 });
  return out;
};
// sound cues
(function cues() {
  const B = (t, d, pan = 0, g = 1) => ev(t, 'brush', { d, pan, g }), P = (t, d, g = 1) => ev(t, 'pencil', { d, g });
  ev(0, 'wind', { d: 7.8 }); B(.1, 1.0, -.4); B(.6, 1.6, 0); B(1.0, .8, .5); P(.2, .6);
  ev(1.6, 'shiver', { d: 6.0 }); ev(4.5, 'stamp'); P(5.0, .4); P(5.3, .7);
  ev(7.9, 'tilt', { d: .8 }); B(8.5, 1.0, -.4); P(9.4, .4); B(10.7, .9, .3); B(11.2, .9, .5); P(11.9, .9);
  P(12.9, .7); B(12.8, .8, 0); B(13.1, 1.0, -.4); ev(13.4, 'boing'); B(13.5, .8, .4); B(13.9, 1.0, 0);
  ev(15.9, 'tilt', { d: .8 }); B(16.7, .9, 0); P(16.7, .6); ev(17.6, 'thud'); B(18.6, .5, .4); P(18.9, .6); ev(20.0, 'drip', { d: .6 }); P(20.4, .6);
  ev(21.9, 'tilt', { d: .7 }); ev(21.9, 'hush', { d: .9 }); B(22.6, .8, -.2); B(22.8, .8, .2); ev(23.8, 'shell'); ev(24.6, 'bloom'); P(25.0, .6); P(25.6, .9);
  ev(26.7, 'tilt', { d: .7 }); P(27.6, .4); P(28.0, 1.1, 1.2); P(29.1, .7, 1.2); P(30.0, .5); ev(30.55, 'stamp'); P(30.9, .5);
  ev(32.1, 'tilt', { d: .7 }); B(32.7, 1.2, 0); P(33.0, .6);
  for (let i = 0; i < 7; i++) ev(34.1 + i * .3, 'pearl', { i });
  ev(37.1, 'tilt', { d: .7 }); P(37.9, .6); B(37.9, 1.1, -.5); P(39.3, .9); ev(40.0, 'mist', { d: .8 }); B(40.5, 1.0, -.6); P(41.0, .6);
  ev(42.0, 'mist', { d: 1.1, g: 1.3 }); ev(42.9, 'pearl', { i: 7 }); P(43.2, .6); P(49.5, .9); ev(49.8, 'wind', { d: 1.8, g: .5 });
})();
window.EV = EV;

// ---- v5 timing: each scene stretched so the voiceover line fits (new time -> original time) ----
const WARP = {"dur": 80.619, "pts": [[0.0, 0.0], [4.3, 6.9994], [7.8, 12.4801], [8.6, 13.2801], [10.7, 20.7187], [12.8, 24.4006], [15.8, 29.1389], [16.7, 30.0389], [19.0, 32.9097], [21.8, 36.7409], [22.6, 37.5409], [26.6, 44.3098], [27.4, 45.1098], [32.0, 51.3333], [32.8, 52.1333], [37.0, 59.1215], [37.8, 59.9215], [42.0, 66.9885], [47.6, 72.5903], [49.5, 74.7595], [53.0, 80.6191]]};
const _W = (a, b) => x => { const P = WARP.pts; if (x <= P[0][a]) return P[0][b]; for (let i = 1; i < P.length; i++) if (x <= P[i][a]) { const p = P[i - 1], q = P[i]; return p[b] + (x - p[a]) * (q[b] - p[b]) / (q[a] - p[a]); } return P[P.length - 1][b]; };
const WT = _W(1, 0), WI = _W(0, 1);
const WEV = E => E.map(e => { const t = WI(e.t), o = { ...e, t: +t.toFixed(3) }; for (const k of ['d', 'dur']) if (e[k] != null) o[k] = +(WI(e.t + e[k]) - t).toFixed(3); return o; });
window.DUR = WARP.dur;
{ const r0 = window.render, x0 = window.TEXTS; window.render = t => r0(WT(t)); window.TEXTS = t => x0(WT(t)); window.EV = WEV(EV); }
(async () => {
  PAPER_IMG = new Image(); PAPER_IMG.src = 'paper.jpg'; await PAPER_IMG.decode();
  await Promise.all(['500 46px Caveat', '700 68px Caveat', '600 200px "Cormorant Garamond"', 'italic 600 80px "Cormorant Garamond"', '500 30px "Plex Mono"'].map(f => document.fonts.load(f)));
  await document.fonts.load('400 60px Tiro', 'सीपी');
  build(); window.READY = true;
})();
