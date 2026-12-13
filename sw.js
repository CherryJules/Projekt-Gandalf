// Offline-Unterstützung: App-Dateien aus dem Cache, Marktdaten immer frisch aus dem Netz.
const CACHE = "druckwerk-v2";
const SHELL = ["./", "index.html", "app.css", "app.js", "manifest.json", "icons/icon.svg", "icons/icon-192.png", "fonts/libre-caslon-display-400.ttf", "fonts/libre-franklin-400.ttf", "fonts/libre-franklin-600.ttf"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // Netz zuerst (damit Updates sofort ankommen), Cache als Rückfall ohne Internet.
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok && !url.pathname.includes("/data/")) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
