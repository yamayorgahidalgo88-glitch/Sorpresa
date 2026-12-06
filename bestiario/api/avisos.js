// GREVOS · avisos diarios (cron de Vercel): manda una notificación a cada jugador suscrito
const { list, get, del } = require('@vercel/blob');

function message(now = new Date()) {
  const d = now.getUTCDay();
  if (d === 1) return { title: '👹 ¡Nuevo jefe semanal!', body: 'Hay un jefe nuevo esta semana y tus misiones semanales se han renovado.', tag: 'jefe' };
  return { title: '📜 Misiones nuevas', body: 'Tus misiones diarias se han renovado y la primera victoria del día da +100 monedas.', tag: 'misiones' };
}

module.exports = async (req, res) => {
  if (!process.env.CRON_SECRET || req.headers.authorization !== 'Bearer ' + process.env.CRON_SECRET) { res.statusCode = 401; return res.end('No autorizado'); }
  if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) { res.statusCode = 500; return res.end('Faltan las claves VAPID'); }
  const wp = await import('web-push'), webpush = wp.default || wp;
  webpush.setVapidDetails('https://batalla-de-bestias.vercel.app', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  const msg = JSON.stringify(message());
  let sent = 0, gone = 0, failed = 0, cursor;
  do {
    const page = await list({ prefix: 'push/', cursor, limit: 1000 }); cursor = page.hasMore ? page.cursor : null;
    await Promise.all(page.blobs.map(async b => {
      try {
        const r = await get(b.pathname, { access: 'private', useCache: false }); const sub = JSON.parse(await new Response(r.stream).text());
        await webpush.sendNotification(sub, msg, { TTL: 6 * 3600, timeout: 8000 }); sent++;
      } catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { gone++; await del(b.url).catch(() => { }); } else failed++; }
    }));
  } while (cursor);
  res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify({ ok: true, sent, gone, failed }));
};
