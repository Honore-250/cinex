const CACHE_VERSION = 'scholr-v6';
const STATIC_CACHE = `${CACHE_VERSION}-static`;

const STATIC_ASSETS = ['/', '/manifest.json', '/favicon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => cache.addAll(STATIC_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => /^(cinex-|scholr-)/.test(key) && key !== STATIC_CACHE)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never intercept third-party requests (including VAST, IMA, embeds and ad media).
  if (url.origin !== self.location.origin) return;

  // API and watch routes must always use the network; never serve stale cached responses.
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/watch/')) return;

  // Keep navigations network-first so current application routes are not replaced by stale HTML.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const fallback = await caches.match('/');
        return fallback || new Response('You are offline. Please reconnect and try again.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      })
    );
    return;
  }

  // Cache only successful same-origin static resources. Always return a real Response.
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;

    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') {
        const copy = response.clone();
        event.waitUntil(
          caches.open(STATIC_CACHE)
            .then((cache) => cache.put(request, copy))
            .catch(() => {})
        );
      }
      return response;
    } catch {
      return new Response('This resource is unavailable while offline.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});
