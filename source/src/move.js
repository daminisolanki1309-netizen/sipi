// ---------- moving: games, walks and other activity, by time ----------
// MET values from the 2024 Adult Compendium of Physical Activities (pacompendium.com), Compendium code in each row.
// Calories are her own: the energy above rest, (MET − 1) × her resting rate per hour (Mifflin–St Jeor), as the 2024 Compendium
// suggests for individual estimates. On a day she moves, half of that goes onto the day's food plan (estimates run high, and
// her activity setting already counts a little everyday walking); the trend maths counts all of it.
// [id, name, MET, code, minutes when none are said, words, needs a time to count (the word can mean something else)]
const ACTS = [
  ["badminton_match", "Badminton match", 7.0, "15020", 60, "badminton match|competitive badminton|badminton tournament|badminton competition"],
  ["badminton", "Badminton", 5.5, "15030", 60, "badminton|badmintan|badminten|badmington|badmindon|batminton|shuttle|shuttlecock|shuttle cock"],
  ["walk_brisk", "Brisk walk", 4.8, "17200", 30, "brisk walk|brisk walking|briskly walked|fast walk|fast walking|power walk|power walking|tez walk|tez chalna|speed walk|speed walking"],
  ["walk_slow", "Slow walk", 2.8, "17152", 30, "slow walk|slow walking|stroll|strolling|strolled|leisure walk|leisurely walk|light walk|tehelna|tahalna|tehla|tahla|tehli|tahli|chahal kadmi|chehal kadmi"],
  ["walk", "Walk", 3.8, "17190", 30, "walk|walks|walked|walking|morning walk|evening walk|night walk|after dinner walk|post dinner walk|sair|saer|footsteps|steps"],
  ["walk", "Walk", 3.8, "17190", 30, "chala|chali|chalna|chal|ghooma|ghoomi|ghumi|ghuma|ghoomne|ghumne", true],
  ["hike", "Hike / trek", 5.3, "17082", 60, "hike|hiking|hiked|trek|trekking|trekked"],
  ["stairs", "Stair climbing", 6.8, "17131", 10, "stair climbing|stairs|staircase|seedhiyan|sidhiyan|sidiyan|seedhi|sidhi"],
  ["jog", "Jog / run", 7.5, "12020", 20, "jog|jogging|jogged"],
  ["jog", "Jog / run", 7.5, "12020", 20, "run|running|ran|dauda|daudi|daud", true],
  ["cycle", "Cycling", 5.8, "01019", 30, "cycling|cycle ride|cycled|bicycle|bicycling|biking|bike ride|cycle"],
  ["swim", "Swimming", 6.0, "18310", 30, "swimming|swim|swam"],
  ["surya", "Surya namaskar", 3.5, "02180", 15, "surya namaskar|suryanamaskar|surya namaskaar|sun salutations|sun salutation"],
  ["yoga", "Yoga", 2.3, "02175", 30, "yoga"],
  ["zumba", "Zumba / aerobics", 6.5, "02310", 45, "zumba|aerobics|aerobic class"],
  ["dance", "Dance", 5.0, "03033", 30, "dance|dancing|danced|garba|dandiya|bhangra"],
  ["dance", "Dance", 5.0, "03033", 30, "nach|naach|nacha|nachi", true],
  ["skip", "Skipping rope", 11.8, "15551", 10, "skipping rope|skip rope|skipping|jump rope|jumping rope|rope skipping|rassi kood|rassi koodna"],
  ["tt", "Table tennis", 4.0, "15660", 45, "table tennis|ping pong"],
  ["tt", "Table tennis", 4.0, "15660", 45, "tt", true],
  ["tennis", "Tennis", 6.8, "15675", 60, "lawn tennis|tennis"],
  ["cricket", "Cricket", 4.8, "15150", 60, "cricket"],
  ["football", "Football", 7.0, "15610", 60, "football|soccer"],
  ["basketball", "Basketball", 7.5, "15055", 45, "basketball"],
  ["volleyball", "Volleyball", 3.0, "15720", 45, "volleyball|throwball"],
  ["squash", "Squash", 7.3, "15652", 45, "squash", true],
  ["pilates", "Pilates", 2.8, "02105", 30, "pilates"],
  ["gym", "Gym / weights", 3.5, "02054", 45, "weight training|weightlifting|strength training", false],
  ["gym", "Gym / weights", 3.5, "02054", 45, "gym|weights|lifting", true],
].map(([id, n, met, code, min, words, needTime]) => ({ id, n, met, code, min, needTime: !!needTime, re: new RegExp(`\\b(?:${words.split("|").sort((a, b) => b.length - a.length).map((w) => w.replace(/ /g, "\\s+")).join("|")})\\b`, "i") }));
const ACT_BY = {}; for (const a of ACTS) if (!ACT_BY[a.id]) ACT_BY[a.id] = a;
// a walk's pace: km an hour and steps a minute (both rough), by kind
const PACE = { walk_slow: [3.5, 95], walk: [5.0, 110], walk_brisk: [6.0, 125] };
const isWalk = (id) => id in PACE;
const EAT_BACK = 0.5;

