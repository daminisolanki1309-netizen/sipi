// Sipi art: Moti (an original little-girl mascot), the sipi shell and the beach treasures.
// Every function returns SVG markup as a string, so the app and the icon builder share one drawing.
const ART = (() => {
  const OUT = "#2b2433";
  const f = (n) => Math.round(n * 10) / 10;
  const LOCK = { fill: "#d3e0e2", line: "#9db3b6" };

  // gradients each SVG needs once (ids get a prefix so several SVGs can share a page)
  function defs(p) {
    return `<radialGradient id="${p}pearl" cx="36%" cy="30%" r="72%"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#f8f1f3"/><stop offset=".78" stop-color="#e1e6ef"/><stop offset="1" stop-color="#b3cfcb"/></radialGradient>
<radialGradient id="${p}glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff3b0" stop-opacity=".9"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient>`;
  }

  function star4(x, y, s, fill, cls, style) {
    const a = s * 0.2;
    return `<path${cls ? ` class="${cls}"` : ""}${style ? ` style="${style}"` : ""} d="M${f(x)} ${f(y - s)}Q${f(x + a)} ${f(y - a)} ${f(x + s)} ${f(y)}Q${f(x + a)} ${f(y + a)} ${f(x)} ${f(y + s)}Q${f(x - a)} ${f(y + a)} ${f(x - s)} ${f(y)}Q${f(x - a)} ${f(y - a)} ${f(x)} ${f(y - s)}Z" fill="${fill}"/>`;
  }

  // a scallop shell (a "sipi"): hinge at (x, y), radius r
  function scallop(x, y, r, c1, c2, line, lw) {
    let s = "";
    const at = (a, rr) => [x + rr * Math.cos((a * Math.PI) / 180), y + rr * Math.sin((a * Math.PI) / 180)];
    for (let i = 0; i < 7; i++) {
      const A = -162 + (i * 144) / 7, B = A + 144 / 7, pa = at(A, r), pb = at(B, r), pm = at((A + B) / 2, r * 1.13);
      s += `<path d="M${f(x)} ${f(y)}L${f(pa[0])} ${f(pa[1])}Q${f(pm[0])} ${f(pm[1])} ${f(pb[0])} ${f(pb[1])}Z" fill="${i % 2 ? c2 : c1}" stroke="${line}" stroke-width="${lw}" stroke-linejoin="round"/>`;
    }
    return s;
  }

  // Moti, in a 200 x 220 box, sitting cross-legged on the sand.
  // o: { p: id prefix, mood: "calm" | "happy" | "sleepy", pearls: 0-10, band: true after training }
  function girl(o) {
    o = o || {};
    const p = o.p || "", mood = o.mood || "calm", n = Math.max(0, Math.min(10, o.pearls || 0)), sw = 3;
    const C = { skin: "#c98a5e", skinD: "#a8704a", hair: "#2a1f2e", hairH: "#5b4865", dress: "#14b2b0", dressD: "#0e8f92", ribbon: "#ffd166", clip: "#ffb27a", clipL: "#ffe0c4", blush: "#ff9f8f", eye: "#1d1726", mouth: "#5a2a3a", tongue: "#f6a38f", band: "#3fd0c6" };
    let s = `<ellipse cx="100" cy="212" rx="70" ry="8" fill="#0b2a33" opacity=".16"/>`;
    // two braids with sunny ribbons
    for (const side of [-1, 1]) {
      const m = (x) => (side < 0 ? x : 200 - x);
      for (const [x, y] of [[57, 104], [53, 118], [50, 132], [47.5, 146], [46, 159]]) s += `<ellipse cx="${m(x)}" cy="${y}" rx="9.5" ry="10" fill="${C.hair}" stroke="${OUT}" stroke-width="2.5"/>`;
      s += `<path d="M${m(46)} 171l-12 -7l0 14zM${m(46)} 171l12 -7l0 14z" fill="${C.ribbon}" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/><circle cx="${m(46)}" cy="171" r="3.8" fill="${C.ribbon}" stroke="${OUT}" stroke-width="2"/>`;
    }
    s += `<ellipse cx="100" cy="70" rx="52" ry="47" fill="${C.hair}" stroke="${OUT}" stroke-width="${sw}"/>`;
    s += `<rect x="91" y="108" width="18" height="26" rx="5" fill="${C.skin}" stroke="${OUT}" stroke-width="${sw}"/>`;
    // frock with white dots
    s += `<path d="M72 128C63 150 52 176 43 196Q100 213 157 196C148 176 137 150 128 128Q100 120 72 128Z" fill="${C.dress}" stroke="${OUT}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    s += `<path d="M47 188Q100 204 153 188L157 196Q100 213 43 196Z" fill="${C.dressD}"/>`;
    for (const [x, y] of [[84, 158], [106, 150], [124, 166], [70, 182], [98, 172], [131, 186], [113, 192], [86, 194]]) s += `<circle cx="${x}" cy="${y}" r="3.4" fill="#fff" opacity=".85"/>`;
    // feet peeping out
    s += `<ellipse cx="58" cy="203" rx="14" ry="7.5" fill="${C.skin}" stroke="${OUT}" stroke-width="${sw}"/><ellipse cx="142" cy="203" rx="14" ry="7.5" fill="${C.skin}" stroke="${OUT}" stroke-width="${sw}"/>`;
    // arms, sleeves, hands
    const arm = (d) => `<path d="${d}" fill="none" stroke="${OUT}" stroke-width="21" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${C.skin}" stroke-width="15" stroke-linecap="round"/>`;
    s += arm("M76 136C70 152 74 170 90 181") + arm("M124 136C130 152 126 170 110 181");
    s += `<circle cx="75" cy="136" r="13" fill="${C.dress}" stroke="${OUT}" stroke-width="${sw}"/><circle cx="125" cy="136" r="13" fill="${C.dress}" stroke="${OUT}" stroke-width="${sw}"/>`;
    s += `<circle cx="93" cy="182" r="8.5" fill="${C.skin}" stroke="${OUT}" stroke-width="${sw}"/><circle cx="107" cy="182" r="8.5" fill="${C.skin}" stroke="${OUT}" stroke-width="${sw}"/>`;
    // collar and the pearl necklace: one pearl for every tenth of the day's protein
    s += `<path d="M84 128Q92 141 100 131Q108 141 116 128" fill="#fff" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>`;
    s += `<path d="M79 134Q100 154 121 134" fill="none" stroke="#e6d7b3" stroke-width="1.4"/>`;
    // pearls are added from the middle outwards so the necklace always looks balanced
    for (const i of [4, 5, 3, 6, 2, 7, 1, 8, 0, 9].slice(0, n)) {
      const t = i / 9, x = (1 - t) * (1 - t) * 79 + 2 * (1 - t) * t * 100 + t * t * 121, y = (1 - t) * (1 - t) * 134 + 2 * (1 - t) * t * 154 + t * t * 134;
      s += `<circle class="neck-pearl" cx="${f(x)}" cy="${f(y)}" r="3.6" fill="url(#${p}pearl)" stroke="#8fa9a6" stroke-width=".9"/>`;
    }
    // ears with tiny pearl earrings, then the face
    s += `<circle cx="54" cy="82" r="8.5" fill="${C.skin}" stroke="${OUT}" stroke-width="${sw}"/><circle cx="146" cy="82" r="8.5" fill="${C.skin}" stroke="${OUT}" stroke-width="${sw}"/>`;
    s += `<circle cx="53" cy="95" r="3.2" fill="url(#${p}pearl)" stroke="${OUT}" stroke-width="1"/><circle cx="147" cy="95" r="3.2" fill="url(#${p}pearl)" stroke="${OUT}" stroke-width="1"/>`;
    s += `<circle cx="100" cy="76" r="46" fill="${C.skin}" stroke="${OUT}" stroke-width="${sw}"/>`;
    s += `<path d="M54 80C51 44 73 25 100 25C127 25 149 44 146 80C141 66 129 56 113 52L100 45L87 52C71 56 59 66 54 80Z" fill="${C.hair}" stroke="${OUT}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    s += `<path d="M68 46Q80 33 96 31" fill="none" stroke="${C.hairH}" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
    if (o.band) s += `<path d="M57 70Q100 14 143 70" fill="none" stroke="${OUT}" stroke-width="12" stroke-linecap="round"/><path d="M57 70Q100 14 143 70" fill="none" stroke="${C.band}" stroke-width="7.5" stroke-linecap="round"/>`;
    s += scallop(129, 52, 12, C.clip, C.clipL, OUT, 1.6);
    s += `<path d="M75 68Q81 64 88 66M112 66Q119 64 125 68" fill="none" stroke="${OUT}" stroke-width="2.6" stroke-linecap="round"/>`;
    if (mood === "sleepy") s += `<path d="M76 86Q83 92 90 86M110 86Q117 92 124 86" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>`;
    else if (mood === "happy") s += `<path d="M76 88Q83 79 90 88M110 88Q117 79 124 88" fill="none" stroke="${OUT}" stroke-width="3.4" stroke-linecap="round"/>`;
    else s += `<g class="eyes"><ellipse cx="83" cy="85" rx="6.8" ry="8.8" fill="${C.eye}"/><ellipse cx="117" cy="85" rx="6.8" ry="8.8" fill="${C.eye}"/><circle cx="85.6" cy="81.2" r="2.5" fill="#fff"/><circle cx="119.6" cy="81.2" r="2.5" fill="#fff"/><circle cx="81.4" cy="89" r="1.2" fill="#fff" opacity=".8"/><circle cx="115.4" cy="89" r="1.2" fill="#fff" opacity=".8"/></g>`;
    s += `<ellipse cx="71" cy="98" rx="8" ry="5" fill="${C.blush}" opacity=".5"/><ellipse cx="129" cy="98" rx="8" ry="5" fill="${C.blush}" opacity=".5"/>`;
    s += `<path d="M98 94Q100 96 102 94" fill="none" stroke="${C.skinD}" stroke-width="2" stroke-linecap="round"/>`;
    if (mood === "happy") s += `<path d="M90 101Q100 115 110 101Z" fill="${C.mouth}" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="100" cy="105.5" rx="4" ry="2.2" fill="${C.tongue}"/>`;
    else if (mood === "sleepy") s += `<ellipse cx="100" cy="104" rx="3" ry="3.6" fill="${C.mouth}"/>`;
    else s += `<path d="M92 101Q100 108 108 101" fill="none" stroke="${OUT}" stroke-width="2.8" stroke-linecap="round"/>`;
    if (mood === "happy") s += star4(34, 44, 7, "#ffd166", "tw", "animation-delay:.2s") + star4(168, 40, 9, "#ffd166", "tw", "animation-delay:.9s") + star4(176, 112, 6, "#ffffff", "tw", "animation-delay:1.5s") + star4(24, 118, 6, "#ffffff", "tw", "animation-delay:.6s");
    return s;
  }

  // the sipi on the sand; it holds a glowing pearl on days with a session
  function shell(x, y, r, pearl, p) {
    let s = scallop(x, y, r, "#f6dfb2", "#e5c487", OUT, 1.8);
    if (pearl) s += `<circle cx="${f(x)}" cy="${f(y - r * 0.46)}" r="${f(r * 0.62)}" fill="url(#${p}glow)"/><circle class="won" cx="${f(x)}" cy="${f(y - r * 0.42)}" r="${f(r * 0.4)}" fill="url(#${p}pearl)" stroke="${OUT}" stroke-width="1.2"/>`;
    return s;
  }

  // ---------- beach treasures; each draws at (x, y) = its base on the sand, at scale u ----------
  const T = {};
  T.starfish = (x, y, u, L) => {
    let d = "";
    for (let k = 0; k < 10; k++) { const a = ((-90 + k * 36) * Math.PI) / 180, r = (k % 2 ? 6.5 : 15) * u; d += `${k ? "L" : "M"}${f(x + r * Math.cos(a))} ${f(y - 12 * u + r * Math.sin(a))}`; }
    let s = `<path d="${d}Z" fill="${L ? LOCK.fill : "#ffae6b"}" stroke="${L ? LOCK.line : OUT}" stroke-width="${f(2.2 * u)}" stroke-linejoin="round"/>`;
    if (!L) for (const [dx, dy] of [[0, -6], [-4, 2], [4, 2], [0, -14]]) s += `<circle cx="${f(x + dx * u)}" cy="${f(y - 12 * u + dy * u)}" r="${f(1.3 * u)}" fill="#ffe2c4"/>`;
    return s;
  };
  T.crab = (x, y, u, L) => {
    const fill = L ? LOCK.fill : "#ffa56b", line = L ? LOCK.line : OUT, w = f(2 * u);
    let s = "";
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) s += `<path d="M${f(x + sd * 8 * u)} ${f(y - 6 * u + i * 3 * u)}l${f(sd * 9 * u)} ${f(3 * u)}" stroke="${line}" stroke-width="${w}" stroke-linecap="round"/>`;
    s += `<path d="M${f(x - 5 * u)} ${f(y - 13 * u)}V${f(y - 20 * u)}M${f(x + 5 * u)} ${f(y - 13 * u)}V${f(y - 20 * u)}" stroke="${line}" stroke-width="${w}"/>`;
    s += `<ellipse cx="${f(x)}" cy="${f(y - 8 * u)}" rx="${f(13 * u)}" ry="${f(8 * u)}" fill="${fill}" stroke="${line}" stroke-width="${w}"/>`;
    for (const sd of [-1, 1]) s += `<circle cx="${f(x + sd * 18 * u)}" cy="${f(y - 15 * u)}" r="${f(5 * u)}" fill="${fill}" stroke="${line}" stroke-width="${w}"/><path d="M${f(x + sd * 18 * u)} ${f(y - 20 * u)}l${f(sd * 1 * u)} ${f(4 * u)}" stroke="${line}" stroke-width="${w}"/>`;
    for (const sd of [-1, 1]) s += `<circle cx="${f(x + sd * 5 * u)}" cy="${f(y - 21 * u)}" r="${f(2.6 * u)}" fill="#fff" stroke="${line}" stroke-width="${f(1.2 * u)}"/>${L ? "" : `<circle cx="${f(x + sd * 5 * u)}" cy="${f(y - 21 * u)}" r="${f(1.1 * u)}" fill="${OUT}"/>`}`;
    if (!L) s += `<path d="M${f(x - 4 * u)} ${f(y - 6 * u)}Q${f(x)} ${f(y - 3 * u)} ${f(x + 4 * u)} ${f(y - 6 * u)}" fill="none" stroke="${OUT}" stroke-width="${f(1.4 * u)}" stroke-linecap="round"/>`;
    return s;
  };
  T.gulls = (x, y, u, L) => {
    const line = L ? LOCK.line : "#3d4f5e", w = f(2.4 * u);
    const g = (gx, gy, k) => `<path d="M${f(gx - 10 * k * u)} ${f(gy)}Q${f(gx - 5 * k * u)} ${f(gy - 6 * k * u)} ${f(gx)} ${f(gy)}Q${f(gx + 5 * k * u)} ${f(gy - 6 * k * u)} ${f(gx + 10 * k * u)} ${f(gy)}" fill="none" stroke="${line}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    return g(x, y - 20 * u, 1) + g(x + 22 * u, y - 30 * u, 0.75);
  };
  T.castle = (x, y, u, L, flag) => {
    const fill = L ? LOCK.fill : "#f2cf86", dk = L ? "#c2d2d4" : "#d9ad5f", line = L ? LOCK.line : OUT, w = f(2.2 * u);
    const r = (rx, ry, rw, rh) => `<rect x="${f(x + rx * u)}" y="${f(y + ry * u)}" width="${f(rw * u)}" height="${f(rh * u)}" rx="${f(1.5 * u)}" fill="${fill}" stroke="${line}" stroke-width="${w}"/>`;
    let s = `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(36 * u)}" ry="${f(5 * u)}" fill="${dk}"/>`;
    if (flag && !L) s += `<path d="M${f(x)} ${f(y - 44 * u)}V${f(y - 64 * u)}" stroke="${OUT}" stroke-width="${w}"/><path d="M${f(x)} ${f(y - 64 * u)}L${f(x + 14 * u)} ${f(y - 59 * u)}L${f(x)} ${f(y - 54 * u)}Z" fill="#14b2b0" stroke="${OUT}" stroke-width="${f(1.6 * u)}" stroke-linejoin="round"/>`;
    s += r(-29, -34, 14, 34) + r(15, -34, 14, 34) + r(-15, -24, 30, 24) + r(-8, -44, 16, 20);
    for (const cx of [-29, -24, -19, 15, 20, 25, -8, -3, 2]) s += r(cx, cx >= -8 && cx <= 2 ? -48 : -38, 4, 4);
    s += `<path d="M${f(x - 5 * u)} ${f(y)}V${f(y - 8 * u)}Q${f(x)} ${f(y - 15 * u)} ${f(x + 5 * u)} ${f(y - 8 * u)}V${f(y)}Z" fill="${dk}" stroke="${line}" stroke-width="${w}"/>`;
    return s;
  };
  T.flag = (x, y, u, L) => {
    const line = L ? LOCK.line : OUT;
    return `<path d="M${f(x)} ${f(y)}V${f(y - 44 * u)}" stroke="${line}" stroke-width="${f(2.4 * u)}" stroke-linecap="round"/><path d="M${f(x)} ${f(y - 44 * u)}L${f(x + 22 * u)} ${f(y - 36 * u)}L${f(x)} ${f(y - 28 * u)}Z" fill="${L ? LOCK.fill : "#14b2b0"}" stroke="${line}" stroke-width="${f(1.8 * u)}" stroke-linejoin="round"/>`;
  };
  T.pinwheel = (x, y, u, L, spin) => {
    const line = L ? LOCK.line : OUT, cx = x, cy = y - 38 * u, cols = L ? [LOCK.fill, "#e3ecee", LOCK.fill, "#e3ecee"] : ["#14b2b0", "#ffd166", "#a99cf0", "#7fdca4"];
    let s = `<path d="M${f(x)} ${f(y)}V${f(cy)}" stroke="${line}" stroke-width="${f(2.4 * u)}" stroke-linecap="round"/><g${spin ? ` class="whirl" style="transform-origin:${f(cx)}px ${f(cy)}px"` : ""}>`;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2, R = (dx, dy) => [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
      const p1 = R(0, -16 * u), p2 = R(11 * u, -5 * u);
      s += `<path d="M${f(cx)} ${f(cy)}L${f(p1[0])} ${f(p1[1])}L${f(p2[0])} ${f(p2[1])}Z" fill="${cols[i]}" stroke="${line}" stroke-width="${f(1.6 * u)}" stroke-linejoin="round"/>`;
    }
    return s + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(2.4 * u)}" fill="#fff" stroke="${line}" stroke-width="${f(1.4 * u)}"/></g>`;
  };
  T.umbrella = (x, y, u, L) => {
    const line = L ? LOCK.line : OUT, cx = x + 6 * u, cy = y - 70 * u, R = 40 * u, cols = L ? [LOCK.fill, "#e3ecee"] : ["#ffd166", "#14b2b0"];
    let s = `<path d="M${f(x)} ${f(y)}L${f(cx)} ${f(cy - 30 * u)}" stroke="${line}" stroke-width="${f(5 * u)}" stroke-linecap="round"/><path d="M${f(x)} ${f(y)}L${f(cx)} ${f(cy - 30 * u)}" stroke="${L ? "#eef4f5" : "#fdf6e6"}" stroke-width="${f(2.2 * u)}" stroke-linecap="round"/>`;
    const xs = [-R, -R / 2, 0, R / 2, R];
    for (let i = 0; i < 4; i++) s += `<path d="M${f(cx)} ${f(cy - 32 * u)}Q${f(cx + xs[i] * 0.9)} ${f(cy - 28 * u)} ${f(cx + xs[i])} ${f(cy)}Q${f(cx + (xs[i] + xs[i + 1]) / 2)} ${f(cy - 8 * u)} ${f(cx + xs[i + 1])} ${f(cy)}Q${f(cx + xs[i + 1] * 0.9)} ${f(cy - 28 * u)} ${f(cx)} ${f(cy - 32 * u)}Z" fill="${cols[i % 2]}" stroke="${line}" stroke-width="${f(2 * u)}" stroke-linejoin="round"/>`;
    return s + `<circle cx="${f(cx)}" cy="${f(cy - 33 * u)}" r="${f(3 * u)}" fill="${cols[1]}" stroke="${line}" stroke-width="${f(1.6 * u)}"/>`;
  };
  T.kite = (x, y, u, L) => {
    const line = L ? LOCK.line : OUT, w = f(2 * u), a = L ? LOCK.fill : "#a99cf0", b = L ? "#e3ecee" : "#ffd166";
    const top = [x, y - 60 * u], rt = [x + 15 * u, y - 42 * u], bot = [x, y - 16 * u], lf = [x - 15 * u, y - 42 * u];
    let s = `<path d="M${f(bot[0])} ${f(bot[1])}Q${f(x + 10 * u)} ${f(y - 6 * u)} ${f(x - 2 * u)} ${f(y + 6 * u)}" fill="none" stroke="${line}" stroke-width="${f(1.4 * u)}"/>`;
    for (const [tx, ty] of [[x + 6 * u, y - 7 * u], [x - 1 * u, y + 3 * u]]) s += `<path d="M${f(tx)} ${f(ty)}l${f(-4 * u)} ${f(-3 * u)}l0 ${f(6 * u)}zM${f(tx)} ${f(ty)}l${f(4 * u)} ${f(-3 * u)}l0 ${f(6 * u)}z" fill="${L ? LOCK.fill : "#3fd0c6"}" stroke="${line}" stroke-width="${f(1.2 * u)}" stroke-linejoin="round"/>`;
    s += `<path d="M${f(top[0])} ${f(top[1])}L${f(rt[0])} ${f(rt[1])}L${f(bot[0])} ${f(bot[1])}Z" fill="${a}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round"/><path d="M${f(top[0])} ${f(top[1])}L${f(lf[0])} ${f(lf[1])}L${f(bot[0])} ${f(bot[1])}Z" fill="${b}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round"/>`;
    return s + `<path d="M${f(lf[0])} ${f(lf[1])}L${f(rt[0])} ${f(rt[1])}" stroke="${line}" stroke-width="${f(1.2 * u)}"/>`;
  };
  T.boat = (x, y, u, L) => {
    const line = L ? LOCK.line : OUT, w = f(1.8 * u);
    return `<path d="M${f(x)} ${f(y - 8 * u)}V${f(y - 40 * u)}" stroke="${line}" stroke-width="${w}"/><path d="M${f(x + 2 * u)} ${f(y - 40 * u)}L${f(x + 2 * u)} ${f(y - 12 * u)}L${f(x + 20 * u)} ${f(y - 13 * u)}Z" fill="${L ? "#e3ecee" : "#ffffff"}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round"/><path d="M${f(x - 2 * u)} ${f(y - 36 * u)}L${f(x - 2 * u)} ${f(y - 13 * u)}L${f(x - 14 * u)} ${f(y - 14 * u)}Z" fill="${L ? LOCK.fill : "#ffd166"}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round"/><path d="M${f(x - 22 * u)} ${f(y - 10 * u)}L${f(x + 22 * u)} ${f(y - 10 * u)}L${f(x + 15 * u)} ${f(y)}L${f(x - 15 * u)} ${f(y)}Z" fill="${L ? LOCK.fill : "#ffa56b"}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round"/>`;
  };
  T.palm = (x, y, u, L) => {
    const line = L ? LOCK.line : OUT, tx = x + 22 * u, ty = y - 128 * u, d = `M${f(x)} ${f(y)}Q${f(x - 6 * u)} ${f(y - 70 * u)} ${f(tx)} ${f(ty)}`;
    let s = `<path d="${d}" fill="none" stroke="${line}" stroke-width="${f(13 * u)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${L ? LOCK.fill : "#c79a63"}" stroke-width="${f(8.5 * u)}" stroke-linecap="round"/>`;
    for (const t of [0.25, 0.45, 0.65, 0.82]) { const px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * (x - 6 * u) + t * t * tx, py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y - 70 * u) + t * t * ty; s += `<path d="M${f(px - 4 * u)} ${f(py)}h${f(8 * u)}" stroke="${L ? LOCK.line : "#9c7444"}" stroke-width="${f(1.6 * u)}" stroke-linecap="round"/>`; }
    for (const deg of [-170, -135, -95, -50, -12, 25]) {
      const a = (deg * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a), len = 56 * u, ex = tx + dx * len, ey = ty + dy * len + 22 * u;
      const c1x = tx + dx * len * 0.5 - dy * 16 * u, c1y = ty + dy * len * 0.5 + dx * 16 * u - 10 * u, c2x = tx + dx * len * 0.6 + dy * 6 * u, c2y = ty + dy * len * 0.6 - dx * 6 * u + 8 * u;
      s += `<path d="M${f(tx)} ${f(ty)}Q${f(c1x)} ${f(c1y)} ${f(ex)} ${f(ey)}Q${f(c2x)} ${f(c2y)} ${f(tx)} ${f(ty)}Z" fill="${L ? LOCK.fill : "#4fc98a"}" stroke="${line}" stroke-width="${f(2 * u)}" stroke-linejoin="round"/>`;
    }
    if (!L) s += `<circle cx="${f(tx - 4 * u)}" cy="${f(ty + 7 * u)}" r="${f(4.5 * u)}" fill="#8a5a35" stroke="${OUT}" stroke-width="${f(1.6 * u)}"/><circle cx="${f(tx + 5 * u)}" cy="${f(ty + 8 * u)}" r="${f(4.5 * u)}" fill="#8a5a35" stroke="${OUT}" stroke-width="${f(1.6 * u)}"/>`;
    return s;
  };
  T.lantern = (x, y, u, L, night, p) => {
    const line = L ? LOCK.line : OUT, w = f(2 * u);
    let s = night && !L ? `<circle cx="${f(x)}" cy="${f(y - 14 * u)}" r="${f(30 * u)}" fill="url(#${p || ""}glow)"/>` : "";
    s += `<path d="M${f(x - 6 * u)} ${f(y - 30 * u)}Q${f(x)} ${f(y - 40 * u)} ${f(x + 6 * u)} ${f(y - 30 * u)}" fill="none" stroke="${line}" stroke-width="${w}"/>`;
    s += `<path d="M${f(x - 10 * u)} ${f(y - 24 * u)}L${f(x)} ${f(y - 32 * u)}L${f(x + 10 * u)} ${f(y - 24 * u)}Z" fill="${L ? LOCK.fill : "#14b2b0"}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round"/>`;
    s += `<rect x="${f(x - 8 * u)}" y="${f(y - 24 * u)}" width="${f(16 * u)}" height="${f(20 * u)}" rx="${f(4 * u)}" fill="${L ? "#e3ecee" : night ? "#fff1a8" : "#ffe08a"}" stroke="${line}" stroke-width="${w}"/>`;
    return s + `<rect x="${f(x - 10 * u)}" y="${f(y - 5 * u)}" width="${f(20 * u)}" height="${f(5 * u)}" rx="${f(1.5 * u)}" fill="${L ? LOCK.fill : "#14b2b0"}" stroke="${line}" stroke-width="${w}"/>`;
  };

  // what can be found on Moti's beach, and what finds it (pearls collected or sessions done)
  const TREASURES = [
    { id: "starfish", name: "Starfish", pearls: 5 },
    { id: "crab", name: "Crab friend", sessions: 3 },
    { id: "gulls", name: "Seagulls", pearls: 15 },
    { id: "castle", name: "Sandcastle", pearls: 30 },
    { id: "pinwheel", name: "Pinwheel", sessions: 8 },
    { id: "umbrella", name: "Beach umbrella", pearls: 50 },
    { id: "kite", name: "Kite", pearls: 80 },
    { id: "flag", name: "Castle flag", sessions: 15 },
    { id: "boat", name: "Little boat", pearls: 120 },
    { id: "palm", name: "Palm tree", pearls: 170 },
    { id: "lantern", name: "Lantern", pearls: 230 },
  ];

  // one treasure drawn alone in a 100 x 100 box, for the collection and the "next find" hint
  function tile(id, locked, p) {
    const u = id === "palm" ? 0.62 : id === "umbrella" ? 0.9 : id === "castle" ? 1.15 : id === "kite" || id === "flag" ? 1.3 : id === "boat" ? 1.6 : 1.9;
    const base = { palm: [38, 96], umbrella: [42, 94], castle: [50, 88], kite: [52, 88], flag: [40, 84], boat: [50, 82], gulls: [40, 86], starfish: [50, 82], crab: [50, 80], pinwheel: [50, 92], lantern: [50, 86] }[id] || [50, 86];
    return T[id](base[0], base[1], u, locked, false, p);
  }

  return { OUT, defs, star4, scallop, girl, shell, T, TREASURES, tile };
})();
if (typeof module !== "undefined") module.exports = ART;
