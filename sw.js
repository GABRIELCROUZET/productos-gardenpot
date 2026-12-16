// Guarda la página y el lector para que abra sin señal; el catálogo se pide siempre fresco.
const C = "gp-productos-v1";
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(["./", "index.html", "zxing.min.js", "manifest.json"]))));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (u.pathname.endsWith("catalogo.enc")) return;            // siempre de la red (la página guarda su copia)
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(resp => {
    if (resp.ok && u.origin === location.origin) { const cl = resp.clone(); caches.open(C).then(c => c.put(e.request, cl)); }
    return resp;
  })));
});
