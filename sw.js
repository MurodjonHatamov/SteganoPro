const CACHE_NAME = 'stegano-v2'; // Versiyani yangiladik
const ASSETS = [
  './',
  './index.html',
  './main.css',
  './main.js',
  './tailwind.min.js',
  './manifest.json',
  './imgs/icon.svg'
];

// O'rnatish: Fayllarni keshga yozish
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Fayllar keshlanmoqda...');
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

// Faollashtirish: Eski keshlarni tozalash
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    })
  );
});

// Fetch: Internet o'chganda keshdan berish
self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((response) => {
      // Agar keshda bo'lsa keshdan ber, bo'lmasa internetdan so'ra
      return response || fetch(e.request).catch(() => {
        // Agar internet ham bo'lmasa va keshda ham yo'q bo'lsa (xatolik bermaslik uchun)
        console.log('Oflayn rejim: Fayl topilmadi');
      });
    })
  );
});