// Nom du cache à incrémenter à chaque grosse mise à jour pour vider l'ancien cache (ex: v1.0.0)
const CACHE_NAME = 'budgetflow-cache-v1.9.0';


// Ressources minimales à mettre en cache dès l'installation
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json'
];

// Installation : met en cache la dernière version et s'active immédiatement
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

// Activation : supprime TOUS les anciens caches (dont la v1.0.0)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      )
    )
  );
  self.clients.claim();
});

// Stratégie Network-First : toujours la version en ligne si disponible, sinon le cache à jour
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  // Ne pas mettre en cache les requêtes Firebase / Firestore
  const url = event.request.url;
  if (url.includes('firestore.googleapis.com') || url.includes('firebase')) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        // En mode hors ligne : renvoie la dernière version mise en cache
        return caches.match(event.request).then((cachedResponse) => {
          return cachedResponse || caches.match('/index.html');
        });
      })
  );
});
