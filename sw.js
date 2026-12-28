// Service worker: cache-first per funzionare offline in palestra
const CACHE = "wk6-v1";
const FILES = ["./", "index.html", "style.css", "data.js", "app.js", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
const IMGS = {
  calci:3, gatto:2, seduta:3, squat:3, affondo_basso:2, crunch:3, spalle:4, apertura:3, wall:3, swing:3,
  wgs:4, bridge:2, kas:4, plank:2, rem_panca:2, stacchi_a:4, press:3, kick:3, rem_gym:3, stacchi_b:3, affondi:3, french:3
};
for (const [k, n] of Object.entries(IMGS)) for (let i = 1; i <= n; i++) FILES.push("img/" + k + "_" + i + ".jpg");

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
