// ---------- her cycle: periods and cycle lengths from the days she marks, today's phase, and a line to make her smile ----------
// Phases are estimates from her own dates: ovulation about 14 days before the next period (the luteal phase is the steadier half).
// Lines are Sipi's own, a different one each time she opens the app (tap for another).
const CYC_LINES = {
  menstrual: [
    "Hot water bag, softest pyjamas, zero apologies.",
    "Your body is doing its monthly renovation. Some noise is expected.",
    "Today, drinking water and lying down counts as a productive day.",
    "Cramps aren't a test of strength. You're strong anyway.",
    "Cancel the plan, keep the blanket. That's self-care with paperwork.",
    "Moti would bring you a hot water bag, but she's a very small shell. She's cheering instead.",
    "Rest isn't lazy. It's this week's plan.",
    "Chai, a heating pad and nobody asking why you're grumpy. Ideal.",
    "If anyone says “it's just a period”, they can borrow the cramps for an hour.",
    "You're allowed to feel everything today, all at once.",
    "Dark chocolate is iron with benefits. Chana is iron with fewer benefits but more iron.",
    "The world can wait an hour. You've got a hot water bag to hold.",
  ],
  follicular: [
    "Energy's coming back. Somewhere, a to-do list just got nervous.",
    "Main character week is loading.",
    "Your skin, your mood and your squats are on the same team this week.",
    "This is “reorganise the whole cupboard at 10 pm” energy. Use it well.",
    "Lighter, brighter, a little bolder. That's you this week.",
    "A good week to add a rep. Your glutes won't complain. Much.",
    "That fresh-start feeling? Your hormones are quietly cheering.",
    "Plans you postponed last week suddenly sound fun again. Funny how that works.",
    "Moti says you're glowing. She's biased, but she's right.",
    "New week, new energy, same lovely you.",
  ],
  ovulation: [
    "Peak glow. Even Moti is squinting.",
    "Often your strongest days of the month. Your glutes have been informed.",
    "Feeling chatty and bold? Both are features, not bugs.",
    "If you feel a little unstoppable today, your hormones agree.",
    "Confidence high, skin behaving. Take the selfie.",
    "Good day for the hard set. Or the hard conversation. Or both.",
    "You might like everyone a little more today. Enjoy it while it lasts.",
    "Main character, mid-season finale.",
  ],
  luteal: [
    "Hungry for no reason? There is a reason, and its name is progesterone.",
    "The scale may say hello with an extra kilo this week. It's water. Wave back.",
    "Crying at an advert is a normal part of this week's programme.",
    "Cravings are information, not a crime.",
    "Snack plan: something with protein, something with joy.",
    "Be extra kind to yourself this week. Your body is working overtime.",
    "If everyone seems annoying today, it might be them. It might be the luteal phase. Probably both.",
    "Bloating isn't weight. It's weather. It passes.",
    "You're not “too much”. You're just in week three.",
    "Comfort food is allowed. So is a little walk after, if you feel like it.",
    "Puffy and tired is your body getting ready, not you failing.",
    "Moti packed you a snack: roasted chana and a hug.",
  ],
  late: [
    "Your cycle didn't get the memo. Stress, sleep and travel can move it a few days.",
    "Running late, like the rest of us.",
    "Waiting for your period is its own special kind of suspense. Hang in there.",
    "Bodies aren't calendars. A few days either way is normal.",
  ],
  none: [
    "Tap Period day when it starts and I'll keep track, so you don't have to.",
    "No dates yet. I'll learn your rhythm as you go.",
    "Your cycle, your rules. I'm just here to take notes.",
  ],
};
const CYC_TIP = {
  menstrual: "Move gently if you feel like it. Chana, rajma, palak and soya with a squeeze of lemon help top up iron.",
  follicular: "Energy usually rises now: a good week to add a rep or a little weight to your glute work.",
  ovulation: "Often your strongest days: push the glute sets if you feel good.",
  luteal: "Hunger can rise a little and the scale often holds water before your period. Sipi counts weigh-ins near your period for less.",
  late: "Stress, sleep, travel and big changes in food or training can shift a period. If it's often irregular or more than a week or two late, a doctor can check.",
  gap: "Has your period come? Mark Period day on the days it does, so your dates stay right.",
};
const CYC_NAME = { menstrual: "period", follicular: "follicular phase", ovulation: "around ovulation", luteal: "luteal phase", late: "period due", gap: "" };

