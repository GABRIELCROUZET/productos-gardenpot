// Guarda la página y el lector para que abra sin señal; el catálogo se pide siempre fresco.
const C = "gp-productos-v2";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(["./", "index.html", "zxing.min.js", "manifest.json"]))); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (u.pathname.endsWith("catalogo.enc")) return;            // siempre de la red (la página guarda su copia)
  if (e.request.mode === "navigate" || u.pathname.endsWith("/") || u.pathname.endsWith("index.html")) {
    // 18/12: la página, primero de la red (así los arreglos llegan solos); sin señal, la guardada
    e.respondWith(fetch(e.request).then(resp => {
      if (resp.ok) { const cl = resp.clone(); caches.open(C).then(c => c.put(e.request, cl)); }
      return resp;
    }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(resp => {
    if (resp.ok && u.origin === location.origin) { const cl = resp.clone(); caches.open(C).then(c => c.put(e.request, cl)); }
    return resp;
  })));
});
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
