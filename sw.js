/*
 * Nati Avidan Wellness — Service Worker
 * Caches core assets for offline access + faster repeat visits.
 */
const CACHE = 'nati-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/assets/site.css',
  '/assets/lead-submit.js',
  '/assets/wow.js',
  '/assets/wow-premium.js',
  '/assets/wow-extras.js',
  '/brand-assets/logo-transparent.png',
  '/brand-assets/favicon-32.png',
  '/brand-assets/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  // Network-first for HTML (fresh content), cache-first for assets
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.headers.get('accept')?.includes('text/html')) {
    e.respondWith(
      fetch(req).then((res) => {
        const clone = res.clone();
        caches.open(CACHE).then((c) => c.put(req, clone));
        return res;
      }).catch(() => caches.match(req).then((r) => r || caches.match('/index.html')))
    );
  } else {
    e.respondWith(
      caches.match(req).then((r) => r || fetch(req).then((res) => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(req, clone));
        }
        return res;
      }))
    );
  }
});
