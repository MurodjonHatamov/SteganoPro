const CACHE_NAME = 'stegano-v1';
const ASSETS = [
  './',
  './index.html',
  './tailwind.min.js', // Mahalliy saqlangan Tailwind fayli
  './imgs/icon.svg',    // Ikonkangiz
  // Agar boshqa rasm yoki js fayllar bo'lsa, ularni ham qo'shing
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((res) => res || fetch(e.request))
  );
});