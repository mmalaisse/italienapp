// Réseau d'abord (pour recevoir les mises à jour), copie locale si pas de connexion.
const CACHE_NAME = "italiano-mio-v3";
const ASSETS = ["index.html", "manifest.json", "icons/icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(()=>{}));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      // ne supprime que les anciens caches de cette app (les autres sites partagent la même adresse)
      Promise.all(keys.filter((k) => k.startsWith("italiano-mio-") && k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request).then((res) => {
      if (res.ok) { const clone = res.clone(); caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)); }
      return res;
    }).catch(() => caches.match(event.request))
  );
});
