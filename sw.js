/* Keeps the app usable without a connection (on the train, say).
 * Network first: when online you always get the newest files, and each
 * successful response refreshes the saved copy used when offline. */

// Raise V together with the ?v= numbers in index.html whenever the stylesheet
// or a script changes. A new number makes browsers fetch the new files as a
// set, and replaces the saved copy below.
const V = "5";
const CACHE = "njdt-" + V;

const VERSIONED = [
  "css/app.css",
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
  "js/merge.js",
  "js/sync.js",
  "js/i18n.js",
  "js/app.js"
];

// the three addresses the app answers at: the plain one and one per language
const PAGES = ["./", "EN/", "CN/"];

const FILES = PAGES.concat([
  "index.html",
  "fonts/overpass-latin-wght-normal.woff2",
  "icons/icon.svg",
  "icons/icon-192.png",
  "manifest.webmanifest"
]).concat(VERSIONED.map((f) => f + "?v=" + V));

// For a page request that cannot be answered offline as asked (index.html
// spelled out, an added ?query): the saved page of the same folder.
function pageFor(url) {
  const here = new URL(url).pathname.replace(/[^/]*$/, "");
  const root = new URL("./", self.location).pathname;
  return PAGES.find((p) => new URL(p, self.location).pathname === here) || (here === root ? "./" : null);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      // "reload": take each file from the server, not from the browser's own short-term store
      .then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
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
      .catch(() =>
        // offline: the saved copy of exactly this address, else of the same file
        caches
          .match(req)
          .then((hit) => hit || caches.match(req, { ignoreSearch: true }))
          .then((hit) => {
            if (hit || req.mode !== "navigate") return hit;
            const page = pageFor(req.url);
            return page ? caches.match(new URL(page, self.location).href) : undefined;
          })
          .then((hit) => hit || Response.error())
      )
  );
});
