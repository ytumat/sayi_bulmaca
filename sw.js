const CACHE_NAME = 'sayi-tahmin-v8';
const assets = [
  '/sayi_bulmaca/',
  '/sayi_bulmaca/index.html',
  '/sayi_bulmaca/manifest.json',
  '/sayi_bulmaca/iconn.png'
];

// Kurulum aşaması
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(assets);
    })
  );
});

// Eski önbellekleri temizleme
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Önce internetten güncel halini çek, internet yoksa önbellekten aç
self.addEventListener('fetch', (e) => {
  e.respondWith(
    fetch(e.request)
      .then((networkResponse) => {
        const responseClone = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(e.request, responseClone);
        });
        return networkResponse;
      })
      .catch(() => caches.match(e.request))
  );
});