const WORDN = { one: 1, two: 2, three: 3, four: 4, five: 5, ek: 1, do: 2, teen: 3, char: 4, chaar: 4, paanch: 5 };
// minutes said in a phrase: "2 hrs", "1.5 hours", "1 hr 30 min", "1h30", "45 mins", "2-2.5 hrs", "dedh ghanta", "6 to 8" (a time range)
function minutesIn(t) {
  t = " " + String(t).toLowerCase().replace(/½/g, ".5").replace(/\b(one|two|three|four|five|ek|do|teen|chaar|char|paanch)\b(?=\s*(?:and\s+a\s+half\s+)?(?:h|hr|hrs|hour|hours|ghanta|ghante)\b)/g, (m) => WORDN[m])
    .replace(/(\d)\s+and\s+a?\s*half\b/g, "$1.5") + " ";
  const H = "(?:h|hr|hrs|hour|hours|ghanta|ghante|ghanty|ghnta)", M = "(?:m|min|mins|minute|minutes|mint|mints|minat)";
  const n = "(\\d+(?:\\.\\d+)?)";
  let m;
  if ((m = t.match(/\b(an?|one)\s+hour\s+and\s+a\s+half\b|\bdedh\s+ghant[ae]\b|\bderh\s+ghant[ae]\b/))) return 90;
  if ((m = t.match(/\bdhai\s+ghant[ae]\b|\bdhaai\s+ghant[ae]\b|\bdhaayi\s+ghant[ae]\b/))) return 150;
  if ((m = t.match(/\bsava\s+ghant[ae]\b/))) return 75;
  if ((m = t.match(/\bpaune\s+ghant[ae]\b/))) return 45;
  if ((m = t.match(/\bhalf\s+(?:an\s+)?hour\b|\baa?dh[ae]\s+ghant[ae]\b/))) return 30;
  if ((m = t.match(/\bquarter\s+(?:of\s+an\s+)?hour\b/))) return 15;
  if ((m = t.match(/\bcouple\s+of\s+hours\b/))) return 120;
  if ((m = t.match(new RegExp(`${n}\\s*(?:-|–|to|or)\\s*${n}\\s*${H}\\b`)))) return ((+m[1] + +m[2]) / 2) * 60;
  if ((m = t.match(new RegExp(`${n}\\s*${H}\\s*(?:and\\s*)?(\\d+)\\s*${M}\\b`)))) return +m[1] * 60 + +m[2];
  if ((m = t.match(/\b(\d+)h(\d{1,2})\b/))) return +m[1] * 60 + +m[2];
  if ((m = t.match(new RegExp(`${n}\\s*${H}\\b`)))) return +m[1] * 60;
  if ((m = t.match(/\b(an|one)\s+hour\b/))) return 60;
  if ((m = t.match(new RegExp(`${n}\\s*(?:-|–|to|or)\\s*${n}\\s*${M}\\b`)))) return (+m[1] + +m[2]) / 2;
  if ((m = t.match(new RegExp(`${n}\\s*${M}\\b`)))) return +m[1];
  return null;
}
// "6 to 8", "6:30-8", "5 se 7 baje": a stretch of the clock
function clockSpan(t) {
  const m = String(t).toLowerCase().match(/\b(\d{1,2})(?:[:.](\d{2}))?\s*(?:am|pm|baje)?\s*(?:-|–|to|till|until|se)\s*(\d{1,2})(?:[:.](\d{2}))?\s*(?:am|pm|baje)?\b(?!\s*(?:rounds?|laps?|reps?|times|sets?|km|kms|steps|games?|match(?:es)?|min|mins|minutes?|h|hrs?|hours?|ghant\w*|kg|g|gm|grams?|pieces?|roti|rotis))/);
  if (!m) return null;
  const a = +m[1] * 60 + (+m[2] || 0); let b = +m[3] * 60 + (+m[4] || 0);
  if (+m[1] > 24 || +m[3] > 24) return null;
  if (b <= a) b += 12 * 60;
  const d = b - a; return d >= 10 && d <= 300 ? d : null;
}
const stepsIn = (t) => { const m = String(t).toLowerCase().replace(/,(?=\d{3}\b)/g, "").match(/\b(\d+(?:\.\d+)?)\s*(k)?\s*(?:steps|kadam)\b/); return m ? Math.round(+m[1] * (m[2] ? 1000 : 1)) : null; };
const kmIn = (t) => { const m = String(t).toLowerCase().match(/\b(\d+(?:\.\d+)?)\s*(?:km|kms|kilometers?|kilometres?)\b/); return m ? +m[1] : null; };

