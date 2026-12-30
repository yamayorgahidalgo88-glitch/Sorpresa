// GREVOS · cuentas y amigos. Una sola función: POST /api/cuenta  { op, ... }
// Guarda un JSON por jugador (Supabase / Vercel Blob / carpeta local, ver _store.js): users/<clave>.json
// Sin contraseña: cada dispositivo guarda un token secreto; aquí solo se guarda su hash.
const crypto = require('crypto');

/* ---------- almacenamiento: ver api/_store.js (Supabase, Vercel Blob o carpeta local) ---------- */
const store = require('./_store'), push = require('./_push'), { nombreMalo, privado, tapa } = require('./_filtro');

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
async function auth(name, token, libre) {   // libre: también vale para una cuenta suspendida (borrarla)
  let u = await readUser(name);
  if (!u) { const a = await store.read(aliasOf(name)); if (a && a.name) u = await readUser(a.name); }   // cambió de nombre (en otro móvil o desde moderación): este aún manda el antiguo
  if (!u) throw new Err(404, 'No hay ningún jugador con ese código o nombre');
  if (u.tokenHash !== hash(token) && !(u.tokenHashes || []).includes(hash(token))) throw new Err(403, 'Sesión no válida');   // tokenHashes: otros dispositivos que entraron con el correo
  if (!libre && u.ban && (!u.ban.h || u.ban.h > Date.now())) throw new Err(403, 'Cuenta suspendida ' + (u.ban.h ? 'hasta el ' + new Date(u.ban.h).toLocaleDateString('es-ES') : 'para siempre') + ' por no cumplir las normas. Puedes reclamar desde la página de contacto');
  return u;
}
const aliasOf = n => 'alias/' + pathOf(n).slice(6);
const mes = () => new Date().toISOString().slice(0, 7), menor = u => !!u.cat14 && u.cat14 >= mes();   // cat14: mes en el que cumple 14 años (solo se guarda si es menor). Hasta entonces, sin chat ni correo
const NOMBRE_NO = 'Ese nombre no está permitido. Elige otro';
/* Código único de jugador: 8 caracteres del alfabeto 0289PYLQGRJCUV (sin letras que se confundan). Índice: tags/<código>.json */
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
const meOf = u => ({ name: u.name, code: u.code, friends: u.friends, requests: u.requests, sent: u.sent, codes: u.fc || {}, renames: u.renames || 0, club: u.club || '', clubInv: u.clubInv || [], clubSent: (u.clubSent || []).filter(i => keyOf(i.club) === keyOf(u.club)).map(i => i.to), normas: u.normas ? u.normas.v : 0, cat14: u.cat14 || '', baja: u.baja || 0, blk: (u.blk || []).map(b => b.n), mod: isMod(u) || undefined });   // codes: código de cada amigo (para ver si está conectado y invitarle)
async function fillCodes(u) {   // guarda el código de cada amigo en tu ficha (los amigos antiguos no lo tenían)
  let ch = false; u.fc = u.fc || {}; if (u.fcV === CODE_V && u.friends.every(n => u.fc[n])) return;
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

async function saleClan(u) {   // se va del clan; si era el último, el clan se borra; si era el líder, pasa a otro
  if (!u.club) return; const c = await store.read(clubPath(u.club)); u.club = ''; await store.write(pathOf(u.name), u); if (!c) return;
  c.members = c.members.filter(m => keyOf(m) !== keyOf(u.name));
  if (!c.members.length) { await store.remove(clubPath(c.name)); return idxEdit(a => { const i = a.indexOf(c.name); if (i >= 0) a.splice(i, 1); }); }
  if (keyOf(c.co) === keyOf(u.name)) c.co = ''; if (keyOf(c.owner) === keyOf(u.name)) { c.owner = await heredero(c, u.name); if (keyOf(c.co) === keyOf(c.owner)) c.co = ''; } await store.write(clubPath(c.name), c);
}
async function renombra(u, nn) {   // mueve la ficha al nombre nuevo, con su código y las listas de sus amigos
  const old = u.name; u.name = nn; u.renames = (u.renames || 0) + 1;
  if (!same(old, nn)) {
    if (!(await store.create(pathOf(nn), u))) { const o = await store.read(pathOf(nn)); if (alive(o)) throw new Err(409, 'Ese nombre ya está en uso'); await store.write(pathOf(nn), u); }
    await store.remove(pathOf(old));
    try { const sb = await store.read(push.pathOf(old)); if (sb) { await store.write(push.pathOf(nn), sb); await store.remove(push.pathOf(old)); } } catch (e) { console.error('rename aviso', e); }   // los avisos siguen llegando con el nombre nuevo
  } else await store.write(pathOf(nn), u);
  if (u.code) await store.write(tagPath(u.code), { name: nn });
  const c = u.club && await store.read(clubPath(u.club)); if (c) {   // en su clan también cambia: lista de miembros, líder y mensajes
    const k = n => same(n || '', old) ? nn : n; c.members = c.members.map(k); c.owner = k(c.owner); if (c.co) c.co = k(c.co); for (const x of c.chat || []) x.n = k(x.n); if (c.prizes && c.prizes[keyOf(old)] && !same(old, nn)) { c.prizes[keyOf(nn)] = c.prizes[keyOf(old)]; delete c.prizes[keyOf(old)]; } await store.write(clubPath(c.name), c);
  }
  for (const n of uniq([...(u.friends || []), ...(u.requests || []), ...(u.sent || [])])) {
    try {
      const f = await readUser(n); if (!f) continue;
      for (const k of ['friends', 'requests', 'sent']) f[k] = (f[k] || []).map(x => same(x, old) ? nn : x);
      if (f.fc) for (const k of Object.keys(f.fc)) if (same(k, old)) { f.fc[nn] = f.fc[k]; delete f.fc[k]; }
      await store.write(pathOf(f.name), f);
    } catch (e) { console.error('rename amigo', e); }
  }
  return { ok: true, me: meOf(u) };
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
  async check({ name }) { if (!validName(name)) return { ok: false, libre: false, msg: 'Nombre no válido' }; if (nombreMalo(name)) return { ok: false, libre: false, msg: NOMBRE_NO }; return { ok: true, libre: !(await readUser(name)) }; },
  async register({ name, token, profile, normas, cat14 }) {
    if (!validName(name)) throw new Err(400, 'El nombre debe tener entre 3 y 14 letras o números'); if (nombreMalo(name)) throw new Err(400, NOMBRE_NO);
    if (!token || String(token).length < 20) throw new Err(400, 'Falta el token');
    const code = await claimTag(name.trim());
    const u = { name: name.trim(), code, codeV: CODE_V, tokenHash: hash(token), created: Date.now(), profile: cleanProfile(profile), friends: [], requests: [], sent: [], ...NORMA.acepta(normas, cat14) };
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
  async me({ name, token, hb, sid }) {
    const u = await auth(name, token);
    if (sid && u.code) { const a = await store.read(sesPath(u.code)); if (a && a.s && a.s !== sid) return { ok: true, otro: true }; }   // la cuenta se ha abierto en otro sitio
    if (hb && u.club) try { await store.write(onPath(u.club) + (u.code || keyOf(u.name)) + '.json', { n: u.name, t: Date.now(), fav: /^[a-z0-9]{2,20}$/.test(String(hb.fav)) ? hb.fav : '', sk: /^[\w-]{1,24}$/.test(String(hb.sk || '')) ? hb.sk : '' }); } catch (e) { console.error('conectado', e); }   // «estoy conectado», para el salón del clan
    try {   // quita de sus listas a los jugadores que ya no existen (reinicio)
      let ch = false; const L = uniq([...(u.friends || []), ...(u.requests || []), ...(u.sent || [])]), M = await store.muchos(L.map(pathOf));   // todas las fichas en una sola lectura
      for (const k of ['friends', 'requests', 'sent']) { const keep = (u[k] || []).filter(n => alive(M[pathOf(n)])); if (keep.length !== (u[k] || []).length) ch = true; u[k] = keep; }
      if (ch) await store.write(pathOf(u.name), u);
    } catch (e) { console.error('limpieza', e); }
    try { await ensureCode(u); await fillCodes(u); } catch (e) { console.error('codigo', e); }
    let clubReq = 0; if (u.club) try { const c = await store.read(clubPath(u.club)); if (c && manda(c, u.name)) clubReq = (c.reqs || []).length; } catch (e) { }   // gente que pide entrar (solo para quien puede aceptarla)
    return { ok: true, me: { ...meOf(u), clubReq } };
  },
  async save({ name, token, profile }) { const u = await auth(name, token); u.profile = cleanProfile(profile); await store.write(pathOf(u.name), u); return { ok: true }; },
  async find({ name, token, to }) { const yo = await auth(name, token), u = await resolve(to); return { ok: true, user: pub(u, yo) }; },
  async invite({ name, token, to }) {
    const u = await auth(name, token);
    const t = await resolve(to);
    if (same(name, t.name)) throw new Err(400, 'No puedes invitarte a ti mismo');
    if (bloq(u, t)) throw new Err(400, 'Tienes bloqueado a este jugador. Desbloquéalo antes en Ajustes'); if (bloq(t, u)) throw new Err(403, 'No puedes enviarle solicitudes a este jugador');
    if (u.friends.some(f => same(f, t.name))) throw new Err(400, 'Ya sois amigos');
    if (u.requests.some(f => same(f, t.name))) return OPS.respond({ name, token, from: t.name, accept: true });   // ya te había invitado él: amigos directamente
    const nueva = !t.requests.some(f => same(f, u.name));
    t.requests = uniq([...t.requests.filter(f => !same(f, u.name)), u.name]); u.sent = uniq([...u.sent.filter(f => !same(f, t.name)), t.name]);
    await store.write(pathOf(t.name), t); await store.write(pathOf(u.name), u);
    if (nueva) await push.send(t.name, { title: 'Solicitud de amistad', body: u.name + ' quiere ser tu amigo.', tag: 'amigo-' + keyOf(u.name) });
    return { ok: true, msg: 'Invitación enviada a ' + t.name, me: meOf(u) };
  },
  async respond({ name, token, from, accept }) {
    const u = await auth(name, token), f = await load(from), nuevo = accept && !u.friends.some(x => same(x, f.name));
    u.requests = u.requests.filter(x => !same(x, f.name)); f.sent = f.sent.filter(x => !same(x, u.name));
    if (accept) { u.friends = uniq([...u.friends, f.name]); f.friends = uniq([...f.friends.filter(x => !same(x, u.name)), u.name]); u.sent = u.sent.filter(x => !same(x, f.name)); f.requests = f.requests.filter(x => !same(x, u.name)); await ensureCode(u); await ensureCode(f); u.fc = { ...(u.fc || {}), [f.name]: f.code }; f.fc = { ...(f.fc || {}), [u.name]: u.code }; }
    await store.write(pathOf(f.name), f); await store.write(pathOf(u.name), u);
    if (nuevo) await push.send(f.name, { title: '¡Ya sois amigos!', body: u.name + ' ha aceptado tu solicitud de amistad.', tag: 'amigo-' + keyOf(u.name) });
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
    if (!same(name, of) && !u.friends.some(f => same(f, of)) && !(u.club && t.club && keyOf(u.club) === keyOf(t.club))) throw new Err(403, 'Solo puedes ver el perfil de tus amigos y de tu clan');
    const c = t.club && !secreto(t.club, u) && await store.read(clubPath(t.club));
    const us = pub(t, u); if (us.profile && us.profile.games == null) {   // aún sin estadísticas guardadas: se sacan de su partida en la nube
      const s = t.code && await store.read(savePath(t.code)), P = s && s.prog; if (P) { const pl = Object.entries(P.plays || {}).sort((x, y) => y[1] - x[1]); us.profile = { ...us.profile, ...cleanProfile({ games: +P.games || 0, gwins: +P.gwins || 0, used: pl.length, top: pl.slice(0, 3).map(x => x.join(':')).join(',') }) }; }
    }
    return { ok: true, user: { ...us, shield: c ? cleanShield(c.shield) : null } };
  },
  async rename({ name, token, newName }) {   // cambiar de nombre: mueve la ficha, actualiza el código y las listas de los amigos
    const u = await auth(name, token), nn = String(newName || '').replace(/\s+/g, ' ').trim();
    if (!validName(nn)) throw new Err(400, 'El nombre debe tener entre 3 y 14 letras o números'); if (nombreMalo(nn)) throw new Err(400, NOMBRE_NO);
    if (nn === u.name) throw new Err(400, 'Ese ya es tu nombre');
    const old = u.name, r = await renombra(u, nn); if (!same(old, nn)) { for (const x of await store.list('alias/')) if (x.data && same(x.data.name, old)) await store.write(x.path, { name: nn }); await store.write(aliasOf(old), { name: nn }); await store.remove(aliasOf(nn)); } return r;   // sus otros móviles aún mandan el nombre antiguo
  },
  async ranking({ name, token }) {   // tú y tus amigos: torneo de hoy y jefe de la semana (cada uno guarda su marca en su perfil)
    const u = await auth(name, token), out = [];
    for (const n of uniq([u.name, ...(u.friends || [])])) { try { const f = same(n, u.name) ? u : await readUser(n); if (f) { const p = f.profile || {}; out.push({ name: f.name, avatar: p.avatar || '', frame: p.frame || '', torDay: p.torDay || '', torF: p.torF || 0, bossWk: p.bossWk || '', bossPct: p.bossPct || 0 }); } } catch (e) { } }
    return { ok: true, list: out };
  },
  async mm({ name, token, code }) {   // cola online: si alguien espera (hace <15 s), te emparejas con él; si no, esperas tú
    const u = await auth(name, token); code = String(code || '').slice(0, 12);
    const q = await store.read('mm/queue.json'), now = Date.now();
    const mine = code && await store.read('rel/m-' + relCode(code) + '.json'); if (mine) return { ok: true, match: null, wait: true };   // ya hay alguien viniendo a mi sala
    if (q && q.code && q.name !== name && now - q.t < 15000 && !(q.b || []).includes(u.code) && !(u.blk || []).some(b => b.c === q.u)) { await store.write('mm/queue.json', {}); await store.write('rel/m-' + relCode(q.code) + '.json', { t: now }); return { ok: true, match: q.code }; }
    await store.write('mm/queue.json', { code, name, t: now, u: u.code, b: (u.blk || []).map(b => b.c) }); return { ok: true, match: null };   // a quien tienes bloqueado no te lo encuentras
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
    const u = await auth(name, token), txt = JSON.stringify(rep || {}); if (txt.length > 200000) throw new Err(400, 'Repetición demasiado grande');
    const id = Date.now().toString(36).padStart(8, '0') + crypto.randomBytes(3).toString('base64url'); await store.write('replays/' + id + '.json', rep);   // 12 letras: las 8 primeras son la fecha (caducan a los 90 días, ver _normas.js)
    const I = (await store.read(NORMA.repDe(u))) || { l: [] }; I.l = [...I.l, id].slice(-200); await store.write(NORMA.repDe(u), I); return { ok: true, id };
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
    if (name) { if (menor(await auth(name, token))) throw new Err(403, 'Para vincular un correo tienes que tener 14 años'); }   // vincular: hay que tener la sesión abierta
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
    return { ok: true, name: u.name, token: tok, me: meOf(u), save: save && save.prog || null, v: (u.code && await store.read(sesPath(u.code)) || {}).v || 0 };
  },
  /* PARTIDA EN LA NUBE: la misma para todos los dispositivos de la cuenta, y solo juega uno a la vez (el último que entra).
     ses/<código>.json = { s: sesión que juega ahora, v: versión de la partida guardada, t } */
  async sesion({ name, token, sid, v, fuerza }) {   // al abrir el juego: esta sesión pasa a ser la que juega; si en la nube hay una partida más nueva, se devuelve
    const u = await auth(name, token); if (!u.code || !sidOk(sid)) throw new Err(400, 'Sesión no válida');
    const a = await store.read(sesPath(u.code)) || { v: 0 }; await store.write(sesPath(u.code), { ...a, s: sid, t: Date.now() });
    const nube = !!(u.email || u.pass), g = nube && a.v > (+v || 0) && !fuerza ? await store.read(savePath(u.code)) : null;
    return { ok: true, nube, v: a.v, save: g && g.prog || null };
  },
  async cloudSave({ name, token, prog, sid }) {
    const u = await auth(name, token); if (!(u.email || u.pass) || !u.code) return { ok: true, skipped: true };
    const txt = JSON.stringify(prog || {}); if (txt.length > 400000) throw new Err(400, 'Partida demasiado grande');
    const a = await store.read(sesPath(u.code)) || { v: 0 }; if (a.s && a.s !== sid) return { ok: true, otro: true };   // está jugando otro dispositivo: esta partida ya no se guarda
    if (prog && prog.account) delete prog.account.token;   // la llave de cada dispositivo no se guarda en la nube
    await store.write(savePath(u.code), { t: Date.now(), prog }); await store.write(sesPath(u.code), { ...a, v: a.v + 1, t: Date.now() }); return { ok: true, v: a.v + 1 };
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
    return { ok: true, name: u.name, token: tok, me: meOf(u), save: save && save.prog || null, v: (u.code && await store.read(sesPath(u.code)) || {}).v || 0 };
  },
  async bugReport({ name, token, data }) {   // «reportar un bug»: se guarda con la partida
    const u = await auth(name, token); const txt = JSON.stringify(data || {}); if (txt.length > 300000) throw new Err(400, 'Informe demasiado grande');
    const id = Date.now().toString(36) + '-' + crypto.randomBytes(3).toString('hex'); await store.write('bugs/' + id + '.json', { by: u.name, t: Date.now(), ...data }); return { ok: true, id };
  },
  // el jefe diario del club se quitó (25-12-2026, ahora hay guerra de clanes): solo queda cobrar los premios que hubiera pendientes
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
    const u = await auth(name, token); if (u.club) throw new Err(400, 'Ya estás en un clan. Sal primero');
    club = String(club || '').trim().replace(/\s+/g, ' '); if (!validClub(club)) throw new Err(400, 'El nombre del clan debe tener de 3 a 10 letras, números o espacios'); if (nombreMalo(club)) throw new Err(400, NOMBRE_NO);
    const c = { name: club, owner: u.name, members: [u.name], total: 0, created: Date.now(), shield: cleanShield({ ...(shield || {}), e: 0 }), open: open !== false, reqs: [], chat: [] };
    if (!(await store.create(clubPath(club), c))) throw new Err(409, 'Ya existe un clan con ese nombre');
    u.club = club; await store.write(pathOf(u.name), u); await idxEdit(a => { if (!a.includes(club)) a.push(club); });
    return { ok: true, club: await clubView(c) };
  },
  async clubInfo({ name, token, club }) {
    const u = await auth(name, token); let c = secreto(club, u) && !(u.clubInv || []).some(i => keyOf(i.club) === DEV_CLUB) ? null : await store.read(clubPath(club || u.club || '')); if (c) c = await shrinkClub(c);
    if (!c) { if (u.club && !club) { u.club = ''; await store.write(pathOf(u.name), u); } return { ok: true, club: null }; }
    const mine = c.members.some(m => keyOf(m) === keyOf(u.name)); if (mine) await victorias(c); const v = await clubView(c); v.open = c.open !== false;
    if (mine) { v.menor = menor(u); v.chat = NORMA.chatPara(c, u).filter(x => !x.inv || (!x.off && Date.now() - x.t < INV_MS)).slice(-40).map(({ n, t, m, inv }) => ({ n, t, m, inv })); if (manda(c, u.name)) v.reqs = (c.reqs || []).slice(0, 30); }
    return { ok: true, club: v, mine };
  },
  async clubList({ q, name, token }) {
    const yo = name && token ? await auth(name, token).catch(() => null) : null;
    const idx = (await store.read('clubidx.json')) || { names: [] }, out = [];
    q = keyOf(q || '');
    const names = idx.names.slice(0, 80).filter(n => (!q || keyOf(n).includes(q)) && !secreto(n, yo)), clubs = await Promise.all(names.map(n => store.read(clubPath(n))));
    for (let c of clubs) { if (c) c = await shrinkClub(c); if (c) out.push({ name: c.name, owner: c.owner, count: c.members.length, total: c.total || 0, shield: cleanShield(c.shield), open: c.open !== false }); }
    out.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name)); return { ok: true, list: out.slice(0, 30) };
  },
  async clubJoin({ name, token, club }) {
    const u = await auth(name, token); if (u.club) throw new Err(400, 'Ya estás en un clan');
    const c = secreto(club, u) && !(u.clubInv || []).some(i => keyOf(i.club) === DEV_CLUB) ? null : await store.read(clubPath(club)); if (!c) throw new Err(404, 'Ese clan ya no existe');
    if (c.members.length >= CLUB_MAX) throw new Err(400, 'El clan está lleno');
    const mia = (u.clubInv || []).find(i => keyOf(i.club) === keyOf(c.name)), fuera = (c.out || []).includes(keyOf(u.name)), invited = !!mia && (!fuera || keyOf(mia.from) === keyOf(c.owner));
    if ((c.open === false || fuera) && !invited) {   // por invitación (o le echaron de este club): el líder tiene que aceptar
      c.reqs = (c.reqs || []).filter(r => keyOf(r.name) !== keyOf(u.name)); c.reqs.push({ name: u.name, t: Date.now() }); c.reqs = c.reqs.slice(-30);
      await store.write(clubPath(c.name), c); return { ok: true, pending: true };
    }
    c.members.push(u.name); perdona(c, u.name); await store.write(clubPath(c.name), c);
    u.club = c.name; u.clubInv = (u.clubInv || []).filter(i => keyOf(i.club) !== keyOf(c.name)); await store.write(pathOf(u.name), u); await sentOff(mia, u.name);
    return { ok: true, club: await clubView(c) };
  },
  async clubLeave({ name, token }) { const u = await auth(name, token); await saleClan(u); return { ok: true }; },
  async clubInvite({ name, token, friend }) {
    const u = await auth(name, token); if (!u.club) throw new Err(400, 'No estás en ningún clan');
    if (!(u.friends || []).some(f => keyOf(f) === keyOf(friend))) throw new Err(400, 'Solo puedes invitar a tus amigos');
    const f = await readUser(friend); if (!f) throw new Err(404, 'Ese jugador no existe'); if (f.club) throw new Err(400, f.name + ' ya está en un clan');
    f.clubInv = (f.clubInv || []).filter(i => keyOf(i.club) !== keyOf(u.club)); f.clubInv.unshift({ club: u.club, from: u.name }); f.clubInv = f.clubInv.slice(0, 10);
    await store.write(pathOf(f.name), f);
    u.clubSent = (u.clubSent || []).filter(i => keyOf(i.club) === keyOf(u.club) && !same(i.to, f.name)); u.clubSent.push({ to: f.name, club: u.club }); u.clubSent = u.clubSent.slice(-60); await store.write(pathOf(u.name), u);   // para que siga saliendo «Enviada» al volver
    return { ok: true, me: meOf(u) };
  },
  async clubShield({ name, token, shield }) {   // solo el líder cambia el escudo
    const u = await auth(name, token); if (!u.club) throw new Err(400, 'No estás en ningún clan');
    const c = await store.read(clubPath(u.club)); if (!c) throw new Err(404, 'Ese clan ya no existe');
    if (keyOf(c.owner) !== keyOf(u.name)) throw new Err(403, 'Solo el líder del clan puede cambiar el escudo');
    c.shield = cleanShield({ ...(shield || {}), e: (c.shield || {}).e }); await store.write(clubPath(c.name), c); return { ok: true, shield: c.shield };
  },
  async clubOpen({ name, token, open }) {   // solo el líder: abierto o por invitación
    const u = await auth(name, token); const c = u.club && await store.read(clubPath(u.club)); if (!c) throw new Err(400, 'No estás en ningún clan');
    if (keyOf(c.owner) !== keyOf(u.name)) throw new Err(403, 'Solo el líder del clan puede cambiarlo');
    c.open = !!open; await store.write(clubPath(c.name), c); return { ok: true, open: c.open };
  },
  async clubRename({ name, token, club }) {   // solo el líder: cambia el nombre del club
    const u = await auth(name, token); let c = u.club && await store.read(clubPath(u.club)); if (!c) throw new Err(400, 'No estás en ningún clan');
    if (keyOf(c.owner) !== keyOf(u.name)) throw new Err(403, 'Solo el líder del clan puede cambiar el nombre');
    club = String(club || '').trim().replace(/\s+/g, ' '); if (!validClub(club)) throw new Err(400, 'El nombre del clan debe tener de 3 a 10 letras, números o espacios'); if (nombreMalo(club)) throw new Err(400, NOMBRE_NO);
    c = await renameClub(c, club); return { ok: true, name: c.name };
  },
  async clubCo({ name, token, who }) {   // solo el líder: nombra al co-líder (uno solo; who vacío = quitarlo). Si el líder se va, el co-líder pasa a líder
    const { u, c } = await myClub(name, token); if (keyOf(c.owner) !== keyOf(u.name)) throw new Err(403, 'Solo el líder del clan puede elegir al co-líder');
    const m = who ? c.members.find(x => keyOf(x) === keyOf(who)) : ''; if (who && !m) throw new Err(404, 'Ese jugador ya no está en el clan'); if (m && keyOf(m) === keyOf(c.owner)) throw new Err(400, 'Tú ya eres el líder');
    c.co = m; await store.write(clubPath(c.name), c); return { ok: true, co: c.co };
  },
  async clubKick({ name, token, who }) {   // solo el líder: echar a alguien. Para volver tiene que aceptarle o invitarle el líder
    const { u, c } = await myClub(name, token); if (keyOf(c.owner) !== keyOf(u.name)) throw new Err(403, 'Solo el líder del clan puede echar a alguien');
    const k = keyOf(who); if (k === keyOf(u.name)) throw new Err(400, 'No puedes echarte a ti'); if (!c.members.some(m => keyOf(m) === k)) return { ok: true };
    c.members = c.members.filter(m => keyOf(m) !== k); if (keyOf(c.co) === k) c.co = ''; if (c.prizes) delete c.prizes[k]; c.out = [...(c.out || []).filter(x => x !== k), k].slice(-60); await store.write(clubPath(c.name), c);
    const f = await readUser(who); if (f && keyOf(f.club) === keyOf(c.name)) { f.club = ''; await store.write(pathOf(f.name), f); }
    return { ok: true };
  },
  async clubReq({ name, token, who, accept }) {   // el líder o el co-líder: aceptar o rechazar una solicitud
    const u = await auth(name, token); const c = u.club && await store.read(clubPath(u.club)); if (!c) throw new Err(400, 'No estás en ningún clan');
    if (!manda(c, u.name)) throw new Err(403, 'Solo el líder o el co-líder pueden aceptar');
    c.reqs = c.reqs || []; if (!c.reqs.some(r => keyOf(r.name) === keyOf(who))) return { ok: true };
    c.reqs = c.reqs.filter(r => keyOf(r.name) !== keyOf(who));
    if (accept) {
      const f = await readUser(who); if (!f) { await store.write(clubPath(c.name), c); throw new Err(404, 'Ese jugador ya no existe'); }
      if (f.club) { await store.write(clubPath(c.name), c); throw new Err(400, f.name + ' ya está en otro clan'); }
      if (c.members.length >= CLUB_MAX) throw new Err(400, 'El clan está lleno');
      c.members.push(f.name); perdona(c, f.name); f.club = c.name; await store.write(pathOf(f.name), f);
    }
    await store.write(clubPath(c.name), c); return { ok: true };
  },
  async clubChatDel({ name, token, t, who }) {   // borrar un mensaje propio del chat; el líder y el co-líder, el de cualquiera
    const u = await auth(name, token); const c = u.club && await store.read(clubPath(u.club)); if (!c) throw new Err(400, 'No estás en ningún clan');
    const de = who && manda(c, u.name) ? who : u.name; c.chat = (c.chat || []).filter(x => !(x.t === +t && keyOf(x.n) === keyOf(de))); await store.write(clubPath(c.name), c); return { ok: true };
  },
  async clubChat({ name, token, text, inv }) {   // chat del club: solo miembros
    const u = await auth(name, token); const c = u.club && await store.read(clubPath(u.club)); if (!c) throw new Err(400, 'No estás en ningún clan');
    const amis = /^[A-Z0-9]{4,8}$/.test(String(inv || '')); text = amis ? '¡Quién se atreve a un amistoso!' : String(text || '').trim().slice(0, 140); if (!text) throw new Err(400, 'Escribe algo');
    if (!amis) { NORMA.puedeHablar(u); if (privado(text)) throw new Err(400, 'Por seguridad no se pueden mandar enlaces, correos ni teléfonos'); text = tapa(text); }
    c.chat = (c.chat || []).slice(-59); const msg = { n: u.name, c: u.code, t: Date.now(), m: text }; if (amis) msg.inv = inv; c.chat.push(msg); await store.write(clubPath(c.name), c); return { ok: true };
  },
  async clubOn({ name, token }) {   // miembros conectados ahora mismo, con su personaje favorito y su skin
    const { u, c } = await myClub(name, token), M = new Set(c.members.map(keyOf).filter(k => !(u.blk || []).some(b => keyOf(b.n) === k))), L = (await store.list(onPath(c.name))).map(x => x.data).filter(x => x && Date.now() - x.t < 150000 && M.has(keyOf(x.n)));
    return { ok: true, list: L.sort((a, b) => b.t - a.t).slice(0, 12).map(x => ({ n: x.n, fav: x.fav, sk: x.sk })) };
  },
  // SALÓN DEL CLAN casi en tiempo real: quién está dentro ahora mismo. El juego lo pide cada 1,5 s mientras miras el salón, así que va ligero:
  // la cuenta y el clan se recuerdan 45 s, «estoy dentro» se apunta cada 8 s y solo se lee la lista. fuera: acaba de salir (desaparece al momento)
  async clubAqui({ name, token, fav, sk, fuera }) {
    const k = keyOf(name) + '|' + hash(String(token)); let m = AQUI.get(k);
    if (!m || Date.now() - m.t > 45000) { const { u, c } = await myClub(name, token); m = { t: Date.now(), w: m ? m.w : 0, f: m ? m.f : '', n: u.name, dir: aquiPath(c.name), id: u.code || keyOf(u.name), M: new Set(c.members.map(keyOf).filter(k => !(u.blk || []).some(b => keyOf(b.n) === k))) }; if (AQUI.size > 500) AQUI.clear(); AQUI.set(k, m); }
    const yo = m.dir + m.id + '.json'; if (fuera) { AQUI.delete(k); await store.remove(yo); return { ok: true, list: [] }; }
    fav = /^[a-z0-9]{2,20}$/.test(String(fav)) ? fav : ''; sk = /^[\w-]{1,24}$/.test(String(sk || '')) ? sk : ''; const f = fav + sk;
    if (Date.now() - m.w > 8000 || f !== m.f) { m.w = Date.now(); m.f = f; await store.write(yo, { n: m.n, t: Date.now(), fav, sk }); }
    const L = (await store.list(m.dir)).map(x => x.data).filter(x => x && Date.now() - x.t < 20000 && m.M.has(keyOf(x.n)));
    return { ok: true, list: L.sort((a, b) => b.t - a.t).slice(0, 12).map(x => ({ n: x.n, fav: x.fav, sk: x.sk })) };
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
    await mira('tags/', x => code.has(x.path.slice(5, -5)) || x.data && key.has(keyOf(x.data.name))); await mira('save/', x => code.has(x.path.slice(5, -5))); await mira('ses/', x => code.has(x.path.slice(4, -5)));
    await mira('email/', x => x.data && (code.has(x.data.code) || vivos.some(u => isDev(u) && same(u.name, x.data.name)))); await mira('push/', x => vivos.some(u => push.pathOf(u.name) === x.path || x.path === 'push/' + encodeURIComponent(u.name.toLowerCase()) + '.json'));
    await mira('clubs/', x => x.data && (keyOf(x.data.name) === DEV_CLUB || x.data.created >= REINICIO)); await mira('clubboss/', () => false); for (const p of ['on/', 'bugs/', 'replays/', 'repidx/', 'denuncias/', 'fama/', 'contacto/', 'bajas/', 'alias/']) await mira(p, () => false); await mira('guerra/', x => x.data && x.data.t0 >= REINICIO); await mira('gu/', x => code.has(x.path.slice(3, -5)));
    const c = await store.read(clubPath(DEV_CLUB)); if (c && c.members.some(m => !key.has(keyOf(m)))) { c.members = c.members.filter(m => key.has(keyOf(m))); c.reqs = []; await store.write(clubPath(DEV_CLUB), c); }
    let n = 0; while (n < fuera.length && Date.now() - t0 < 7000) { const L = fuera.slice(n, n + 20); await Promise.all(L.map(p => store.remove(p))); n += L.length; }
    const cl = await store.list('clubs/'); await store.write('clubidx.json', { names: cl.map(x => x.data).filter(x => x && (keyOf(x.name) === DEV_CLUB || x.created >= REINICIO)).map(x => x.name) });
    return { ok: true, borrados: n, quedan: fuera.length - n, cuentas: vivos.length };
  },
};

