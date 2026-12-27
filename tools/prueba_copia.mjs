// Prueba de la copia de seguridad con una base de datos y un almacén de mentira. Uso: node tools/prueba_copia.mjs
import { createServer } from 'node:http'; import { noche } from '../cloudflare/copia.js';
let DB = new Map(); const like = (p, v) => p.startsWith(v.replace(/\*$/, ''));
const srv = createServer(async (q, r) => { const u = new URL(q.url, 'http://x'), P = u.searchParams; let b = ''; for await (const c of q) b += c;
  if (q.method === 'POST') { for (const x of JSON.parse(b)) DB.set(x.path, x.data); r.statusCode = 201; return r.end(); }
  let L = [...DB].map(([path, data]) => ({ path, data })).sort((a, b) => a.path < b.path ? -1 : 1); const or = P.get('or'), pa = P.get('path');
  if (or) { const F = or.slice(1, -1).split(',').map(x => x.replace('path.like.', '')); L = L.filter(x => F.some(f => like(x.path, f))); } if (pa) L = L.filter(x => like(x.path, pa.replace('like.', '')));
  const o = +P.get('offset') || 0, n = +P.get('limit') || 1000, S = L.slice(o, o + n); r.setHeader('Content-Range', (S.length ? o + '-' + (o + S.length - 1) : '*') + '/' + L.length); r.end(JSON.stringify(P.get('select') === 'path' ? S.map(({ path }) => ({ path })) : S)); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const KV = new Map(), env = { SUPABASE_URL: 'http://127.0.0.1:' + srv.address().port, SUPABASE_KEY: 'x', COPIAS: { async put(k, v) { KV.set(k, typeof v === 'string' ? v : new TextDecoder().decode(v)); }, async get(k, t) { const v = KV.get(k); return v == null ? null : t === 'json' ? JSON.parse(v) : v; }, async delete(k) { KV.delete(k); } } };
let mal = 0; const ok = (t, c, x) => { if (!c) mal++; console.log(c ? 'BIEN' : 'MAL ', t, c ? '' : x); };
for (let i = 0; i < 950; i++) { DB.set(`users/j${i}.json`, { name: 'j' + i }); DB.set(`tags/T${i}.json`, { name: 'j' + i }); } for (let i = 0; i < 120; i++) DB.set(`save/T${i}.json`, { prog: i }); DB.set('clubidx.json', { names: [] }); DB.set('aqui/x/y.json', {}); DB.set('bugs/a.json', {});
await noche(env); const dia = new Date().toISOString().slice(0, 10), R = JSON.parse(KV.get(dia + '/ok')); ok('copia', R.filas.p === 1901 && R.filas.s === 120 && R.trozos.p === 5 && R.trozos.s === 3, R); ok('sin lo que no hace falta', ![...KV.values()].some(v => /aqui\/|bugs\//.test(v)));
const orig = JSON.stringify([...DB].sort()); DB.delete('users/j5.json'); DB.set('users/j6.json', { name: 'roto' }); KV.set('restaurar', JSON.stringify({ dia, solo: ['users/j5.json'] })); await noche(env); ok('una sola persona', DB.get('users/j5.json').name === 'j5' && DB.get('users/j6.json').name === 'roto', KV.get('restaurado'));
for (const k of [...DB.keys()]) if (/^(users|save|tags)/.test(k)) DB.delete(k); KV.set('restaurar', JSON.stringify({ dia })); await noche(env); ok('sin cuentas no hace copia vacía encima', !DB.has('x')); ok('todo igual que antes', JSON.stringify([...DB].sort()) === orig, KV.get('restaurado'));
DB.set('borradas/T9.json', { t: 1 }); KV.set('restaurar', JSON.stringify({ dia })); await noche(env); ok('la cuenta borrada no vuelve', DB.get('bajas/T9.json').r === 1); KV.set('restaurar', JSON.stringify({ dia: '1999-01-01' })); await noche(env); ok('día sin copia: no toca nada', /No hay copia/.test(KV.get('restaurado')));
srv.close(); console.log(mal ? mal + ' MAL' : 'TODO BIEN'); process.exit(mal ? 1 : 0);