// words around an activity that say nothing about food
const MOVE_FILL = new Set(("played play playing plays did do done went go going gone had have took take taking for a an the my some around about approx approximately almost nearly over with " +
  "friends friend family mom dad mummy papa didi bhaiya sister brother cousin cousins outside outdoor outdoors park garden terrace court ground society colony gali road beach " +
  "evening morning night afternoon today tonight after before post pre khela kheli khele khelne gaya gayi gaye gya gyi kiya ki ka ke mein me par pe se tak lagaya lagayi lagaye " +
  "maara maari kar karke kari kara hua hui nice good great long short quick little bit session sessions game games round rounds lap laps total just only also then phir baje " +
  "at from to till until am pm and aur to").split(" "));
// food or not: does what's left name anything to eat?
const foodLeft = (t) => { const r = parseText(t, 0); return r.items.length > 0; };
function readMove(chunk) {
  const low = " " + chunk.toLowerCase() + " ";
  const hit = ACTS.find((a) => a.re.test(low)); if (!hit) return null;
  let min = minutesIn(low); const st = isWalk(hit.id) ? stepsIn(low) : null, km = isWalk(hit.id) ? kmIn(low) : null;
  if (min == null) min = clockSpan(low.replace(/\b\d+(?:\.\d+)?\s*(?:k\s*)?(?:steps|kadam|km|kms|kilomet\w*)\b/g, " "));
  const said = min != null || st != null || km != null;
  if (hit.needTime && !said) return null; // "squash", "run", "gym" alone may be about food
  // what's left once the activity, its time and the filler words are gone
  const left = low.replace(hit.re, " ").replace(/\b\d+(?:\.\d+)?\s*(?:k\s*)?(?:steps|kadam|km|kms|kilomet\w*|h|hr|hrs|hours?|ghant\w*|m|min|mins|minutes?|mints?|minat)\b/g, " ")
    .replace(/\b\d{1,2}(?:[:.]\d{2})?\s*(?:am|pm|baje)?\s*(?:-|–|to|till|until|se)\s*\d{1,2}(?:[:.]\d{2})?\s*(?:am|pm|baje)?\b/g, " ")
    .replace(/\b(?:half|an?|one|quarter|couple|of|hour|dedh|derh|dhai|dhaai|dhaayi|sava|paune|aadha|adha|aadhe)\b/g, " ").replace(/[^a-z\s]/g, " ")
    .split(/\s+/).filter((w) => w && !MOVE_FILL.has(w) && !(typeof STOP !== "undefined" && STOP.has(w))).join(" ");
  // no time said and food named: "chai after walk" is chai; "yoga bar" is a protein bar's brand, so the words stay together
  if (left && foodLeft(left) && !said) return { foodOnly: parseText(chunk, 0).items.some((it) => hit.re.test(String(it.n || "").toLowerCase())) ? chunk : left };
  if (min == null && st != null) min = Math.round(st / PACE[hit.id][1]);
  if (min == null && km != null) min = Math.round((km / PACE[hit.id][0]) * 60);
  return { id: hit.id, min: Math.round(min != null ? min : hit.min), guessed: !said, st, km, food: left && foodLeft(left) ? left : "" };
}
// the moves in what she typed, and the rest for the food reader
function takeMoves(text) {
  // "two and a half hours", "1 hr and 30 min" are one time, not two things
  text = String(text).replace(/\b(an?|one)\s+hour\s+and\s+a\s+half\b/gi, "1.5 hours")
    .replace(/\b(\d+(?:\.\d+)?|one|two|three|four|five)\s+and\s+(?:a\s+)?half\b/gi, (m, n) => (WORDN[n.toLowerCase()] || n) + ".5")
    .replace(/\b(\d+)\s*(h|hr|hrs|hours?)\s+and\s+(\d+)\s*(m|min|mins|minutes?)\b/gi, "$1 $2 $3 $4");
  const parts = String(text).split(/(,|;|\n|\s\+\s|&|\band\b|\baur\b|\bthen\b|\bphir\b)/i);
  const moves = []; let rest = "";
  for (let i = 0; i < parts.length; i += 2) {
    const chunk = parts[i] || "", sep = parts[i + 1] || "";
    const mv = chunk.trim() ? readMove(chunk) : null;
    if (mv && mv.foodOnly) { rest += mv.foodOnly + ", "; continue; }
    if (mv) { moves.push(mv); if (mv.food) rest += mv.food + ", "; continue; }
    rest += chunk + (/[,;\n]/.test(sep) ? sep : sep ? ` ${sep} ` : "");
  }
  rest = rest.replace(/^(?:\s*(?:,|;|&|\+|and|aur|then|phir)\s*)+|(?:\s*(?:,|;|&|\+|and|aur|then|phir)\s*)+$/gi, "").replace(/(?:\s*,\s*){2,}/g, ", ").trim();
  return { moves, rest };
}

