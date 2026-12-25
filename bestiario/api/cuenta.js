// GREVOS · cuentas y amigos. Una sola función: POST /api/cuenta  { op, ... }
// Guarda un JSON por jugador (Supabase / Vercel Blob / carpeta local, ver _store.js): users/<clave>.json
// Sin contraseña: cada dispositivo guarda un token secreto; aquí solo se guarda su hash.
const crypto = require('crypto');

/* ---------- almacenamiento: ver api/_store.js (Supabase, Vercel Blob o carpeta local) ---------- */
const store = require('./_store'), push = require('./_push');

/* ---------- utilidades ---------- */
const keyOf = n => String(n || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const validName = n => typeof n === 'string' && /^[\p{L}\p{N} _.-]{3,14}$/u.test(n.trim()) && n.trim() === n.replace(/\s+/g, ' ').trim();
// ruta segura: el almacén no encuentra archivos con espacios o %XX en el nombre (las cuentas con espacio no se podían leer: «Dani Repp»)
const pathOf = n => 'users/' + [...keyOf(n)].map(ch => /[a-z0-9_.-]/.test(ch) ? ch : '~' + ch.codePointAt(0).toString(16)).join('') + '.json';
const hash = t => crypto.createHash('sha256').update(String(t || '')).digest('hex');
const PUBLIC = ['avatar', 'frame', 'mastery', 'bg', 'fav', 'favLv', 'streak', 'bestStreak', 'trophies', 'clan', 'wins', 'torDay', 'torF', 'bossWk', 'bossPct', 'games', 'gwins', 'used', 'top'];   // top: los 3 más usados, «personaje:partidas,…»
const cleanProfile = p => { const o = {}; for (const k of PUBLIC) if (p && p[k] !== undefined) o[k] = typeof p[k] === 'number' ? Math.max(0, Math.min(1e6, Math.round(p[k]))) : String(p[k]).slice(0, k === 'top' ? 90 : 40); return o; };
const pub = (u, yo) => ({ name: u.name, code: u.code, profile: { ...(u.profile || {}), clan: u.club && !secreto(u.club, yo) ? u.club : 'Sin clan' } });   // el club sale de la cuenta: se ve al momento de aceptarle, sin esperar a que entre
class Err extends Error { constructor(code, msg) { super(msg); this.code = code; } }
// REINICIO de todas las cuentas: las creadas antes de este momento ya no cuentan (su nombre y su código quedan libres)
const EPOCH = 1796464101000;   // 3º reinicio total (5-12-2026)
const REINICIO = 0;   // PRÓXIMO reinicio (0 = no activado). Se activa con tools/reinicio.sh SOLO cuando lo pida el usuario (ver brain/proyectos/reinicio.md)
const DEV_CODES = ['LUVP9LJJ', 'V9UCGRVJ', 'G9CYCJPL', '2VQ9YRL9'], DEV_NAMES = ['pro 777 grv', 'pro777 grv'], DEV_CLUB = 'hkmood';   // cuentas de desarrollo y su club: no se reinician
const isDev = u => DEV_CODES.includes(u.code) || DEV_NAMES.includes(keyOf(u.name)) || keyOf(u.club) === DEV_CLUB;
const alive = u => !!u && (u.created >= Math.max(EPOCH, REINICIO) || isDev(u));
const secreto = (club, u) => keyOf(club) === DEV_CLUB && !(u && keyOf(u.club) === DEV_CLUB);   // el club de desarrollo solo lo ven sus miembros
async function readUser(name) { const u = await store.read(pathOf(name)); return alive(u) ? u : null; }
async function load(name) { const u = await readUser(name); if (!u) throw new Err(404, 'No hay ningún jugador con ese código'); return u; }
const relCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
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
const meOf = u => ({ name: u.name, code: u.code, friends: u.friends, requests: u.requests, sent: u.sent, codes: u.fc || {}, renames: u.renames || 0, club: u.club || '', clubInv: u.clubInv || [], clubSent: (u.clubSent || []).filter(i => keyOf(i.club) === keyOf(u.club)).map(i => i.to) });   // codes: código de cada amigo (para ver si está conectado y invitarle)
async function fillCodes(u) {   // guarda el código de cada amigo en tu ficha (los amigos antiguos no lo tenían)
  let ch = false; u.fc = u.fc || {};
  for (const n of u.friends) if (!u.fc[n] || u.fcV !== CODE_V) { try { const f = await load(n); u.fc[n] = await ensureCode(f); ch = true; } catch (e) { } }
  if (ch || u.fcV !== CODE_V) { u.fcV = CODE_V; await store.write(pathOf(u.name), u); }
}
const uniq = a => [...new Set(a)];
const same = (a, b) => keyOf(a) === keyOf(b);

const INV_MS = 15 * 60000;   // un amistoso del chat del club dura como mucho 15 minutos
async function sentOff(inv, who) {   // invitación al club aceptada o rechazada: quien la mandó puede volver a invitarle más adelante
  if (!inv) return; const f = await readUser(inv.from); if (!f || !(f.clubSent || []).some(i => same(i.to, who))) return;
  f.clubSent = f.clubSent.filter(i => !(same(i.to, who) && keyOf(i.club) === keyOf(inv.club))); await store.write(pathOf(f.name), f);
}

/* ---------- operaciones ---------- */
const OPS = {
  // jefe del día: el primero que lo pide fija el personaje de ese día y todos los demás reciben el mismo (aunque salgan personajes nuevos)
  async boss(b) {
    const day = Math.floor(+b.day), t = String(b.type || '');
    if (!(day > 19000 && day < 30000) || !/^[a-z0-9]{2,20}$/.test(t)) throw new Err(400, 'Datos no válidos');
    const path = 'boss/' + day + '.json', cur = await store.read(path);
    if (cur && cur.type) return { ok: true, type: cur.type };
    if (await store.create(path, { type: t })) return { ok: true, type: t };
    const again = await store.read(path); return { ok: true, type: again && again.type || t };
  },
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
  async find({ name, token, to }) { const yo = await auth(name, token), u = await resolve(to); return { ok: true, user: pub(u, yo) }; },
  async invite({ name, token, to }) {
    const u = await auth(name, token);
    const t = await resolve(to);
    if (same(name, t.name)) throw new Err(400, 'No puedes invitarte a ti mismo');
    if (u.friends.some(f => same(f, t.name))) throw new Err(400, 'Ya sois amigos');
    if (u.requests.some(f => same(f, t.name))) return OPS.respond({ name, token, from: t.name, accept: true });   // ya te había invitado él: amigos directamente
    const nueva = !t.requests.some(f => same(f, u.name));
    t.requests = uniq([...t.requests.filter(f => !same(f, u.name)), u.name]); u.sent = uniq([...u.sent.filter(f => !same(f, t.name)), t.name]);
    await store.write(pathOf(t.name), t); await store.write(pathOf(u.name), u);
    if (nueva) await push.send(t.name, { title: '🤝 Solicitud de amistad', body: u.name + ' quiere ser tu amigo.', tag: 'amigo-' + keyOf(u.name) });
    return { ok: true, msg: 'Invitación enviada a ' + t.name, me: meOf(u) };
  },
  async respond({ name, token, from, accept }) {
    const u = await auth(name, token), f = await load(from), nuevo = accept && !u.friends.some(x => same(x, f.name));
    u.requests = u.requests.filter(x => !same(x, f.name)); f.sent = f.sent.filter(x => !same(x, u.name));
    if (accept) { u.friends = uniq([...u.friends, f.name]); f.friends = uniq([...f.friends.filter(x => !same(x, u.name)), u.name]); u.sent = u.sent.filter(x => !same(x, f.name)); f.requests = f.requests.filter(x => !same(x, u.name)); await ensureCode(u); await ensureCode(f); u.fc = { ...(u.fc || {}), [f.name]: f.code }; f.fc = { ...(f.fc || {}), [u.name]: u.code }; }
    await store.write(pathOf(f.name), f); await store.write(pathOf(u.name), u);
    if (nuevo) await push.send(f.name, { title: '🤝 ¡Ya sois amigos!', body: u.name + ' ha aceptado tu solicitud de amistad.', tag: 'amigo-' + keyOf(u.name) });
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
    const c = t.club && !secreto(t.club, u) && await store.read(clubPath(t.club));
    const us = pub(t, u); if (us.profile && us.profile.games == null) {   // aún sin estadísticas guardadas: se sacan de su partida en la nube
      const s = t.code && await store.read(savePath(t.code)), P = s && s.prog; if (P) { const pl = Object.entries(P.plays || {}).sort((x, y) => y[1] - x[1]); us.profile = { ...us.profile, ...cleanProfile({ games: +P.games || 0, gwins: +P.gwins || 0, used: pl.length, top: pl.slice(0, 3).map(x => x.join(':')).join(',') }) }; }
    }
    return { ok: true, user: { ...us, shield: c ? cleanShield(c.shield) : null } };
  },
  async rename({ name, token, newName }) {   // cambiar de nombre: mueve la ficha, actualiza el código y las listas de los amigos
    const u = await auth(name, token), nn = String(newName || '').replace(/\s+/g, ' ').trim();
    if (!validName(nn)) throw new Err(400, 'El nombre debe tener entre 3 y 14 letras o números');
    if (nn === u.name) throw new Err(400, 'Ese ya es tu nombre');
    const old = u.name; u.name = nn; u.renames = (u.renames || 0) + 1;
    if (!same(old, nn)) {
      if (!(await store.create(pathOf(nn), u))) { const o = await store.read(pathOf(nn)); if (alive(o)) throw new Err(409, 'Ese nombre ya está en uso'); await store.write(pathOf(nn), u); }
      await store.remove(pathOf(old));
      try { const sb = await store.read(push.pathOf(old)); if (sb) { await store.write(push.pathOf(nn), sb); await store.remove(push.pathOf(old)); } } catch (e) { console.error('rename aviso', e); }   // los avisos siguen llegando con el nombre nuevo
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
    const mine = code && await store.read('rel/m-' + relCode(code) + '.json'); if (mine) return { ok: true, match: null, wait: true };   // ya hay alguien viniendo a mi sala
    if (q && q.code && q.name !== name && now - q.t < 15000) { await store.write('mm/queue.json', {}); await store.write('rel/m-' + relCode(q.code) + '.json', { t: now }); return { ok: true, match: q.code }; }
    await store.write('mm/queue.json', { code, name, t: now }); return { ok: true, match: null };
  },
  async rel({ name, token, code, side, msgs, ack }) {   // partida por el servidor cuando no hay conexión directa: cada lado escribe SU fila y lee la del otro
    await auth(name, token); code = relCode(code); side = side === 'h' ? 'h' : 'g'; if (code.length < 4) throw new Err(400, 'Sala no válida');
    msgs = (Array.isArray(msgs) ? msgs : []).slice(0, 40); if (JSON.stringify(msgs).length > 60000) throw new Err(400, 'Demasiado grande');
    const now = Date.now(), P = s => 'rel/' + code + '-' + s + '.json', mine = await store.read(P(side)); if (mine && mine.who !== keyOf(name) && now - mine.t < 60000) throw new Err(403, 'Esa sala no es tuya');
    const [, o] = await Promise.all([store.write(P(side), { who: keyOf(name), t: now, ack: +ack || 0, msgs }), store.read(P(side === 'h' ? 'g' : 'h'))]);
    if (Math.random() < .01) for (const r of await store.list('rel/')) if (r.data && now - r.data.t > 36e5) await store.remove(r.path);   // limpieza de partidas viejas
    return { ok: true, age: o ? now - o.t : null, ack: o ? o.ack : 0, msgs: o ? o.msgs.filter(m => m._n > (+ack || 0)) : [] };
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
    const u = await auth(name, token); if (!(u.email || u.pass) || !u.code) return { ok: true, skipped: true };
    const txt = JSON.stringify(prog || {}); if (txt.length > 400000) throw new Err(400, 'Partida demasiado grande');
    await store.write(savePath(u.code), { t: Date.now(), prog }); return { ok: true };
  },
  /* ---------- CONTRASEÑA: entrar desde otro móvil con nombre + contraseña (no hace falta correo) ---------- */
  async passSet({ name, token, pass }) {
    const u = await auth(name, token); pass = String(pass || ''); if (pass.length < 6 || pass.length > 60) throw new Err(400, 'La contraseña debe tener al menos 6 caracteres');
    const salt = crypto.randomBytes(12).toString('hex'); u.pass = { salt, h: crypto.scryptSync(pass, salt, 32).toString('hex') }; u.passFail = null; await store.write(pathOf(u.name), u); return { ok: true };
  },
  async passLogin({ name, pass }) {
    const u = validName(String(name || '').trim()) && await readUser(String(name).trim()); if (!u || !u.pass) throw new Err(400, 'Nombre o contraseña incorrectos');
    const f = u.passFail; if (f && f.n >= 6 && Date.now() - f.t < 15 * 60000) throw new Err(429, 'Demasiados intentos. Espera 15 minutos');
    if (!crypto.timingSafeEqual(crypto.scryptSync(String(pass || ''), u.pass.salt, 32), Buffer.from(u.pass.h, 'hex'))) { u.passFail = { n: (f && Date.now() - f.t < 15 * 60000 ? f.n : 0) + 1, t: Date.now() }; await store.write(pathOf(u.name), u); throw new Err(400, 'Nombre o contraseña incorrectos'); }
    const tok = crypto.randomBytes(24).toString('base64url'); u.passFail = null; u.tokenHashes = [hash(tok), ...(u.tokenHashes || [])].slice(0, 6); await store.write(pathOf(u.name), u);
    const save = u.code ? await store.read(savePath(u.code)) : null;
    return { ok: true, name: u.name, token: tok, me: meOf(u), save: save && save.prog || null };
  },
  async bugReport({ name, token, data }) {   // «reportar un bug»: se guarda con la partida
    const u = await auth(name, token); const txt = JSON.stringify(data || {}); if (txt.length > 300000) throw new Err(400, 'Informe demasiado grande');
    const id = Date.now().toString(36) + '-' + crypto.randomBytes(3).toString('hex'); await store.write('bugs/' + id + '.json', { by: u.name, t: Date.now(), ...data }); return { ok: true, id };
  },
  /* ---------- JEFE DEL CLUB: uno al día, nivel 500, la vida se comparte; un intento por miembro y solo juega uno a la vez ---------- */
  async clubBoss({ name, token, day, types }) {   // estado de hoy (si no hay jefe todavía, lo fija con el tipo que propone el cliente)
    const { u, c } = await myClub(name, token), B = await clubBossGet(c, day, types);
    return { ok: true, boss: bossView(B, u.name, c) };
  },
  async clubBossStart({ name, token, day, types }) {
    const { u, c } = await myClub(name, token), B = await clubBossGet(c, day, types), k = keyOf(u.name);
    if (B.hp === 0) throw new Err(400, 'El jefe de hoy ya está derrotado');
    if (B.tried[k]) throw new Err(400, 'Ya has usado tu intento de hoy');
    if (B.lock && keyOf(B.lock.name) !== k && Date.now() - B.lock.t < LOCK_MS) throw new Err(409, B.lock.name + ' está peleando ahora. Espera a que termine');
    B.lock = { name: u.name, t: Date.now() }; B.tried[k] = { name: u.name, dmg: 0 }; await store.write(clubBossPath(c), B);
    return { ok: true, boss: bossView(B, u.name, c) };
  },
  async clubBossHit({ name, token, day, dmg, maxHp }) {
    const { u, c } = await myClub(name, token), B = await store.read(clubBossPath(c)), k = keyOf(u.name);
    if (!B || B.day !== Math.floor(+day) || !B.tried[k] || B.tried[k].done) throw new Err(400, 'Ese ataque ya no cuenta');
    if (!B.maxHp) { B.maxHp = Math.max(1, Math.min(1e15, Math.round(+maxHp || 0))); B.hp = B.maxHp; }
    const d = Math.max(0, Math.min(B.hp, Math.round(+dmg || 0))); B.hp -= d; B.tried[k].dmg = d; B.tried[k].done = true; if (B.lock && keyOf(B.lock.name) === k) B.lock = null;
    await store.write(clubBossPath(c), B);
    if (d > 0 && B.hp === 0) {   // jefe derrotado: cuenta para el nivel del club (5 jefes distintos y sube 100). El premio es para todos los miembros, hayan peleado o no
      const k2 = [...(c.bossKills || []).filter(t => t !== B.type), B.type];
      c.prizes = c.prizes || {}; for (const who of c.members.map(keyOf)) c.prizes[who] = [...(c.prizes[who] || []), k2.length].slice(-20);   // k2.length = qué quinto es (1-5)
      if (k2.length >= BOSS_PER_TIER) { c.bossTier = (c.bossTier || 0) + 1; c.bossKills = []; } else c.bossKills = k2;
      await store.write(clubPath(c.name), c);
    }
    return { ok: true, boss: bossView(B, u.name, c) };
  },
  async clubBossClaim({ name, token }) {   // premios pendientes de los jefes que cayeron estando tú en el club (se guardan aunque entres otro día)
    const { u, c } = await myClub(name, token), k = keyOf(u.name), steps = (c.prizes || {})[k] || [];
    if (steps.length) { delete c.prizes[k]; await store.write(clubPath(c.name), c); }
    return { ok: true, steps };
  },
  async mailInfo({ name, token }) { const u = await auth(name, token); return { ok: true, email: u.email || '', pass: !!u.pass, ready: mailReady() }; },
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
    const u = await auth(name, token); let c = secreto(club, u) && !(u.clubInv || []).some(i => keyOf(i.club) === DEV_CLUB) ? null : await store.read(clubPath(club || u.club || '')); if (c) c = await shrinkClub(c);
    if (!c) { if (u.club && !club) { u.club = ''; await store.write(pathOf(u.name), u); } return { ok: true, club: null }; }
    const mine = c.members.some(m => keyOf(m) === keyOf(u.name)), v = await clubView(c); v.open = c.open !== false;
    if (mine) { v.chat = (c.chat || []).filter(x => !x.inv || (!x.off && Date.now() - x.t < INV_MS)).slice(-40); if (manda(c, u.name)) v.reqs = (c.reqs || []).slice(0, 30); }
    return { ok: true, club: v, mine };
  },
  async clubList({ q, name, token }) {
    const yo = name && token ? await auth(name, token).catch(() => null) : null;
    const idx = (await store.read('clubidx.json')) || { names: [] }, out = [];
    q = keyOf(q || '');
    const names = idx.names.slice(0, 80).filter(n => (!q || keyOf(n).includes(q)) && !secreto(n, yo)), clubs = await Promise.all(names.map(n => store.read(clubPath(n))));
    for (let c of clubs) { if (c) c = await shrinkClub(c); if (c) out.push({ name: c.name, owner: c.owner, count: c.members.length, total: c.total || 0, shield: cleanShield(c.shield), open: c.open !== false, rank: bossRank(c) }); }
    out.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name)); return { ok: true, list: out.slice(0, 30) };
  },
  async clubJoin({ name, token, club }) {
    const u = await auth(name, token); if (u.club) throw new Err(400, 'Ya estás en un club');
    const c = secreto(club, u) && !(u.clubInv || []).some(i => keyOf(i.club) === DEV_CLUB) ? null : await store.read(clubPath(club)); if (!c) throw new Err(404, 'Ese club ya no existe');
    if (c.members.length >= CLUB_MAX) throw new Err(400, 'El club está lleno');
    const mia = (u.clubInv || []).find(i => keyOf(i.club) === keyOf(c.name)), fuera = (c.out || []).includes(keyOf(u.name)), invited = !!mia && (!fuera || keyOf(mia.from) === keyOf(c.owner));
    if ((c.open === false || fuera) && !invited) {   // por invitación (o le echaron de este club): el líder tiene que aceptar
      c.reqs = (c.reqs || []).filter(r => keyOf(r.name) !== keyOf(u.name)); c.reqs.push({ name: u.name, t: Date.now() }); c.reqs = c.reqs.slice(-30);
      await store.write(clubPath(c.name), c); return { ok: true, pending: true };
    }
    c.members.push(u.name); perdona(c, u.name); await store.write(clubPath(c.name), c);
    u.club = c.name; u.clubInv = (u.clubInv || []).filter(i => keyOf(i.club) !== keyOf(c.name)); await store.write(pathOf(u.name), u); await sentOff(mia, u.name);
    return { ok: true, club: await clubView(c) };
  },
  async clubLeave({ name, token }) {
    const u = await auth(name, token); if (!u.club) return { ok: true };
    const c = await store.read(clubPath(u.club)); u.club = ''; await store.write(pathOf(u.name), u);
    if (c) {
      c.members = c.members.filter(m => keyOf(m) !== keyOf(u.name));
      if (!c.members.length) { await store.remove(clubPath(c.name)); await idxEdit(a => { const i = a.indexOf(c.name); if (i >= 0) a.splice(i, 1); }); }
      else { if (keyOf(c.co) === keyOf(u.name)) c.co = ''; if (keyOf(c.owner) === keyOf(u.name)) { c.owner = await heredero(c, u.name); if (keyOf(c.co) === keyOf(c.owner)) c.co = ''; } await store.write(clubPath(c.name), c); }
    }
    return { ok: true };
  },
  async clubInvite({ name, token, friend }) {
    const u = await auth(name, token); if (!u.club) throw new Err(400, 'No estás en ningún club');
    if (!(u.friends || []).some(f => keyOf(f) === keyOf(friend))) throw new Err(400, 'Solo puedes invitar a tus amigos');
    const f = await readUser(friend); if (!f) throw new Err(404, 'Ese jugador no existe'); if (f.club) throw new Err(400, f.name + ' ya está en un club');
    f.clubInv = (f.clubInv || []).filter(i => keyOf(i.club) !== keyOf(u.club)); f.clubInv.unshift({ club: u.club, from: u.name }); f.clubInv = f.clubInv.slice(0, 10);
    await store.write(pathOf(f.name), f);
    u.clubSent = (u.clubSent || []).filter(i => keyOf(i.club) === keyOf(u.club) && !same(i.to, f.name)); u.clubSent.push({ to: f.name, club: u.club }); u.clubSent = u.clubSent.slice(-60); await store.write(pathOf(u.name), u);   // para que siga saliendo «Enviada» al volver
    return { ok: true, me: meOf(u) };
  },
  async clubShield({ name, token, shield }) {   // solo el líder cambia el escudo
    const u = await auth(name, token); if (!u.club) throw new Err(400, 'No estás en ningún club');
    const c = await store.read(clubPath(u.club)); if (!c) throw new Err(404, 'Ese club ya no existe');
    if (keyOf(c.owner) !== keyOf(u.name)) throw new Err(403, 'Solo el líder del club puede cambiar el escudo');
    c.shield = cleanShield(shield); await store.write(clubPath(c.name), c); return { ok: true, shield: c.shield };
  },
  async clubOpen({ name, token, open }) {   // solo el líder: abierto o por invitación
    const u = await auth(name, token); const c = u.club && await store.read(clubPath(u.club)); if (!c) throw new Err(400, 'No estás en ningún club');
    if (keyOf(c.owner) !== keyOf(u.name)) throw new Err(403, 'Solo el líder del club puede cambiarlo');
    c.open = !!open; await store.write(clubPath(c.name), c); return { ok: true, open: c.open };
  },
  async clubRename({ name, token, club }) {   // solo el líder: cambia el nombre del club
    const u = await auth(name, token); let c = u.club && await store.read(clubPath(u.club)); if (!c) throw new Err(400, 'No estás en ningún club');
    if (keyOf(c.owner) !== keyOf(u.name)) throw new Err(403, 'Solo el líder del club puede cambiar el nombre');
    club = String(club || '').trim().replace(/\s+/g, ' '); if (!validClub(club)) throw new Err(400, 'El nombre del club debe tener de 3 a 10 letras, números o espacios');
    c = await renameClub(c, club); return { ok: true, name: c.name };
  },
  async clubCo({ name, token, who }) {   // solo el líder: nombra al co-líder (uno solo; who vacío = quitarlo). Si el líder se va, el co-líder pasa a líder
    const { u, c } = await myClub(name, token); if (keyOf(c.owner) !== keyOf(u.name)) throw new Err(403, 'Solo el líder del club puede elegir al co-líder');
    const m = who ? c.members.find(x => keyOf(x) === keyOf(who)) : ''; if (who && !m) throw new Err(404, 'Ese jugador ya no está en el club'); if (m && keyOf(m) === keyOf(c.owner)) throw new Err(400, 'Tú ya eres el líder');
    c.co = m; await store.write(clubPath(c.name), c); return { ok: true, co: c.co };
  },
  async clubKick({ name, token, who }) {   // solo el líder: echar a alguien. Para volver tiene que aceptarle o invitarle el líder
    const { u, c } = await myClub(name, token); if (keyOf(c.owner) !== keyOf(u.name)) throw new Err(403, 'Solo el líder del club puede echar a alguien');
    const k = keyOf(who); if (k === keyOf(u.name)) throw new Err(400, 'No puedes echarte a ti'); if (!c.members.some(m => keyOf(m) === k)) return { ok: true };
    c.members = c.members.filter(m => keyOf(m) !== k); if (keyOf(c.co) === k) c.co = ''; if (c.prizes) delete c.prizes[k]; c.out = [...(c.out || []).filter(x => x !== k), k].slice(-60); await store.write(clubPath(c.name), c);
    const f = await readUser(who); if (f && keyOf(f.club) === keyOf(c.name)) { f.club = ''; await store.write(pathOf(f.name), f); }
    return { ok: true };
  },
  async clubReq({ name, token, who, accept }) {   // el líder o el co-líder: aceptar o rechazar una solicitud
    const u = await auth(name, token); const c = u.club && await store.read(clubPath(u.club)); if (!c) throw new Err(400, 'No estás en ningún club');
    if (!manda(c, u.name)) throw new Err(403, 'Solo el líder o el co-líder pueden aceptar');
    c.reqs = c.reqs || []; if (!c.reqs.some(r => keyOf(r.name) === keyOf(who))) return { ok: true };
    c.reqs = c.reqs.filter(r => keyOf(r.name) !== keyOf(who));
    if (accept) {
      const f = await readUser(who); if (!f) { await store.write(clubPath(c.name), c); throw new Err(404, 'Ese jugador ya no existe'); }
      if (f.club) { await store.write(clubPath(c.name), c); throw new Err(400, f.name + ' ya está en otro club'); }
      if (c.members.length >= CLUB_MAX) throw new Err(400, 'El club está lleno');
      c.members.push(f.name); perdona(c, f.name); f.club = c.name; await store.write(pathOf(f.name), f);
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
  async clubInvNo({ name, token, club }) { const u = await auth(name, token), mia = (u.clubInv || []).find(i => keyOf(i.club) === keyOf(club)); u.clubInv = (u.clubInv || []).filter(i => keyOf(i.club) !== keyOf(club)); await store.write(pathOf(u.name), u); await sentOff(mia, u.name); return { ok: true }; },
  // amistoso del chat: solo vale mientras quien lo mandó sigue esperando. on: 1 = visible, 0 = ha salido un momento del juego, -1 = se acabó (se borra)
  async clubInv({ name, token, inv, on }) {
    const u = await auth(name, token); const c = u.club && await store.read(clubPath(u.club)); if (!c) return { ok: true };
    const x = (c.chat || []).find(x => x.inv && x.inv === inv && keyOf(x.n) === keyOf(u.name)); if (!x) return { ok: true };
    if (on === -1) c.chat = c.chat.filter(y => y !== x); else x.off = !on;
    await store.write(clubPath(c.name), c); return { ok: true };
  },
  async limpiar() {   // después de un reinicio: borra de verdad todo lo de las cuentas que ya no cuentan. No hace nada si no hay reinicio activado; se repite hasta quedan = 0
    if (!REINICIO) return { ok: true, off: true };
    const t0 = Date.now(), us = await store.list('users/'), vivos = us.map(x => x.data).filter(alive), code = new Set(vivos.map(u => u.code)), key = new Set(vivos.map(u => keyOf(u.name))), fuera = us.filter(x => !alive(x.data)).map(x => x.path);
    const mira = async (pre, ok) => { for (const x of await store.list(pre)) if (!ok(x)) fuera.push(x.path); };
    await mira('tags/', x => code.has(x.path.slice(5, -5)) || x.data && key.has(keyOf(x.data.name))); await mira('save/', x => code.has(x.path.slice(5, -5)));
    await mira('email/', x => x.data && (code.has(x.data.code) || vivos.some(u => isDev(u) && same(u.name, x.data.name)))); await mira('push/', x => vivos.some(u => push.pathOf(u.name) === x.path || x.path === 'push/' + encodeURIComponent(u.name.toLowerCase()) + '.json'));
    await mira('clubs/', x => x.data && (keyOf(x.data.name) === DEV_CLUB || x.data.created >= REINICIO)); await mira('clubboss/', x => x.path === 'clubboss/' + clubPath(DEV_CLUB).slice(6) || x.data && x.data.day > REINICIO / 864e5);
    const c = await store.read(clubPath(DEV_CLUB)); if (c && c.members.some(m => !key.has(keyOf(m)))) { c.members = c.members.filter(m => key.has(keyOf(m))); c.reqs = []; await store.write(clubPath(DEV_CLUB), c); }
    let n = 0; while (n < fuera.length && Date.now() - t0 < 7000) { const L = fuera.slice(n, n + 20); await Promise.all(L.map(p => store.remove(p))); n += L.length; }
    const cl = await store.list('clubs/'); await store.write('clubidx.json', { names: cl.map(x => x.data).filter(x => x && (keyOf(x.name) === DEV_CLUB || x.created >= REINICIO)).map(x => x.name) });
    return { ok: true, borrados: n, quedan: fuera.length - n, cuentas: vivos.length };
  },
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
const LOCK_MS = 5 * 60000;
const clubBossPath = c => 'clubboss/' + clubPath(c.name).slice(6);
async function myClub(name, token) { const u = await auth(name, token); const c = u.club && await store.read(clubPath(u.club)); if (!c) throw new Err(400, 'No estás en ningún club'); return { u, c }; }
const BOSS_PER_TIER = 5;
const bossRank = c => ({ lv: ((c.bossTier || 0) + 1) * 100, n: (c.bossKills || []).length });   // nivel del jefe del club y cuántos de 5 lleváis
async function clubBossGet(c, day, types) {
  day = Math.floor(+day); types = (Array.isArray(types) ? types : []).slice(0, 80).map(String).filter(t => /^[a-z0-9]{2,20}$/.test(t));   // tipos en orden al azar; se coge el primero que no hayáis matado en este nivel
  const type = types.find(t => !(c.bossKills || []).includes(t)) || types[0];
  if (!(day > 19000 && day < 30000) || Math.abs(day - Date.now() / 864e5) > 2 || !type) throw new Err(400, 'Datos no válidos');
  let B = await store.read(clubBossPath(c));
  if (!B || B.day < day || !B.lv) { B = { day, type, lv: bossRank(c).lv, maxHp: 0, hp: null, lock: null, tried: {} }; await store.write(clubBossPath(c), B); }
  return B;
}
const bossView = (B, me, c) => { const mine = B.tried[keyOf(me)]; return { day: B.day, type: B.type, lv: B.lv, rank: bossRank(c), maxHp: B.maxHp, hp: B.maxHp ? B.hp : null, busy: B.lock && keyOf(B.lock.name) !== keyOf(me) && Date.now() - B.lock.t < LOCK_MS ? B.lock.name : '', used: !!mine, prize: ((c.prizes || {})[keyOf(me)] || []).length, list: Object.values(B.tried).map(x => ({ name: x.name, dmg: x.dmg })).sort((a, b) => b.dmg - a.dmg) }; };
const CLUB_MAX = 30, validClub = n => /^[\p{L}\p{N} _.-]{3,10}$/u.test(n);
const clubPath = n => 'clubs/' + [...keyOf(n)].map(ch => /[a-z0-9_.-]/.test(ch) ? ch : '~' + ch.codePointAt(0).toString(16)).join('') + '.json';
async function idxEdit(fn) { const idx = (await store.read('clubidx.json')) || { names: [] }; fn(idx.names); await store.write('clubidx.json', idx); }
const manda = (c, n) => keyOf(c.owner) === keyOf(n) || !!c.co && keyOf(c.co) === keyOf(n);   // líder o co-líder
const perdona = (c, n) => { if (c.out) c.out = c.out.filter(x => x !== keyOf(n)); };   // vuelve a entrar alguien a quien echaron
// quién será el líder si se va el actual: el co-líder y, si no hay, quien más tiempo lleve en el club (members está en orden de entrada)
async function heredero(c, sale) {
  const l = c.members.filter(m => keyOf(m) !== keyOf(sale)), co = l.find(m => c.co && keyOf(m) === keyOf(c.co));
  for (const m of co ? [co, ...l] : l) if (await readUser(m)) return m;
  return l[0] || '';
}
async function clubView(c) {   // miembros con sus copas; la suma se guarda en el club
  const members = []; let total = 0;
  const users = await Promise.all(c.members.map(n => readUser(n)));
  for (let i = 0; i < c.members.length; i++) { const n = c.members[i], m = users[i]; const t = m && m.profile ? +m.profile.trophies || 0 : 0; total += t; members.push({ name: n, trophies: t, avatar: m && m.profile ? m.profile.avatar || '' : '', frame: m && m.profile ? m.profile.frame || '' : '' }); }
  members.sort((a, b) => b.trophies - a.trophies);
  if (c.total !== total) { c.total = total; await store.write(clubPath(c.name), c); }
  return { name: c.name, owner: c.owner, co: c.co || '', next: await heredero(c, c.owner), total, max: CLUB_MAX, members, shield: cleanShield(c.shield), rank: bossRank(c) };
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
