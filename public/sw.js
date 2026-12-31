// Network first, so an update shows at once. The last good copy opens when offline.
const CACHE = 'horizon-v5';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './icon.svg'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // What the server says is private and always asked for again. The way back from the login holds a code that works once.
  // The privacy page stands alone: kept here, it would push out the files of the app.
  if (url.pathname.startsWith('/api/') || url.search || url.pathname.endsWith('.html')) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request);
      if (res.ok) {
        await cache.put(e.request, res.clone());
        // A new page names new files: the ones it no longer uses can go.
        if (e.request.mode === 'navigate') {
          const page = await res.clone().text();
          for (const old of await cache.keys()) if (/\/assets\/(app|index)-/.test(old.url) && !page.includes(old.url.split('/').pop())) await cache.delete(old);
        }
      }
      return res;
    } catch {
      return (await cache.match(e.request)) ?? (e.request.mode === 'navigate' ? await cache.match('./') : undefined) ?? Response.error();
    }
  })());
});
// A reminder from the server, with horizon closed.
self.addEventListener('push', (e) => {
  const { title, body } = e.data.json();
  e.waitUntil(self.registration.showNotification(title, { body, icon: 'dusk-192.png', tag: title, renotify: true }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((all) => (all[0] ? all[0].focus() : self.clients.openWindow('./'))));
});
