// Caches PUBLIC static files only. Never touches the API (cross-origin) or any private data.
const CACHE = 'santa-static-v1';
const BASE = self.registration.scope; // works on GitHub Pages sub-paths
const FILES = ['offline.html', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
const STATIC = FILES.map(f => new URL(f, BASE).pathname);
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => BASE + f)))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return; // API & fonts: network only
  if (r.mode === 'navigate') { e.respondWith(fetch(r).catch(() => caches.match(BASE + 'offline.html'))); return; }
  if (STATIC.includes(u.pathname)) e.respondWith(caches.match(r).then(m => m || fetch(r)));
});
