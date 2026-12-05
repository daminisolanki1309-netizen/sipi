// Test double for the artifact runtime: in-memory db, fake Claude sample, downloads.
(() => {
  const store = new Map();
  const docL = new Map(); // path -> Set(cb)
  const colL = []; // {col, field, op, val, cb}
  const snapDoc = (path) => ({ id: path.split("/").pop(), exists: store.has(path), data: () => (store.has(path) ? JSON.parse(JSON.stringify(store.get(path))) : undefined), metadata: { fromCache: false, hasPendingWrites: false } });
  const colDocs = (col, f) => [...store.keys()].filter((k) => k.startsWith(col + "/") && k.split("/").length === col.split("/").length + 1).filter((k) => !f || (f.op === ">=" ? store.get(k)[f.field] >= f.val : true)).sort().map(snapDoc);
  const notify = (path) => {
    (docL.get(path) || new Set()).forEach((cb) => setTimeout(() => cb(snapDoc(path)), 5));
    for (const l of colL) if (path.startsWith(l.col + "/")) { const docs = colDocs(l.col, l.f); setTimeout(() => l.cb({ docs, size: docs.length, empty: !docs.length, metadata: { fromCache: false, hasPendingWrites: false } }), 5); }
  };
  window.__writes = [];
  const docRef = (path) => ({
    id: path.split("/").pop(), path,
    get: async () => snapDoc(path),
    set: async (d) => { window.__writes.push(path); store.set(path, JSON.parse(JSON.stringify(d))); notify(path); },
    update: async (d) => { store.set(path, { ...(store.get(path) || {}), ...d }); notify(path); },
    delete: async () => { store.delete(path); notify(path); },
    onSnapshot: (cb) => { if (!docL.has(path)) docL.set(path, new Set()); docL.get(path).add(cb); setTimeout(() => cb(snapDoc(path)), 20); return () => docL.get(path).delete(cb); },
  });
  const query = (col, f) => ({
    where: (field, op, val) => query(col, { field, op, val }),
    orderBy: () => query(col, f), limit: () => query(col, f),
    get: async () => { const docs = colDocs(col, f); return { docs, size: docs.length, empty: !docs.length, metadata: { fromCache: false } }; },
    onSnapshot: (cb) => { const l = { col, f, cb }; colL.push(l); setTimeout(() => { const docs = colDocs(col, f); cb({ docs, size: docs.length, empty: !docs.length, metadata: { fromCache: false, hasPendingWrites: false } }); }, 30); return () => colL.splice(colL.indexOf(l), 1); },
    doc: (id) => docRef(col + "/" + id),
  });
  const db = { doc: docRef, collection: (c) => query(c) };

  // ---- seed 5 weeks of realistic history ----
  if (window.__seed) {
    const pad = (n) => String(n).padStart(2, "0");
    const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const today = new Date(); today.setHours(12);
    let fat = 55.4;
    const mk = (fid, n, q, u, g, k, p, c, f, s) => ({ i: Math.random().toString(36).slice(2, 10), fid, n, q, u, g, k, p, c, f, fb: 2, s, src: "db" });
    for (let i = 35; i >= 1; i--) {
      const d = new Date(today); d.setDate(d.getDate() - i); const ds = iso(d);
      const cday = (35 - i + 9) % 28; // started mid-cycle
      const per = cday < 5;
      const water = cday >= 24 || cday <= 2 ? 0.8 : 0;
      const e = [
        mk("chai", "Chai with milk, 1 tsp sugar", 1, "cup", 150, 65, 2.3, 7.5, 2.5, 0),
        mk("besan_chilla", "Besan chilla, 1 tsp oil", 2, "piece", 140, 322, 13.4, 34.8, 14, 0),
        mk("roti", "Roti / phulka, medium, no ghee", 2, "roti", 80, 208, 7.4, 43, 1.2, 1),
        mk("dal", "Dal with tadka (toor, moong, masoor)", 1, "katori", 150, 148, 6.6, 19, 5.5, 1),
        mk("tofu_seared", "Tofu, pan-seared (100 g + 1 tsp oil)", 1, "serving", 105, 185, 16, 2.5, 13, 1),
        mk("curd", "Curd / dahi, toned milk", 1, "katori", 150, 90, 5.3, 7, 4.5, 2),
        mk("rice", "Rice, cooked", 1, "katori", 150, 195, 4.1, 42.3, 0.5, 3),
        mk("rajma", "Rajma, home", 1, "katori", 150, 220, 9.8, 27, 7.8, 3),
        mk("sabzi", "Veg sabzi, dry, 1 tsp oil", 1, "katori", 120, 85, 2, 7, 5, 3),
      ];
      const intake = e.reduce((a, x) => a + x.k, 0) + Math.round((rnd() - 0.5) * 300);
      e.push(mk("banana", "Banana", 1, "piece", 118, intake - e.reduce((a, x) => a + x.k, 0) > 0 ? intake - e.reduce((a, x) => a + x.k, 0) : 105, 1.3, 27, 0.4, 2));
      const logged = rnd() < 0.88;
      const w = Math.round((fat + water + (rnd() - 0.5) * 0.9) * 10) / 10;
      const day = { d: ds, e: logged ? e : [], w: rnd() < 0.85 ? w : null, per, part: false, ok: false, m: null, wo: null };
      if (i % 2 === 1) {
        const k = Math.floor((35 - i) / 2);
        const s = k % 2 === 0 ? "A" : "B";
        day.wo = s === "A" ? { s, ph: 0, quick: false, x: { thrust: [{ r: 12 + Math.floor(k / 3), l: null }, { r: 11 + Math.floor(k / 3), l: null }], bss: [{ r: 10, l: null }, { r: 9, l: null }], push: [{ r: 8, l: null }] } } : { s, ph: 0, quick: false, x: { rdl: [{ r: 10, l: null }], stepup: [{ r: 12, l: null }], bridge: [{ r: 20, l: null }] } };
      }
      if (i % 7 === 0) day.m = { waist: Math.round((73.5 - (35 - i) * 0.035) * 10) / 10, hips: Math.round((92 + (35 - i) * 0.02) * 10) / 10, bust: 84 };
      store.set("days/" + ds, day);
      fat += ((logged ? intake : 1720) - 1790) / 7700;
    }
  }

  const sample = async (input, opts) => ({ text: "ok", truncated: false });
  sample.json = async (input, opts) => {
    window.__lastPrompt = input; window.__lastOpts = opts;
    await new Promise((r) => setTimeout(r, 150));
    if (opts && opts.images) return { items: [{ id: "roti", name: "Roti", qty: 2, unit: "roti", grams: 80, kcal: 208, protein: 7, carbs: 43, fat: 1, fiber: 6, note: "" }, { id: null, name: "Bhindi masala", qty: 1, unit: "katori", grams: 120, kcal: 140, protein: 3, carbs: 10, fat: 10, fiber: 4, note: "assumed 2 tsp oil" }] };
    return { items: [{ id: null, name: "Bhatura", qty: 2, unit: "piece", grams: 160, kcal: 540, protein: 11, carbs: 66, fat: 26, fiber: 3, note: "deep-fried, restaurant" }] };
  };
  sample.limits = async () => ({ maxPromptBytes: 262144, images: { maxCount: 4, maxInputBytes: 2e7, mediaTypes: ["image/jpeg", "image/png"] } });
  const downloads = { save: async (r) => { window.__download = r; return { status: "saved" }; } };
  window.claude = { use: async (name) => ({ db, sample, downloads }[name] ?? null) };
  window.__store = store;
})();
