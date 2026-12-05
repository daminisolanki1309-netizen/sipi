// ---------- her workout videos: the moves in them, the week's balance, and the next mix ----------
// focus: g glutes, l squats & lunges (also glutes), c core & waist, u chest & arms. unit: r reps, s seconds.
const MOVES = [
  ["bridge", "Glute bridge", "g", "r", "pause 2 s at the top, then go single-leg"],
  ["sl_bridge", "Single-leg glute bridge (each side)", "g", "r", "put that foot on the sofa edge, or hold the top for 2 s"],
  ["wide_bridge", "Wide or frog glute bridge", "g", "r", "add a mini band above the knees and push them out"],
  ["bridge_pulse", "Bridge pulses or hold", "g", "s", "add a band above the knees, or do it single-leg"],
  ["donkey", "Donkey kick (each side)", "g", "r", "squeeze 1 s at the top; later add an ankle weight or band"],
  ["kickback", "Straight-leg kickback (each side)", "g", "r", "lower over 3 s; later add an ankle weight"],
  ["hydrant", "Fire hydrant (each side)", "g", "r", "hold 2 s at the top; later add a band above the knees"],
  ["glute_pulse", "Glute pulses (each side)", "g", "s", "squeeze harder at the top; later add an ankle weight"],
  ["rainbow", "Rainbow or leg arc (each side)", "g", "r", "keep the hips still; later add an ankle weight"],
  ["side_lying", "Side-lying leg raise (each side)", "g", "r", "toes pointing slightly down; later add an ankle weight"],
  ["clamshell", "Clamshell (each side)", "g", "r", "add a band above the knees"],
  ["sp_abd", "Side plank leg lift (each side)", "g", "r", "move from your knees to your feet"],
  ["crab", "Crab walk", "g", "s", "add a mini band around the knees"],
  ["squat_abd", "Squat hold with knee opens", "g", "r", "sit lower and add a band"],
  ["squat", "Squat", "l", "r", "take 3 s down with a pause at the bottom; then hold a water jug"],
  ["sumo", "Sumo squat", "l", "r", "pulse at the bottom; then hold a water jug or backpack"],
  ["pulse_squat", "Pulse squats", "l", "s", "go lower; then hold something heavy"],
  ["kneel_squat", "Kneeling squat", "l", "r", "squeeze 1 s at the top; then add a band"],
  ["lunge", "Lunge or lunge taps (each side)", "l", "r", "lower over 3 s; then hold water bottles"],
  ["curtsy", "Curtsy lunge (each side)", "l", "r", "lower over 3 s; then hold water bottles"],
  ["squat_jump", "Mini squat jumps", "l", "r", "land softly and add a few each time"],
  ["squat_hold", "Squat hold", "l", "s", "hold lower and longer"],
  ["hundred", "Pilates hundred", "c", "s", "legs lower, as long as your back stays flat"],
  ["toe_taps", "Toe taps", "c", "r", "straighten the legs a little more"],
  ["scissors", "Scissors or single-leg stretch", "c", "r", "go slower with the legs lower"],
  ["leg_lower", "Leg lowers", "c", "r", "lower only as far as your back stays down"],
  ["crisscross", "Criss-cross or bicycle", "c", "r", "slow down and pause at each twist"],
  ["deadbug", "Dead bug (each side)", "c", "r", "slower, with a long breath out; straighten the leg more"],
  ["plank", "Plank", "c", "s", "add 5 to 10 s each time"],
  ["side_plank", "Side plank (each side)", "c", "s", "move from your knees to your feet"],
  ["side_crunch", "Standing side crunch", "c", "r", ""],
  ["squat_bend", "Squat side bend", "c", "r", ""],
  ["push_away", "Push-away", "c", "r", ""],
  ["side_leg_raise", "Standing side leg raise (each side)", "c", "r", ""],
  ["skiers", "Skiers and floor touch", "c", "r", ""],
  ["side_punch", "Side punch", "c", "r", ""],
  ["curtsy_crunch", "Curtsy lunge to crunch (each side)", "c", "r", ""],
  ["squat_toe", "Squat to toe touch", "c", "r", ""],
  ["reach_over", "Reach over (each side)", "c", "r", ""],
  ["squat_side_crunch", "Squat to side crunch", "c", "r", ""],
  ["mountain_climber", "Mountain climbers", "c", "r", "go faster, or slower with a pause"],
  ["bird_dog", "Bird dog (each side)", "c", "r", "hold 3 s at full stretch"],
  ["superman", "Superman", "c", "r", "hold 3 s at the top"],
  ["high_knees", "High knees", "c", "s", "add 10 s"],
  ["jumping_jack", "Jumping jacks", "l", "r", "add 10 more"],
  ["burpee", "Burpees", "l", "r", "add 2 more"],
  ["pushup", "Push-up", "u", "r", "lower over 3 s"],
  ["knee_pushup", "Knee push-up", "u", "r", "lower over 3 s; later try full push-ups"],
  ["wall_pushup", "Wall push-up", "u", "r", "step your feet further back"],
  ["shoulder_taps", "Shoulder taps", "u", "r", "slower, hips still"],
  ["incline_pushup", "Incline push-up, hands on a bed or table", "u", "r", "use a lower surface"],
  ["prayer", "Prayer press (palms squeezing)", "u", "s", "squeeze harder and hold longer"],
  ["chest_fly", "Chest opener or fly arms", "u", "r", "hold water bottles"],
  ["arm_circles", "Arm circles", "u", "s", "hold water bottles"],
  ["dips", "Chair dips", "u", "r", "walk your feet further out"],
];
const MOVE = Object.fromEntries(MOVES.map(([id, n, f, u, h]) => [id, { id, n, f, u, h }]));
const MOVE_ALIAS = {
  bridge: "glute bridge|bridge|hip bridge|hip raise|hip lift", sl_bridge: "single leg bridge|single leg glute bridge|one leg bridge|single leg hip raise", wide_bridge: "frog bridge|wide bridge|frog pump|wide glute bridge",
  bridge_pulse: "bridge pulse|bridge hold|glute bridge pulse|glute bridge hold", donkey: "donkey kick|donkey", kickback: "kickback|kick back|glute kickback|straight leg kickback|leg kickback|kick",
  hydrant: "fire hydrant|hydrant", glute_pulse: "glute pulse|pulse", rainbow: "rainbow|leg arc", side_lying: "side lying leg raise|side leg lift|side lying abduction|side lying leg lift|lying abduction|side leg raise",
  clamshell: "clamshell|clam shell|clam", sp_abd: "side plank leg lift|side plank abduction|side plank leg raise|side plank kick", crab: "crab walk|band walk|lateral walk|monster walk|side walk",
  squat_abd: "squat abduction|squat hold knee open|squat knee open", squat: "squat|bodyweight squat|air squat|normal squat", sumo: "sumo squat|sumo|plie squat|plie", pulse_squat: "pulse squat|squat pulse|pulsing squat",
  kneel_squat: "kneeling squat|kneel squat", lunge: "lunge|reverse lunge|lunge tap|walking lunge|forward lunge|back lunge|split squat", curtsy: "curtsy lunge|curtsy|curtsey lunge|curtsey",
  squat_jump: "jump squat|squat jump|jumping squat", squat_hold: "wall sit|squat hold|chair pose", hundred: "hundred|pilates hundred", toe_taps: "toe tap", scissors: "scissor|flutter kick|single leg stretch",
  leg_lower: "leg lower|leg raise|lying leg raise|leg drop|leg lift|lying leg lift", crisscross: "bicycle|bicycle crunch|criss cross|crisscross", deadbug: "dead bug|deadbug", plank: "plank|forearm plank|high plank|elbow plank",
  side_plank: "side plank", side_crunch: "standing side crunch|side crunch|standing crunch", squat_bend: "squat side bend|side bend", push_away: "push away", side_leg_raise: "standing side leg raise|standing leg raise|standing abduction",
  skiers: "skier|skiers|floor touch", side_punch: "side punch|punch|punches", curtsy_crunch: "curtsy lunge to crunch|curtsy crunch", squat_toe: "squat to toe touch|toe touch", reach_over: "reach over|overhead reach",
  squat_side_crunch: "squat to side crunch", mountain_climber: "mountain climber|climber", bird_dog: "bird dog|birddog", superman: "superman", high_knees: "high knee|high knees", jumping_jack: "jumping jack|star jump",
  burpee: "burpee", pushup: "push up|pushup|full push up", knee_pushup: "knee push up|knee pushup|half push up|kneeling push up", incline_pushup: "incline push up|incline pushup|bed push up|table push up",
  wall_pushup: "wall push up|wall pushup", shoulder_taps: "shoulder tap", prayer: "prayer press|palm press|prayer squeeze|palm squeeze", chest_fly: "chest fly|chest opener|fly|butterfly arm", arm_circles: "arm circle",
  dips: "dip|chair dip|tricep dip|triceps dip",
};
// what she types for a move, made comparable: lower case, no plurals, no hyphens
const depl = (w) => (w.length > 3 && w.endsWith("es") && !w.endsWith("ses") ? w.slice(0, -2) : w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);
const mvNorm = (t) => String(t || "").toLowerCase().replace(/[^a-z\s]/g, " ").split(/\s+/).filter(Boolean).map(depl).join(" ");
function moveNames() {
  const list = [];
  for (const [id, al] of Object.entries(MOVE_ALIAS)) for (const a of al.split("|")) list.push([mvNorm(a), id]);
  for (const m of MOVES) list.push([mvNorm(m[1].replace(/\(.*?\)/g, "")), m[0]]);
  for (const m of S.lib.moves || []) list.push([mvNorm(m.n), m.id]);
  return list.sort((x, y) => y[0].length - x[0].length);
}
function matchMove(name) {
  const t = mvNorm(name); if (!t) return null;
  const list = moveNames();
  for (const [a, id] of list) if (a === t) return id;
  let best = null, bd = 9; // a typo of a whole name: "donky kick", "fire hydrnt", "squads"
  for (const [a, id] of list) { if (a.length < 5 || Math.abs(a.length - t.length) > 2) continue; const d = editDist(t, a); if (d < bd) { bd = d; best = id; } }
  if (best && bd <= (t.length >= 10 ? 2 : 1)) return best;
  for (const [a, id] of list) if ((" " + t + " ").includes(" " + a + " ")) return id; // the longest name inside what she typed
  // last try: fix each misspelt word ("donky kik" → "donkey kick"), then match again
  const vocab = new Set(list.flatMap(([a]) => a.split(" ")).filter((w) => w.length >= 3));
  let changed = false;
  const fixed = t.split(" ").map((w) => {
    if (w.length < 3 || vocab.has(w)) return w;
    let best = w, bd = 9; for (const v of vocab) { const d = editDist(w, v); if (d < bd) { bd = d; best = v; } }
    if (bd <= (w.length >= 7 ? 2 : 1)) { changed = true; return best; }
    return w;
  }).join(" ");
  return changed ? matchMove(fixed) : null;
}
const vNorm = (t) => String(t || "").toLowerCase().replace(/(\d+)/g, " n$1 ").replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean).map(depl).join(" ");
const VSKIP = new Set(["exercise", "minute", "workout", "challenge", "follow", "along", "only", "your", "with", "best", "and", "the", "to"]);
function matchVideo(raw) {
  const t = " " + vNorm(raw) + " "; let best = null, bs = 0, extra = 99, tie = false;
  for (const [id, title] of VIDEOS) {
    const words = vNorm(title).split(" ").filter((w) => (w.length >= 4 || /^n\d/.test(w)) && !VSKIP.has(w));
    const sc = words.filter((w) => t.includes(" " + w + " ")).length, ex = words.length - sc;
    if (sc > bs || (sc === bs && sc && ex < extra)) { tie = false; bs = sc; best = id; extra = ex; } else if (sc === bs && sc && ex === extra) tie = true;
  }
  return { id: bs ? best : null, score: bs, tie };
}
const VIDWORD = /\b(video|videos|workout|routine|challenge|session|class|follow along)\b/;
// one piece of what she typed: the name, sets, and reps or seconds
function parseChunk(raw) {
  let c = " " + String(raw || "").toLowerCase() + " ", n = null, r = null, secs = false, m;
  if ((m = c.match(/(\d+)\s*(?:x|×|\*)\s*(\d+)/))) { n = +m[1]; r = +m[2]; if (n > 6 && r <= 6) [n, r] = [r, n]; c = c.replace(m[0], " "); } // 3x15, or 15x3 for the same
  else if ((m = c.match(/(\d+)\s*(?:sets?|rounds?)\s*(?:of\s*)?(\d+)/))) { n = +m[1]; r = +m[2]; c = c.replace(m[0], " "); }
  if ((m = c.match(/(\d+(?:\.\d+)?)\s*(?:min|mins|minute|minutes)\b/))) { r = Math.round(+m[1] * 60); secs = true; c = c.replace(m[0], " "); }
  else if ((m = c.match(/(\d+)\s*(?:s|sec|secs|second|seconds)\b/))) { r = +m[1]; secs = true; c = c.replace(m[0], " "); }
  if ((m = c.match(/(\d+)\s*(?:sets?|rounds?)\b/))) { n = +m[1]; c = c.replace(m[0], " "); }
  if ((m = c.match(/(\d+)\s*(?:reps?|times)\b/))) { r = +m[1]; c = c.replace(m[0], " "); }
  if (r == null && (m = c.match(/\b(\d+)\b/))) { r = +m[1]; c = c.replace(m[0], " "); }
  if (n == null && (m = c.match(/\s(?:x|×)\s*(\d+)\b/))) { n = +m[1]; c = c.replace(m[0], " "); } // "lunges 12 each leg x3": 3 sets
  const name = c.replace(/\b(?:on\s+)?(?:each|per|both|every|a)\s+(?:side|sides|leg|legs|arm|arms)\b/g, " ")
    .replace(/\b(each|of|the|did|done|i|a|an|some|with|my|for|about|around|reps?|sets?|rounds?|times|today|yesterday|also|x|×)\b/g, " ").replace(/[^a-z\s'-]/g, " ").replace(/\s+/g, " ").trim();
  return { name, n, r, secs };
}
const SPLIT = /,|;|\n|\band\b|\+|&|\bthen\b/;
// what to filter the move list by while she types: the name in the last piece
const lastName = (text) => { const parts = String(text || "").split(SPLIT); return parseChunk(parts[parts.length - 1] || "").name; };
// "20 squats, 3x15 glute bridges, plank 45 sec, the booty shelf video": moves, sets and reps or seconds
function parseMoves(text) {
  const out = { moves: [], vids: [], made: [], unsure: [] };
  for (const raw of String(text || "").split(SPLIT).map((x) => x.trim()).filter(Boolean)) {
    const { name, n, r, secs } = parseChunk(raw);
    if (!name || !/[a-z]{3}/.test(name)) continue;
    const id = matchMove(name), v = matchVideo(raw), vw = VIDWORD.test(raw.toLowerCase());
    if (v.id && !v.tie && ((vw && v.score >= 1) || (!id && v.score >= 2) || v.score >= 3)) { out.vids.push(v.id); continue; }
    if (!id && (vw || (v.tie && v.score >= 2))) { out.unsure.push(raw); out.vidq = true; continue; } // "the glute video", "bubble butt": which one? she picks it from the list
    if (id) out.moves.push({ id, n: n || 1, r, secs });
    else if (name.replace(/[^a-z]/g, "").length >= 4) out.made.push({ name, n: n || 1, r, secs });
    else out.unsure.push(raw);
  }
  return out;
}
// a move Sipi doesn't know yet becomes one of hers, filed under the body part its name suggests
function guessFocus(name) {
  if (/glute|butt|booty|hip|kick|bridge|thrust|abduct|hydrant|donkey|clam/.test(name)) return "g";
  if (/\babs?\b|crunch|plank|core|twist|oblique|sit ?up|waist|belly|hollow|v up|tuck|namaskar|yoga|stretch/.test(name)) return "c";
  if (/push|chest|arm|tricep|bicep|shoulder|press|fly|row|back|pull/.test(name)) return "u";
  return "l"; // squats, lunges, calves, walks, skipping, dance: the legs group
}
// her 14 videos; [move, second] pairs come from each video's chapter list
const VIDEOS = [
  ["G16eeqO2U7g", "Pilates flat stomach (Lilly Sabri)", 6, "c", []],
  ["zIXZE2Tjv7E", "Lift and firm your chest, pilates", 11, "u", []],
  ["NhwSYpQkC4w", "14 exercises bubble butt", 15, "g", [["bridge", 450], ["wide_bridge", 580]]],
  ["Uwt4gTUp26g", "Booty shelf, upper glutes", 12, "gl", [["hydrant", 39], ["pulse_squat", 159], ["donkey", 303], ["squat", 499]]],
  ["SoXhopYoZCM", "Round butt challenge", 13, "gl", [["sp_abd", 12], ["wide_bridge", 152], ["lunge", 276], ["squat", 291]]],
  ["bxUB6WNcSEU", "Love handles and lower belly, standing", 10, "c", [["side_crunch", 31], ["squat_bend", 114], ["push_away", 154], ["side_leg_raise", 195], ["skiers", 276], ["side_punch", 317], ["curtsy_crunch", 358], ["squat_toe", 439], ["reach_over", 478], ["squat_side_crunch", 557]]],
  ["ip_r30nx07Y", "Perfect bubble butt, floor only", 10, "g", []],
  ["M8ADNXnMUxQ", "Bake the cake, floor only", 12, "g", [["glute_pulse", 300], ["kickback", 444], ["donkey", 511]]],
  ["bDSWQO4IRzs", "Booty lift, size and curves", 15, "gl", [["bridge", 318], ["sumo", 503]]],
  ["fsU9dpMh-N0", "Thin waist, flat stomach", 10, "c", []],
  ["CUU1PuybIoY", "Instant booty pump, floor only", 12, "g", [["hydrant", 147], ["sp_abd", 276]]],
  ["5uIMJ4hFfWQ", "10-minute bubble butt, follow along", 13, "gl", [["bridge", 587]]],
  ["i3UXUY8jVR0", "2-week booty challenge, 5 supersets", 11, "gl", []],
  ["yV7fDgNlYKM", "10 best moves to grow your booty", 12, "gl", [["bridge", 0], ["donkey", 71], ["hydrant", 71], ["kneel_squat", 151], ["sl_bridge", 236], ["kickback", 310], ["side_lying", 392], ["crab", 480], ["pulse_squat", 541], ["squat_abd", 604], ["squat_jump", 650]]],
];
const VID = Object.fromEntries(VIDEOS.map(([id, t, min, f, at]) => [id, { id, t, min, f, at }]));
const FOCUS = { g: "Glutes", l: "Squats and lunges", c: "Core and waist", u: "Chest and arms" };
const WEEK_GOAL = { g: 3, u: 2, c: 2 };
const CHEST_VIDEO = "zIXZE2Tjv7E";
const ytLink = (id, sec) => `https://youtu.be/${id}${sec ? `?t=${sec}` : ""}`;
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const dayWord = (d) => (d === todayISO() ? "today" : d === addDays(todayISO(), -1) ? "yesterday" : fmtD(d));
function moveOf(id) { return MOVE[id] || (S.lib.moves || []).find((m) => m.id === id) || null; }
function moveVideo(id) { for (const [vid, t, , , at] of VIDEOS) { const a = at.find((x) => x[0] === id); if (a) return { id: vid, t, sec: a[1] }; } return null; }
const eachSide = (m) => /each side/.test(m.n);
const unitWord = (m) => (m.u === "s" ? "s" : "reps");

function woFocus(wo) {
  const f = new Set(); if (!wo) return f;
  for (const v of wo.v || []) for (const c of (VID[v] || { f: "" }).f) f.add(c === "l" ? "g" : c);
  for (const id of Object.keys(wo.m || {})) { const m = moveOf(id); if (m) f.add(m.f === "l" ? "g" : m.f); }
  if (wo.s === "A" || wo.s === "B") ["g", "u", "c"].forEach((c) => f.add(c));
  return f;
}
function weekBalance(today) {
  const b = { g: 0, u: 0, c: 0 };
  for (let i = 0; i < 7; i++) { const f = woFocus((S.days[addDays(today, -i)] || {}).wo); for (const k of Object.keys(b)) if (f.has(k)) b[k]++; }
  return b;
}
// the last time a move was logged, before a date
function lastMove(id, before) {
  const hit = sessions().filter((d) => d.d < before && d.wo.m && d.wo.m[id]).pop();
  return hit ? { d: hit.d, ...hit.wo.m[id] } : null;
}
// a little more than last time: 2 more reps or 5 more seconds, then a set, then a harder version
function moveTarget(id, before) {
  const m = moveOf(id); if (!m) return { n: 2, r: null, txt: "" };
  const last = lastMove(id, before), s = m.u === "s", side = eachSide(m) ? " each side" : "";
  if (!last) return { n: 2, r: null, txt: `2 sets of ${s ? "30 to 45 s" : "12 to 15"}${side}` };
  const n = Math.max(1, last.n || 1);
  if (last.r == null) return { n, r: null, txt: `${n} set${n > 1 ? "s" : ""} like last time; count ${s ? "the seconds" : "your reps"} so Sipi can nudge you up` };
  const big = s ? last.r >= 60 : last.r >= 20, was = `${n} × ${last.r}${s ? " s" : ""}`;
  if (big && n >= 3 && m.h) return { n, r: last.r, txt: `Time for harder: ${m.h} (last time ${was})` };
  if (big) return { n: Math.min(n + 1, 3), r: last.r, txt: `${Math.min(n + 1, 3)} × ${last.r}${s ? " s" : ""}${side} (last time ${was})` };
  const r = last.r + (s ? 5 : 2);
  return { n, r, txt: `${n} × ${r}${s ? " s" : ""}${side} (last time ${was})` };
}
const MIX_GROUPS = [["bridge", "sl_bridge", "wide_bridge"], ["donkey", "kickback"], ["hydrant", "side_lying", "sp_abd", "clamshell", "crab"], ["squat", "sumo", "kneel_squat", "lunge", "curtsy", "pulse_squat"]];
function leastRecent(ids, base) {
  let best = null;
  for (const id of ids) {
    const last = lastMove(id, base);
    const score = (last ? daysBetween(last.d, base) : 900) + (moveVideo(id) ? 0.5 : 0) - ids.indexOf(id) * 0.01;
    if (!best || score > best.s) best = { id, s: score };
  }
  return best.id;
}
// the next workout, picked from her videos: glutes most days, chest and core twice a week
function nextMix(base) {
  const bal = weekBalance(addDays(base, -1));
  const g1 = woFocus((S.days[addDays(base, -1)] || {}).wo).has("g"), g2 = woFocus((S.days[addDays(base, -2)] || {}).wo).has("g");
  const rest = g1 && g2, moves = [];
  if (!rest) for (const grp of MIX_GROUPS) moves.push(leastRecent(grp, base));
  const chest = bal.u < WEEK_GOAL.u || rest, core = bal.c < WEEK_GOAL.c || rest;
  if (chest) moves.push(leastRecent(["knee_pushup", "incline_pushup"], base));
  if (core) moves.push(leastRecent(["deadbug", "plank"], base), "side_plank");
  return { base, rest, chest, moves, bal };
}

function mixCard(ns) {
  const base = ns.doneToday ? addDays(todayISO(), 1) : todayISO(), X = nextMix(base);
  const mins = X.moves.length * 3 + (X.chest ? VID[CHEST_VIDEO].min : 0);
  const li = X.moves.map((id) => {
    const m = moveOf(id), t = moveTarget(id, base), v = moveVideo(id);
    return `<li><b>${esc(m.n.replace(/ \(each side\)/, ""))}</b><span class="hint">${esc(t.txt)}</span>${v ? `<a class="play" href="${ytLink(v.id, v.sec)}" target="_blank" rel="noopener">▶ ${esc(v.t)} at ${mmss(v.sec)}</a>` : ""}</li>`;
  });
  if (X.chest) li.push(`<li><b>Chest video</b><span class="hint">Lifts the chest muscle under the bust · ${VID[CHEST_VIDEO].min} min</span><a class="play" href="${ytLink(CHEST_VIDEO)}" target="_blank" rel="noopener">▶ ${esc(VID[CHEST_VIDEO].t)}</a></li>`);
  return `<div class="card mixc"><h3>${ns.doneToday ? "Your next workout" : "Today's mix"}</h3><p class="sub" style="margin-top:4px">${X.rest ? "Your glutes worked two days running, so this one is chest and core while they recover." : "Picked from your videos: the moves you've done least lately, a little harder than last time."} About ${mins} minutes.</p>
    <ol class="mix">${li.join("")}</ol>
    <div class="scanacts"><button type="button" class="btn" data-act="vwmix" data-d="${base > todayISO() ? todayISO() : base}">I did this mix, log it</button></div></div>`;
}
function balanceCard(bal) {
  const row = (k, lab) => `<div class="balr"><span class="bn">${lab}</span><span class="pips" aria-hidden="true">${Array.from({ length: WEEK_GOAL[k] }, (_, i) => `<i class="${i < bal[k] ? "on" : ""}"></i>`).join("")}</span><span class="hint">${bal[k] >= WEEK_GOAL[k] ? `${bal[k]} days, done ✓` : `${bal[k]} of ${WEEK_GOAL[k]} days`}</span></div>`;
  return `<div class="card"><h3>Last 7 days</h3><div class="bal">${row("g", "Glutes")}${row("u", "Chest")}${row("c", "Core")}</div>
    <p class="sub" style="margin-top:8px">Glutes 3 days a week grows them. Chest twice a week lifts the bust. Core twice a week firms the waist; the belly itself slims with the food plan, not with extra crunches.</p></div>`;
}
const wDraft = () => S.vw || (S.vw = { d: S.date < todayISO() ? S.date : todayISO(), v: [], m: {} });
function vwChips() {
  const W = wDraft(), q = mvNorm(lastName(S.vwq));
  const mine = (S.lib.moves || []).map((m) => m.id);
  const groups = [["g", "Glutes"], ["l", "Squats and lunges"], ["c", "Core and waist"], ["u", "Chest and arms"]];
  const chip = (id) => { const m = moveOf(id); return `<button type="button" class="tog chip2" data-act="vwmove" data-id="${esc(id)}" aria-pressed="${!!W.m[id]}">${esc(m.n.replace(/ \(each side\)/, ""))}</button>`; };
  const match = (id) => { const m = moveOf(id); return !q || mvNorm(m.n).includes(q) || (MOVE_ALIAS[id] || "").split("|").some((a) => mvNorm(a).includes(q)); };
  let h = "";
  if (mine.filter(match).length) h += `<p class="hint gh">Your own moves</p><div class="chips2">${mine.filter(match).map(chip).join("")}</div>`;
  const open = S.vwOpen || (S.vwOpen = {});
  for (const [f, lab] of groups) {
    const ids = MOVES.filter((x) => x[2] === f).map((x) => x[0]).filter(match); if (!ids.length) continue;
    const on = ids.filter((id) => W.m[id]).length;
    h += `<details class="mvg" data-g="${f}"${q || open[f] ? " open" : ""}><summary>${lab}<span class="hint">${on ? `${on} picked` : `${ids.length} moves`}</span></summary><div class="chips2">${ids.map(chip).join("")}</div></details>`;
  }
  if (h) return h;
  const v = matchVideo(lastName(S.vwq));
  return v.score >= 2 || VIDWORD.test(String(S.vwq || "").toLowerCase()) ? `<p class="hint">That sounds like one of your videos. Pick it under “Did a whole video?” below.</p>` : `<p class="hint">No move called “${esc(q)}” yet. Tap Add and Sipi keeps it as one of your moves.</p>`;
}
function loggerCard() {
  const W = wDraft(), today = todayISO(), yday = addDays(today, -1);
  const picked = Object.keys(W.m).filter((id) => moveOf(id));
  const rows = picked.map((id) => {
    const m = moveOf(id), x = W.m[id], last = lastMove(id, W.d), v = moveVideo(id);
    return `<div class="mrow"><div class="mn"><b>${esc(m.n)}</b><small>${esc(FOCUS[m.f] || "")}${last ? ` · last: ${last.r == null ? `${last.n} set${last.n > 1 ? "s" : ""}` : `${last.n} × ${last.r}${m.u === "s" ? " s" : ""}`} on ${esc(short(last.d))}` : ""}${v ? ` · <a href="${ytLink(v.id, v.sec)}" target="_blank" rel="noopener">▶ video</a>` : ""}</small></div>
      <div class="mctl"><button type="button" class="btn sm ic" data-act="vwsets" data-id="${esc(id)}" data-dir="-1" aria-label="One set less">−</button><span class="sn">${x.n} set${x.n > 1 ? "s" : ""}</span><button type="button" class="btn sm ic" data-act="vwsets" data-id="${esc(id)}" data-dir="1" aria-label="One set more">+</button>
      <input class="rin" inputmode="numeric" autocomplete="off" data-vr="${esc(id)}" aria-label="${esc(m.n)}: ${m.u === "s" ? "seconds" : "reps"} per set" placeholder="${m.u === "s" ? "sec" : "reps"}" value="${x.r ?? ""}">
      <button type="button" class="btn sm ghost" data-act="vwmove" data-id="${esc(id)}" aria-label="Remove ${esc(m.n)}">✕</button></div></div>`;
  }).join("");
  const vids = VIDEOS.map(([id, t, min]) => `<div class="vrow"><button type="button" class="tog" data-act="vwvid" data-id="${id}" aria-pressed="${W.v.includes(id)}">${esc(t)} · ${min} min</button><a class="play" href="${ytLink(id)}" target="_blank" rel="noopener" aria-label="Open ${esc(t)} on YouTube">▶</a></div>`).join("");
  const n = picked.length + W.v.length, sets = picked.reduce((a, id) => a + (W.m[id].n || 1), 0);
  const has = (S.days[W.d] || {}).wo;
  return `<div class="card" id="vwcard"><h3>${W.edit ? `Edit ${esc(dayWord(W.d))}'s workout` : "Log a workout"}</h3>
    <div class="seg2" role="group" aria-label="Which day"><span class="hint">Which day? Forgot to log? Pick the day you trained.</span>
      <button type="button" class="tog" data-act="vwday" data-d="${today}" aria-pressed="${W.d === today}">Today</button><button type="button" class="tog" data-act="vwday" data-d="${yday}" aria-pressed="${W.d === yday}">Yesterday</button>
      <label class="tog datepk${W.d < yday ? " on" : ""}" aria-pressed="${W.d < yday}"><span>${W.d < yday ? esc(fmtD(W.d)) : "Earlier…"}</span><input type="date" id="vwDate" max="${today}" value="${W.d}" aria-label="Pick the day you trained"></label></div>
    <div class="qrow" style="margin-top:12px"><input id="vwText" autocomplete="off" enterkeyhint="done" aria-label="What did you do?" placeholder="20 squats, 3x15 bridges, plank 45 sec" value="${esc(S.vwq || "")}"><button type="button" class="btn pri" data-act="vwparse">Add</button></div>
    ${has && !W.edit ? `<p class="hint" style="margin-top:8px">${esc(dayWord(W.d)).replace(/^./, (c) => c.toUpperCase())} already has a workout; what you add here joins it.</p>` : ""}
    ${picked.length ? `<p class="ohead" style="margin-top:14px">Moves you did <span class="hint">(${picked.length})</span></p>` : ""}
    ${rows || '<p class="hint">Type it the way you\'d say it, or tap moves below. Sets and reps are optional, but they let Sipi nudge you up next time.</p>'}
    <div id="vwChips" style="margin-top:10px">${vwChips()}</div>
    <details class="vlist"${W.v.length || S.vwVid ? " open" : ""}><summary>Did a whole video? ${W.v.length ? `<span class="hint">(${W.v.length})</span>` : ""}</summary><div class="vids">${vids}</div></details>
    <div class="scanacts" style="margin-top:14px"><button type="button" class="btn pri" data-act="vwsave" ${n ? "" : "disabled"}>Save ${n ? `${picked.length ? `${picked.length} move${picked.length > 1 ? "s" : ""}${sets > picked.length ? ` (${sets} sets)` : ""}` : ""}${picked.length && W.v.length ? " and " : ""}${W.v.length ? `${W.v.length} video${W.v.length > 1 ? "s" : ""}` : ""} ` : ""}for ${esc(dayWord(W.d))}</button>${n || W.edit ? `<button type="button" class="btn ghost" data-act="vwclear">${W.edit ? "Cancel" : "Clear"}</button>` : ""}</div></div>`;
}
function woSummary(wo) {
  if (wo.s === "A" || wo.s === "B") { const sets = Object.values(wo.x || {}).reduce((a, r) => a + r.filter((s) => num(s.r)).length, 0); return `Sipi's session ${wo.s}${wo.quick ? " (short)" : ""}${sets ? `, ${sets} set${sets > 1 ? "s" : ""}` : ""}`; }
  const ms = Object.keys(wo.m || {}).map(moveOf).filter(Boolean), vs = (wo.v || []).map((v) => VID[v]).filter(Boolean);
  const sets = Object.values(wo.m || {}).reduce((a, x) => a + (x.n || 1), 0);
  return [vs.map((v) => v.t).join(", "), ms.length ? `${ms.length} move${ms.length > 1 ? "s" : ""}, ${sets} set${sets > 1 ? "s" : ""}: ${ms.slice(0, 4).map((m) => m.n.replace(/ \(each side\)/, "").toLowerCase()).join(", ")}${ms.length > 4 ? "…" : ""}` : ""].filter(Boolean).join(" · ");
}
function historyCard() {
  const hist = sessions().filter((d) => d.d <= todayISO()).slice(-10).reverse();
  return `<div class="card" style="margin-top:16px"><h3>Recent workouts</h3>${hist.length ? hist.map((d) => `<div class="wrow2"><div><b>${esc(dayWord(d.d).replace(/^./, (c) => c.toUpperCase()))}</b><small>${esc(woSummary(d.wo))}</small></div><div class="acts2"><button type="button" class="btn sm ghost" data-act="vwedit" data-d="${d.d}">Edit</button><button type="button" class="btn sm ghost" data-act="vwdel" data-d="${d.d}">Remove</button></div></div>`).join("") : '<p class="empty">No workouts yet. Log one above, even from yesterday.</p>'}</div>`;
}
function persistVw() { lsSet("sipi-vw", S.vw); }
const VW_ACT = {
  vwparse: () => {
    const inp = $("#vwText"), text = (inp && inp.value || "").trim(); if (!text) { if (inp) inp.focus(); return; }
    const W = wDraft(), P = parseMoves(text);
    for (const x of P.made) {
      const name = x.name.replace(/\b\w/, (c) => c.toUpperCase()).slice(0, 60);
      let mv = (S.lib.moves || []).find((m) => mvNorm(m.n) === mvNorm(name));
      if (!mv) { mv = { id: "mv_" + uid(), n: name, f: guessFocus(x.name), u: x.secs ? "s" : "r", h: "" }; S.lib.moves = [...(S.lib.moves || []), mv]; }
      P.moves.push({ id: mv.id, n: x.n, r: x.r });
    }
    if (P.made.length) saveLib();
    for (const x of P.moves) { const o = W.m[x.id]; W.m[x.id] = o && o.r === x.r ? { n: (o.n || 1) + (x.n || 1), r: o.r } : { n: x.n || 1, r: x.r == null ? null : x.r }; }
    for (const v of P.vids) if (!W.v.includes(v)) W.v.push(v);
    S.vwq = P.unsure.join(", "); S.vwVid = !!P.vidq; persistVw(); renderTrain();
    const bits = [P.moves.length ? `${P.moves.length} move${P.moves.length > 1 ? "s" : ""}` : "", P.vids.length ? `${P.vids.length} video${P.vids.length > 1 ? "s" : ""}` : ""].filter(Boolean).join(" and ");
    toast(bits ? `Added ${bits}${P.made.length ? ` (${P.made.length} new, kept as yours)` : ""}.${P.unsure.length ? " Not sure about what's left in the box: pick it below." : " Check and save."}` : P.unsure.length ? "Which one? Pick it from the list below." : "Couldn't find a move in that. Try “20 squats, plank 45 sec”.");
  },
  vwday: (b) => { wDraft().d = b.dataset.d; persistVw(); renderTrain(); },
  vwvid: (b) => { const W = wDraft(), id = b.dataset.id; W.v = W.v.includes(id) ? W.v.filter((x) => x !== id) : [...W.v, id]; persistVw(); renderTrain(); },
  vwmove: (b) => {
    const W = wDraft(), id = b.dataset.id, parts = String(S.vwq || "").split(SPLIT);
    const last = b.closest("#vwChips") ? parseChunk(parts[parts.length - 1] || "") : { name: "" };
    if (last.name) { // she was typing this move's name: it goes in with any numbers she typed, and leaves the box
      const had = W.m[id], t = moveTarget(id, W.d);
      W.m[id] = { n: last.n || (had ? had.n : lastMove(id, W.d) ? t.n : 1), r: last.r != null ? last.r : had ? had.r : null };
      parts.pop(); S.vwq = parts.map((x) => x.trim()).filter(Boolean).join(", ");
    } else if (W.m[id]) delete W.m[id];
    else { const t = moveTarget(id, W.d); W.m[id] = { n: lastMove(id, W.d) ? t.n : 1, r: null }; }
    persistVw(); renderTrain();
  },
  vwsets: (b) => { const W = wDraft(), x = W.m[b.dataset.id]; if (!x) return; x.n = Math.max(1, Math.min(10, (x.n || 1) + +b.dataset.dir)); persistVw(); renderTrain(); },
  vwmix: (b) => {
    const base = b.dataset.d, X = nextMix(base), m = {};
    for (const id of X.moves) { const t = moveTarget(id, base); m[id] = { n: t.n, r: t.r }; }
    S.vw = { d: base, v: X.chest ? [CHEST_VIDEO] : [], m }; persistVw(); renderTrain();
    const c = $("#vwcard"); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" });
  },
  vwclear: () => { S.vw = null; S.vwq = ""; persistVw(); renderTrain(); },
  vwedit: (b) => {
    const wo = (S.days[b.dataset.d] || {}).wo; if (!wo) return;
    S.vw = { d: b.dataset.d, v: [...(wo.v || [])], m: JSON.parse(JSON.stringify(wo.m || {})), edit: true }; persistVw(); renderTrain();
    const c = $("#vwcard"); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" });
  },
  vwdel: (b) => { const d = b.dataset.d; mutateDay(d, (day) => { delete day.wo; }, `Removed ${dayWord(d)}'s workout`); },
  vwsave: () => {
    const W = S.vw; if (!W) return;
    const m = {};
    for (const [id, x] of Object.entries(W.m)) if (moveOf(id)) m[id] = { n: Math.max(1, x.n || 1), r: x.r == null || x.r === "" || !(num(x.r) > 0) ? null : num(x.r) };
    if (!W.v.length && !Object.keys(m).length) { toast("Pick a move or a video first"); return; }
    const d = W.d > todayISO() ? todayISO() : W.d;
    mutateDay(d, (day) => {
      const old = day.wo || null;
      const v = W.edit ? W.v : [...new Set([...((old && old.v) || []), ...W.v])];
      const mm = W.edit ? m : { ...((old && old.m) || {}), ...m };
      day.wo = { ...(old || {}), s: old && old.s ? old.s : "V", v, m: mm };
    }, `Saved ${dayWord(d)}'s workout`);
    S.vw = null; S.vwq = ""; persistVw();
    if (d === S.date) react(0, "train");
    renderTrain(); window.scrollTo(0, 0);
  },
};
