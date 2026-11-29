// Sipi, a paper pop-up book on a real desk (Paper Pop-up Book style), 1080x1920 macro camera.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clamp, lerp, seg, ss, eio, eo, back, spring, TAU, mulberry, track, env, hash } from './lib.js';
import { cut, PPM, cloud, waveStrip } from './art.js';
import { cv, paperFill, finishCut, sh, blob, smoothClosed, crescent, rr, INK, GRAIN } from './paper.js';
import { makeBook, texOf, BW, BD, PG } from './book.js';
import { cutMesh } from './cutmesh.js';
import { makePost } from './post.js';

const W = 1080, H = 1920;
window.DUR = 38.6;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const ov = document.getElementById('ov'), OX = ov.getContext('2d');
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(34, W / H, .004, 30);
const post = makePost(renderer, scene, cam, W, H);
await Promise.all(['500 40px Fredoka', '600 40px Fredoka', '700 40px Fredoka'].map(f => document.fonts.load(f)));
await document.fonts.load('40px Tiro', 'सीपी');

// ---------- the real room: environment light, a blurred warm room behind, walnut desk, lamp, tea ----------
const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
{ const c = cv(512, 912), x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 912); g.addColorStop(0, '#3b2a20'); g.addColorStop(.5, '#7a5236'); g.addColorStop(1, '#2a1c14'); x.fillStyle = g; x.fillRect(0, 0, 512, 912);
  const R = mulberry(4); for (let i = 0; i < 26; i++) { const px = R() * 512, py = R() * 500, r = 20 + R() * 60, gg = x.createRadialGradient(px, py, 0, px, py, r); gg.addColorStop(0, `rgba(255,${190 + R() * 50 | 0},120,${.15 + R() * .25})`); gg.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = gg; x.fillRect(px - r, py - r, 2 * r, 2 * r); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; }
