const CACHE = 'love-connect-v2';
const assets = ['./', './index.html', './manifest.webmanifest', './icon.svg']
  .map(path => new URL(path, self.registration.scope).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(assets)));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.delete('love-connect-v1'));
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !assets.includes(req.url)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(req, {cache: 'no-cache'});
      if (response.ok) {
        const copy = response.clone();
        await caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {});
      }
      return response;
    } catch {
      return (await caches.match(req, {cacheName: CACHE})) || Response.error();
    }
  })());
});
