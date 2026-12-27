// Change the version for every deployment that changes cached files.
const prefix = 'nyetscroll-shell-';
const current = prefix + '4';
const files = ['./','index.html','settings.html','app.js','engine.js','learning.js','questions.json','style.css',
  'app.webmanifest','bear.svg','landscape.svg','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(current).then(cache =>
    cache.addAll(files.map(path => new Request(path,{cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== current) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith((async () => {
    const cache = await caches.open(current);
    return await cache.match(event.request, {ignoreSearch:true}) || fetch(event.request);
  })());
});
