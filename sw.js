// 離線快取：頁面與函式庫先存；書目分片用過就存。改版時把 V 加一。
const V = 'shelf-v5';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'vendor/barcode-detector-3.2.4.js', 'vendor/zxing_reader-3.1.7.wasm', 'data/meta.json', 'icon-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const isPage = e.request.mode === 'navigate' || u.pathname.endsWith('/index.html');
  if (isPage) {
    // 頁面：先拿網路上的新版，離線時用快取
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); if (r.ok) caches.open(V).then(x => x.put('index.html', c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; })));
});