// her resting energy an hour, from her profile and latest weight
function restPerHour() {
  const p = S.profile || {}, eng = S.eng;
  const ws = Object.values(S.days || {}).filter((d) => d && d.w).sort((a, b) => (a.d < b.d ? 1 : -1));
  const w = (eng && eng.Wnow) || (ws.length ? ws[0].w : p.w) || DEF_PROFILE.w;
  const bmr = 10 * w + 6.25 * (p.h || DEF_PROFILE.h) - 5 * (p.age || DEF_PROFILE.age) + (p.sex === "m" ? 5 : -161);
  return bmr / 24;
}
function moveEntry(id, min, extra = {}) {
  const a = ACT_BY[id] || ACT_BY.walk; min = Math.max(1, Math.round(min));
  return { i: uid(), id: a.id, n: a.n, min, met: a.met, k: Math.round((a.met - 1) * restPerHour() * (min / 60)), ...(extra.st ? { st: extra.st } : {}), ...(extra.km ? { km: extra.km } : {}) };
}
const resize = (a, min) => { const b = moveEntry(a.id, min); return { ...a, min: b.min, k: b.k, st: a.st && a.min ? Math.round((a.st * b.min) / a.min) : a.st, km: a.km && a.min ? r1((a.km * b.min) / a.min) : a.km }; };
const movesOf = (day) => (day && Array.isArray(day.act) ? day.act : []);
const moveKcal = (day) => movesOf(day).reduce((s, a) => s + (a.k || 0), 0);
const moveBonus = (day) => Math.round((moveKcal(day) * EAT_BACK) / 10) * 10;
// the day's plan: the week's target, plus half of what moving used
function planFor(day) { const t = currentTarget(); const b = moveBonus(day); return b ? { ...t, k: t.k + b, bonus: b } : t; }
const fmtMin = (m) => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? `${h} h${r ? ` ${r} min` : ""}` : `${r} min`; };
function walkNumbers(a) {
  if (!isWalk(a.id)) return "";
  const [kmh, spm] = PACE[a.id]; const km = a.km || (kmh * a.min) / 60, st = a.st || spm * a.min;
  return `about ${km < 10 ? km.toFixed(1) : Math.round(km)} km · ${nf(Math.round(st / 100) * 100)} steps`;
}
function moveRow(a, kind) {
  const show = S.profile.show || "both", open = kind === "mp" || S.sel === a.i;
  const meta = [fmtMin(a.min), walkNumbers(a), show === "both" ? `about ${nf(a.k)} kcal used` : "", a.guessed && kind === "mp" ? "no time given, so this is a usual length: change it below" : ""].filter(Boolean).join(" · ");
  const x = kind === "me" ? `<button type="button" class="xdel" data-act="mvdel" data-id="${esc(a.i)}" aria-label="Remove ${esc(a.n)}" title="Remove">✕</button>` : "";
  return `<div class="row mvrow${kind === "me" ? " tap" : ""}" ${kind === "me" ? `data-act="sel" data-id="${esc(a.i)}" aria-expanded="${open}" tabindex="0"` : ""}><div><div class="nm">${esc(a.n)}</div><div class="meta">${esc(meta)}</div></div><div class="kc"></div>${x}</div>
  ${open ? `<div class="ctl"><button type="button" class="btn sm ic" data-act="${kind}dec" data-id="${esc(a.i)}" aria-label="15 minutes less">−</button><button type="button" class="btn sm ic" data-act="${kind}inc" data-id="${esc(a.i)}" aria-label="15 minutes more">+</button><span class="hint">15 min a tap</span>${kind === "mp" ? `<button type="button" class="btn sm ghost" data-act="mpdel" data-id="${esc(a.i)}">Remove</button>` : ""}</div>` : ""}`;
}
// Today: what she did, between the meals and the day card
function movesBlock(day) {
  const ms = movesOf(day); if (!ms.length) return "";
  const show = S.profile.show || "both", k = moveKcal(day), b = moveBonus(day), mins = ms.reduce((s, a) => s + a.min, 0);
  return `<div class="slot moves"><h3>Moving <small>${fmtMin(mins)}${show === "both" ? ` · about ${nf(k)} kcal used` : ""}</small></h3><div class="card" style="margin-top:8px;padding:4px 14px">${ms.map((a) => moveRow(a, "me")).join("")}</div>
  ${show === "both" && b ? `<p class="hint" style="margin-top:6px">Today's food plan has ${nf(b)} kcal more for it.</p>` : ""}</div>`;
}

