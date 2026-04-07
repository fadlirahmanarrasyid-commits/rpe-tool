const CACHE_NAME = 'rpe-tool-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  // Tambahkan link file CSS atau JS hasil build React Anda di sini nantinya
];

// Install Service Worker dan simpan cache
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(urlsToCache);
      })
  );
});

// Gunakan Cache saat offline
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Kembalikan file dari cache jika ada, jika tidak ambil dari internet
        return response || fetch(event.request);
      })
  );
});