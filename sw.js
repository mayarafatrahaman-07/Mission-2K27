const PREFIX = 'white-alpha-', CACHE = PREFIX + 'v1';

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(['./', 'index.html', 'manifest.json']);
  await Promise.allSettled(['icon-192.png', 'icon-512.png'].map(u => c.add(u)));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  // Only clears this app's old caches, never your other GitHub Pages apps
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const page = r.mode === 'navigate';
    const hit = await c.match(page ? 'index.html' : r);
    const net = fetch(r).then(res => {
      if (res.ok) c.put(page ? 'index.html' : r, res.clone());
      return res;
    });
    if (!hit) return net;
    net.catch(() => {});
    if (!page) return hit;
    const slow = new Promise(ok => setTimeout(() => ok(hit), 2500));
    return Promise.race([net.catch(() => hit), slow]);
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : self.clients.openWindow('./')));
});