// escudo del club: marco, dibujo y 3 colores (misma lista que js/escudos.js)
const SH_FRAMES = ['cuadrado', 'escudo', 'circulo', 'rombo', 'joya', 'hexagono', 'estrella', 'trebol', 'placa', 'estandarte'];
const SH_DRAWS = ['rayas', 'cuadros', 'espiral', 'camuflaje', 'corona', 'llama', 'calavera', 'olas', 'dragon', 'huella', 'rayo', 'barras', 'hojas', 'montana', 'corazon', 'destello', 'copo', 'rosa', 'luna', 'galones', 'espadas', 'biopeligro'];
const hexC = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
const cleanShield = x => { x = x || {}; const o = { f: 'escudo', d: 'corona', fc: '#f2b21f', pc: '#f2b21f', sc: '#2a2045' };
  if (SH_FRAMES.includes(x.f)) o.f = x.f; else if (x.s) o.f = { redondo: 'circulo', hexagono: 'hexagono', rombo: 'rombo', estrella: 'estrella' }[x.s] || 'escudo';
  if (SH_DRAWS.includes(x.d)) o.d = x.d; for (const k of ['fc', 'pc', 'sc']) if (hexC(x[k])) o[k] = x[k].toLowerCase(); if (!x.pc && hexC(x.c)) o.pc = x.c; if (x.e > 0) o.e = Math.min(10, x.e | 0); return o; };   // e = estrellas (guerras ganadas): solo las cambia el servidor