// the walk timer: start when she sets off, stop when she's back (it keeps time with Sipi closed)
const walkAt = () => (S.lib && S.lib.walkAt) || null;
function walkClock() { const t = walkAt(); return t ? fmtMin(Math.max(0, (Date.now() - t) / 60000)) : ""; }
setInterval(() => { if (!walkAt()) return; document.querySelectorAll("[data-walkclock]").forEach((el) => { el.textContent = walkClock(); }); }, 20000);

// a week of moving, for Train and Progress
function weekMoves(end) {
  const out = { walk: 0, games: 0, other: 0, k: 0, km: 0, st: 0, days: 0, by: {} };
  for (let i = 0; i < 7; i++) {
    const ms = movesOf(S.days[addDays(end, -i)]); if (ms.length) out.days++;
    for (const a of ms) {
      out.k += a.k || 0; out.by[a.n] = (out.by[a.n] || 0) + a.min;
      if (isWalk(a.id)) { const [kmh, spm] = PACE[a.id]; out.walk += a.min; out.km += a.km || (kmh * a.min) / 60; out.st += a.st || spm * a.min; }
      else if (/^(badminton|tt|tennis|cricket|football|basketball|volleyball|squash)/.test(a.id)) out.games += a.min; else out.other += a.min;
    }
  }
  return out;
}
const QUICK = [["badminton", [60, 90, 120, 150]], ["walk", [15, 30, 45, 60]]];
const shortMin = (m) => (m % 60 === 30 && m > 60 ? `${Math.floor(m / 60)}½ h` : m % 60 === 0 ? `${m / 60} h` : `${m} min`);
function moveCard() {
  const today = todayISO(), w = weekMoves(today), on = walkAt(), show = S.profile.show || "both";
  const quick = QUICK.map(([id, mins]) => `<div class="mvq"><b>${esc(ACT_BY[id].n)}</b><span class="mvbtns">${mins.map((m) => `<button type="button" class="btn sm" data-act="mvq" data-id="${id}" data-min="${m}" aria-label="${esc(ACT_BY[id].n)}, ${fmtMin(m)}">${shortMin(m)}</button>`).join("")}</span></div>`).join("");
  const timer = on ? `<div class="walkon"><p><b>Walking since ${esc(new Date(on).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }))}</b> · <span data-walkclock>${esc(walkClock())}</span> so far</p><button type="button" class="btn pri" data-act="walkstop">I'm back: save the walk</button><button type="button" class="btn ghost sm" data-act="walkcancel">Cancel</button></div>`
    : `<button type="button" class="btn pri" data-act="walkstart">Start a walk</button><span class="hint">Tap when you set off and again when you're back. It keeps time with Sipi closed.</span>`;
  const sum = [w.walk ? `walks ${fmtMin(w.walk)} (about ${w.km.toFixed(1)} km, ${nf(Math.round(w.st / 100) * 100)} steps)` : "", w.games ? `games ${fmtMin(w.games)}` : "", w.other ? `other ${fmtMin(w.other)}` : ""].filter(Boolean).join(" · ");
  return `<div class="card mvcard" style="margin-top:16px"><h3>Out and about</h3><p class="sub" style="margin-top:4px">Games and walks count too. Log them here, or type them with your food on Today: “badminton 2 hrs”, “walk 40 min”, “cycling 30 min”.</p>
    <div class="walkbox">${timer}</div>${quick}
    <p class="hint" style="margin-top:10px">${sum ? `Last 7 days: ${esc(sum)}${show === "both" ? ` · about ${nf(w.k)} kcal used` : ""}.` : "Nothing logged in the last 7 days yet."}</p></div>`;
}
// Progress: minutes a week, the last 4 weeks
function movingCard() {
  const today = todayISO(), weeks = [3, 2, 1, 0].map((k) => ({ end: addDays(today, -7 * k), ...weekMoves(addDays(today, -7 * k)) }));
  const top = Math.max(180, ...weeks.map((w) => (w.walk + w.games + w.other) * 1.1));
  const bars = weeks.map((w, i) => { const tot = w.walk + w.games + w.other; return `<div class="mvbar"><span class="lab">${i === 3 ? "This week" : `${fmtD(addDays(w.end, -6), { day: "numeric", month: "short" })}`}</span><span class="track"><i class="walk" style="width:${(w.walk / top) * 100}%"></i><i class="game" style="width:${(w.games / top) * 100}%"></i><i class="oth" style="width:${(w.other / top) * 100}%"></i><b class="mark" style="left:${(150 / top) * 100}%"></b></span><span class="v">${tot ? fmtMin(tot) : "–"}</span></div>`; }).join("");
  const now = weeks[3], tot = now.walk + now.games + now.other;
  return `<h3>Out and about</h3><p class="sub">${tot ? `${fmtMin(tot)} of walks and games in the last 7 days${now.walk ? `, with about ${now.km.toFixed(1)} km walked` : ""}. The WHO suggests 150–300 minutes of moderate activity a week; the line marks 150.` : "Walks and games you log show here, week by week. The WHO suggests 150–300 minutes of moderate activity a week."}</p>
    <div class="mvbars">${bars}</div><p class="hint" style="margin-top:6px"><i class="key walk"></i>walks <i class="key game"></i>games <i class="key oth"></i>other</p>`;
}