const tl = new THREE.TextureLoader();
const wt = n => { const t = tl.load(`/core/assets/polyhaven/walnut_${n}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.2, 1.4); return t; };
const wdiff = wt('diff'); wdiff.colorSpace = THREE.SRGBColorSpace;
const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, .04, 1.7), new THREE.MeshStandardMaterial({ map: wdiff, normalMap: wt('nor'), roughnessMap: wt('rough'), color: '#c9a88a' }));
desk.position.set(0, -.02, .25); desk.receiveShadow = true; scene.add(desk);
const gltf = new GLTFLoader();
async function prop(name, x, z, s, ry) {
  const m = (await gltf.loadAsync(`/core/assets/polyhaven/${name}/${name}.gltf`)).scene;
  m.position.set(x, 0, z); m.scale.setScalar(s); m.rotation.y = ry; m.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); scene.add(m); return m;
}
const tea = await prop('tea_set_01', 0, 0, 1, 0);
{ const keep = { tea_set_01_cup_small_01: [.33, .46, 2.2], tea_set_01_saucer_circular_04: [.33, .46, 0] }, dead = [];
  tea.traverse(o => { if (!o.name.startsWith('tea_set_01_')) return; const k = keep[o.name]; if (!k) { if (o.isMesh) dead.push(o); } else { o.position.x = k[0]; o.position.z = k[1]; o.rotation.y = k[2]; } });
  dead.forEach(o => o.parent && o.parent.remove(o)); }
const lamp = await prop('desk_lamp_arm_01', -.42, .02, .55, .6);
lamp.traverse(o => { if (o.isMesh && o.material.name.includes('light')) { o.material = o.material.clone(); o.material.emissive = new THREE.Color('#ffd9a0'); o.material.emissiveIntensity = 6; } });
const key = new THREE.DirectionalLight('#ffe8c8', 2.4); key.position.set(-.35, .6, .7); key.castShadow = true;
Object.assign(key.shadow.camera, { left: -.35, right: .35, top: .35, bottom: -.35, near: .1, far: 2.5 }); key.shadow.mapSize.set(1536, 1536); key.shadow.bias = -.0004; key.shadow.normalBias = .0006; scene.add(key, key.target);
const fillL = new THREE.PointLight('#ffb070', .25, 2); fillL.position.set(-.3, .3, .1); scene.add(fillL);

// ---------- paper drawing helpers ----------
const LW = 10, LW2 = 6;
const BIG = 9000;   // px per metre for hero cards (sharp in close-ups)
function card(wm, hm, draw, o = {}) {
  const ppm = o.ppm ?? BIG, pad = 40, w = Math.ceil(wm * ppm) + pad * 2, h = Math.ceil(hm * ppm) + pad * 2;
  const c = cv(w, h), x = c.getContext('2d'); x.translate(pad, pad); draw(x, w - pad * 2, h - pad * 2);
  return { c: finishCut(c, o.border ?? 22), w: w / ppm, h: h / ppm, ax: o.ax ?? .5, ay: o.ay ?? 1 - pad / h };
}
const font = (x, s, w = 700, f = 'Fredoka') => { x.font = `${w} ${s}px ${f}`; x.textAlign = 'center'; x.textBaseline = 'middle'; };
// a card that can be redrawn: keeps its canvas + texture, `set(state)` repaints when the state changes
function liveCard(wm, hm, draw, o = {}) {
  let last = null; const it = card(wm, hm, (x, w, h) => draw(x, w, h, o.init), o); const tex = texOf(it.c);
  const g = cutMesh(it, { tex }); g.userData.set = st => {
    const k = JSON.stringify(st); if (k === last) return; last = k;
    const n = card(wm, hm, (x, w, h) => draw(x, w, h, st), o); const cx = it.c.getContext('2d'); cx.clearRect(0, 0, it.c.width, it.c.height); cx.drawImage(n.c, 0, 0); tex.needsUpdate = true;
  };
  return g;
}

// ---------- Moti, flat cut-paper ----------
const SKIN = '#b9784b', SKIN_S = '#9a5f38', HAIR = '#2e211b', TEAL = '#2fa79a', TEAL_S = '#1f7f76', TURQ = '#7fd6c9', YEL = '#f4c63c';
function drawMoti(x, W, H, st = {}) {
  const s = W / 600; x.save(); x.scale(s, s);           // drawn in a 600 x 1000 box
  for (const k of [-1, 1]) {                            // braids
    x.beginPath(); x.moveTo(300 + k * 120, 170); x.quadraticCurveTo(300 + k * 175, 330, 300 + k * 150, 520); x.lineTo(300 + k * 110, 520); x.quadraticCurveTo(300 + k * 130, 330, 300 + k * 90, 190); x.closePath(); sh(x, HAIR, LW2);
    for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(300 + k * 110, 250 + i * 55); x.lineTo(300 + k * 150, 270 + i * 55); x.lineWidth = 4; x.strokeStyle = '#5a463c'; x.stroke(); }
    blob(x, 300 + k * 130, 540, 30, 22, .05, 3 + k); sh(x, YEL, LW2);
  }
  // legs
  for (const k of [-1, 1]) { rr(x, 300 + k * 50 - 22, 760, 44, 150, 20); sh(x, SKIN, LW2); blob(x, 300 + k * 62, 920, 46, 24, .04, 9 + k); sh(x, '#3a3a5c', LW2); }
  // dress
  const dress = () => { x.beginPath(); x.moveTo(220, 400); x.lineTo(380, 400); x.lineTo(470, 790); x.quadraticCurveTo(300, 820, 130, 790); x.closePath(); };
  crescent(x, dress, TEAL_S, -26, 0, TEAL); dress(); sh(x, null, LW);
  const R = mulberry(5); for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(200 + R() * 200, 470 + R() * 290, 11, 0, TAU); x.fillStyle = '#fffdf7'; x.fill(); }
  for (const k of [-1, 1]) { blob(x, 300 + k * 110, 420, 62, 52, .05, 12 + k); sh(x, TURQ, LW2); }
  // arms (holding something or at the sides)
  for (const k of [-1, 1]) { x.save(); x.translate(300 + k * 130, 440); x.rotate(st.hold ? -k * .9 : -k * .15); rr(x, -20, 0, 40, 170, 20); sh(x, SKIN, LW2); x.restore(); }
  // neck and head
  rr(x, 270, 300, 60, 120, 20); sh(x, SKIN, LW2);
  const head = () => blob(x, 300, 210, 140, 145, .02, 21);
  crescent(x, head, SKIN_S, -20, -6, SKIN); head(); sh(x, null, LW);
  x.beginPath(); x.moveTo(160, 220); x.quadraticCurveTo(150, 60, 300, 62); x.quadraticCurveTo(450, 60, 440, 220); x.quadraticCurveTo(400, 120, 300, 128); x.quadraticCurveTo(210, 120, 160, 220); x.closePath(); sh(x, HAIR, LW2);
  // shell clip
  x.beginPath(); x.moveTo(370, 110); x.quadraticCurveTo(420, 70, 440, 120); x.quadraticCurveTo(410, 140, 370, 110); sh(x, '#f4b49a', 5);
  // face
  for (const k of [-1, 1]) {
    if (st.blink) { x.beginPath(); x.moveTo(300 + k * 52 - 18, 220); x.quadraticCurveTo(300 + k * 52, 232, 300 + k * 52 + 18, 220); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); }
    else { x.beginPath(); x.ellipse(300 + k * 52, 215, 17, 26, 0, 0, TAU); x.fillStyle = INK; x.fill(); x.beginPath(); x.ellipse(300 + k * 52 - 5, 205, 6, 9, 0, 0, TAU); x.fillStyle = '#fff'; x.fill(); }
    x.beginPath(); x.ellipse(300 + k * 88, 262, 24, 15, 0, 0, TAU); x.fillStyle = st.blush ? 'rgba(238,120,140,.85)' : 'rgba(238,142,164,.55)'; x.fill();
  }
  x.beginPath(); x.moveTo(266, 272); x.quadraticCurveTo(300, st.q ? 274 : 300, 334, 272); x.lineWidth = 8; x.strokeStyle = INK; x.lineCap = 'round'; x.stroke();
  // necklace
  if (st.pearls !== undefined) {
    for (let i = 0; i < 10; i++) { const a = Math.PI * (.84 - .68 * i / 9), px = 300 + Math.cos(a) * 92, py = 380 + Math.sin(a) * 70;
      x.beginPath(); x.arc(px, py, 15, 0, TAU);
      if (i < st.pearls) { x.fillStyle = '#fbf6f0'; x.fill(); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.arc(px - 5, py - 5, 4, 0, TAU); x.fillStyle = '#fff'; x.fill(); }
      else { x.setLineDash([5, 6]); x.lineWidth = 3; x.strokeStyle = 'rgba(58,42,36,.5)'; x.stroke(); x.setLineDash([]); } }
  }
  // the thali she carries
  if (st.hold) {
    x.save(); x.translate(300, 520);
    blob(x, 0, 0, 175, 70, .02, 31); sh(x, '#c9d2d8', LW);
    blob(x, -70, -8, 58, 30, .04, 32); sh(x, '#e7a83a', LW2);
    for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(-100 + i * 22, -22); x.lineTo(-62 + i * 22, 8); x.lineWidth = 10; x.strokeStyle = '#4f7a2c'; x.stroke(); }
    blob(x, 55, -12, 60, 28, .04, 33); sh(x, '#efd29a', LW2);
    for (const dx of [20, 80]) { x.beginPath(); x.arc(dx, 26, 26, 0, TAU); sh(x, '#f0b544', LW2); }
    x.restore();
  }
  x.restore();
}
function drawPhone(x, W, H, st = {}) {
  const s = W / 400; x.save(); x.scale(s, s);
  rr(x, 10, 10, 380, 680, 60); sh(x, st.sipi ? TEAL : '#aab1b8', LW);
  rr(x, 46, 70, 308, 520, 30); sh(x, '#fdfaf2', LW2);
  if (st.sipi) { x.beginPath(); x.moveTo(170, 40); x.quadraticCurveTo(200, 15, 230, 40); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); }
  const ey = 230;
  if (st.q) {
    x.beginPath(); x.moveTo(120, ey); x.lineTo(170, ey + 6); x.lineWidth = 10; x.strokeStyle = INK; x.stroke();
    x.beginPath(); x.ellipse(260, ey, 18, 24, 0, 0, TAU); x.fillStyle = INK; x.fill();
    x.beginPath(); x.moveTo(140, 360); x.quadraticCurveTo(180, 335, 210, 362); x.quadraticCurveTo(240, 388, 270, 358); x.lineWidth = 8; x.stroke();
  } else if (st.text) {
    font(x, 64, 700); x.fillStyle = INK; x.fillText(st.text[0], 200, 200); font(x, 44, 600); x.fillStyle = TEAL_S; x.fillText(st.text[1], 200, 270);
    x.beginPath(); x.moveTo(140, 400); x.lineTo(185, 445); x.lineTo(270, 345); x.lineWidth = 18; x.strokeStyle = '#4f9a3a'; x.lineCap = 'round'; x.stroke();
  } else {
    for (const k of [-1, 1]) { x.beginPath(); x.ellipse(200 + k * 60, ey, 18, 24, 0, 0, TAU); x.fillStyle = INK; x.fill(); }
    x.beginPath(); x.arc(200, 320, 50, .25, Math.PI - .25); x.lineWidth = 8; x.strokeStyle = INK; x.stroke();
    if (st.sipi) for (const k of [-1, 1]) { x.beginPath(); x.ellipse(200 + k * 105, 300, 24, 14, 0, 0, TAU); x.fillStyle = 'rgba(238,142,164,.6)'; x.fill(); }
  }
  x.restore();
}
function drawBubble(x, W, H, st = {}) {
  const b = () => { x.beginPath(); x.roundRect(6, 6, W - 12, H * .78, 60); };
  b(); sh(x, '#fffdf7', LW);
  x.beginPath(); x.moveTo(W * (st.tail ?? .3) - 30, H * .78); x.lineTo(W * (st.tail ?? .3) - 50, H - 6); x.lineTo(W * (st.tail ?? .3) + 30, H * .78); sh(x, '#fffdf7', LW);
  x.fillStyle = '#fffdf7'; x.fillRect(W * (st.tail ?? .3) - 26, H * .78 - 16, 52, 20);
  if (st.food) {           // chicken leg and a bowl of oats, the only food the app knows
    x.save(); x.translate(W * .3, H * .4);
    blob(x, 0, 0, 90, 62, .05, 41, 28, -.5); sh(x, '#e08a3c', LW2);
    x.beginPath(); x.moveTo(-60, 30); x.lineTo(-130, 80); x.lineWidth = 26; x.strokeStyle = INK; x.stroke(); x.lineWidth = 16; x.strokeStyle = '#fffdf7'; x.stroke();
    x.restore(); x.save(); x.translate(W * .7, H * .42);
    x.beginPath(); x.moveTo(-110, -10); x.lineTo(110, -10); x.quadraticCurveTo(100, 90, 0, 95); x.quadraticCurveTo(-100, 90, -110, -10); sh(x, '#8fc0e3', LW2);
    blob(x, 0, -12, 108, 26, .02, 42); sh(x, '#f0dcae', LW2); x.restore();
  }
  if (st.lines) { font(x, st.size || 70, 600); x.fillStyle = INK; st.lines.forEach((l, i) => x.fillText(l, W / 2, H * .2 + i * (st.size || 70) * 1.25)); }
  if (st.word) { font(x, 96, 700); x.fillStyle = '#2b5f8a'; x.fillText(st.word, W / 2, H * .42); }
}

// ---------- the book ----------
function coverCanvas() {
  const w = 2048, h = Math.round(2048 * BD / BW), c = cv(w, h), x = c.getContext('2d'), m = cv(w, h), y = m.getContext('2d');
  x.fillStyle = '#1f6f68'; x.fillRect(0, 0, w, h); const R = mulberry(3);
  for (let i = 0; i < h; i += 3) { x.fillStyle = `rgba(0,0,0,${.05 + R() * .07})`; x.fillRect(0, i, w, 1.2); }
  for (let i = 0; i < w; i += 3) { x.fillStyle = `rgba(255,255,255,${.02 + R() * .04})`; x.fillRect(i, 0, 1.2, h); }
  y.fillStyle = 'rgb(0,235,0)'; y.fillRect(0, 0, w, h);
  const GOLD = '#e7bd5c';
  const both = fn => { x.save(); fn(x, GOLD); x.restore(); y.save(); fn(y, 'rgb(0,90,255)'); y.restore(); };
  both((k, col) => { k.strokeStyle = col; k.lineWidth = 10; k.strokeRect(80, 80, w - 160, h - 160); k.lineWidth = 4; k.strokeRect(110, 110, w - 220, h - 220); });
  both((k, col) => { k.fillStyle = col; k.textAlign = 'center'; k.textBaseline = 'alphabetic'; k.font = '700 520px Fredoka'; k.fillText('Sipi', w / 2, h * .6); k.font = '170px Tiro'; k.fillText('सीपी', w / 2, h * .82); });
  both((k, col) => { k.strokeStyle = col; k.lineWidth = 12; k.beginPath(); k.arc(w / 2, h * .2, 90, Math.PI, 0); k.stroke(); for (let i = 0; i < 6; i++) { const a = Math.PI + i * Math.PI / 5; k.beginPath(); k.moveTo(w / 2, h * .2 + 20); k.lineTo(w / 2 + Math.cos(a) * 90, h * .2 + Math.sin(a) * 90); k.stroke(); } k.beginPath(); k.arc(w / 2, h * .2 + 10, 28, 0, TAU); k.fillStyle = col; k.fill(); });
  return { c, m };
}
const book = makeBook(coverCanvas());
scene.add(book.root); book.root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
const GX = 2048, GY = Math.round(2048 * BD / BW);
const pageC = (fn) => { const c = cv(GX, GY), x = c.getContext('2d'); fn(x); return texOf(c); };
const SPREAD = [
  { sky: pageC(x => { paperFill(x, GX, GY, '#f6ead2', 1); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#bfe3dc' : '#e9f5f2'; x.fillRect(i * 128, GY * .62, 128, 120); } x.fillStyle = '#7fc8bd'; x.fillRect(0, GY * .62 - 10, GX, 10); x.fillRect(0, GY * .62 + 120, GX, 10);
      x.fillStyle = '#cfe8f6'; x.fillRect(GX * .66, GY * .14, 420, 360); x.strokeStyle = INK; x.lineWidth = 14; x.strokeRect(GX * .66, GY * .14, 420, 360); x.beginPath(); x.moveTo(GX * .66 + 210, GY * .14); x.lineTo(GX * .66 + 210, GY * .14 + 360); x.stroke(); }),
    ground: pageC(x => { paperFill(x, GX, GY, '#eef7f4', 2); x.fillStyle = 'rgba(47,167,154,.28)'; for (let i = 0; i < 16; i++) { x.fillRect(i * 128, 0, 64, GY); } for (let j = 0; j < 12; j++) x.fillRect(0, j * 128, GX, 64); }) },
  { sky: pageC(x => { const g = x.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, '#9fd6f2'); g.addColorStop(.55, '#d8f0fa'); g.addColorStop(.56, '#2f86b8'); g.addColorStop(1, '#4fa9d6'); x.fillStyle = g; x.fillRect(0, 0, GX, GY); paperFill(x, GX, GY, 'rgba(0,0,0,0)', 3, .05);
      x.beginPath(); x.arc(GX * .78, GY * .2, 120, 0, TAU); x.fillStyle = '#ffd766'; x.fill(); x.lineWidth = 12; x.strokeStyle = INK; x.stroke(); }),
    ground: pageC(x => { paperFill(x, GX, GY, '#f1d79e', 4); x.fillStyle = '#4fa9d6'; x.fillRect(0, 0, GX, GY * .28); x.fillStyle = '#e3c27f'; const R = mulberry(5); for (let i = 0; i < 300; i++) { x.beginPath(); x.arc(R() * GX, GY * .3 + R() * GY * .7, 4 + R() * 6, 0, TAU); x.fill(); } }) },
  { sky: pageC(x => { paperFill(x, GX, GY, '#e5dcf3', 5); x.fillStyle = '#d2c4ec'; for (let i = 0; i < 9; i++) x.fillRect(i * 240 + 60, 0, 60, GY); }),
    ground: pageC(x => { paperFill(x, GX, GY, '#d9f2e6', 6); }) },
  { sky: pageC(x => { paperFill(x, GX, GY, '#fbefc0', 7); const R = mulberry(8); x.fillStyle = '#f6dc85'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(R() * GX, R() * GY, 14, 0, TAU); x.fill(); } }),
    ground: pageC(x => { paperFill(x, GX, GY, '#fbe1d3', 9); }) },
];
const TURNS = [[9.9, 11.2], [15.0, 16.2], [26.4, 27.6]];

// ---------- props per spread ----------
const S = book.stage, SKY = book.sky;
function popper(item, x, z, o = {}) { const g = new THREE.Group(); g.add(item); g.position.set(x, o.y ?? 0, z); (o.parent || S).add(g); g.userData.o = o; return g; }
function thread(len) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.00025, .00025, len, 4), new THREE.MeshStandardMaterial({ color: '#efe6d2' })); m.position.y = len / 2; return m; }
// spread 0
const phone0 = liveCard(.034, .062, drawPhone, { init: {} }); const P0 = popper(phone0, -.05, .13);
const bub0 = liveCard(.075, .052, drawBubble, { init: { food: true, tail: .2 }, ay: 0 }); const B0 = popper(bub0, .03, .09, { y: .1 });
for (const dx of [-.025, .025]) { const th = thread(.12); th.position.x = dx; B0.add(th); }
const moti0 = liveCard(.05, .083, drawMoti, { init: { hold: true } }); const M0 = popper(moti0, .14, .175);
const q0 = cutMesh(card(.016, .024, (x, w, h) => { font(x, h * .95, 700); x.fillStyle = '#2b5f8a'; x.fillText('?', w / 2, h / 2); })); const Q0 = popper(q0, -.02, .12, { y: .068 });
// spread 1: the sea
const waves = [[.03, '#5fb6df', '#3f8fbf'], [.06, '#4ca6d4', '#2f7fae'], [.09, '#3d95c6', '#246f9c']].map(([z, c, d], i) => popper(cutMesh(waveStrip(.42, .03 + i * .004, c, d, 31 + i, 10)), 0, z));
const shellB = cutMesh(card(.07, .03, (x, w, h) => { const p = () => { x.beginPath(); x.moveTo(0, h * .2); x.quadraticCurveTo(w / 2, h * 1.25, w, h * .2); x.closePath(); }; crescent(x, p, '#8a78b8', 0, -40, '#b6a5dd'); p(); sh(x, null, LW); for (let i = 1; i < 7; i++) { x.beginPath(); x.moveTo(w / 2, h * .3); x.lineTo(i * w / 7, h * .75); x.lineWidth = 5; x.strokeStyle = '#6d5c9c'; x.stroke(); } }));
const SB = popper(shellB, 0, .178);
const shellT = cutMesh(card(.07, .032, (x, w, h) => { const p = () => { x.beginPath(); x.moveTo(0, h * .95); x.quadraticCurveTo(w / 2, -h * .2, w, h * .95); x.closePath(); }; crescent(x, p, '#7d6aac', 0, 40, '#a796d2'); p(); sh(x, null, LW); for (let i = 1; i < 7; i++) { x.beginPath(); x.moveTo(w / 2, h * .85); x.lineTo(i * w / 7, h * .3); x.lineWidth = 5; x.strokeStyle = '#5f4f90'; x.stroke(); } }, { ax: .5, ay: .85 }));
const ST = new THREE.Group(); ST.add(shellT); shellT.position.set(0, 0, 0); ST.position.set(0, .019, .176); S.add(ST);
const pearl = cutMesh(card(.016, .016, (x, w, h) => { x.beginPath(); x.arc(w / 2, h / 2, w * .46, 0, TAU); const g = x.createRadialGradient(w * .35, h * .35, 4, w / 2, h / 2, w * .5); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e6dff0'); x.fillStyle = g; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.arc(w * .36, h * .36, w * .1, 0, TAU); x.fillStyle = '#fff'; x.fill(); }, { border: 12 }));
const PE = popper(pearl, 0, .173, { y: .021 });
const signC = cutMesh(card(.1, .062, (x, w, h) => { const b = () => { x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 50); }; crescent(x, b, '#e9cf8f', 0, 22, '#fff3d4'); b(); sh(x, null, LW); font(x, h * .5, 700); x.fillStyle = TEAL_S; x.fillText('Sipi', w / 2, h * .37); x.font = `${h * .24}px Tiro`; x.fillStyle = INK; x.fillText('सीपी', w / 2, h * .76); }, { ay: 0 }));
const SG = popper(signC, 0, .05, { y: .12 }); for (const dx of [-.035, .035]) { const th = thread(.14); th.position.x = dx; th.position.y = .062 + .07; SG.add(th); }
// spread 2: say it
const moti2 = liveCard(.06, .1, drawMoti, { init: { pearls: 0 } }); const M2 = popper(moti2, -.05, .17);
const bub2 = liveCard(.11, .07, drawBubble, { init: { lines: [] }, ay: 0 }); const B2 = popper(bub2, -.012, .11, { y: .105 });
for (const dx of [-.04, .04]) { const th = thread(.12); th.position.x = dx; th.position.y = .07 + .06; B2.add(th); }
const phone2 = liveCard(.036, .064, drawPhone, { init: { sipi: true } }); const P2 = popper(phone2, .06, .15);
const tab = cutMesh(card(.014, .03, (x, w, h) => { rr(x, 4, 4, w - 8, h - 8, 20); sh(x, YEL, LW2); font(x, w * .38, 700); x.fillStyle = INK; x.save(); x.translate(w / 2, h / 2); x.rotate(-Math.PI / 2); x.fillText('PULL', 0, 0); x.restore(); }, { border: 12 }));
const TB = popper(tab, -.005, .23);
// spread 3: the scale and the cloud
const scaleC = liveCard(.08, .06, (x, w, h, st = {}) => {
  rr(x, 4, 4, w - 8, h - 8, 60); sh(x, TURQ, LW); rr(x, w * .12, h * .1, w * .76, h * .42, 24); sh(x, '#fffdf7', LW2);
  x.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, bump = st.calm ? 0 : Math.exp(-Math.pow((u - .6) / .08, 2)) * h * .16; const px = w * .18 + u * w * .64, py = h * .38 - u * h * .06 + (st.calm ? 0 : Math.sin(u * 22) * h * .02) - bump; i ? x.lineTo(px, py) : x.moveTo(px, py); }
  x.lineWidth = 10; x.strokeStyle = st.calm ? TEAL_S : '#4f8fc0'; x.lineCap = 'round'; x.stroke();
  for (const k of [-1, 1]) { x.beginPath(); x.ellipse(w / 2 + k * w * .14, h * .7, 14, 20, 0, 0, TAU); x.fillStyle = INK; x.fill(); }
  x.beginPath(); if (st.calm) x.arc(w / 2, h * .74, 40, .3, Math.PI - .3); else { x.moveTo(w / 2 - 36, h * .84); x.lineTo(w / 2 + 36, h * .82); } x.lineWidth = 8; x.strokeStyle = INK; x.stroke();
}, { init: {} });
const SC = popper(scaleC, 0, .16);
const cloudC = liveCard(.08, .045, (x, w, h) => { const p = () => { blob(x, w / 2, h * .55, w * .46, h * .4, .12, 51, 40); }; crescent(x, p, '#c5dcee', 0, -24, '#ffffff'); p(); sh(x, null, LW); font(x, h * .3, 600); x.fillStyle = '#2b5f8a'; x.fillText('water', w / 2, h * .58); }, { init: {}, ay: 0 });
const CL = popper(cloudC, .01, .1, { y: .115 }); for (const dx of [-.025, .025]) { const th = thread(.12); th.position.x = dx; th.position.y = .045 + .06; CL.add(th); }
const drops = []; for (let i = 0; i < 6; i++) { const d = cutMesh(card(.004, .007, (x, w, h) => { x.beginPath(); x.moveTo(w / 2, 4); x.quadraticCurveTo(w, h * .7, w / 2, h - 4); x.quadraticCurveTo(0, h * .7, w / 2, 4); sh(x, '#7fbbe6', 5); }, { border: 8 })); drops.push(popper(d, -.02 + i * .009, .1)); }

const GROUP = [[P0, B0, M0, Q0], [...waves, SB, ST, PE, SG], [M2, B2, P2, TB], [SC, CL, ...drops]];
// pop-up schedule: each piece rises around its bottom edge, back to front
const RISE = [.3, 11.0, 16.1, 27.4], FOLDT = [10.2, 15.3, 26.7, 32.6];
function pop(g, k) { g.visible = k > .003; g.rotation.x = -(Math.PI / 2) * (1 - k); }

// ---------- camera: position + target + aperture ----------
const camK = track([
  [0, [-.012, .085, .5, -.012, .06, .12, 1.3]], [4.4, [-.01, .083, .48, -.01, .06, .12, 1.3]],
  [5.6, [.0, .095, .6, .0, .05, .13, 1.2]], [9.6, [.0, .095, .59, .0, .05, .13, 1.2]],
  [11.0, [0, .22, .62, 0, .05, .12, .9]], [11.8, [0, .11, .5, 0, .055, .14, 1.2]], [14.8, [0, .08, .42, 0, .055, .15, 1.5]],
  [16.0, [0, .22, .62, 0, .05, .12, .9]], [16.8, [.0, .1, .58, .0, .06, .14, 1.2]], [20.8, [.0, .1, .57, 0, .06, .14, 1.2]],
  [22.0, [-.05, .075, .36, -.05, .06, .17, 1.8]], [26.2, [-.05, .074, .35, -.05, .06, .17, 1.8]],
  [27.4, [0, .22, .62, 0, .05, .12, .9]], [28.2, [0, .095, .55, 0, .06, .14, 1.2]], [32.4, [0, .095, .54, 0, .06, .14, 1.2]],
  [34.2, [0, .45, .6, 0, 0, .15, .6]], [35.6, [0, 1.15, .16, 0, 0, .15, .5]], [38.6, [0, 1.1, .16, 0, 0, .15, .5]],
]);

// ---------- words ----------
const SUBS = [
  { t0: .8, t1: 4.6, l: ['Your food app knows', 'chicken and oats.'] },
  { t0: 6.0, t1: 9.9, l: ['Not drumstick curry.', "Not Maa's sardi ke laddoo."] },
  { t0: 13.2, t1: 15.0, l: ['So I made Sipi.'] },
  { t0: 16.6, t1: 21.0, l: ["Type it the way", "you'd say it."] },
  { t0: 22.2, t1: 26.4, l: ['Every bit of protein', 'becomes a pearl.'] },
  { t0: 27.9, t1: 32.4, l: ['Period week? Sipi reads it', 'as water, not failure.'] },
];
function overlay(t) {
  OX.clearRect(0, 0, W, H);
  const txt = (s, x, y, size, a = 1, w = 600) => { OX.save(); OX.font = `${w} ${size}px Fredoka`; OX.textAlign = 'center'; OX.textBaseline = 'middle'; OX.globalAlpha = a; OX.lineJoin = 'round';
    OX.shadowColor = 'rgba(0,0,0,.35)'; OX.shadowBlur = 12; OX.lineWidth = size * .2; OX.strokeStyle = '#3a2a24'; OX.strokeText(s, x, y); OX.shadowBlur = 0; OX.fillStyle = '#fff6e2'; OX.fillText(s, x, y); OX.restore(); };
  for (const s of SUBS) { const a = env(t, s.t0, s.t1, .25, .3); if (a <= 0) continue; const y0 = 1560 - (s.l.length - 1) * 40; s.l.forEach((l, i) => txt(l, 540, y0 + i * 82, 66, a)); }
  if (t > 35.6) { txt("Eat your mother's food.", 540, 1420, 66, ss(seg(t, 35.6, 36.1))); txt('Hit your goals.', 540, 1505, 66, ss(seg(t, 35.9, 36.4))); txt('free · works offline', 540, 1630, 50, ss(seg(t, 36.4, 36.9)), 500); }
}

// ---------- events ----------
const EV = []; const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });
ev(.3, 'pop', { pan: -.3 }); ev(1.3, 'string'); ev(4.8, 'steps', { d: 1.8 }); ev(7.8, 'boing');
TURNS.forEach(([a, b]) => ev(a + .3, 'page', { d: b - a - .4 })); FOLDT.slice(0, 3).forEach(t => ev(t, 'fold'));
[11.1, 11.25, 11.4].forEach((t, i) => ev(t, 'pop', { pan: -.4 + i * .4 })); ev(11.6, 'pop'); ev(12.3, 'shell'); ev(12.8, 'string'); ev(13.0, 'ding');
ev(16.2, 'pop', { pan: -.3 }); ev(16.4, 'string'); ev(16.5, 'pop', { pan: .3 });
const LINE4 = ['2 roti, 1 katori', 'drumstick curry,', 'sardi ke laddoo'], TYPE0 = 17.0, CPS = 22;
for (let i = 0; i < LINE4.join('').length; i += 2) ev(TYPE0 + i / CPS, 'blip', { i });
ev(19.2, 'ding'); ev(22.6, 'tab', { d: 2.2 }); for (let i = 0; i < 7; i++) ev(23.0 + i * .3, 'pearl', { i }); ev(25.3, 'blush');
ev(27.5, 'pop'); ev(28.4, 'string'); ev(29.4, 'rain', { d: 1.2 }); ev(30.2, 'flip');
ev(32.6, 'fold'); ev(33.0, 'creak'); ev(34.1, 'close'); ev(35.6, 'ding');
window.EV = EV;
window.TEXTS = t => SUBS.filter(s => t >= s.t0 + .25 && t <= s.t1 - .3).map(s => ({ id: 's' + s.t0, text: s.l.join(' '), x0: 60, y0: 1480, x1: 1020, y1: 1660 }));

// ---------- the frame ----------
window.render = t => {
  // the book: open from the start (we land mid-story), closes at the end
  book.setOpen(Math.PI / 2 * (1 - eio(seg(t, 32.9, 34.1))));
  let spread = 0; for (let i = 0; i < 3; i++) if (t >= TURNS[i][0] + .45) spread = i + 1;
  let turning = -1; for (let i = 0; i < 3; i++) if (t >= TURNS[i][0] + .45 && t < TURNS[i][1] - .3) turning = i;
  book.groundMat.map = SPREAD[spread].ground; book.groundMat.needsUpdate = true;
  book.backMat.map = SPREAD[turning >= 0 ? turning : spread].sky; book.backMat.needsUpdate = true;
  if (turning >= 0) {
    const a = TURNS[turning][0] + .45, b = TURNS[turning][1] - .3;
    book.leafFront.material.map = SPREAD[turning].ground; book.leafBack.material.map = SPREAD[turning + 1].sky;
    book.leafFront.material.emissiveMap = book.leafFront.material.map; book.leafBack.material.emissiveMap = book.leafBack.material.map;
    book.leafFront.material.needsUpdate = book.leafBack.material.needsUpdate = true; book.setLeaf(eio(seg(t, a, b)));
  } else book.setLeaf(0);
  // pop-ups rise back to front after their spread lands, fold down before the turn
  GROUP.forEach((G, si) => G.forEach((g, i) => {
    const z = g.position.z, d = (.3 - z) * 1.6 + i * .04;
    const up = back(seg(t, RISE[si] + d, RISE[si] + d + .45), 1.6), down = 1 - eio(seg(t, FOLDT[si] + (.3 - z) * .8, FOLDT[si] + (.3 - z) * .8 + .35));
    pop(g, Math.min(up, down));
  }));
  // hanging pieces drop on strings instead of folding up
  const hang = (g, t0, y0) => { const k = spring(t - t0, 6, .3); g.rotation.x = 0; g.position.y = lerp(y0 + .12, y0, clamp(k, 0, 1.3)); g.visible = t > t0 && g.visible !== false; };
  // spread 0
  hang(B0, 1.3, .1); B0.visible = t > 1.3 && t < FOLDT[0] + .3; B0.rotation.z = .03 * Math.sin(t * 1.7);
  phone0.userData.set({ q: t > 7.8 });
  Q0.visible = t > 7.8 && t < FOLDT[0]; if (Q0.visible) { Q0.rotation.x = 0; Q0.scale.setScalar(back(seg(t, 7.8, 8.2), 2)); }
  { const w = seg(t, 4.8, 6.6), x = lerp(.14, .052, eio(w)), ph = w * 9 * Math.PI; M0.position.x = x; M0.position.y = w > 0 && w < 1 ? Math.abs(Math.sin(ph)) * .002 : 0; M0.rotation.z = w > 0 && w < 1 ? .05 * Math.sin(ph) : 0;
    M0.visible = t > 4.8 && t < FOLDT[0] + .4; if (M0.visible) M0.rotation.x = -(Math.PI / 2) * eio(seg(t, FOLDT[0], FOLDT[0] + .35)); moti0.userData.set({ hold: true, blink: t > 9.0 && t < 9.15 }); }
  // spread 1
  const open = ss(seg(t, 12.3, 13.0)); ST.rotation.x += -open * .8; PE.visible = t > 12.2 && t < FOLDT[1]; if (PE.visible) PE.rotation.x = 0;
  hang(SG, 12.8, .128); SG.visible = t > 12.8 && t < FOLDT[1] + .3; SG.rotation.z = .02 * Math.sin(t * 1.3);
  // spread 2
  hang(B2, 16.4, .105); B2.visible = t > 16.4 && t < FOLDT[2] + .3;
  { const n = Math.floor(clamp((t - TYPE0) * CPS, 0, 99)); let k = n; const lines = LINE4.map(l => { const s = l.slice(0, Math.max(0, k)); k -= l.length; return s; }); bub2.userData.set({ lines, size: 64, tail: .25 }); }
  phone2.userData.set(t > 19.2 ? { sipi: true, text: ['508 kcal', '13 g protein'] } : { sipi: true });
  moti2.userData.set({ pearls: clamp(Math.floor((t - 23.0) / .3) + 1, 0, 7), blush: t > 25.3, blink: t > 25.9 && t < 26.05 });
  TB.position.y = .0; TB.position.x = -.005 + .03 * eio(seg(t, 22.6, 24.8));
  // spread 3
  hang(CL, 28.4, .115); CL.visible = t > 28.4 && t < FOLDT[3] + .2; CL.position.x = .01 + .004 * Math.sin(t * 1.4);
  scaleC.userData.set({ calm: t > 30.4 });
  if (t > 30.1 && t < 30.7) SC.scale.y = Math.abs(Math.cos(Math.PI * seg(t, 30.1, 30.7))) * .95 + .05; else SC.scale.y = 1;
  drops.forEach((d, i) => { const on = t > 29.4 && t < 30.8; d.visible = on; if (!on) return; d.rotation.x = 0; const ph = ((t - 29.4) * 1.4 + i * .23) % 1; d.position.y = .11 - ph * .05; });
  // camera
  const c = camK(t); cam.position.set(c[0], c[1], c[2]); cam.up.set(0, 1, 0);
  if (t > 34.2) cam.up.set(0, 0, -1);
  cam.lookAt(c[3], c[4], c[5]); cam.updateProjectionMatrix();
  post.dof.focus = cam.position.distanceTo(new THREE.Vector3(c[3], c[4], c[5])); post.dof.aper = c[6];
  scene.updateMatrixWorld(true); post.composer.render();
  overlay(t);
};
window.READY = true;
