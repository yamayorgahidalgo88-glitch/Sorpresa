// GREVOS · almacén de datos (un JSON por clave). Elige solo:
//  1) Supabase (gratis, sin tarjeta) si hay SUPABASE_URL y SUPABASE_KEY  → tabla «kv» (path text primary key, data jsonb)
//  2) Vercel Blob si hay BLOB_READ_WRITE_TOKEN
//  3) carpeta local (pruebas)
// Operaciones: read, create (falla si existe), write, swap (solo si la versión v no ha cambiado), ver, remove, list(prefijo) · de una vez: muchos(rutas), escribe([{path,data}]), quita(rutas).
const E = process.env, NUEVA = E.SUPABASE_URL_NUEVA && E.SUPABASE_KEY_NUEVA;   // en Vercel manda la base nueva (26-12-2026); en Cloudflare SUPABASE_URL ya es la nueva
const SB_URL = ((NUEVA ? E.SUPABASE_URL_NUEVA : E.SUPABASE_URL) || '').replace(/\/+$/, ''), SB_KEY = (NUEVA ? E.SUPABASE_KEY_NUEVA : E.SUPABASE_KEY) || '';

const S = SB_URL && SB_KEY ? (() => {
  const H = (extra = {}) => ({ apikey: SB_KEY, ...(SB_KEY.startsWith('eyJ') ? { Authorization: 'Bearer ' + SB_KEY } : {}), 'Content-Type': 'application/json', ...extra });
  const T = SB_URL + '/rest/v1/kv', q = p => encodeURIComponent(p);
  const call = async (url, opt) => { const r = await fetch(url, opt); if (!r.ok) throw new Error('Supabase ' + r.status + ' ' + (await r.text()).slice(0, 200)); return r; };
  return {
    async read(path) { const rows = await (await call(`${T}?path=eq.${q(path)}&select=data`, { headers: H() })).json(); return rows.length ? rows[0].data : null; },
    async create(path, data) {   // falla (false) si ya existe
      const rows = await (await call(T, { method: 'POST', headers: H({ Prefer: 'resolution=ignore-duplicates,return=representation' }), body: JSON.stringify({ path, data }) })).json();
      return rows.length > 0;
    },
    async write(path, data) { await call(T, { method: 'POST', headers: H({ Prefer: 'resolution=merge-duplicates,return=minimal' }), body: JSON.stringify({ path, data }) }); },
    async swap(path, v, data) {   // escribe solo si nadie lo ha cambiado antes (data.v sigue siendo v): varios jugadores a la vez sin pisarse
      const rows = await (await call(`${T}?path=eq.${q(path)}&data->>v=eq.${+v}&select=path`, { method: 'PATCH', headers: H({ Prefer: 'return=representation' }), body: JSON.stringify({ data }) })).json(); return rows.length > 0;
    },
    async ver(path) { const rows = await (await call(`${T}?path=eq.${q(path)}&select=v:data->>v`, { headers: H() })).json(); return rows.length ? +rows[0].v : null; },   // solo el número de versión
    async remove(path) { await call(`${T}?path=eq.${q(path)}`, { method: 'DELETE', headers: H({ Prefer: 'return=minimal' }) }); },
    async list(prefix) {   // de 1000 en 1000: la base de datos no devuelve más de una vez
      const out = []; for (; ;) { const L = await (await call(`${T}?path=like.${q(prefix)}*&select=path,data&order=path&limit=1000&offset=${out.length}`, { headers: H() })).json(); out.push(...L); if (L.length < 1000) return out; }
    },
    async muchos(paths) {   // varias fichas de una sola vez: { ruta: datos }
      const o = {}; for (let i = 0; i < paths.length; i += 60) for (const x of await (await call(`${T}?path=in.(${q(paths.slice(i, i + 60).map(p => '"' + p + '"').join(','))})&select=path,data`, { headers: H() })).json()) o[x.path] = x.data; return o;
    },
    async escribe(rows) { if (rows.length) await call(T, { method: 'POST', headers: H({ Prefer: 'resolution=merge-duplicates,return=minimal' }), body: JSON.stringify(rows) }); },   // [{ path, data }]
    async rutas(prefix) { const out = []; for (; ;) { const L = await (await call(`${T}?path=like.${q(prefix)}*&select=path&order=path&limit=1000&offset=${out.length}`, { headers: H() })).json(); out.push(...L.map(x => x.path)); if (L.length < 1000) return out; } },
    async quita(paths) { for (let i = 0; i < paths.length; i += 60) await call(`${T}?path=in.(${q(paths.slice(i, i + 60).map(p => '"' + p + '"').join(','))})`, { method: 'DELETE', headers: H({ Prefer: 'return=minimal' }) }); },
  };
})() : process.env.BLOB_READ_WRITE_TOKEN ? (() => {
  const { put, get, del, list } = require('@vercel/blob');
  return {
    async read(path) {
      const r = await get(path, { access: 'private', useCache: false }).catch(e => { if (/not.?found/i.test(e.name + e.message)) return null; throw e; });
      if (!r || !r.stream) return null;
      return JSON.parse(await new Response(r.stream).text());
    },
    async create(path, data) {
      try { await put(path, JSON.stringify(data), { access: 'private', addRandomSuffix: false, allowOverwrite: false, contentType: 'application/json' }); return true; }
      catch (e) { if (/exist|already|precondition|conflict/i.test(e.name + e.message)) return false; throw e; }
    },
    async write(path, data) { await put(path, JSON.stringify(data), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' }); },
    async swap(path, v, data) { const d = await this.read(path); if (!d || d.v !== v) return false; await this.write(path, data); return true; },
    async ver(path) { const d = await this.read(path); return d ? d.v : null; },
    async remove(path) { await del(path); },
    async list(prefix) {
      const out = []; let cursor;
      do { const pg = await list({ prefix, cursor, limit: 1000 }); cursor = pg.hasMore ? pg.cursor : null; for (const b of pg.blobs) out.push({ path: b.pathname, data: await this.read(b.pathname) }); } while (cursor);
      return out;
    },
  };
})() : (() => {
  const fs = require('fs'), dir = process.env.GREVOS_DATA || '/tmp/grevos-data';
  const f = p => require('path').join(dir, p.replace(/\//g, '__'));
  fs.mkdirSync(dir, { recursive: true });
  return {
    async read(p) { try { return JSON.parse(fs.readFileSync(f(p), 'utf8')); } catch (e) { return null; } },
    async create(p, d) { try { fs.writeFileSync(f(p), JSON.stringify(d), { flag: 'wx' }); return true; } catch (e) { return false; } },
    async write(p, d) { fs.writeFileSync(f(p), JSON.stringify(d)); },
    async swap(p, v, d) { let o = null; try { o = JSON.parse(fs.readFileSync(f(p), 'utf8')); } catch (e) { } if (!o || o.v !== v) return false; fs.writeFileSync(f(p), JSON.stringify(d)); return true; },
    async ver(p) { const d = await this.read(p); return d ? d.v : null; },
    async remove(p) { try { fs.unlinkSync(f(p)); } catch (e) { } },
    async list(prefix) { const k = prefix.replace(/\//g, '__'); return fs.readdirSync(dir).filter(n => n.startsWith(k)).map(n => ({ path: n.replace(/__/g, '/'), data: JSON.parse(fs.readFileSync(require('path').join(dir, n), 'utf8')) })); },
  };
})();
// donde no hay forma de hacerlo todo de una vez (Vercel Blob y carpeta local), una por una
S.muchos = S.muchos || (async paths => { const o = {}; await Promise.all(paths.map(async p => { const d = await S.read(p); if (d) o[p] = d; })); return o; });
S.escribe = S.escribe || (async rows => { for (const x of rows) await S.write(x.path, x.data); });
S.quita = S.quita || (async paths => { for (const p of paths) await S.remove(p); });
S.rutas = S.rutas || (async prefix => (await S.list(prefix)).map(x => x.path));   // solo los nombres, sin los datos
module.exports = S;
