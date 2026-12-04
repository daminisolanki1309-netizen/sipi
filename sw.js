// Sipi offline support: keeps a copy of the app so it opens without a connection.
// Your log itself lives in this phone's storage, not here.
const V = "sipi-18";
const CORE = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];
// Only a page carrying this tag is Sipi. A host's "Site not available" page, an error page or a
// Wi-Fi login page is never saved over the copy on this phone.
const MARK = 'name="sipi-app"';
const isPage = (u) => u === "./" || u.endsWith("/") || u.endsWith("index.html");
function genuine(res, page, font) {
  if (!res || !res.ok) return Promise.resolve(false);
  if (page) return res.clone().text().then((t) => t.includes(MARK)).catch(() => false);
  return Promise.resolve(font || !(res.headers.get("content-type") || "").includes("text/html"));
}

self.addEventListener("install", (e) => {
  // a new version is kept only if every file really is Sipi; otherwise the old copy stays
  e.waitUntil((async () => {
    const files = [];
    for (const u of CORE) {
      // asked for under this version's own address, so no copy held by the browser or the host's servers can stand in for it
      const res = await fetch(u + (u.includes("?") ? "&" : "?") + "v=" + V, { cache: "reload" });
      if (!(await genuine(res, isPage(u), false))) throw new Error("not Sipi: " + u);
      files.push([u, res]);
    }
    const c = await caches.open(V);
    for (const [u, res] of files) await c.put(u, res);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== V).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Serve from the saved copy straight away, and refresh that copy in the background,
// but only with something that really is Sipi.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const font = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (url.origin !== self.location.origin && !font) return;
  const page = req.mode === "navigate" && (url.pathname.endsWith("/") || url.pathname.endsWith("/index.html"));
  const key = page ? "index.html" : req;
  const net = fetch(req)
    .then((res) => genuine(res, page, font).then(async (good) => {
      if (good) {
        const copy = res.clone(), c = await caches.open(V);
        // the page changed since the saved copy: tell the open app, which offers a reload
        let changed = false;
        if (page) { const old = await c.match(key); if (old) changed = (await old.text()) !== (await copy.clone().text()); }
        await c.put(key, copy);
        if (changed) for (const w of await self.clients.matchAll({ type: "window" })) w.postMessage({ type: "sipi-updated" });
      }
      return res;
    }))
    .catch(() => null);
  e.waitUntil(net.then(() => undefined));
  e.respondWith(
    caches.match(key, { ignoreSearch: page }).then((hit) =>
      hit || net.then((res) => res || new Response("Sipi is offline and this file wasn't saved yet.", { status: 503, headers: { "Content-Type": "text/plain" } }))
    )
  );
});
