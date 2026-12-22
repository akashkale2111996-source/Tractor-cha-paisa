const CACHE_NAME = 'tractor-cha-paisa-v2';

const APP_FILES = [
  './',
  './index.html'
];

// Install service worker
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(APP_FILES)
    )
  );
  self.skipWaiting();
});

// Activate service worker
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key =>
            key.startsWith('tractor-cha-paisa-') &&
            key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Offline and online requests
self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  event.respondWith(
    fetch(request)
      .then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(request, copy);
          });
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);

        if (cached) return cached;

        if (request.mode === 'navigate') {
          return (
            await caches.match('./index.html')
          ) || new Response(
            'इंटरनेट उपलब्ध नाही. कृपया पुन्हा प्रयत्न करा.',
            { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
          );
        }

        return new Response('Offline');
      })
  );
});
