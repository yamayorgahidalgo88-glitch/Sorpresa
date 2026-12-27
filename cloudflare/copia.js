// GREVOS · copia de seguridad diaria de las cuentas. La hace sola Cloudflare cada noche (cron en wrangler.jsonc) y la guarda en su almacén
// «grevos-copias» (KV), que es otra empresa distinta de la base de datos (Supabase). Cada copia se borra sola a los 14 días. Nunca va a GitHub.
//   <día>/p<n>, <día>/s<n> = trozos (fichas, partidas) · <día>/ok = copia terminada, con cuántas filas tiene
// Las páginas se pasan tal cual, sin abrirlas: así casi no gasta CPU (el plan gratis da 10 ms).
// RECUPERAR: tools/copia.sh deja la orden en la clave «restaurar» y el siguiente cron la cumple. No hay ninguna dirección web para hacerlo.
const GRUPOS = { p: [['users/', 'tags/', 'clubs/', 'clubidx', 'email/', 'push/', 'gu/', 'guerra/', 'stats/', 'alias/', 'bajas/', 'fama/', 'denuncias/'], 400], s: [['save/'], 50] }, DIAS = 14 * 86400;
const base = env => ({ T: env.SUPABASE_URL.replace(/\/+$/, '') + '/rest/v1/kv', H: { apikey: env.SUPABASE_KEY, ...(env.SUPABASE_KEY.startsWith('eyJ') ? { Authorization: 'Bearer ' + env.SUPABASE_KEY } : {}), 'Content-Type': 'application/json' } });
async function pide(url, opt) { const r = await fetch(url, opt); if (!r.ok) throw new Error('base ' + r.status); return r; }

export async function copia(env, nombre = new Date().toISOString().slice(0, 10)) {
  const { T, H } = base(env), res = { t: Date.now(), filas: {}, trozos: {} };
  for (const [g, [pre, n]] of Object.entries(GRUPOS)) {
    let i = 0, total = 1; const or = encodeURIComponent('(' + pre.map(p => `path.like.${p}*`).join(',') + ')');
    for (; i * n < total; i++) {
      const r = await pide(`${T}?or=${or}&select=path,data&order=path&limit=${n}&offset=${i * n}`, { headers: { ...H, Prefer: 'count=exact' } });
      total = +(r.headers.get('content-range') || '').split('/')[1] || 0; if (!total) { await r.body?.cancel(); break; }
      await env.COPIAS.put(`${nombre}/${g}${i}`, await r.arrayBuffer(), { expirationTtl: DIAS });
    }
    res.filas[g] = total; res.trozos[g] = i;
  }
  if (!res.filas.p) throw new Error('copia vacía');
  await env.COPIAS.put(nombre + '/ok', JSON.stringify(res), { expirationTtl: DIAS }); return res;
}

async function restaura(env, o) {   // o: { dia, solo: [rutas] } — sin «solo», todo
  const { T, H } = base(env), ok = await env.COPIAS.get(o.dia + '/ok', 'json'); if (!ok) return { error: 'No hay copia terminada de ' + o.dia };
  const antes = 'antes-' + new Date().toISOString().slice(0, 16).replace(':', ''); await copia(env, antes);   // por si acaso, primero se guarda cómo está todo ahora
  const mete = body => pide(T, { method: 'POST', headers: { ...H, Prefer: 'resolution=merge-duplicates,return=minimal' }, body }); let n = 0;
  for (const g of Object.keys(GRUPOS)) for (let i = 0; i < ok.trozos[g]; i++) {
    let t = await env.COPIAS.get(`${o.dia}/${g}${i}`, 'text'); if (!t) return { error: 'Falta el trozo ' + g + i };
    if (o.solo) { const L = JSON.parse(t).filter(x => o.solo.includes(x.path)); n += L.length; if (!L.length) continue; t = JSON.stringify(L); }
    await mete(t);
  }
  // quien borró su cuenta después de la copia no vuelve: se apunta en «bajas» y la limpieza diaria la borra entera otra vez
  const B = (await (await pide(`${T}?path=like.borradas/*&select=path`, { headers: H })).json()).map(x => x.path.slice(9)); if (B.length) await mete(JSON.stringify(B.map(p => ({ path: 'bajas/' + p, data: { t: 1, r: 1 } }))));
  return { dia: o.dia, filas: o.solo ? n : ok.filas, antes, bajas: B.length };
}

export async function noche(env) {
  if (!env.COPIAS || !env.SUPABASE_KEY) return;
  const o = await env.COPIAS.get('restaurar', 'json');
  if (o) { await env.COPIAS.delete('restaurar'); let r; try { r = await restaura(env, o); } catch (e) { r = { error: String(e && e.message) }; } await env.COPIAS.put('restaurado', JSON.stringify({ t: Date.now(), ...r })); return; }
  await copia(env);
}
