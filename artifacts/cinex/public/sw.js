const CACHE_VERSION = 'scholr-v4';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const RUNTIME_CACHE = `${CACHE_VERSION}-runtime`;

const STATIC_ASSETS = ['/', '/src/main.tsx', '/manifest.json', '/favicon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => cache.addAll(STATIC_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys
        .filter((key) => /^(cinex-|scholr-)/.test(key) && key !== STATIC_CACHE && key !== RUNTIME_CACHE)
        .map((key) => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET') return;

  if (url.pathname.startsWith('/api/')) {
    event.respondWith(fetch(request).catch(() => new Response(JSON.stringify({ error: 'Offline' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    })));
    return;
  }

  if (url.hostname.includes('tmdb.org') || url.hostname.includes('image.tmdb.org')) {
    event.respondWith(caches.open(RUNTIME_CACHE).then((cache) => cache.match(request).then((cached) => {
      const fresh = fetch(request).then((res) => {
        if (res.ok) cache.put(request, res.clone());
        return res;
      });
      return cached || fresh;
    })));
    return;
  }

  event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((res) => {
    if (res.ok && res.type === 'basic') {
      caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, res.clone()));
    }
    return res;
  })).catch(() => request.destination === 'document'
    ? caches.match('/') || new Response('Offline', { status: 503 })
    : undefined));
});
