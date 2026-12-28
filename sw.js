// Service worker: cache-first per funzionare offline in palestra
const CACHE = "wk6-v18";
const FILES = ["./", "index.html", "style.css", "data.js", "config.js", "video.js", "rig.js", "rig3d.js", "vendor/three.module.min.js", "app.js", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png"];

const CLIP_IDS = ["gatto","seduta","squat","affondo_basso","crunch","calci","wgs","spalle","braccia","apertura","wall","swing","bridge","plank","kas","rem_panca","stacchi_a","press","kick","rem_gym","stacchi_b","alzate","affondi","french"];
CLIP_IDS.forEach((k) => { FILES.push("clips/" + k + ".mp4"); FILES.push("clips/" + k + ".jpg"); });

self.addEventListener("install", (e) => {
  // "reload" = ignora la cache HTTP del browser, così si scaricano sempre i file aggiornati
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) =>
    fetch(f, { cache: "reload" }).then((r) => { if (!r.ok) throw new Error(f); return c.put(f, r); })
  ))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// I video richiedono risposte "Range" (206): le ricaviamo dal file in cache
async function rangeResponse(req) {
  const cached = await caches.match(req.url);
  if (!cached) return fetch(req);
  const buf = await cached.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") || "");
  const start = m && m[1] ? parseInt(m[1], 10) : 0;
  const end = m && m[2] ? Math.min(parseInt(m[2], 10), buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    statusText: "Partial Content",
    headers: {
      "Content-Type": cached.headers.get("Content-Type") || "video/mp4",
      "Content-Range": "bytes " + start + "-" + end + "/" + buf.byteLength,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes"
    }
  });
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (req.headers.has("range")) { e.respondWith(rangeResponse(req)); return; }
  const media = /.(mp4|jpg|png)$/.test(new URL(req.url).pathname);
  if (media) { e.respondWith(caches.match(req).then((r) => r || fetch(req))); return; }
  // codice e pagine: prima la rete (aggiornamenti subito), poi la cache se offline
  e.respondWith(fetch(req.url, { cache: "no-cache" }).then((res) => {
    const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res;
  }).catch(() => caches.match(req)));
});
