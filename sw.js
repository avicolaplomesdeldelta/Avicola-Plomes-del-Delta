const CACHE = 'plomes-v177';
const FILES = ['/', './index.html', './app.bundle.js', './firebase-init.js'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => caches.open(CACHE).then(c => c.addAll(FILES).catch(() => {})))
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    clients.claim().then(() =>
      clients.matchAll({type:'window'}).then(ws => ws.forEach(w => w.navigate(w.url)))
    )
  );
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Avícola Plomes del Delta', {
    body: d.body || 'Revisa tus tareas del día',
    icon: './icon-192.png', badge: './icon-192.png', tag: d.tag || 'plomes-diario'
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(ws => ws.length ? ws[0].focus() : clients.openWindow('./index.html')));
});
