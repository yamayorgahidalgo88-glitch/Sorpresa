// GREVOS · service worker: el juego se puede instalar como app y abrir sin conexión (modos contra bots).
// Todo va primero a la red; cada archivo que se usa se guarda, y sin conexión se usa esa copia.
const CACHE = 'grevos-v3';
const GET = r => fetch(r).catch(() => new Promise(ok => setTimeout(ok, 400)).then(() => fetch(r)));   // un reintento si la red falla un instante
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'index.html', 'manifest.webmanifest']).catch(() => { }))); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  // las lobbies (imágenes grandes) salen al instante de la copia guardada y se actualizan por detrás
  if (/\/assets\/lobby_/.test(u.pathname)) { e.respondWith(caches.open(CACHE).then(c => c.match(r, { ignoreSearch: true }).then(m => { const net = GET(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => m); return m || net; }))); return; }
  // siempre primero la red (así nunca se queda un archivo viejo); sin conexión, la copia guardada
  e.respondWith(GET(r).then(res => { if (res.ok && res.status === 200) { const c = res.clone(); caches.open(CACHE).then(k => k.put(r, c)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
// notificaciones: al tocar una, abre el juego
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : self.clients.openWindow('./'))); });
self.addEventListener('push', e => { let d = {}; try { d = e.data.json(); } catch (x) { d = { title: 'GREVOS', body: e.data ? e.data.text() : '' }; } e.waitUntil(self.registration.showNotification(d.title || 'GREVOS', { body: d.body || '', icon: 'assets/icon-192.png', badge: 'assets/icon-192.png', tag: d.tag || 'grevos' })); });
