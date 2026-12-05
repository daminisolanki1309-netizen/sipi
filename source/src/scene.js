// ---------- Moti's beach ----------
const PAL = {
  dawn: { sky: ["#ffd6aa", "#d2eef3"], sea: ["#3a7cc0", "#4aa2d0", "#5ccbd0"], sand: ["#f7e3ba", "#ecc98c"], glint: "#fff6dc", sun: "#ffc98a" },
  day: { sky: ["#5aa6ea", "#d4eaf8"], sea: ["#2a66b0", "#3b8bcc", "#3fbec9"], sand: ["#f6e2b6", "#e9c789"], glint: "#ffffff", sun: "#fff3bd" },
  dusk: { sky: ["#7b74d6", "#ffc48a"], sea: ["#2c4f9e", "#4a7fc0", "#5aaac8"], sand: ["#f1d4a8", "#dcb07c"], glint: "#ffe4b8", sun: "#ffb75e" },
  night: { sky: ["#0a1a3a", "#21406f"], sea: ["#0f2e5c", "#16477a", "#1d6a86"], sand: ["#8a8070", "#6a6152"], glint: "#e8f0ff", sun: "#f4f1d0" },
};
const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const friendName = () => String(S.profile.friend || "").trim().slice(0, 16) || "Moti";
const pearlsOf = (day) => Math.min(10, Math.floor((totals(day).p / currentTarget().p) * 10 + 1e-9));
function treasureState() {
  const pearls = Object.values(S.days).reduce((a, d) => a + (d && d.e && d.e.length ? pearlsOf(getDay(d.d)) : 0), 0);
  const sess = sessions().length;
  const got = new Set(ART.TREASURES.filter((t) => (t.pearls != null ? pearls >= t.pearls : sess >= t.sessions)).map((t) => t.id));
  return { pearls, sess, got };
}
const hourNow = () => { const n = new Date(); return n.getHours() + n.getMinutes() / 60; };
const phaseAt = (hr) => (hr < 5.5 || hr >= 19.5 ? "night" : hr < 9 ? "dawn" : hr < 17 ? "day" : "dusk");
function drawSea() {
  const box = $("#sea"), svg = box.querySelector("svg"); const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return;
  const day = getDay(S.date), tot = totals(day), tgt = currentTarget(), show = S.profile.show || "both";
  const isToday = S.date === todayISO(), hr = isToday ? hourNow() : 13, ph = phaseAt(hr), P = PAL[ph], night = ph === "night";
  S.phase = ph;
  const fr = clamp(tot.k / tgt.k, 0, 1.25), pearls = pearlsOf(day), ts = treasureState(), got = ts.got;
  const u = Math.min(H / 360, W / 330), hz = H * 0.4;
  const shore = show === "both" ? H * (0.62 + 0.17 * Math.min(fr, 1) + 0.1 * Math.max(0, fr - 1)) : H * 0.7;
  const R = rng(11), id = "sc", n1 = (x) => x.toFixed(1);
  let s = `<defs>${ART.defs(id)}<linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky[0]}"/><stop offset="1" stop-color="${P.sky[1]}"/></linearGradient><linearGradient id="${id}sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sea[0]}"/><stop offset=".55" stop-color="${P.sea[1]}"/><stop offset="1" stop-color="${P.sea[2]}"/></linearGradient><linearGradient id="${id}sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sand[0]}"/><stop offset="1" stop-color="${P.sand[1]}"/></linearGradient><radialGradient id="${id}sun"><stop offset="0" stop-color="${P.sun}"/><stop offset=".5" stop-color="${P.sun}" stop-opacity=".5"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></radialGradient><mask id="${id}moon"><rect width="${W}" height="${H}" fill="#fff"/><circle cx="${n1(W * 0.8 + 8 * u)}" cy="${n1(H * 0.13 - 5 * u)}" r="${n1(16 * u)}" fill="#000"/></mask></defs>`;
  s += `<rect width="${W}" height="${n1(hz + 2)}" fill="url(#${id}sky)"/>`;
  const sunX = ph === "dawn" ? W * 0.2 : ph === "dusk" ? W * 0.84 : W * 0.8, sunY = ph === "day" || night ? H * 0.13 : hz - 6 * u;
  if (night) {
    for (let i = 0; i < 30; i++) s += `<circle class="tw" style="animation-delay:${(R() * 3).toFixed(2)}s" cx="${n1(R() * W)}" cy="${n1(R() * hz * 0.92)}" r="${(0.6 + R() * 1.3).toFixed(1)}" fill="#fff"/>`;
    s += `<circle cx="${n1(sunX)}" cy="${n1(sunY)}" r="${n1(34 * u)}" fill="url(#${id}sun)" opacity=".5"/><circle cx="${n1(sunX)}" cy="${n1(sunY)}" r="${n1(17 * u)}" fill="${P.sun}" mask="url(#${id}moon)"/>`;
  } else {
    s += `<circle cx="${n1(sunX)}" cy="${n1(sunY)}" r="${n1(48 * u)}" fill="url(#${id}sun)"/><circle cx="${n1(sunX)}" cy="${n1(sunY)}" r="${n1(18 * u)}" fill="${P.sun}"/>`;
    const cloud = (cx, cy, k, dur) => `<g class="drift" style="animation-duration:${dur}s"><g fill="#fff" opacity="${ph === "dusk" ? 0.72 : 0.94}"><ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(27 * k)}" ry="${n1(10 * k)}"/><circle cx="${n1(cx - 10 * k)}" cy="${n1(cy - 6 * k)}" r="${n1(10 * k)}"/><circle cx="${n1(cx + 7 * k)}" cy="${n1(cy - 9 * k)}" r="${n1(13 * k)}"/></g></g>`;
    s += cloud(W * 0.3, H * 0.11, u, 48) + cloud(W * 0.6, H * 0.25, 0.75 * u, 63);
  }
  if (got.has("gulls")) s += `<g class="bob">${ART.T.gulls(W * 0.44, H * 0.2, u)}</g>`;
  if (got.has("kite")) s += `<g class="sway" style="transform-origin:${n1(W * 0.6)}px ${n1(H * 0.3)}px">${ART.T.kite(W * 0.6, H * 0.3, 0.9 * u)}</g>`;
  // the sea, with sun glitter like light dancing on real water
  s += `<rect y="${n1(hz)}" width="${W}" height="${n1(H - hz)}" fill="url(#${id}sea)"/><rect y="${n1(hz - 1)}" width="${W}" height="2" fill="#fff" opacity=".5"/>`;
  if (!night) s += `<ellipse cx="${n1(sunX)}" cy="${n1(hz + (shore - hz) * 0.32)}" rx="${n1(W * 0.17)}" ry="${n1((shore - hz) * 0.36)}" fill="#fff" opacity=".13"/>`;
  if (got.has("boat")) s += `<g class="rock" style="transform-origin:${n1(W * 0.15)}px ${n1(hz + 9 * u)}px">${ART.T.boat(W * 0.15, hz + 9 * u, 0.62 * u)}</g>`;
  const nS = Math.round(W / 11);
  for (let i = 0; i < nS; i++) {
    const x = R() < 0.55 ? sunX + (R() - 0.5) * W * 0.5 : R() * W, depth = Math.pow(R(), 1.5), y = hz + 4 + depth * (shore - hz - 16);
    s += ART.star4(x, y, (1.3 + R() * 3) * u * (0.55 + 0.7 * depth), P.glint, "tw", `animation-delay:${(R() * 3).toFixed(2)}s;animation-duration:${(2 + R() * 2).toFixed(1)}s`);
  }
  // the beach: sand, a wet band, a film of water and lapping foam
  const cy = (x) => shore + 5 * u * Math.sin((x / W) * Math.PI * 2 + 0.6);
  const line = (fy, x0, x1) => { let d = ""; for (let x = x0; x <= x1; x += 6) d += `${d ? "L" : "M"}${x} ${n1(fy(x))}`; return d; };
  const band = (fa, fb) => { let a = "", b = ""; for (let x = -6; x <= W + 12; x += 6) { a += `${a ? "L" : "M"}${x} ${n1(fa(x))}`; } for (let x = W + 12; x >= -6; x -= 6) b += `L${x} ${n1(fb(x))}`; return a + b + "Z"; };
  s += `<path d="${line(cy, -6, W + 12)}L${W + 12} ${H}L-6 ${H}Z" fill="url(#${id}sand)"/>`;
  s += `<path d="${band(cy, (x) => cy(x) + 10 * u)}" fill="${P.sand[1]}" opacity=".55"/>`;
  const foam = (off, amp) => { let d = ""; for (let x = -6; x <= W + 12; x += 5) d += `${d ? "L" : "M"}${x} ${n1(cy(x) + off - amp * Math.abs(Math.sin(x / (13 * u))))}`; return d; };
  s += `<g class="lap"><path d="${band((x) => cy(x) - 7 * u, (x) => cy(x) + 6 * u)}" fill="#fff" opacity=".32"/><path d="${foam(0, 2.6 * u)}" fill="none" stroke="#fff" stroke-width="${n1(3.4 * u)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${foam(-12 * u, 2 * u)}" fill="none" stroke="#fff" stroke-width="${n1(2 * u)}" opacity=".6" stroke-linecap="round"/></g>`;
  for (let i = 0; i < 9; i++) { const x = R() * W, y = shore + 16 * u + R() * (H - shore - 20 * u); s += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(2 * u)}" ry="${n1(1.2 * u)}" fill="#fff" opacity=".45"/>`; }
  // treasures she has found, then Moti and her shell
  if (got.has("palm")) s += ART.T.palm(W * 0.03, H * 0.995, 1.12 * u);
  if (got.has("umbrella")) s += ART.T.umbrella(W * 0.12, H * 0.975, 0.92 * u);
  if (got.has("starfish")) s += ART.T.starfish(W * 0.69, H * 0.885, 0.78 * u);
  if (got.has("castle")) s += ART.T.castle(W * 0.87, H * 0.965, 0.92 * u, false, got.has("flag"));
  else if (got.has("flag")) s += ART.T.flag(W * 0.9, H * 0.97, u);
  if (got.has("pinwheel")) s += ART.T.pinwheel(W * 0.755, H * 0.99, 0.95 * u, false, true);
  if (got.has("lantern")) s += ART.T.lantern(W * 0.05, H * 0.995, 0.95 * u, night, id);
  const k = (H * 0.5) / 220, mx = W * 0.34, my = H * 0.99;
  const react = S.react && Date.now() - S.react.at < 6000 ? S.react : null;
  const mood = isToday && (hr >= 22 || hr < 5.5) ? "sleepy" : pearls >= 10 || (react && react.happy) ? "happy" : "calm";
  s += `<g id="moti" data-mood="${mood}" transform="translate(${n1(mx - 100 * k)} ${n1(my - 220 * k)}) scale(${k.toFixed(4)})"><g class="bob${S.hop ? " hop" : ""}">${ART.girl({ p: id, mood, pearls, band: !!day.wo })}</g></g>`;
  if (mood === "sleepy") s += `<g class="zz"><text x="${n1(mx + 42 * k)}" y="${n1(my - 196 * k)}" font-size="${n1(16 * u)}">z</text><text x="${n1(mx + 52 * k)}" y="${n1(my - 214 * k)}" font-size="${n1(13 * u)}">z</text><text x="${n1(mx + 60 * k)}" y="${n1(my - 230 * k)}" font-size="${n1(11 * u)}">z</text></g>`;
  s += `<g id="shell">${ART.shell(mx + 80 * k, my - 5 * u, 15 * u, !!day.wo, id)}</g>`;
  if (got.has("crab")) s += `<g class="scuttle">${ART.T.crab(W * 0.635, H * 0.995, 0.85 * u)}</g>`;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.innerHTML = s;
  svg.setAttribute("aria-label", `${friendName()} on her beach with ${pearls} of 10 pearls on her necklace${day.wo ? " and a glowing pearl in her shell" : ""}`);
}
const seaRO = new ResizeObserver(() => drawSea()); seaRO.observe($("#sea"));
function motiSays(day, isToday) {
  const name = friendName(), show = S.profile.show || "both", tot = totals(day), tgt = planFor(day), pearls = pearlsOf(day), hr = hourNow();
  const react = S.react && Date.now() - S.react.at < 6000 ? S.react : null;
  if (react && isToday) return react.msg;
  if (!isToday) return day.e.length ? `Looking back at ${fmtD(day.d, { day: "numeric", month: "short" })}: ${pearls} pearl${pearls === 1 ? "" : "s"} that day.` : "A quiet day. Every day still adds to the beach.";
  if (hr >= 22 || hr < 5.5) return "Sleepy time. The sea keeps your pearls safe till morning.";
  if (!Object.keys(S.days).length) return `Hi, I'm ${name}! Tell me what you eat and I'll string a pearl for every bit of protein.`;
  if (pearls >= 10) return day.wo ? "Necklace complete and my shell is glowing. What a day!" : "All 10 pearls! My necklace is complete.";
  if (!day.e.length && movesOf(day).length) return `${movesOf(day)[movesOf(day).length - 1].n} done, lovely! Tell me what you eat after and I'll string the pearls.`;
  if (!day.e.length) return hr < 12 ? "Good morning! Shall we find some pearls today?" : "Hello! Tell me what you ate and I'll string the pearls.";
  if (day.wo) return `My shell is glowing from today's session! ${pearls} pearl${pearls === 1 ? "" : "s"} so far.`;
  if (show === "both" && tot.k > tgt.k * 1.05) return "A fuller day, and that's okay. Tides come and go.";
  const need = Math.max(0, tgt.p - tot.p);
  const idea = need <= 8 ? ["A glass of soy milk", 7] : need <= 13 ? ["A handful of roasted soybeans", 12] : need <= 17 ? ["100 g of tofu", 16] : ["A katori of soya curry", 16];
  return `${pearls} pearl${pearls === 1 ? "" : "s"} so far! ${idea[0]} ${show === "none" ? "would add more." : `adds about ${idea[1]} g.`}`;
}
function react(before, kind) {
  const day = getDay(S.date), after = pearlsOf(day), gained = after - before;
  const msgs = ["Yum, noted!", "Got it, thank you!", "Lovely, that's logged.", "Mmm, sounds tasty."];
  let msg = kind === "train" ? "Look, my shell is glowing! Lovely session." : kind === "move" ? ["Out and about, lovely! Moving counts too.", "That's noted. Fresh air and a happy heart!", "Lovely! I've added it to your day."][Math.floor(Math.random() * 3)] : gained > 0 ? (after >= 10 ? "All 10 pearls! My necklace is complete!" : `Yum! +${gained} pearl${gained > 1 ? "s" : ""} for my necklace.`) : msgs[Math.floor(Math.random() * msgs.length)];
  S.react = { at: Date.now(), msg, happy: gained > 0 || kind === "train" || kind === "move" };
  S.hop = true; setTimeout(() => { S.hop = false; }, 800);
}
const KIND = { protein: "tofu tofu_seared tofu_bhurji soya_chunks soya_curry soybean soybean_roasted soy_milk paneer paneer_sabzi egg omelette chicken_breast chicken_curry fish_curry fish_fry mutton_curry sprouts moong_usal moong_chilla besan_chilla dal dal_makhani rajma chole sambar kadhi roasted_chana greek_yogurt", grain: "roti paratha aloo_paratha millet_roti rice brown_rice pulao khichdi biryani poha upma oats dalia bread idli dosa masala_dosa maggi", veg: "sabzi aloo_sabzi salad soup", dairy: "curd raita chaas lassi milk milk_full", fruit: "banana apple papaya orange guava mango pomegranate dates fruit", nut: "peanuts chikki almonds walnuts makhana peanut_butter peanut_chutney", drink: "chai chai_ns coffee zero", treat: "biscuit namkeen samosa mithai chocolate sugar honey chutney", fat: "oil ghee butter" };
const KIND_OF = {}; for (const [k, ids] of Object.entries(KIND)) for (const i of ids.split(" ")) KIND_OF[i] = k;
const kindOf = (id) => KIND_OF[id] || "protein";