// Renombra un club: crea el nuevo, actualiza a los miembros y el índice, borra el viejo
async function renameClub(c, nuevo) {
  const old = c.name; if (keyOf(old) === keyOf(nuevo) && old === nuevo) return c;
  const same = keyOf(old) === keyOf(nuevo); const n = { ...c, name: nuevo };
  if (same) await store.write(clubPath(old), n); else { if (!(await store.create(clubPath(nuevo), n))) throw new Err(409, 'Ya existe un clan con ese nombre'); await store.remove(clubPath(old)); }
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
async function myClub(name, token) { const u = await auth(name, token); const c = u.club && await store.read(clubPath(u.club)); if (!c) throw new Err(400, 'No estás en ningún clan'); return { u, c }; }
const CLUB_MAX = 30, validClub = n => /^[\p{L}\p{N} _.-]{3,10}$/u.test(n);
const clubPath = n => 'clubs/' + [...keyOf(n)].map(ch => /[a-z0-9_.-]/.test(ch) ? ch : '~' + ch.codePointAt(0).toString(16)).join('') + '.json';
const AQUI = new Map(), aquiPath = n => 'aqui/' + clubPath(n).slice(6, -5) + '/';
const onPath = n => 'on/' + clubPath(n).slice(6, -5) + '/';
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
  return { name: c.name, owner: c.owner, co: c.co || '', next: await heredero(c, c.owner), total, max: CLUB_MAX, members, shield: cleanShield(c.shield) };
}

