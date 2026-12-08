// Service Worker: macht die App offline nutzbar. Speichert nur die App-Dateien, keine Finanzdaten.
const CACHE = "schuldenfrei-v2";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    // Die App-Seite selbst: online immer die neueste Version laden, offline die gespeicherte.
    if (e.request.mode === "navigate") {
      try { const res = await fetch(e.request, {cache: "no-store"}); if (res.ok) cache.put(e.request, res.clone()); return res; }
      catch(err) { return (await cache.match(e.request, {ignoreSearch: true})) || (await cache.match("./index.html")) || Response.error(); }
    }
    // Icons usw.: aus dem Speicher, im Hintergrund aktualisieren.
    const cached = await cache.match(e.request, {ignoreSearch: true});
    const network = fetch(e.request).then(res => { if (res.ok) cache.put(e.request, res.clone()); return res; }).catch(() => cached || Response.error());
    return cached || network;
  }));
});
