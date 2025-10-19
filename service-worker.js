const CACHE = 'pmemory-cache-v1';
const PRECACHE = ['./', './index.html', './manifest.webmanifest'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (url.origin === location.origin) {
    event.respondWith(
      caches.match(event.request).then(cached => cached || fetch(event.request).then(resp => {
        const respClone = resp.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, respClone));
        return resp;
      }))
    );
  } else {
    event.respondWith(
      fetch(event.request).then(resp => {
        const respClone = resp.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, respClone));
        return resp;
      }).catch(() => caches.match(event.request))
    );
  }
});
