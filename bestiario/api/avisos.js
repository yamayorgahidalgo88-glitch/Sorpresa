// GREVOS · avisos diarios (cron de Vercel): manda una notificación a cada jugador suscrito
const store = require('./_store');

function message(now = new Date()) {
  const d = now.getUTCDay();
  if (d === 1) return { title: '👹 ¡Nuevo jefe semanal!', body: 'Hay un jefe nuevo esta semana y tus misiones semanales se han renovado.', tag: 'jefe' };
  return { title: '📜 Misiones nuevas', body: 'Tus misiones diarias se han renovado.', tag: 'misiones' };
}

// si estás en un club y hoy no has atacado a su jefe, el aviso es ese
const keyOf = n => String(n || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const enc = n => [...keyOf(n)].map(ch => /[a-z0-9_.-]/.test(ch) ? ch : '~' + ch.codePointAt(0).toString(16)).join('');
async function clubPending(path, day) {
  try {
    const name = decodeURIComponent(path.replace(/^push\//, '').replace(/\.json$/, ''));
    const u = await store.read('users/' + enc(name) + '.json'); if (!u || !u.club) return null;
    const B = await store.read('clubboss/' + enc(u.club) + '.json');
    if (B && B.day === day && (B.tried[keyOf(u.name)] || B.hp === 0)) return null;
    return { title: '👹 Jefe del club', body: 'Todavía no has atacado al jefe de tu club hoy.', tag: 'jefeclub' };
  } catch (e) { return null; }
}

module.exports = async (req, res) => {
  if (!process.env.CRON_SECRET || req.headers.authorization !== 'Bearer ' + process.env.CRON_SECRET) { res.statusCode = 401; return res.end('No autorizado'); }
  if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) { res.statusCode = 500; return res.end('Faltan las claves VAPID'); }
  const wp = await import('web-push'), webpush = wp.default || wp;
  webpush.setVapidDetails('https://batalla-de-bestias.vercel.app', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  const msg = JSON.stringify(message()), day = Math.floor(Date.now() / 864e5);
  let sent = 0, gone = 0, failed = 0;
  const subs = await store.list('push/');
  await Promise.all(subs.map(async b => {
    try { const own = await clubPending(b.path, day); await webpush.sendNotification(b.data, own ? JSON.stringify(own) : msg, { TTL: 6 * 3600, timeout: 8000 }); sent++; }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { gone++; await store.remove(b.path).catch(() => { }); } else failed++; }
  }));
  res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify({ ok: true, sent, gone, failed }));
};