const weekId = () => { const d = new Date(); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const normMail = e => { e = String(e || '').trim().toLowerCase(); return /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/.test(e) ? e : ''; };
const mailIdx = e => 'email/' + hash('idx:' + e) + '.json', mailCodePath = e => 'mailcode/' + hash('code:' + e) + '.json', savePath = c => 'save/' + c + '.json', sesPath = c => 'ses/' + c + '.json', sidOk = x => /^[\w-]{8,40}$/.test(String(x || ''));
const mailReady = () => !!(process.env.RESEND_API_KEY || process.env.BREVO_API_KEY || (process.env.MAIL_TEST && !process.env.VERCEL));
async function sendMail(to, subject, html) {   // Resend o Brevo, el que tenga clave en Vercel
  const from = process.env.MAIL_FROM || 'GREVOS <onboarding@resend.dev>';
  if (process.env.MAIL_TEST && !process.env.VERCEL) return store.write('mailtest.json', { to, subject });   // solo pruebas en local
  let r;
  if (process.env.RESEND_API_KEY) r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ from, to: [to], subject, html }) });
  else { const m = from.match(/^(.*?)\s*<(.+)>$/); r = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': process.env.BREVO_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ sender: m ? { name: m[1] || 'GREVOS', email: m[2] } : { name: 'GREVOS', email: from }, to: [{ email: to }], subject, htmlContent: html }) }); }
  if (!r.ok) { console.error('correo', r.status, await r.text().catch(() => '')); throw new Err(502, 'No se pudo enviar el correo'); }
}

