// GREVOS · service worker: el juego se puede instalar como app y abrir sin conexión (modos contra bots).
// Todo va primero a la red; cada archivo que se usa se guarda, y sin conexión se usa esa copia.
const CACHE = 'grevos-v4';   // v4: se borra la copia vieja (se había llenado con una copia por cada versión)
// cada archivo se guarda UNA sola vez, sin el ?v=… de la versión (si no, cada versión nueva añadía otra copia y el móvil se quedaba sin espacio)
const KEY = r => { const u = new URL(r.url); return u.origin + u.pathname; };
const SAVE = (r, res) => caches.open(CACHE).then(c => c.put(KEY(r), res)).catch(() => { });   // si no cabe, no pasa nada: se sigue usando la red
const GET = r => fetch(r).catch(() => new Promise(ok => setTimeout(ok, 400)).then(() => fetch(r)));   // un reintento si la red falla un instante
const PRISA = r => new Promise((ok, no) => { const t = setTimeout(() => caches.match(KEY(r)).then(m => m && ok(m)), 7000); GET(r).then(x => { clearTimeout(t); ok(x); }, e => { clearTimeout(t); no(e); }); });   // la página: si la red no contesta en 7 s, sale la copia guardada
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'manifest.webmanifest']).catch(() => { }))); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  // las lobbies (imágenes grandes) salen al instante de la copia guardada y se actualizan por detrás
  if (/\/assets\/lobby_/.test(u.pathname)) { e.respondWith(caches.match(KEY(r)).then(m => { const net = GET(r).then(res => { if (res.ok) SAVE(r, res.clone()); return res; }).catch(() => m || Response.error()); return m || net; })); return; }
  // los vídeos no se guardan (pesan mucho y se piden por trozos)
  if (/\/assets\/videos\//.test(u.pathname) || r.headers.has('range')) return;
  // siempre primero la red (así nunca se queda un archivo viejo); sin conexión, la copia guardada
  e.respondWith((r.mode === 'navigate' ? PRISA(r) : GET(r)).then(res => { if (res.ok && res.status === 200) SAVE(r, res.clone()); return res; })
    .catch(() => caches.match(KEY(r)).then(m => m || (r.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
// notificaciones: al tocar una, abre el juego
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : self.clients.openWindow('./'))); });
self.addEventListener('push', e => { let d = {}; try { d = e.data.json(); } catch (x) { d = { title: 'GREVOS', body: e.data ? e.data.text() : '' }; } e.waitUntil(self.registration.showNotification(d.title || 'GREVOS', { body: d.body || '', icon: 'assets/icon-192.png', badge: 'assets/icon-192.png', tag: d.tag || 'grevos' })); });
