// Increment with the matching build in app.js on each shell update.
const build = '10';
const prefix = 'nyetscroll-shell-';
const current = prefix + build;
const files = ['./','index.html','settings.html','app.js','engine.js','learning.js','questions.json','style.css',
  'app.webmanifest','bear.svg','landscape.svg','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache=await caches.open(current);
    // Bypass stale HTTP cache entries while keeping all assets on one build.
    await cache.addAll(files.map(path => new Request(path+'?build='+build,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const old=(await caches.keys()).filter(key=>key.startsWith(prefix) && key!==current);
    await self.clients.claim();
    for (const key of old) await caches.delete(key);
    // Builds 1–7 had no update listener. Refresh only these legacy app
    // windows once. Newer clients offer a manual reload between rounds.
    if (old.some(key=>/^[1-7]$/.test(key.slice(prefix.length)))) {
      const root=new URL(self.registration.scope);
      for (const client of await self.clients.matchAll({type:'window'})) {
        const url=new URL(client.url);
        if (url.pathname===root.pathname || url.pathname===root.pathname+'index.html') {
          // Navigation may wait for activation, so do not block it here.
          client.navigate(client.url).catch(()=>{});
        }
      }
    }
  })());
});
self.addEventListener('message',event=>{
  if (event.data?.type==='check-build' && Number(event.data.build)<Number(build)) {
    event.source?.postMessage({type:'update-ready'});
  }
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith((async () => {
    const cache = await caches.open(current);
    return await cache.match(event.request, {ignoreSearch:true}) || fetch(event.request);
  })());
});
