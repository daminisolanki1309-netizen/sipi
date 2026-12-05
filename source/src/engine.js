// Recomp engine: a clean-room "predict, observe, update" estimator, built only from
// MacroFactor's public description (expenditure = intake - change in stored energy,
// read from a smoothed weight trend). Two-state Kalman filter:
//   W = true (water-free) morning body weight, kg
//   E = energy expenditure, kcal/day
// Each day: predict W from logged intake and current E, then correct with the scale reading.
// Weigh-ins near a period are trusted less (water retention), unlogged days add more uncertainty.
const ENGINE = (() => {
  const RHO = 7700;          // kcal per kg of tissue change (~78% fat / 22% lean, mirrored for gain and loss)
  const Q_E = 9 * 9;         // day-to-day drift allowed in expenditure (kcal^2)
  const Q_W_LOG = 0.025 ** 2; // weight process noise on a fully logged day (kg^2): ~190 kcal logging error
  const Q_W_GAP = 0.08 ** 2; // on an unlogged or partial day (intake is inferred)
  const R_BASE = 0.7 ** 2;   // scale noise on an ordinary morning (kg^2)
  const R_CYCLE = 1.2 ** 2;  // scale noise in the days around a period
  const DAY = 864e5;

  const iso = (t) => new Date(t).toISOString().slice(0, 10);
  const parse = (s) => Date.parse(s + "T00:00:00Z");

  // Days whose weigh-ins are noisier: 4 days before to 3 days after each period start.
  function cycleNoisyDays(periodDays) {
    const set = new Set(periodDays);
    const noisy = new Set();
    for (const d of periodDays) {
      const prev = iso(parse(d) - DAY);
      if (set.has(prev)) continue; // not a start day
      for (let k = -4; k <= 3; k++) noisy.add(iso(parse(d) + k * DAY));
    }
    return noisy;
  }

  // days: [{d, kcal (number, or null when not logged / partial), w (number|null), period (bool), act (kcal used by logged activity, optional)}]
  // With activity logged, E is the everyday expenditure; each day's logged activity is added on top of it.
  // opts: {E0, W0, until}
  function run(days, opts) {
    const byDay = new Map(days.map((x) => [x.d, x]));
    const withData = days.filter((x) => x.w != null || x.kcal != null).map((x) => x.d).sort();
    const until = opts.until || iso(Date.now());
    if (!withData.length) return { series: [], last: null };
    const noisy = cycleNoisyDays(days.filter((x) => x.period).map((x) => x.d));
    const firstW = days.filter((x) => x.w != null).sort((a, b) => (a.d < b.d ? -1 : 1))[0];
    let W = firstW ? firstW.w : opts.W0;
    let E = opts.E0;
    let P = [[1.5, 0], [0, 250 * 250]];
    const recent = []; // last complete intakes, for inferring unlogged days
    const series = [];
    for (let t = parse(withData[0]); t <= parse(until); t += DAY) {
      const d = iso(t);
      const x = byDay.get(d) || {};
      // 1) observe this morning's weight
      if (x.w != null) {
        const R = noisy.has(d) ? R_CYCLE : R_BASE;
        const S = P[0][0] + R;
        const K0 = P[0][0] / S, K1 = P[1][0] / S;
        const y = x.w - W;
        W += K0 * y;
        E += K1 * y;
        P = [
          [(1 - K0) * P[0][0], (1 - K0) * P[0][1]],
          [P[1][0] - K1 * P[0][0], P[1][1] - K1 * P[0][1]],
        ];
      }
      E = Math.min(4000, Math.max(900, E));
      // 2) today's intake (logged, or inferred from the last week of complete days)
      let I = x.kcal, inferred = false;
      if (I == null) {
        const r = recent.slice(-7);
        I = r.length >= 3 ? r.reduce((a, b) => a + b, 0) / r.length : E;
        inferred = true;
      } else recent.push(I);
      series.push({ d, W, E, sW: Math.sqrt(P[0][0]), sE: Math.sqrt(P[1][1]), I, inferred, w: x.w ?? null, noisy: noisy.has(d) });
      // 3) predict tomorrow morning
      const a = -1 / RHO;
      W = W + (I - E - (x.act || 0)) / RHO;
      const p00 = P[0][0] + 2 * a * P[0][1] + a * a * P[1][1] + (inferred ? Q_W_GAP : Q_W_LOG);
      const p01 = P[0][1] + a * P[1][1];
      const p11 = P[1][1] + Q_E;
      P = [[p00, p01], [p01, p11]];
    }
    return { series, last: series[series.length - 1] };
  }

  // Mifflin-St Jeor resting energy x activity factor: the starting guess only.
  function initialE(p) {
    const bmr = 10 * p.w + 6.25 * p.h - 5 * p.age + (p.sex === "m" ? 5 : -161);
    return Math.round(bmr * (p.act || 1.4));
  }

  // Weekly targets from the current estimate and the goal rate (kg/week).
  function targets(E, p, current) {
    const adj = ((p.rate || 0) * RHO) / 7;
    let k = Math.round((E + adj) / 10) * 10;
    if (current) k = Math.min(current + 150, Math.max(current - 150, k)); // move at most 150 kcal a week
    k = Math.max(p.floor || 1400, k);
    const prot = p.protein || 100;
    const fat = Math.max(45, Math.round((k * 0.27) / 9));
    const carb = Math.max(0, Math.round((k - prot * 4 - fat * 9) / 4));
    return { k, p: prot, f: fat, c: carb };
  }

  return { run, initialE, targets, RHO, iso, parse, DAY };
})();
if (typeof module !== "undefined") module.exports = ENGINE;
