const CACHE = 'love-connect-v3';
const assets = ['./', './index.html', './manifest.webmanifest', './icon.svg']
  .map(path => new URL(path, self.registration.scope).href);

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))));
});

self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('love-connect-')&&k!==CACHE).map(k=>caches.delete(k)))),self.clients.claim()]));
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
