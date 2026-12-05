import { makeComp } from './gl.js';
import { BOIL } from './crayon.js';
const comp = makeComp(document.getElementById('gl'));
await Promise.all(['400 40px "Patrick Hand"', '700 40px Gaegu'].map(f => document.fonts.load(f)));
await document.fonts.load('400 40px Tiro', 'सीपी');
const M = await import('./film.js');

// ---- v5 timing: each scene stretched so the voiceover line fits (new time -> original time) ----
const WARP = {"dur": 80.619, "pts": [[0.0, 0.0], [4.3, 6.9994], [7.8, 12.4801], [8.6, 13.2801], [10.7, 20.7187], [12.8, 24.4006], [15.8, 29.1389], [16.7, 30.0389], [19.0, 32.9097], [21.8, 36.7409], [22.6, 37.5409], [26.6, 44.3098], [27.4, 45.1098], [32.0, 51.3333], [32.8, 52.1333], [37.0, 59.1215], [37.8, 59.9215], [42.0, 66.9885], [47.6, 72.5903], [49.5, 74.7595], [53.0, 80.6191]]};
const _W = (a, b) => x => { const P = WARP.pts; if (x <= P[0][a]) return P[0][b]; for (let i = 1; i < P.length; i++) if (x <= P[i][a]) { const p = P[i - 1], q = P[i]; return p[b] + (x - p[a]) * (q[b] - p[b]) / (q[a] - p[a]); } return P[P.length - 1][b]; };
const WT = _W(1, 0), WI = _W(0, 1);
const WEV = E => E.map(e => { const t = WI(e.t), o = { ...e, t: +t.toFixed(3) }; for (const k of ['d', 'dur']) if (e[k] != null) o[k] = +(WI(e.t + e[k]) - t).toFixed(3); return o; });
window.DUR = WARP.dur; window.EV = WEV(M.EV);
window.TEXTS = t => M.SUBS.filter(s => WT(t) >= s.t0 + .7 && WT(t) <= s.t1).map((s, i) => ({ id: 's' + s.t0, text: s.l.join(' '), x0: 70, y0: 1450, x1: 1010, y1: 1700 }));
window.render = t => { BOIL.step = Math.floor(t * 12 + 1e-6); M.frame(comp, WT(t)); };
window.READY = true;
