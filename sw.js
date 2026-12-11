// Nom du cache pour le stockage hors-ligne
const CACHE_NAME = 'budgetflow-v1';

// Fichiers essentiels de l'application à mettre en cache
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json'
];

// Installation du Service Worker et mise en cache initiale
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Activation immédiate du nouveau Service Worker
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Stratégie réseau d'abord, puis repli sur le cache hors-ligne
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
