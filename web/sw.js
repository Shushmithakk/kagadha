// Network first, cache as fallback, so the app opens offline and updates still arrive.
const FILES = ['./', 'index.html', 'app.js', 'parse.js', 'fields.js', 'outbox.js', 'manifest.json'];
self.addEventListener('install', e => e.waitUntil(caches.open('v1').then(c => c.addAll(FILES))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(res => {
    const copy = res.clone();
    if (res.ok) caches.open('v1').then(c => c.put(e.request, copy));
    return res;
  }).catch(() => caches.match(e.request)));
});
