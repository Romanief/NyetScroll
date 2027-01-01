// Increment with the matching build in app.js on each shell update.
const build = '11';
const prefix = 'nyetscroll-shell-';
const current = prefix + build;
const files = ['./','index.html','settings.html','repair.html','app.js','engine.js','learning.js','questions.json','style.css',
  'app.webmanifest','bear.svg','landscape.svg','icon-180.png','icon-192.png','icon-512.png'];
const root = new URL(self.registration.scope);
const entries = new Map(files.map(file=>{
  const url=new URL(file,root);
  return [url.pathname, url.href+'?build='+build];
}));
const home=root.pathname;
const index=home+'index.html';

async function fillCache(force=false) {
  const cache=await caches.open(current);
  let urls=[...entries.values()];
  if (!force) {
    const found=await Promise.all(urls.map(url=>cache.match(url)));
    urls=urls.filter((_,i)=>!found[i]?.ok);
  }
  // addAll commits as a batch. A failed refresh leaves the working copy intact.
  if (urls.length) await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
}
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    await fillCache(true);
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
  if (event.data?.type==='check-cache' || event.data?.type==='repair-cache') {
    const repair=event.data.type==='repair-cache';
    const reply=ready=>event.source?.postMessage({type:'cache-status',ready,build,repair});
    event.waitUntil(fillCache(repair).then(()=>reply(true),()=>reply(false)));
  }
});

function unavailable(navigation) {
  if (!navigation) return new Response('Offline',{status:503});
  // This page must work even when WebKit has evicted the entire app cache.
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>NyetScroll · Reconnect</title>
    <body style="background:#fcf7ed;color:#172b40;font:18px/1.5 system-ui;margin:12vh auto;padding:24px;max-width:420px">
    <b>Nyet<span style="color:#b93d26">Scroll</span></b>
    <h1>Let’s reconnect.</h1>
    <p>This device needs to download a missing app file. Check your connection and try again. Keep your Home Screen icon and website data.</p>
    <a style="display:inline-block;padding:14px 24px;background:#b93d26;color:white;border-radius:16px;font-weight:700;text-decoration:none" href="./">Try again</a>
    <p><a style="color:#172b40" href="./repair.html">Repair offline files</a></p></body></html>`,
    {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}

async function serve(path) {
  const key=entries.get(path);
  let cache;
  try {
    cache=await caches.open(current);
    const hit=await cache.match(key);
    if (hit?.ok) return hit;
    // The two app entry points have identical content and can back each other up.
    if (path===home || path===index) {
      const backup=await cache.match(entries.get(path===home ? index : home));
      if (backup?.ok) return backup;
    }
  } catch { /* A storage error should still allow an online launch. */ }
  const response=await fetch(key,{cache:'reload'});
  if (!response.ok) throw new Error('App file unavailable');
  try {
    if (cache) await cache.put(key,response.clone());
  } catch { /* The network response works even if storage is full. */ }
  return response;
}

self.addEventListener('fetch', event => {
  const request=event.request;
  if (request.method!=='GET' || request.headers.has('range')) return;
  const url=new URL(request.url);
  // Only handle NyetScroll's own app files. Leave downloads and other URLs to iOS.
  if (url.origin!==root.origin || !entries.has(url.pathname)) return;
  event.respondWith(serve(url.pathname).catch(()=>unavailable(request.mode==='navigate')));
});
