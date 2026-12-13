// Druckwerk ist umgezogen. Dieser Service Worker entfernt sich selbst und alle alten Zwischenspeicher,
// damit installierte Fassungen der früheren Web-App die Hinweisseite zeigen.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) await caches.delete(k);
    await self.registration.unregister();
    for (const c of await self.clients.matchAll({ type: "window" })) c.navigate(c.url);
  })());
});
