// GREVOS · cuentas y amigos. Una sola función: POST /api/cuenta  { op, ... }
// Guarda un JSON por jugador en Vercel Blob (privado): users/<clave>.json
// Sin contraseña: cada dispositivo guarda un token secreto; aquí solo se guarda su hash.
const crypto = require('crypto');

/* ---------- almacenamiento: Vercel Blob en producción, carpeta local para pruebas ---------- */
const store = process.env.BLOB_READ_WRITE_TOKEN ? (() => {
  const { put, get, del } = require('@vercel/blob');
  return {
    async read(path) {
      const r = await get(path, { access: 'private', useCache: false }).catch(e => { if (/not.?found/i.test(e.name + e.message)) return null; throw e; });
      if (!r || !r.stream) return null;
      return JSON.parse(await new Response(r.stream).text());
    },
    async create(path, data) {   // falla si ya existe
      try { await put(path, JSON.stringify(data), { access: 'private', addRandomSuffix: false, allowOverwrite: false, contentType: 'application/json' }); return true; }
      catch (e) { if (/exist|already|precondition|conflict/i.test(e.name + e.message)) return false; throw e; }
    },
    async write(path, data) { await put(path, JSON.stringify(data), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' }); },
    async remove(path) { await del(path); },
  };
})() : (() => {
  const fs = require('fs'), dir = process.env.GREVOS_DATA || '/tmp/grevos-data';
  const f = p => require('path').join(dir, p.replace(/\//g, '__'));
  fs.mkdirSync(dir, { recursive: true });
  return {
    async read(p) { try { return JSON.parse(fs.readFileSync(f(p), 'utf8')); } catch (e) { return null; } },
    async create(p, d) { try { fs.writeFileSync(f(p), JSON.stringify(d), { flag: 'wx' }); return true; } catch (e) { return false; } },
    async write(p, d) { fs.writeFileSync(f(p), JSON.stringify(d)); },
    async remove(p) { try { fs.unlinkSync(f(p)); } catch (e) { } },
  };
})();

/* ---------- utilidades ---------- */
const keyOf = n => String(n || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const validName = n => typeof n === 'string' && /^[\p{L}\p{N} _.-]{3,14}$/u.test(n.trim()) && n.trim() === n.replace(/\s+/g, ' ').trim();
// ruta segura: el almacén no encuentra archivos con espacios o %XX en el nombre (las cuentas con espacio no se podían leer: «Dani Repp»)
const pathOf = n => 'users/' + [...keyOf(n)].map(ch => /[a-z0-9_.-]/.test(ch) ? ch : '~' + ch.codePointAt(0).toString(16)).join('') + '.json';
const hash = t => crypto.createHash('sha256').update(String(t || '')).digest('hex');
const PUBLIC = ['avatar', 'frame', 'mastery', 'bg', 'fav', 'favLv', 'streak', 'bestStreak', 'trophies', 'clan', 'wins', 'torDay', 'torF', 'bossWk', 'bossPct'];
const cleanProfile = p => { const o = {}; for (const k of PUBLIC) if (p && p[k] !== undefined) o[k] = typeof p[k] === 'number' ? Math.max(0, Math.min(1e6, Math.round(p[k]))) : String(p[k]).slice(0, 40); return o; };
const pub = u => ({ name: u.name, code: u.code, profile: u.profile || {} });
class Err extends Error { constructor(code, msg) { super(msg); this.code = code; } }
// REINICIO de todas las cuentas: las creadas antes de este momento ya no cuentan (su nombre y su código quedan libres)
const EPOCH = 1796464101000;   // 3º reinicio total (5-12-2026)
const DEV_CODES = ['LUVP9LJJ', 'V9UCGRVJ'];   // cuentas de desarrollo: no se reinician
const alive = u => !!u && (u.created >= EPOCH || DEV_CODES.includes(u.code));
async function readUser(name) { const u = await store.read(pathOf(name)); return alive(u) ? u : null; }
async function load(name) { const u = await readUser(name); if (!u) throw new Err(404, 'No hay ningún jugador con ese código'); return u; }
async function auth(name, token) {
  let u = await readUser(name);
  if (!u) {
    throw new Err(404, 'No hay ningún jugador con ese código o nombre');
  }
  if (u.tokenHash !== hash(token) && !(u.tokenHashes || []).includes(hash(token))) throw new Err(403, 'Sesión no válida');   // tokenHashes: otros dispositivos que entraron con el correo
  return u;
}
/* Código único de jugador (como las etiquetas de Brawl Stars): 8 caracteres del alfabeto 0289PYLQGRJCUV (sin letras que se confundan). Índice: tags/<código>.json */
const TAGCH = '0289PYLQGRJCUV';
const tagPath = c => 'tags/' + c + '.json';
const normTag = t => String(t || '').toUpperCase().replace(/[\s#._-]/g, '').replace(/O/g, '0').replace(/B/g, '8').replace(/Z/g, '2').replace(/D/g, '0');   // letras que se confunden
const isTag = t => /^[0289PYLQGRJCUV]{5,10}$/.test(t);
async function claimTag(name) {   // reserva un código libre para ese nombre
  for (let i = 0; i < 30; i++) {
    const c = Array.from(crypto.randomBytes(8), b => TAGCH[b % TAGCH.length]).join('');
    if (await store.create(tagPath(c), { name })) return c;
  }
  throw new Err(500, 'No se pudo generar el código');
}
// CÓDIGOS v2 (3-12-2026): todas las cuentas reciben un código nuevo y se comprueba que el buscador (tags/<código>.json) lo tiene
const CODE_V = 2;
async function ensureCode(u) {
  let ok = u.code && u.codeV === CODE_V;
  if (ok) { const t = await store.read(tagPath(u.code)); ok = !!(t && keyOf(t.name) === keyOf(u.name)); if (!ok && !t) ok = await store.create(tagPath(u.code), { name: u.name }); }
  if (!ok) {
    const oldc = u.code; u.code = await claimTag(u.name); u.codeV = CODE_V; await store.write(pathOf(u.name), u);
    if (oldc && oldc !== u.code) { const t = await store.read(tagPath(oldc)); if (t && keyOf(t.name) === keyOf(u.name)) await store.remove(tagPath(oldc)); }
  }
  return u.code;
}
async function resolve(to) {   // acepta el código (con o sin #) o, si no, el nombre
  const c = normTag(to);
  if (isTag(c)) for (let i = 0; i < 2; i++) {   // un reintento por si el índice tarda en verse
    const t = await store.read(tagPath(c)); if (t && t.name) { const u = await readUser(t.name); if (u && u.code === c) return u; }
    if (i === 0) await new Promise(r => setTimeout(r, 700));
  }
  const u = await readUser(to); if (u) return u;
  throw new Err(404, isTag(c) ? `No hay ningún jugador con el código #${c}. Si tu amigo creó la cuenta antes del reinicio, tiene que abrir el juego otra vez para tener su código nuevo.` : 'No hay ningún jugador con ese código o nombre');
}
const meOf = u => ({ name: u.name, code: u.code, friends: u.friends, requests: u.requests, sent: u.sent, codes: u.fc || {}, renames: u.renames || 0, club: u.club || '', clubInv: u.clubInv || [] });   // codes: código de cada amigo (para ver si está conectado y invitarle)
async function fillCodes(u) {   // guarda el código de cada amigo en tu ficha (los amigos antiguos no lo tenían)
  let ch = false; u.fc = u.fc || {};
  for (const n of u.friends) if (!u.fc[n] || u.fcV !== CODE_V) { try { const f = await load(n); u.fc[n] = await ensureCode(f); ch = true; } catch (e) { } }
  if (ch || u.fcV !== CODE_V) { u.fcV = CODE_V; await store.write(pathOf(u.name), u); }
}
const uniq = a => [...new Set(a)];
const same = (a, b) => keyOf(a) === keyOf(b);

/* ---------- operaciones ---------- */
const OPS = {
  async check({ name }) { if (!validName(name)) return { ok: false, libre: false, msg: 'Nombre no válido' }; return { ok: true, libre: !(await readUser(name)) }; },
  async register({ name, token, profile }) {
    if (!validName(name)) throw new Err(400, 'El nombre debe tener entre 3 y 14 letras o números');
    if (!token || String(token).length < 20) throw new Err(400, 'Falta el token');
    const code = await claimTag(name.trim());
    const u = { name: name.trim(), code, codeV: CODE_V, tokenHash: hash(token), created: Date.now(), profile: cleanProfile(profile), friends: [], requests: [], sent: [] };
    // 1) nombre nunca usado: se crea (atómico, nadie más puede quedárselo a la vez)
    if (!(await store.create(pathOf(name), u))) {
      // 2) ya hay un archivo con ese nombre: si es una cuenta actual, está en uso; si es de antes del reinicio o de una cuenta borrada, queda libre
      let old = null;
      for (let i = 0; i < 4 && !old; i++) { old = await store.read(pathOf(name)); if (!old) await new Promise(r => setTimeout(r, 500)); }
      if (alive(old)) { await store.remove(tagPath(code)); throw new Err(409, 'Ese nombre ya está en uso'); }
      await store.write(pathOf(name), u);
    }
    return { ok: true, me: meOf(u) };
  },
  async me({ name, token }) {
    const u = await auth(name, token);
    try {   // quita de sus listas a los jugadores que ya no existen (reinicio)
      let ch = false;
      for (const k of ['friends', 'requests', 'sent']) { const keep = []; for (const n of u[k] || []) { if (await readUser(n)) keep.push(n); else ch = true; } u[k] = keep; }
      if (ch) await store.write(pathOf(u.name), u);
    } catch (e) { console.error('limpieza', e); }
    try { await ensureCode(u); await fillCodes(u); } catch (e) { console.error('codigo', e); } return { ok: true, me: meOf(u) };
  },
  async save({ name, token, profile }) { const u = await auth(name, token); u.profile = cleanProfile(profile); await store.write(pathOf(u.name), u); return { ok: true }; },
  async find({ name, token, to }) { await auth(name, token); const u = await resolve(to); return { ok: true, user: pub(u) }; },
  async invite({ name, token, to }) {
    const u = await auth(name, token);
    const t = await resolve(to);
    if (same(name, t.name)) throw new Err(400, 'No puedes invitarte a ti mismo');
    if (u.friends.some(f => same(f, t.name))) throw new Err(400, 'Ya sois amigos');
    if (u.requests.some(f => same(f, t.name))) return OPS.respond({ name, token, from: t.name, accept: true });   // ya te había invitado él: amigos directamente
    t.requests = uniq([...t.requests.filter(f => !same(f, u.name)), u.name]); u.sent = uniq([...u.sent.filter(f => !same(f, t.name)), t.name]);
    await store.write(pathOf(t.name), t); await store.write(pathOf(u.name), u);
    return { ok: true, msg: 'Invitación enviada a ' + t.name, me: meOf(u) };
  },
  async respond({ name, token, from, accept }) {
    const u = await auth(name, token), f = await load(from);
    u.requests = u.requests.filter(x => !same(x, f.name)); f.sent = f.sent.filter(x => !same(x, u.name));
    if (accept) { u.friends = uniq([...u.friends, f.name]); f.friends = uniq([...f.friends.filter(x => !same(x, u.name)), u.name]); u.sent = u.sent.filter(x => !same(x, f.name)); f.requests = f.requests.filter(x => !same(x, u.name)); await ensureCode(u); await ensureCode(f); u.fc = { ...(u.fc || {}), [f.name]: f.code }; f.fc = { ...(f.fc || {}), [u.name]: u.code }; }
    await store.write(pathOf(f.name), f); await store.write(pathOf(u.name), u);
    return { ok: true, me: meOf(u) };
  },
  async unfriend({ name, token, who }) {
    const u = await auth(name, token), f = await load(who);
    u.friends = u.friends.filter(x => !same(x, f.name)); f.friends = f.friends.filter(x => !same(x, u.name));
    await store.write(pathOf(f.name), f); await store.write(pathOf(u.name), u);
    return { ok: true, me: meOf(u) };
  },
  async profile({ name, token, of }) {   // solo puedes ver el perfil de tus amigos
    const u = await auth(name, token);
    const t = await load(of);
    if (!same(name, of) && !u.friends.some(f => same(f, of)) && !(u.club && t.club && keyOf(u.club) === keyOf(t.club))) throw new Err(403, 'Solo puedes ver el perfil de tus amigos y de tu club');
    return { ok: true, user: pub(t) };
  },
  async rename({ name, token, newName }) {   // cambiar de nombre: mueve la ficha, actualiza el código y las listas de los amigos
    const u = await auth(name, token), nn = String(newName || '').replace(/\s+/g, ' ').trim();
    if (!validName(nn)) throw new Err(400, 'El nombre debe tener entre 3 y 14 letras o números');
    if (nn === u.name) throw new Err(400, 'Ese ya es tu nombre');
    const old = u.name; u.name = nn; u.renames = (u.renames || 0) + 1;
    if (!same(old, nn)) {
      if (!(await store.create(pathOf(nn), u))) { const o = await store.read(pathOf(nn)); if (alive(o)) throw new Err(409, 'Ese nombre ya está en uso'); await store.write(pathOf(nn), u); }
      await store.remove(pathOf(old));
    } else await store.write(pathOf(nn), u);
    if (u.code) await store.write(tagPath(u.code), { name: nn });
    for (const n of uniq([...(u.friends || []), ...(u.requests || []), ...(u.sent || [])])) {
      try {
        const f = await readUser(n); if (!f) continue;
        for (const k of ['friends', 'requests', 'sent']) f[k] = (f[k] || []).map(x => same(x, old) ? nn : x);
        if (f.fc) for (const k of Object.keys(f.fc)) if (same(k, old)) { f.fc[nn] = f.fc[k]; delete f.fc[k]; }
        await store.write(pathOf(f.name), f);
      } catch (e) { console.error('rename amigo', e); }
    }
    return { ok: true, me: meOf(u) };
  },
  async ranking({ name, token }) {   // tú y tus amigos: torneo de hoy y jefe de la semana (cada uno guarda su marca en su perfil)
    const u = await auth(name, token), out = [];
    for (const n of uniq([u.name, ...(u.friends || [])])) { try { const f = same(n, u.name) ? u : await readUser(n); if (f) { const p = f.profile || {}; out.push({ name: f.name, avatar: p.avatar || '', frame: p.frame || '', torDay: p.torDay || '', torF: p.torF || 0, bossWk: p.bossWk || '', bossPct: p.bossPct || 0 }); } } catch (e) { } }
    return { ok: true, list: out };
  },
  async mm({ name, token, code }) {   // cola online: si alguien espera (hace <15 s), te emparejas con él; si no, esperas tú
    await auth(name, token); code = String(code || '').slice(0, 12);
    const q = await store.read('mm/queue.json'), now = Date.now();
    if (q && q.code && q.name !== name && now - q.t < 15000) { await store.write('mm/queue.json', {}); return { ok: true, match: q.code }; }
    await store.write('mm/queue.json', { code, name, t: now }); return { ok: true, match: null };
  },
  async mmCancel({ name, token, code }) { await auth(name, token); const q = await store.read('mm/queue.json'); if (q && q.code === code) await store.write('mm/queue.json', {}); return { ok: true }; },
  async repSave({ name, token, rep }) {   // repetición compartida: se guarda con un id corto
    await auth(name, token); const txt = JSON.stringify(rep || {}); if (txt.length > 200000) throw new Err(400, 'Repetición demasiado grande');
    const id = require('crypto').randomBytes(6).toString('base64url'); await store.write('replays/' + id + '.json', rep); return { ok: true, id };
  },
  async repGet({ id }) { if (!/^[\w-]{6,12}$/.test(String(id || ''))) throw new Err(400, 'Enlace no válido'); const rep = await store.read('replays/' + id + '.json'); if (!rep) throw new Err(404, 'No existe'); return { ok: true, rep }; },
  async pushSub({ name, token, sub }) {   // guarda la suscripción a avisos del móvil/navegador
    await auth(name, token); if (!sub || !/^https:\/\//.test(String(sub.endpoint || '')) || !sub.keys) throw new Err(400, 'Suscripción no válida');
    await store.write('push/' + encodeURIComponent(name.toLowerCase()) + '.json', { endpoint: sub.endpoint, keys: { p256dh: String(sub.keys.p256dh), auth: String(sub.keys.auth) }, t: Date.now() }); return { ok: true };
  },
  async pushUnsub({ name, token }) { await auth(name, token); await store.remove('push/' + encodeURIComponent(name.toLowerCase()) + '.json'); return { ok: true }; },
  /* ---------- CORREO: vincular la cuenta a un correo (código de 6 cifras) y entrar desde otro dispositivo + guardado en la nube ---------- */
  async mailSend({ email, name, token }) {
    email = normMail(email); if (!email) throw new Err(400, 'Ese correo no es válido');
    if (!mailReady()) throw new Err(503, 'El inicio de sesión con correo aún no está activado');
    if (name) await auth(name, token);   // vincular: hay que tener la sesión abierta
    else if (!(await store.read(mailIdx(email)))) throw new Err(404, 'Ese correo no está vinculado a ninguna cuenta');
    const old = await store.read(mailCodePath(email)); if (old && Date.now() - old.t < 45000) throw new Err(429, 'Espera un poco antes de pedir otro código');
    const code = String(require('crypto').randomInt(0, 1e6)).padStart(6, '0');
    await store.write(mailCodePath(email), { h: hash(code + email), t: Date.now(), exp: Date.now() + 10 * 60000, tries: 0 });
    await sendMail(email, 'Tu código de GREVOS: ' + code, `<div style="font-family:sans-serif;text-align:center"><h2>GREVOS</h2><p>Tu código para entrar es:</p><p style="font-size:34px;letter-spacing:6px;font-weight:bold">${code}</p><p style="color:#888">Caduca en 10 minutos. Si no lo has pedido tú, ignora este correo.</p></div>`);
    return { ok: true };
  },
  async mailVerify({ email, code, name, token }) {
    email = normMail(email); const rec = email && await store.read(mailCodePath(email));
    if (!rec || Date.now() > rec.exp || rec.tries >= 5) throw new Err(400, 'El código ha caducado. Pide otro');
    if (rec.h !== hash(String(code || '').trim() + email)) { rec.tries++; await store.write(mailCodePath(email), rec); throw new Err(400, 'Código incorrecto'); }
    await store.remove(mailCodePath(email));
    if (name) {   // vincular este correo a la cuenta
      const u = await auth(name, token), idx = await store.read(mailIdx(email));
      if (idx && idx.code && idx.code !== u.code) throw new Err(409, 'Ese correo ya está vinculado a otra cuenta');
      if (u.email && u.email !== email) await store.remove(mailIdx(u.email));
      u.email = email; await store.write(pathOf(u.name), u); await store.write(mailIdx(email), { code: u.code, name: u.name });
      return { ok: true, linked: true };
    }
    const idx = await store.read(mailIdx(email)); if (!idx) throw new Err(404, 'Ese correo no está vinculado a ninguna cuenta');
    let u = await readUser(idx.name); if (!u || u.code !== idx.code) { const t = idx.code && await store.read(tagPath(idx.code)); u = t && t.name ? await readUser(t.name) : null; }
    if (!u) throw new Err(404, 'No se encuentra la cuenta de ese correo');
    const tok = require('crypto').randomBytes(24).toString('base64url');
    u.tokenHashes = [hash(tok), ...(u.tokenHashes || [])].slice(0, 6); await store.write(pathOf(u.name), u);
    const save = u.code ? await store.read(savePath(u.code)) : null;
    return { ok: true, name: u.name, token: tok, me: meOf(u), save: save && save.prog || null };
  },
  async cloudSave({ name, token, prog }) {
    const u = await auth(name, token); if (!u.email || !u.code) return { ok: true, skipped: true };
    const txt = JSON.stringify(prog || {}); if (txt.length > 400000) throw new Err(400, 'Partida demasiado grande');
    await store.write(savePath(u.code), { t: Date.now(), prog }); return { ok: true };
  },
  async mailInfo({ name, token }) { const u = await auth(name, token); return { ok: true, email: u.email || '', ready: mailReady() }; },
  async statPush({ name, token, chars, won }) {   // estadísticas globales de la semana
    await auth(name, token); chars = (Array.isArray(chars) ? chars : []).map(String).filter(c => /^[a-z]{2,12}$/.test(c)).slice(0, 6);
    const path = 'stats/' + weekId() + '.json', s = (await store.read(path)) || { uses: {}, wins: {}, games: 0 };
    for (const c of chars) { s.uses[c] = (s.uses[c] || 0) + 1; if (won) s.wins[c] = (s.wins[c] || 0) + 1; }
    s.games++; await store.write(path, s); return { ok: true };
  },
  async statGet() { const s = (await store.read('stats/' + weekId() + '.json')) || { uses: {}, wins: {}, games: 0 }; return { ok: true, week: weekId(), ...s }; },
  /* ---------- CLUBES: crear, unirse, invitar amigos; las copas del club = suma de las de sus miembros ---------- */
  async clubCreate({ name, token, club, shield, open }) {
    const u = await auth(name, token); if (u.club) throw new Err(400, 'Ya estás en un club. Sal primero');
    club = String(club || '').trim().replace(/\s+/g, ' '); if (!validClub(club)) throw new Err(400, 'El nombre del club debe tener de 3 a 10 letras, números o espacios');
    const c = { name: club, owner: u.name, members: [u.name], total: 0, created: Date.now(), shield: cleanShield(shield), open: open !== false, reqs: [], chat: [] };
    if (!(await store.create(clubPath(club), c))) throw new Err(409, 'Ya existe un club con ese nombre');
    u.club = club; await store.write(pathOf(u.name), u); await idxEdit(a => { if (!a.includes(club)) a.push(club); });
    return { ok: true, club: await clubView(c) };
  },
  async clubInfo({ name, token, club }) {
    const u = await auth(name, token); let c = await store.read(clubPath(club || u.club || '')); if (c) c = await shrinkClub(c);
    if (!c) { if (u.club && !club) { u.club = ''; await store.write(pathOf(u.name), u); } return { ok: true, club: null }; }
    const mine = c.members.some(m => keyOf(m) === keyOf(u.name)), v = await clubView(c); v.open = c.open !== false;
    if (mine) { v.chat = (c.chat || []).slice(-40); if (keyOf(c.owner) === keyOf(u.name)) v.reqs = (c.reqs || []).slice(0, 30); }
    return { ok: true, club: v, mine };
  },
  async clubList({ q }) {
    const idx = (await store.read('clubidx.json')) || { names: [] }, out = [];
    q = keyOf(q || '');
    for (const n of idx.names.slice(0, 80)) { if (q && !keyOf(n).includes(q)) continue; let c = await store.read(clubPath(n)); if (c) c = await shrinkClub(c); if (c) out.push({ name: c.name, owner: c.owner, count: c.members.length, total: c.total || 0, shield: cleanShield(c.shield), open: c.open !== false }); }
    out.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name)); return { ok: true, list: out.slice(0, 30) };
  },
  async clubJoin({ name, token, club }) {
    const u = await auth(name, token); if (u.club) throw new Err(400, 'Ya estás en un club');
    const c = await store.read(clubPath(club)); if (!c) throw new Err(404, 'Ese club ya no existe');
    if (c.members.length >= CLUB_MAX) throw new Err(400, 'El club está lleno');
    const invited = (u.clubInv || []).some(i => keyOf(i.club) === keyOf(c.name));
    if (c.open === false && !invited) {   // por invitación: el creador tiene que aceptar
      c.reqs = (c.reqs || []).filter(r => keyOf(r.name) !== keyOf(u.name)); c.reqs.push({ name: u.name, t: Date.now() }); c.reqs = c.reqs.slice(-30);
      await store.write(clubPath(c.name), c); return { ok: true, pending: true };
    }
    c.members.push(u.name); await store.write(clubPath(c.name), c);
    u.club = c.name; u.clubInv = (u.clubInv || []).filter(i => keyOf(i.club) !== keyOf(c.name)); await store.write(pathOf(u.name), u);
    return { ok: true, club: await clubView(c) };
  },
  async clubLeave({ name, token }) {
    const u = await auth(name, token); if (!u.club) return { ok: true };
    const c = await store.read(clubPath(u.club)); u.club = ''; await store.write(pathOf(u.name), u);
    if (c) {
      c.members = c.members.filter(m => keyOf(m) !== keyOf(u.name));
      if (!c.members.length) { await store.remove(clubPath(c.name)); await idxEdit(a => { const i = a.indexOf(c.name); if (i >= 0) a.splice(i, 1); }); }
      else { if (keyOf(c.owner) === keyOf(u.name)) c.owner = c.members[0]; await store.write(clubPath(c.name), c); }
    }
    return { ok: true };
  },
  async clubInvite({ name, token, friend }) {
    const u = await auth(name, token); if (!u.club) throw new Err(400, 'No estás en ningún club');
    if (!(u.friends || []).some(f => keyOf(f) === keyOf(friend))) throw new Err(400, 'Solo puedes invitar a tus amigos');
    const f = await readUser(friend); if (!f) throw new Err(404, 'Ese jugador no existe'); if (f.club) throw new Err(400, f.name + ' ya está en un club');
    f.clubInv = (f.clubInv || []).filter(i => keyOf(i.club) !== keyOf(u.club)); f.clubInv.unshift({ club: u.club, from: u.name }); f.clubInv = f.clubInv.slice(0, 10);
    await store.write(pathOf(f.name), f); return { ok: true };
  },
  async clubShield({ name, token, shield }) {   // solo el líder cambia el escudo
    const u = await auth(name, token); if (!u.club) throw new Err(400, 'No estás en ningún club');
    const c = await store.read(clubPath(u.club)); if (!c) throw new Err(404, 'Ese club ya no existe');
    if (keyOf(c.owner) !== keyOf(u.name)) throw new Err(403, 'Solo el creador del club puede cambiar el escudo');
    c.shield = cleanShield(shield); await store.write(clubPath(c.name), c); return { ok: true, shield: c.shield };
  },
  async clubOpen({ name, token, open }) {   // solo el líder: abierto o por invitación
    const u = await auth(name, token); const c = u.club && await store.read(clubPath(u.club)); if (!c) throw new Err(400, 'No estás en ningún club');
    if (keyOf(c.owner) !== keyOf(u.name)) throw new Err(403, 'Solo el creador del club puede cambiarlo');
    c.open = !!open; await store.write(clubPath(c.name), c); return { ok: true, open: c.open };
  },
  async clubRename({ name, token, club }) {   // solo el líder: cambia el nombre del club
    const u = await auth(name, token); let c = u.club && await store.read(clubPath(u.club)); if (!c) throw new Err(400, 'No estás en ningún club');
    if (keyOf(c.owner) !== keyOf(u.name)) throw new Err(403, 'Solo el creador del club puede cambiar el nombre');
    club = String(club || '').trim().replace(/\s+/g, ' '); if (!validClub(club)) throw new Err(400, 'El nombre del club debe tener de 3 a 10 letras, números o espacios');
    c = await renameClub(c, club); return { ok: true, name: c.name };
  },
  async clubReq({ name, token, who, accept }) {   // solo el líder: aceptar o rechazar una solicitud
    const u = await auth(name, token); const c = u.club && await store.read(clubPath(u.club)); if (!c) throw new Err(400, 'No estás en ningún club');
    if (keyOf(c.owner) !== keyOf(u.name)) throw new Err(403, 'Solo el creador del club puede aceptar');
    c.reqs = c.reqs || []; if (!c.reqs.some(r => keyOf(r.name) === keyOf(who))) return { ok: true };
    c.reqs = c.reqs.filter(r => keyOf(r.name) !== keyOf(who));
    if (accept) {
      const f = await readUser(who); if (!f) { await store.write(clubPath(c.name), c); throw new Err(404, 'Ese jugador ya no existe'); }
      if (f.club) { await store.write(clubPath(c.name), c); throw new Err(400, f.name + ' ya está en otro club'); }
      if (c.members.length >= CLUB_MAX) throw new Err(400, 'El club está lleno');
      c.members.push(f.name); f.club = c.name; await store.write(pathOf(f.name), f);
    }
    await store.write(clubPath(c.name), c); return { ok: true };
  },
  async clubChatDel({ name, token, t }) {   // borrar un mensaje propio del chat
    const u = await auth(name, token); const c = u.club && await store.read(clubPath(u.club)); if (!c) throw new Err(400, 'No estás en ningún club');
    c.chat = (c.chat || []).filter(x => !(x.t === +t && keyOf(x.n) === keyOf(u.name))); await store.write(clubPath(c.name), c); return { ok: true };
  },
  async clubChat({ name, token, text, inv }) {   // chat del club: solo miembros
    const u = await auth(name, token); const c = u.club && await store.read(clubPath(u.club)); if (!c) throw new Err(400, 'No estás en ningún club');
    text = String(text || '').trim().slice(0, 140); if (!text) throw new Err(400, 'Escribe algo');
    c.chat = (c.chat || []).slice(-59); const msg = { n: u.name, t: Date.now(), m: text }; if (/^[A-Z0-9]{4,8}$/.test(String(inv || ''))) msg.inv = inv; c.chat.push(msg); await store.write(clubPath(c.name), c); return { ok: true };
  },
  async clubInvNo({ name, token, club }) { const u = await auth(name, token); u.clubInv = (u.clubInv || []).filter(i => keyOf(i.club) !== keyOf(club)); await store.write(pathOf(u.name), u); return { ok: true }; },
  async borrar({ name, token }) { const u = await auth(name, token); if (u.code) await store.remove(tagPath(u.code)); await store.remove(pathOf(name)); return { ok: true }; },
};

// escudo del club: marco, dibujo y 3 colores (misma lista que js/escudos.js)
const SH_FRAMES = ['cuadrado', 'escudo', 'circulo', 'rombo', 'joya', 'hexagono', 'estrella', 'trebol', 'placa', 'estandarte'];
const SH_DRAWS = ['rayas', 'cuadros', 'espiral', 'camuflaje', 'corona', 'llama', 'calavera', 'olas', 'dragon', 'huella', 'rayo', 'barras', 'hojas', 'montana', 'corazon', 'destello', 'copo', 'rosa', 'luna', 'galones', 'espadas', 'biopeligro'];
const hexC = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
const cleanShield = x => { x = x || {}; const o = { f: 'escudo', d: 'corona', fc: '#f2b21f', pc: '#f2b21f', sc: '#2a2045' };
  if (SH_FRAMES.includes(x.f)) o.f = x.f; else if (x.s) o.f = { redondo: 'circulo', hexagono: 'hexagono', rombo: 'rombo', estrella: 'estrella' }[x.s] || 'escudo';
  if (SH_DRAWS.includes(x.d)) o.d = x.d; for (const k of ['fc', 'pc', 'sc']) if (hexC(x[k])) o[k] = x[k].toLowerCase(); if (!x.pc && hexC(x.c)) o.pc = x.c; return o; };

// Renombra un club: crea el nuevo, actualiza a los miembros y el índice, borra el viejo
async function renameClub(c, nuevo) {
  const old = c.name; if (keyOf(old) === keyOf(nuevo) && old === nuevo) return c;
  const same = keyOf(old) === keyOf(nuevo); const n = { ...c, name: nuevo };
  if (same) await store.write(clubPath(old), n); else { if (!(await store.create(clubPath(nuevo), n))) throw new Err(409, 'Ya existe un club con ese nombre'); await store.remove(clubPath(old)); }
  for (const m of c.members) { const f = await readUser(m); if (f && f.club && keyOf(f.club) === keyOf(old)) { f.club = nuevo; await store.write(pathOf(f.name), f); } }
  await idxEdit(a => { const i = a.indexOf(old); if (i >= 0) a.splice(i, 1); if (!a.includes(nuevo)) a.push(nuevo); });
  return n;
}
// Clubes antiguos con más de 10 letras: se recortan solos a 10 (si ya existe uno igual, se cambia la última letra por un número)
async function shrinkClub(c) {
  if ([...c.name].length <= 10) return c;
  const base = [...c.name].slice(0, 10).join('').trim();
  for (let i = 0; i < 10; i++) { const cand = i ? [...base].slice(0, 9).join('') + i : base; try { return await renameClub(c, cand); } catch (e) { if (!(e instanceof Err) || e.code !== 409 && e.status !== 409) throw e; } }
  return c;
}
const CLUB_MAX = 30, validClub = n => /^[\p{L}\p{N} _.-]{3,10}$/u.test(n);
const clubPath = n => 'clubs/' + [...keyOf(n)].map(ch => /[a-z0-9_.-]/.test(ch) ? ch : '~' + ch.codePointAt(0).toString(16)).join('') + '.json';
async function idxEdit(fn) { const idx = (await store.read('clubidx.json')) || { names: [] }; fn(idx.names); await store.write('clubidx.json', idx); }
async function clubView(c) {   // miembros con sus copas; la suma se guarda en el club
  const members = []; let total = 0;
  for (const n of c.members) { const m = await readUser(n); const t = m && m.profile ? +m.profile.trophies || 0 : 0; total += t; members.push({ name: n, trophies: t, avatar: m && m.profile ? m.profile.avatar || '' : '', frame: m && m.profile ? m.profile.frame || '' : '' }); }
  members.sort((a, b) => b.trophies - a.trophies);
  if (c.total !== total) { c.total = total; await store.write(clubPath(c.name), c); }
  return { name: c.name, owner: c.owner, total, max: CLUB_MAX, members, shield: cleanShield(c.shield) };
}

const weekId = () => { const d = new Date(); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const normMail = e => { e = String(e || '').trim().toLowerCase(); return /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/.test(e) ? e : ''; };
const mailIdx = e => 'email/' + hash('idx:' + e) + '.json', mailCodePath = e => 'mailcode/' + hash('code:' + e) + '.json', savePath = c => 'save/' + c + '.json';
const mailReady = () => !!(process.env.RESEND_API_KEY || process.env.BREVO_API_KEY || (process.env.MAIL_TEST && !process.env.VERCEL));
async function sendMail(to, subject, html) {   // Resend o Brevo, el que tenga clave en Vercel
  const from = process.env.MAIL_FROM || 'GREVOS <onboarding@resend.dev>';
  if (process.env.MAIL_TEST && !process.env.VERCEL) return store.write('mailtest.json', { to, subject });   // solo pruebas en local
  let r;
  if (process.env.RESEND_API_KEY) r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ from, to: [to], subject, html }) });
  else { const m = from.match(/^(.*?)\s*<(.+)>$/); r = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': process.env.BREVO_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ sender: m ? { name: m[1] || 'GREVOS', email: m[2] } : { name: 'GREVOS', email: from }, to: [{ email: to }], subject, htmlContent: html }) }); }
  if (!r.ok) { console.error('correo', r.status, await r.text().catch(() => '')); throw new Err(502, 'No se pudo enviar el correo'); }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.statusCode = 405; return res.end(JSON.stringify({ ok: false, msg: 'Usa POST' })); }
  let body = req.body;
  if (!body || typeof body === 'string') { try { body = JSON.parse(body || await new Promise(r => { let d = ''; req.on('data', c => d += c); req.on('end', () => r(d)); })); } catch (e) { body = {}; } }
  const fn = OPS[body && body.op];
  res.setHeader('Content-Type', 'application/json');
  if (!fn) { res.statusCode = 400; return res.end(JSON.stringify({ ok: false, msg: 'Operación desconocida' })); }
  try { res.statusCode = 200; res.end(JSON.stringify(await fn(body))); }
  catch (e) { res.statusCode = e.code || 500; res.end(JSON.stringify({ ok: false, msg: e.code ? e.message : 'Error del servidor' })); if (!e.code) console.error(e); }
};
