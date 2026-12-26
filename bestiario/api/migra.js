// GREVOS · mudanza de la base de datos (26-12-2026): copia la tabla kv de la Supabase antigua a la nueva. TEMPORAL: borrar al acabar.
// Solo funciona con el código secreto (aquí solo está su huella) y nunca devuelve datos ni claves, solo recuentos. No escribe ni borra nada en la antigua.
const crypto = require('crypto');
const HUELLA = '02614d633de4755231a92b0e7c22970061cc6a89522b2d9ca80238aeb4df28ee';
const base = (url, key) => {
  const T = String(url || '').replace(/\/+$/, '') + '/rest/v1/kv', H = x => ({ apikey: key, ...(key.startsWith('eyJ') ? { Authorization: 'Bearer ' + key } : {}), 'Content-Type': 'application/json', ...x });
  const call = async (u, o) => { const r = await fetch(u, o); if (!r.ok) throw new Error(r.status + ' ' + (await r.text()).slice(0, 160)); return r; }, q = encodeURIComponent;
  return {
    n: async () => +((await call(T + '?select=path&limit=1', { headers: H({ Prefer: 'count=exact' }) })).headers.get('content-range') || '').split('/')[1],
    pag: async (tras, n, cols) => (await call(`${T}?select=${cols}&order=path&limit=${n}${tras ? '&path=gt.' + q(tras) : ''}`, { headers: H() })).json(),
    pon: filas => call(T, { method: 'POST', headers: H({ Prefer: 'resolution=merge-duplicates,return=minimal' }), body: JSON.stringify(filas) }),
    uno: async p => (await (await call(`${T}?path=eq.${q(p)}&select=path,data`, { headers: H() })).json())[0],
    quita: p => call(`${T}?path=eq.${q(p)}`, { method: 'DELETE', headers: H({ Prefer: 'return=minimal' }) }),
  };
};
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('Content-Type', 'application/json');
  const fin = (c, o) => { res.statusCode = c; res.end(JSON.stringify(o)); };
  const t = crypto.createHash('sha256').update(String(req.headers['x-mudanza'] || '')).digest();
  if (req.method !== 'POST' || !crypto.timingSafeEqual(t, Buffer.from(HUELLA, 'hex'))) return fin(404, { ok: false });
  const e = process.env; if (!e.SUPABASE_KEY_NUEVA || !e.SUPABASE_URL_NUEVA) return fin(200, { ok: false, msg: 'Falta la base nueva' });
  if (e.SUPABASE_URL_NUEVA === e.SUPABASE_URL) return fin(200, { ok: false, msg: 'Son la misma base' });
  const A = base(e.SUPABASE_URL, e.SUPABASE_KEY), B = base(e.SUPABASE_URL_NUEVA, e.SUPABASE_KEY_NUEVA);
  const { op, tras = '', n = 40 } = req.body || {};
  try {
    if (op === 'info') return fin(200, { ok: true, vieja: await A.n(), nueva: await B.n() });
    if (op === 'copia') { const f = await A.pag(tras, n, 'path,data'); if (f.length) await B.pon(f); return fin(200, { ok: true, n: f.length, tras: f.length === n ? f[n - 1].path : null }); }
    if (op === 'compara') {   // mismas claves y mismo contenido
      const f = await A.pag(tras, n, 'path,data'), g = await Promise.all(f.map(x => B.uno(x.path))); let mal = 0; f.forEach((x, i) => { if (!g[i] || JSON.stringify(g[i].data) !== JSON.stringify(x.data)) mal++; });
      return fin(200, { ok: true, n: f.length, mal, tras: f.length === n ? f[n - 1].path : null });
    }
    if (op === 'sobra') {   // en la NUEVA: quita lo que ya no está en la antigua (borrado mientras se copiaba)
      const f = await B.pag(tras, n, 'path'), g = await Promise.all(f.map(x => A.uno(x.path))); let q = 0; for (let i = 0; i < f.length; i++) if (!g[i]) { await B.quita(f[i].path); q++; }
      return fin(200, { ok: true, n: f.length, quitadas: q, tras: f.length === n ? f[n - 1].path : null });
    }
    fin(400, { ok: false, msg: 'op' });
  } catch (x) { fin(200, { ok: false, msg: String(x.message).slice(0, 200) }); }
};
