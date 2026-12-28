// Service worker appki The League. Zawsze najpierw sieć (świeże dane),
// kopia z pamięci tylko wtedy, gdy telefon jest offline.
const CACHE = 'the-league-app-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req))
  );
});

// Powiadomienia typera. Treść przygotowuje serwer, tu tylko pokazujemy ją
// i po stuknięciu otwieramy właściwą zakładkę.
self.addEventListener('push', e => {
  let m = {};
  try { m = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(m.title || 'The League', {
    body: m.body || '', tag: m.tag || 'typer', renotify: true, icon: 'app/icon-192.png', data: { hash: m.hash || '#typer' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const hash = (e.notification.data || {}).hash || '#typer';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const open = list.find(c => new URL(c.url).pathname.endsWith('/app.html'));
    if (!open) return self.clients.openWindow('app.html' + hash);
    open.postMessage({ hash });
    return open.focus();
  }));
});
