// Garde l'app disponible hors ligne. Change VERSION à chaque mise à jour de l'app.
const VERSION = "gc-v5";
const FICHIERS = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Réseau d'abord (pour recevoir les mises à jour), sinon la copie gardée.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // Une réponse en erreur (site indisponible, 404…) ne remplace jamais la copie gardée.
  const copieGardee = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html"));
  e.respondWith(fetch(e.request).then(r => {
    if (!r.ok) return copieGardee().then(c => c || r);
    const copie = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copie)); return r;
  }).catch(copieGardee));
});