const MOVE_ACT = {
  mvq: (b) => { const a = moveEntry(b.dataset.id, +b.dataset.min); const day = todayISO(); mutateDay(day, (d) => { d.act = [...movesOf(d), a]; }, `Added ${a.n.toLowerCase()}, ${fmtMin(a.min)}`); react(pearlsOf(getDay(day)), "move"); },
  walkstart: () => { S.lib.walkAt = Date.now(); saveLib(); render(); toast("Walk started. Tap “I'm back” when you're home."); },
  walkcancel: () => { delete S.lib.walkAt; saveLib(); render(); },
  walkstop: () => {
    const t = walkAt(); if (!t) return; const min = Math.round((Date.now() - t) / 60000); delete S.lib.walkAt; saveLib();
    if (min < 1) { render(); toast("That was under a minute, so nothing was saved."); return; }
    // a walk left running for hours is most likely a forgotten timer: it goes to the preview to check before saving
    S.date = todayISO(); S.view = "today";
    S.pending = { items: [], unknown: [], notes: min > 180 ? ["That's a long walk. If the timer kept running after you got back, change the time with − before adding."] : [], slot: S.slot, moves: [{ ...moveEntry("walk", min), guessed: false }] };
    render(); window.scrollTo(0, 0);
  },
  mpdec: (b) => stepMove(b.dataset.id, -15, true), mpinc: (b) => stepMove(b.dataset.id, 15, true),
  mpdel: (b) => { const P = S.pending; if (!P) return; P.moves = (P.moves || []).filter((a) => a.i !== b.dataset.id); if (!P.items.length && !P.moves.length && !(P.unknown || []).length) S.pending = null; renderPreview(); },
  medec: (b) => stepMove(b.dataset.id, -15, false), meinc: (b) => stepMove(b.dataset.id, 15, false),
  mvdel: (b) => { const id = b.dataset.id, a = movesOf(getDay(S.date)).find((x) => x.i === id); mutateDay(S.date, (d) => { d.act = movesOf(d).filter((x) => x.i !== id); }, a ? `Removed ${a.n.toLowerCase()}` : "Removed"); },
};
function stepMove(id, by, pending) {
  if (pending) { const P = S.pending; if (!P) return; P.moves = (P.moves || []).map((a) => (a.i === id ? { ...resize(a, Math.max(5, a.min + by)), guessed: false } : a)); renderPreview(); return; }
  mutateDay(S.date, (d) => { d.act = movesOf(d).map((a) => (a.i === id ? resize(a, Math.max(5, a.min + by)) : a)); });
}
