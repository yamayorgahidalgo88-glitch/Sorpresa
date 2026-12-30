// GREVOS · lo que Google Play obliga a tener en un juego donde la gente se habla: normas aceptadas, denunciar, bloquear, moderar y borrar la cuenta entera.
// denuncias/<id>.json = cada denuncia con la prueba · fama/<código>.json = quién le ha denunciado · bajas/<código>.json = cuentas que se borrarán solas
// contacto/<id>.json = mensajes de la página de contacto · repidx/<código>.json = repeticiones que ha compartido
const store = require('./_store'), push = require('./_push'), crypto = require('crypto');
const NORMAS_V = 1;   // subirlo si cambian las condiciones: todo el mundo tendrá que volver a aceptarlas (también en js/normas.js)
const DIA = 864e5, ESPERA = 30 * DIA, MOTIVOS = ['insultos', 'acoso', 'sexual', 'spam', 'nombre', 'trampas', 'otro'];
const OCULTA = 2, CALLA = 4;   // con 2 personas distintas se esconde el mensaje; con 4 en una semana se le quita el chat un día, hasta que se revise
module.exports = K => {
  const { Err, auth, isMod, menor, bloq, keyOf, same, uniq, pathOf, aliasOf, tagPath, savePath, mailIdx, mailCodePath, clubPath, onPath, aquiPath, readUser, resolve, normMail, normTag, hash, saleClan, renombra, renameClub, meOf } = K;
  const guarda = u => store.write(pathOf(u.name), u), id = () => Date.now().toString(36) + '-' + crypto.randomBytes(3).toString('hex'), repDe = u => 'repidx/' + u.code + '.json', bajaDe = u => 'bajas/' + u.code + '.json';
  const acepta = (v, cat14) => +v === NORMAS_V ? { normas: { v: NORMAS_V, t: Date.now() }, ...(/^20\d\d-(0[1-9]|1[0-2])$/.test(String(cat14 || '')) ? { cat14 } : {}) } : {};
  async function mod(name, token) { const u = await auth(name, token); if (!isMod(u)) throw new Err(403, 'Solo para quien modera el juego'); return u; }
  async function cupo(ruta, max) { const p = 'cuota/' + ruta + '-' + new Date().toISOString().slice(0, 10) + '.json', q = (await store.read(p)) || { n: 0 }; if (q.n >= max) throw new Err(429, 'Has enviado muchos hoy. Inténtalo mañana'); q.n++; await store.write(p, q); }

  /* ---------- BORRAR LA CUENTA: no queda nada suyo ---------- */
  async function borraTodo(u) {
    const k = keyOf(u.name), fuera = [pathOf(u.name), savePath(u.code), 'ses/' + u.code + '.json', 'gu/' + (u.code || k) + '.json', 'fama/' + u.code + '.json', bajaDe(u), repDe(u), push.pathOf(u.name), 'push/' + encodeURIComponent(u.name.toLowerCase()) + '.json'];
    if (u.email) fuera.push(mailIdx(u.email), mailCodePath(u.email));
    if (u.club) { const cp = clubPath(u.club), c = await store.read(cp); fuera.push(onPath(u.club) + (u.code || k) + '.json', aquiPath(u.club) + (u.code || k) + '.json'); if (c) await store.write(cp, sinRastro(c, k)); await saleClan(u); }
    for (const x of await store.list('clubs/')) if (x.data && conRastro(x.data, k)) await store.write(x.path, sinRastro(x.data, k));   // mensajes en clanes donde estuvo antes
    // listas de otros jugadores
    const L = uniq([...(u.friends || []), ...(u.requests || []), ...(u.sent || []), ...(u.clubSent || []).map(i => i.to), ...(u.clubInv || []).map(i => i.from)]), M = await store.muchos(L.map(pathOf)), rows = [], no = n => !same(n, u.name);
    for (const [path, f] of Object.entries(M)) {
      for (const q of ['friends', 'requests', 'sent']) f[q] = (f[q] || []).filter(no); if (f.fc) for (const n of Object.keys(f.fc)) if (!no(n)) delete f.fc[n];
      if (f.clubInv) f.clubInv = f.clubInv.filter(i => no(i.from)); if (f.clubSent) f.clubSent = f.clubSent.filter(i => no(i.to)); if (f.blk) f.blk = f.blk.filter(b => b.c !== u.code); rows.push({ path, data: f });
    }
    await store.escribe(rows);
    for (const x of await store.list('guerra/')) {   // en los mapas de guerra sus casillas siguen siendo del clan, pero sin su nombre
      if (!x.data || !x.data.own || !JSON.stringify([x.data.log, x.data.eq, x.data.X]).includes(u.name)) continue;
      for (let i = 0; i < 6; i++) { const G = i ? await store.read(x.path) : x.data; if (!G) break; const v = G.v; for (const q of [G.log, G.eq, G.X]) anonimo(q, u.name); G.v = v + 1; if (await store.swap(x.path, v, G)) break; }
    }
    const R = await store.read(repDe(u)); for (const r of (R && R.l) || []) fuera.push('replays/' + r + '.json');
    for (const x of await store.list('bugs/')) if (x.data && same(x.data.by || '', u.name)) fuera.push(x.path);
    const den = []; for (const x of await store.list('denuncias/')) { const d = x.data; if (!d) continue; if (d.c === u.code) fuera.push(x.path); else if (d.de === u.code) { d.de = ''; d.den = 'Cuenta borrada'; den.push(x); } } await store.escribe(den);
    for (const x of await store.list('alias/')) if (x.data && same(x.data.name, u.name)) fuera.push(x.path);
    const q = await store.read('mm/queue.json'); if (q && same(q.name || '', u.name)) await store.write('mm/queue.json', {});
    fuera.push(...await store.rutas('cuota/den-' + u.code)); await store.quita(fuera); if (u.code) { await store.write('borradas/' + u.code + '.json', { t: Date.now() }); await store.remove(tagPath(u.code)); }   // borradas/: solo el código, para que una copia de seguridad no la devuelva (se quita a los 60 días)
  }
  const conRastro = (c, k) => [...(c.chat || []).map(x => x.n), ...(c.reqs || []).map(r => r.name), ...(c.out || []), ...Object.keys(c.prizes || {})].some(n => keyOf(n) === k);
  const sinRastro = (c, k) => { c.chat = (c.chat || []).filter(x => keyOf(x.n) !== k); c.reqs = (c.reqs || []).filter(r => keyOf(r.name) !== k); if (c.out) c.out = c.out.filter(x => x !== k); if (c.prizes) delete c.prizes[k]; return c; };
  function anonimo(o, n) {   // cambia su nombre en el registro y en los equipos («nombre|tipo.estrellas.nivel,…»)
    for (const q of Object.keys(o || {})) { const v = o[q]; if (typeof v === 'string') { if (v === n) o[q] = '—'; else if (v.startsWith(n + '|')) o[q] = '—' + v.slice(n.length); } else if (v && typeof v === 'object') anonimo(v, n); }
  }
  async function porClave(name, pass) {   // nombre + contraseña, con el mismo límite de intentos que al entrar
    const u = await readUser(String(name || '').trim()); if (!u || !u.pass) throw new Err(400, 'Nombre o contraseña incorrectos');
    const f = u.passFail, rec = f && Date.now() - f.t < 15 * 60000; if (rec && f.n >= 6) throw new Err(429, 'Demasiados intentos. Espera 15 minutos');
    if (!crypto.timingSafeEqual(crypto.scryptSync(String(pass || ''), u.pass.salt, 32), Buffer.from(u.pass.h, 'hex'))) { u.passFail = { n: (rec ? f.n : 0) + 1, t: Date.now() }; await guarda(u); throw new Err(400, 'Nombre o contraseña incorrectos'); }
    return u;
  }

  const OPS = {
    async normas({ name, token, v, cat14 }) {   // ha aceptado las condiciones y las normas; la edad solo se apunta la primera vez
      const u = await auth(name, token), a = acepta(v, u.normas ? '' : cat14); if (!a.normas) throw new Err(400, 'Cierra y vuelve a abrir el juego para ver las condiciones nuevas');
      Object.assign(u, a); await guarda(u); return { ok: true, me: meOf(u) };
    },
    /* ---------- bloquear ---------- */
    async bloquear({ name, token, who }) {
      const u = await auth(name, token), t = await resolve(who); if (same(t.name, u.name)) throw new Err(400, 'No puedes bloquearte a ti');
      const quita = (a, b) => { for (const q of ['friends', 'requests', 'sent']) a[q] = (a[q] || []).filter(x => !same(x, b.name)); if (a.fc) for (const n of Object.keys(a.fc)) if (same(n, b.name)) delete a.fc[n]; a.clubInv = (a.clubInv || []).filter(i => !same(i.from, b.name)); };
      quita(u, t); quita(t, u); u.blk = [...(u.blk || []).filter(b => b.c !== t.code), { c: t.code, n: t.name }].slice(-200); await guarda(t); await guarda(u); return { ok: true, me: meOf(u) };
    },
    async desbloquear({ name, token, who }) { const u = await auth(name, token); u.blk = (u.blk || []).filter(b => !same(b.n, who)); await guarda(u); return { ok: true, me: meOf(u) }; },
    /* ---------- denunciar: a una persona, un mensaje del chat o el nombre de un clan ---------- */
    async denunciar({ name, token, who, tipo, t, motivo, nota }) {
      const u = await auth(name, token); tipo = ['mensaje', 'jugador', 'clan'].includes(tipo) ? tipo : 'jugador'; if (!MOTIVOS.includes(motivo)) throw new Err(400, 'Elige un motivo');
      const d = { t: Date.now(), tipo, motivo, nota: String(nota || '').trim().slice(0, 200), de: u.code, den: u.name }, ya = { ok: true, msg: 'Gracias. Ya teníamos tu denuncia y la estamos revisando' };
      if (tipo === 'clan') { const c = await store.read(clubPath(who)); if (!c) throw new Err(404, 'Ese clan ya no existe'); d.clan = c.name; d.k = 'clan:' + c.created; }
      else {
        let x = null, c = null; if (tipo === 'mensaje') { c = u.club && await store.read(clubPath(u.club)); x = c && (c.chat || []).find(y => y.t === +t && same(y.n, who)); if (!x) throw new Err(404, 'Ese mensaje ya no está'); }
        const o = await resolve(x && x.c || who).catch(e => { if (x) return null; throw e; }); if (o && o.code === u.code) throw new Err(400, 'No puedes denunciarte a ti');
        d.c = o ? o.code : ''; d.n = o ? o.name : x.n; if (x) { d.m = x.m; d.mt = x.t; d.clan = c.name; x.d = uniq([...(x.d || []), u.code]); if (x.d.length >= OCULTA) x.h = 1; await store.write(clubPath(c.name), c); } d.k = d.c + (x ? ':' + x.t : '');
        if (o) { const P = 'fama/' + o.code + '.json', F = (await store.read(P)) || { r: {} }; F.r[u.code] = Date.now(); for (const q in F.r) if (Date.now() - F.r[q] > 7 * DIA) delete F.r[q]; await store.write(P, F); if (Object.keys(F.r).length >= CALLA && !((o.calla || 0) > Date.now()) && !F.rev) { o.calla = Date.now() + DIA; await guarda(o); } }
      }
      const p = 'denuncias/' + hash(u.code + '|' + d.k).slice(0, 24) + '.json', a = await store.read(p); if (a && !a.fin) return ya; await cupo('den-' + u.code, 20);   // la misma persona no puede denunciar dos veces lo mismo
      await store.write(p, d); await avisaMod('Denuncia nueva: ' + (d.n || d.clan)); return { ok: true, msg: 'Gracias. Lo revisaremos lo antes posible' };
    },
    async contacto({ texto, correo, asunto }) {   // página de contacto (vale sin cuenta)
      texto = String(texto || '').trim().slice(0, 1500); if (texto.length < 5) throw new Err(400, 'Escribe tu mensaje'); correo = normMail(correo); await cupo('contacto', 150);
      await store.write('contacto/' + id() + '.json', { t: Date.now(), asunto: String(asunto || '').slice(0, 40), texto, correo }); await avisaMod('Mensaje nuevo en contacto'); return { ok: true };
    },
    /* ---------- borrar la cuenta ---------- */
    async borrar({ name, token }) { const u = await auth(name, token, true); await borraTodo(u); return { ok: true }; },
    async borrarWeb({ name, pass, email, code, tag }) {   // desde borrar-cuenta.html, sin tener el juego: contraseña, código del correo o, si no hay nada de eso, petición con espera
      if (pass) { await borraTodo(await porClave(name, pass)); return { ok: true, hecho: true }; }
      if (email) {
        email = normMail(email); const P = email && mailCodePath(email), r = P && await store.read(P); if (!r || Date.now() > r.exp || r.tries >= 5) throw new Err(400, 'El código ha caducado. Pide otro');
        if (r.h !== hash(String(code || '').trim() + email)) { r.tries++; await store.write(P, r); throw new Err(400, 'Código incorrecto'); }
        const i = await store.read(mailIdx(email)), T = i && i.code && await store.read(tagPath(i.code)), u = T && await readUser(T.name); if (!u) throw new Err(404, 'No se encuentra la cuenta de ese correo'); await borraTodo(u); return { ok: true, hecho: true };
      }
      const u = await readUser(String(name || '').trim()); if (!u || u.code !== normTag(tag)) throw new Err(400, 'El nombre y el código no coinciden'); await cupo('baja', 100);
      if (!u.baja) { u.baja = Date.now() + ESPERA; await guarda(u); await store.write(bajaDe(u), { t: u.baja, name: u.name }); await push.send(u.name, { title: 'Han pedido borrar tu cuenta', body: 'Si no has sido tú, entra en el juego y cancélalo.', tag: 'baja' }); }
      return { ok: true, fecha: u.baja };
    },
    async borrarNo({ name, token }) { const u = await auth(name, token, true); delete u.baja; await guarda(u); await store.remove(bajaDe(u)); return { ok: true, me: meOf(u) }; },   // «no he sido yo»
    /* ---------- moderación (solo las cuentas de desarrollo) ---------- */
    async modLista({ name, token }) {
      await mod(name, token); const D = (await store.list('denuncias/')).filter(x => x.data && !x.data.fin), C = (await store.list('contacto/')).filter(x => x.data && !x.data.fin), J = {};
      for (const x of D) { const q = x.data.tipo + ':' + x.data.k, g = J[q] = J[q] || { id: x.path.slice(10, -5), tipo: x.data.tipo, n: x.data.n, m: x.data.m, clan: x.data.clan, t: x.data.t, por: [] }; g.t = Math.max(g.t, x.data.t); g.por.push({ de: x.data.den, motivo: x.data.motivo, nota: x.data.nota }); }
      return { ok: true, den: Object.values(J).sort((a, b) => b.por.length - a.por.length || b.t - a.t).slice(0, 60), con: C.map(x => ({ id: x.path.slice(9, -5), ...x.data })).sort((a, b) => b.t - a.t).slice(0, 60) };
    },
    async modHaz({ name, token, id, que }) {
      const yo = await mod(name, token); if (!/^[\w-]{6,40}$/.test(String(id || ''))) throw new Err(400, 'Denuncia no válida');
      if (que === 'leido') { const p = 'contacto/' + id + '.json', x = await store.read(p); if (x) { x.fin = Date.now(); await store.write(p, x); } return { ok: true }; }
      const d = await store.read('denuncias/' + id + '.json'); if (!d) throw new Err(404, 'Esa denuncia ya no está'); const o = d.c ? await resolve(d.c).catch(() => null) : null; if (o && isMod(o) && que !== 'nada') throw new Err(400, 'Es una cuenta de moderación');
      const nuevo = p => p + Array.from(crypto.randomBytes(4), b => b % 10).join('');
      if (d.m && que !== 'nada') { const c = await store.read(clubPath(d.clan)); if (c) { c.chat = (c.chat || []).filter(x => !(x.t === d.mt && x.m === d.m)); await store.write(clubPath(c.name), c); } }
      if (que === 'nada' && d.m) { const c = await store.read(clubPath(d.clan)), x = c && (c.chat || []).find(x => x.t === d.mt && x.m === d.m); if (x) { delete x.h; x.d = []; await store.write(clubPath(c.name), c); } }   // no era para tanto: vuelve a verse
      if (que === 'clan') { const c = await store.read(clubPath(d.clan)); if (c) await renameClub(c, nuevo('Clan')); }
      else if (o && que === 'nada') { delete o.calla; await guarda(o); }
      else if (o && que === 'callar') { o.calla = Date.now() + 7 * DIA; await guarda(o); }
      else if (o && que === 'suspender') { o.ban = { t: Date.now(), h: Date.now() + 30 * DIA }; await guarda(o); }
      else if (o && que === 'expulsar') { o.ban = { t: Date.now(), h: 0 }; await guarda(o); }
      else if (o && que === 'nombre') { const old = o.name, nn = nuevo('Jugador'); await renombra(o, nn); await store.write(aliasOf(old), { name: nn }); }
      if (o) await store.write('fama/' + o.code + '.json', { r: {} });
      const hechas = (await store.list('denuncias/')).filter(x => x.data && x.data.k === d.k && x.data.tipo === d.tipo); for (const x of hechas) { x.data.fin = Date.now(); x.data.que = que; x.data.por = yo.code; } await store.escribe(hechas); return { ok: true };
    },
  };
  async function avisaMod(body) { try { await push.send('Pro 777 grv', { title: 'GREVOS · moderación', body, tag: 'mod' }); } catch (e) { } }
  const puedeHablar = u => { if (!u.normas) throw new Err(403, 'Cierra y vuelve a abrir el juego para aceptar las normas del chat'); if (menor(u)) throw new Err(403, 'El chat es a partir de 14 años'); if (u.calla > Date.now()) throw new Err(403, 'No puedes escribir hasta el ' + new Date(u.calla).toLocaleString('es-ES', { timeZone: 'Europe/Madrid', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) + ' por no cumplir las normas'); };
  const chatPara = (c, u) => (c.chat || []).filter(x => (!x.h || same(x.n, u.name)) && (!menor(u) || x.inv) && !(u.blk || []).some(b => b.c === x.c || same(b.n, x.n)));   // sin lo que está escondido ni lo de gente bloqueada
  /* ---------- cada día: borra las cuentas que lo pidieron y lo que ya ha caducado ---------- */
  async function diario() {
    const t = Date.now(), out = { bajas: 0, viejo: 0 }, fuera = [];
    for (const x of await store.list('bajas/')) { if (!x.data || x.data.t > t) continue; const u = await resolve(x.path.slice(6, -5)).catch(() => null); if (u && (u.baja || x.data.r)) {   // r: volvió con una copia de seguridad después de borrarse
      await borraTodo(u); out.bajas++; } else fuera.push(x.path); }
    const edad = async (pre, dias, f = d => d.t) => { for (const x of await store.list(pre)) if (x.data && t - (f(x.data) || 0) > dias * DIA) fuera.push(x.path); };
    await edad('denuncias/', 180); await edad('contacto/', 180); await edad('bugs/', 90); await edad('borradas/', 60); await edad('mailcode/', 1); await edad('on/', 1); await edad('aqui/', 1); await edad('rel/', 1);
    for (const p of await store.rutas('replays/')) { const i = p.slice(8, -5); if (i.length === 12 ? t - parseInt(i.slice(0, 8), 36) > 90 * DIA : t > Date.UTC(2027, 2, 27)) fuera.push(p); }   // las de antes del 27-12-2026 no llevan fecha
    for (const p of await store.rutas('cuota/')) if (t - new Date(p.slice(-15, -5)) > 2 * DIA) fuera.push(p);
    await store.quita(fuera); out.viejo = fuera.length; return out;
  }
  return { OPS, acepta, repDe, puedeHablar, chatPara, diario };
};
