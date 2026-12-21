/* Keeps the app usable without a connection (on the train, say).
 * Network first: when online you always get the newest files, and each
 * successful response refreshes the saved copy used when offline. */
const CACHE = "njdt-1";
const FILES = [
  "./",
  "index.html",
  "css/app.css",
  "fonts/overpass-latin-wght-normal.woff2",
  "icons/icon.svg",
  "icons/icon-192.png",
  "manifest.webmanifest",
  "js/core.js",
  "js/data/00-topics.js",
  "js/data/01-lic.js",
  "js/data/02-belt.js",
  "js/data/03-ctrl.js",
  "js/data/04-speed.js",
  "js/data/05-row.js",
  "js/data/06-stop.js",
  "js/data/07-park.js",
  "js/data/08-def.js",
  "js/data/09-emg.js",
  "js/data/10-alc.js",
  "js/data/11-pts.js",
  "js/data/12-share.js",
  "js/data/13-sign.js",
  "js/signs.js",
  "js/engine.js",
  "js/i18n.js",
  "js/app.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match("index.html")))
  );
});
