// GREVOS · manda un aviso al móvil de UN jugador (si tiene las notificaciones activadas). Nunca falla: si no se puede, no pasa nada.
const store = require('./_store');
const pathOf = name => 'push/' + encodeURIComponent(String(name).toLowerCase()) + '.json';
module.exports = {
  pathOf,
  async send(name, msg) {
    try {
      if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) return false;
      const sub = await store.read(pathOf(name)); if (!sub) return false;
      const wp = await import('web-push'), webpush = wp.default || wp;
      webpush.setVapidDetails('https://batalla-de-bestias.vercel.app', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
      try { await webpush.sendNotification({ endpoint: sub.endpoint, keys: sub.keys }, JSON.stringify(msg), { TTL: 24 * 3600, timeout: 4000 }); return true; }
      catch (e) { if (e.statusCode === 404 || e.statusCode === 410) await store.remove(pathOf(name)); else console.error('aviso', e.statusCode || e.message); return false; }
    } catch (e) { console.error('aviso', e.message); return false; }
  },
};