const GUERRA = require('./_guerra')({ Err, keyOf, cleanShield, DEV_CLUB, myClub, auth, guardaClub: c => store.write(clubPath(c.name), c) }), { victorias } = GUERRA; delete GUERRA.victorias; Object.assign(OPS, GUERRA);   // guerra de clanes

Object.assign(OPS, require('./_pagos')({ Err, auth, isDev, guarda: u => store.write(pathOf(u.name), u) }));   // Pase Plus (Stripe)

const isMod = u => DEV_CODES.includes(u.code) || DEV_NAMES.includes(keyOf(u.name)), bloq = (u, x) => (u.blk || []).some(b => b.c === x.code);   // isMod: quién revisa las denuncias
const NORMA = require('./_normas')({ Err, auth, isMod, menor, bloq, keyOf, same, uniq, pathOf, aliasOf, tagPath, savePath, mailIdx, mailCodePath, clubPath, onPath, aquiPath, readUser, resolve, normMail, normTag, hash, saleClan, renombra, renameClub, manda, meOf }); Object.assign(OPS, NORMA.OPS);   // normas, denuncias, bloqueos y borrado de la cuenta

const PAUSA = false;   // true: cierra las cuentas unos minutos (mudanzas de la base de datos)
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.statusCode = 405; return res.end(JSON.stringify({ ok: false, msg: 'Usa POST' })); }
  if (PAUSA) { res.statusCode = 503; res.setHeader('Content-Type', 'application/json'); return res.end(JSON.stringify({ ok: false, msg: 'Estamos mejorando el servidor. Vuelve en 5 minutos' })); }
  let body = req.body;
  if (!body || typeof body === 'string') { try { body = JSON.parse(body || await new Promise(r => { let d = ''; req.on('data', c => d += c); req.on('end', () => r(d)); })); } catch (e) { body = {}; } }
  const fn = OPS[body && body.op];
  res.setHeader('Content-Type', 'application/json');
  if (!fn) { res.statusCode = 400; return res.end(JSON.stringify({ ok: false, msg: 'Operación desconocida' })); }
  try { res.statusCode = 200; res.end(JSON.stringify(await fn(body))); }
  catch (e) { res.statusCode = e.code || 500; res.end(JSON.stringify({ ok: false, msg: e.code ? e.message : 'Error del servidor' })); if (!e.code) console.error(e); }
};
module.exports.diario = NORMA.diario;   // limpieza de cada día (la llama api/avisos.js)