// her periods: runs of marked days (a single unmarked day inside one doesn't split it)
function periods() {
  const ds = Object.values(S.days || {}).filter((d) => d && d.per).map((d) => d.d).sort();
  const out = [];
  for (const d of ds) {
    const last = out[out.length - 1];
    if (last && daysBetween(last.end, d) <= 2) last.end = d; else out.push({ start: d, end: d });
  }
  out.forEach((p, i) => { p.days = daysBetween(p.start, p.end) + 1; if (out[i + 1]) p.cycle = daysBetween(p.start, out[i + 1].start); });
  return out;
}
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };
function cycleStats(ps = periods()) {
  const cyc = ps.filter((p) => p.cycle && p.cycle >= 18 && p.cycle <= 60).slice(-6).map((p) => p.cycle);
  const lens = ps.slice(-6).map((p) => p.days).filter((n) => n >= 1 && n <= 10);
  return { n: cyc.length, len: cyc.length ? Math.round(median(cyc)) : null, plen: lens.length ? Math.round(median(lens)) : null, ps };
}
// where she is on a date: cycle day, phase, next period
function cycleOn(date) {
  const st = cycleStats(); const ps = st.ps.filter((p) => p.start <= date);
  if (!ps.length) return null;
  const last = ps[ps.length - 1], len = st.len || 28, day = daysBetween(last.start, date) + 1, ov = len - 14;
  const next = addDays(last.start, len);
  let ph;
  if (date <= last.end || (S.days[date] && S.days[date].per)) ph = "menstrual";
  else if (day < ov - 2) ph = "follicular";
  else if (day <= ov + 1) ph = "ovulation";
  else if (day <= len) ph = "luteal";
  else if (day <= len + 10) ph = "late";
  else ph = "gap";
  return { day, ph, len, guessLen: !st.len, next, inDays: daysBetween(date, next), last, st };
}
// one line per open (or per tap), never the same one twice running
const cycPick = {};
function cycLine(ph) {
  const key = ph === "gap" ? "late" : ph || "none", list = CYC_LINES[key];
  if (cycPick[key] == null) { const prev = lsGet("sipi-cq-" + key); let i = Math.floor(Math.random() * list.length); if (list.length > 1 && i === prev) i = (i + 1) % list.length; cycPick[key] = i; lsSet("sipi-cq-" + key, i); }
  return list[cycPick[key] % list.length];
}
const nextWords = (c) => (c.ph === "late" ? `expected ${fmtD(c.next, { day: "numeric", month: "short" })}` : c.inDays === 0 ? "expected today" : c.inDays === 1 ? "expected tomorrow" : `expected around ${fmtD(c.next, { weekday: "short", day: "numeric", month: "short" })}`);
// Today, under the Period day button
function cycleLine(date) {
  const c = cycleOn(date);
  if (!c) return `<div class="cyc"><p class="hint">Mark Period day when your period starts and Sipi tracks your cycle: dates, lengths and which phase you're in.</p><p class="cq" data-act="cycq" data-ph="none" role="button" tabindex="0">“${esc(cycLine("none"))}”</p></div>`;
  const head = c.ph === "gap" ? `Cycle day ${c.day}` : `Cycle day ${c.day} · ${CYC_NAME[c.ph]}`;
  const nx = c.ph === "menstrual" || c.ph === "gap" ? "" : ` · next period ${nextWords(c)}`;
  return `<div class="cyc"><p><b>${esc(head)}</b>${esc(nx)}</p><p class="cq" data-act="cycq" data-ph="${c.ph}" role="button" tabindex="0" title="Tap for another">“${esc(cycLine(c.ph))}”</p><p class="hint">${esc(CYC_TIP[c.ph])}</p></div>`;
}
// Progress: the dates, lengths, and adding ones from before Sipi
function cycleCard() {
  const today = todayISO(), st = cycleStats(), c = cycleOn(today), ps = [...st.ps].reverse();
  const sum = !ps.length ? "Mark Period day on Today when it starts, or add past periods below, and Sipi will show your dates, cycle lengths and phases here."
    : `${st.len ? `Your cycle runs about ${st.len} days (${st.n} cycle${st.n === 1 ? "" : "s"} logged)` : ps.length >= 2 ? "Sipi assumes a 28-day cycle for now, because the gaps between your logged periods look unusual (worth checking the dates below)" : "Sipi assumes a 28-day cycle until it has two of your periods"}${st.plen ? `, and periods last about ${st.plen} day${st.plen === 1 ? "" : "s"}` : ""}.${c && c.ph !== "gap" ? ` Today is cycle day ${c.day}${c.ph === "menstrual" ? "" : `; next period ${nextWords(c)}`}.` : ""}`;
  const rows = ps.slice(0, 12).map((p, i) => {
    const cur = i === 0 && today >= p.start;
    const len = p.cycle ? `${p.cycle}-day cycle` : cur ? `cycle day ${daysBetween(p.start, today) + 1} now` : "";
    const odd = p.cycle && (p.cycle < 21 || p.cycle > 35) ? " (outside the usual 21–35)" : "";
    return `<div class="row"><div><div class="nm">${esc(fmtD(p.start, { day: "numeric", month: "short" }))}${p.end !== p.start ? ` – ${esc(fmtD(p.end, { day: "numeric", month: "short" }))}` : ""}</div><div class="meta">${p.days} day${p.days === 1 ? "" : "s"}${len ? ` · ${esc(len + odd)}` : ""}</div></div><button type="button" class="btn sm ghost" data-act="cycdel" data-s="${p.start}" data-e="${p.end}" aria-label="Remove the period from ${esc(fmtD(p.start))}">Remove</button></div>`;
  }).join("");
  const opts = [2, 3, 4, 5, 6, 7, 8].map((n) => `<option value="${n}" ${n === (st.plen || 5) ? "selected" : ""}>${n} days</option>`).join("");
  return `<h3>Your cycle</h3><p class="sub">${esc(sum)}</p>
    <p class="cq" data-act="cycq" data-ph="${c ? c.ph : "none"}" role="button" tabindex="0" title="Tap for another">“${esc(cycLine(c ? c.ph : "none"))}”</p>
    ${rows ? `<div style="margin-top:6px">${rows}</div>` : ""}
    <div class="cycadd"><label class="f"><span>A period from before</span><input type="date" id="cycStart" max="${today}"></label><label class="f"><span>It lasted</span><select id="cycLen">${opts}</select></label><button type="button" class="btn sm" data-act="cycadd">Add</button></div>
    <p class="hint" style="margin-top:8px">Phases are estimates from your dates (ovulation about 14 days before the next period). They aren't a method of contraception.</p>`;
}
const CYCLE_ACT = {
  cycq: (b) => { const ph = b.dataset.ph === "gap" ? "late" : b.dataset.ph || "none", list = CYC_LINES[ph]; cycPick[ph] = ((cycPick[ph] ?? 0) + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length; lsSet("sipi-cq-" + ph, cycPick[ph]); render(); },
  cycadd: () => {
    const s0 = $("#cycStart").value, n = +$("#cycLen").value || 5;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s0) || s0 > todayISO()) { toast("Pick the day that period started."); return; }
    const days = Array.from({ length: n }, (_, k) => addDays(s0, k)).filter((d) => d <= todayISO());
    const before = Object.fromEntries(days.map((d) => [d, S.days[d] ? clone(S.days[d]) : null]));
    for (const d of days) { S.days[d] = { ...getDay(d), per: true }; saveDay(d); }
    refresh(); toast(`Added your period from ${fmtD(s0, { day: "numeric", month: "short" })}`, () => { for (const d of days) { S.days[d] = before[d] || blankDay(d); saveDay(d); } refresh(); });
  },
  cycdel: (b) => {
    const s0 = b.dataset.s, e0 = b.dataset.e, days = Object.keys(S.days).filter((d) => d >= s0 && d <= e0 && S.days[d] && S.days[d].per);
    const before = Object.fromEntries(days.map((d) => [d, clone(S.days[d])]));
    for (const d of days) { S.days[d] = { ...S.days[d], per: false }; saveDay(d); }
    refresh(); toast("Removed that period", () => { for (const d of days) { S.days[d] = before[d]; saveDay(d); } refresh(); });
  },
};
