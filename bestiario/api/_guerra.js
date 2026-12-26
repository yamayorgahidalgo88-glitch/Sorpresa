// GREVOS · GUERRA DE CLANES. Dura 2 semanas (empieza y acaba en lunes, hora de Madrid). Mapa de 30 × 32 casillas, 4 clanes, uno por esquina.
// guerra/<lunes>.json = reparto (qué clan va en qué mapa) · guerra/<lunes>-<n>.json = un mapa entero. Se guarda con «swap»: si dos jugadores escriben a la vez, el segundo repite con lo nuevo.
// gu/<código>.json = intentos del día y premio cobrado de cada jugador (va con la persona, no con el clan: cambiar de clan no da más intentos).
const store = require('./_store'), crypto = require('crypto');
const W = 30, H = 32, N = W * H, TRIES = 5, NX = 20, DIAS = 14, ANCLA = '2026-12-21', ORO = 5, EQUIS = 10, LOCK = 6 * 60000, HORA = 36e5, MIN_PREMIO = 3;
const ESQ = [0, W - 1, (H - 1) * W, H * W - 1];   // rojo, azul, amarillo, verde
const BASE = ESQ.map((k, i) => { const dc = i % 2 ? -1 : 1, dr = i > 1 ? -W : W; return [k, k + dc, k + dr, k + dc + dr]; }), esBase = k => BASE.some(b => b.includes(k));   // cada clan empieza con un cuadro de 2 × 2 en su esquina: es su base y no se la pueden quitar
const esOro = k => { const c = k % W, r = k / W | 0; return c >= 13 && c <= 16 && r >= 14 && r <= 17; };
const valor = (k, X) => X[k] ? EQUIS : esOro(k) ? ORO : 1, total = M => N + 16 * (ORO - 1) + Object.keys(M.X).length * (EQUIS - 1);
const vecinas = k => { const c = k % W, r = k / W | 0, o = []; if (c) o.push(k - 1); if (c < W - 1) o.push(k + 1); if (r) o.push(k - W); if (r < H - 1) o.push(k + W); return o; };
const ahora = () => +process.env.GREVOS_NOW && !process.env.VERCEL ? +process.env.GREVOS_NOW : Date.now();   // GREVOS_NOW: solo para pruebas en local
const fecha = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(t));
const lunes = (t = ahora(), atras = 0) => { const d = new Date(ANCLA + 'T12:00:00Z'), n = Math.floor((new Date(fecha(t) + 'T12:00:00Z') - d) / 864e5 / DIAS) - atras; d.setUTCDate(d.getUTCDate() + n * DIAS); return d.toISOString().slice(0, 10); };   // el lunes en que empezó la guerra actual
const finDe = sem => { const d = new Date(sem + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + DIAS); let t = +d; for (const h of [2, 1]) if (fecha(+d - h * HORA) === d.toISOString().slice(0, 10)) { t = +d - h * HORA; break; } return t; };   // medianoche de Madrid
const ROBOTS = [['Chatarra', { f: 'hexagono', d: 'biopeligro', fc: '#8a8fa0', pc: '#c8ccd8', sc: '#3a3f52' }], ['Tuercas', { f: 'circulo', d: 'rayo', fc: '#8a8fa0', pc: '#ffd84a', sc: '#3a3f52' }], ['Oxidados', { f: 'rombo', d: 'llama', fc: '#9a6a4a', pc: '#ff9a4a', sc: '#4a2f2a' }]];
const baraja = a => { for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(0, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ruta = (sem, g) => `guerra/${sem}-${g}.json`;

function mapaNuevo(sem, g, clanes) {   // clanes: 1 a 4 de verdad; las esquinas que falten son para clanes robot
  const robots = baraja(ROBOTS.slice()), lados = baraja([...clanes.map(c => ({ id: c.created, name: c.name, shield: c.shield || null })), ...robots.slice(0, 4 - clanes.length).map(([name, shield], i) => ({ id: -1 - i, name, shield, bot: 1 }))]);
  const own = Array(N).fill('.'); BASE.forEach((b, i) => b.forEach(k => { own[k] = String(i); }));
  const M = { v: 1, sem, g, t0: ahora(), seed: crypto.randomInt(1, 1e9), lados, own: own.join(''), X: {}, st: {}, lock: {}, log: [], bt: ahora(), n: {}, eq: [], def: {} }; jefes(M); return M;
}
function jefes(M) {   // 20 jefes repartidos: ni en el centro, ni pegados a una esquina, ni juntos (a un mapa ya empezado se le añaden los que falten, en casillas libres)
  const X = M.X, usadas = Object.keys(X).map(Number); let vueltas = 0; M.nx = NX;
  while (usadas.length < NX && vueltas++ < 9000) { const k = crypto.randomInt(0, N), c = k % W, r = k / W | 0, sep = vueltas < 6000 ? 5 : 3; if (M.own[k] !== '.' || M.lock[k] || esOro(k) || ESQ.some(e => Math.abs(e % W - c) + Math.abs((e / W | 0) - r) < 6) || usadas.some(u => Math.abs(u % W - c) + Math.abs((u / W | 0) - r) < sep)) continue; usadas.push(k); X[k] = { hp: null, max: 0, d: [0, 0, 0, 0] }; }
}
/* defensa de cada casilla conquistada: el equipo con el que ganó quien la conquistó. Se guarda como «nombre|tipo.estrellas.nivel,…» en M.eq y M.def[casilla] = su número (muchas casillas comparten equipo) */
const equipo = (n, F) => { const L = (Array.isArray(F) ? F : []).slice(0, 6).map(f => [String(f && f.t || ''), Math.max(1, Math.min(3, f && f.s | 0)), Math.max(1, Math.min(12, f && f.l | 0))]).filter((f, i, a) => /^[a-z0-9]{2,14}$/.test(f[0]) && a.findIndex(q => q[0] === f[0]) === i); return L.length ? String(n).replace(/\|/g, '') + '|' + L.map(f => f.join('.')).join(',') : ''; };
function defiende(M, k, e) {
  M.eq = M.eq || []; M.def = M.def || {}; delete M.def[k]; if (e) { let i = M.eq.indexOf(e); if (i < 0) i = M.eq.push(e) - 1; M.def[k] = i; }
  const us = [...new Set(Object.values(M.def))]; if (us.length < M.eq.length) { const nu = us.map(i => M.eq[i]); for (const q in M.def) M.def[q] = us.indexOf(M.def[q]); M.eq = nu; }   // fuera los equipos que ya no defienden nada
}
const puntos = M => { const p = [0, 0, 0, 0]; for (let k = 0; k < N; k++) if (M.own[k] !== '.') p[+M.own[k]] += valor(k, M.X); return p; };
const toma = (M, k, s) => { M.own = M.own.slice(0, k) + s + M.own.slice(k + 1); };
const apunta = (M, x) => { M.log = [...(M.log || []), { ...x, t: ahora() }].slice(-25); };
const PASO = HORA / 2, HM = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', hourCycle: 'h23' }), duermen = t => { const h = +HM.format(new Date(t)); return h < 9 || h >= 20; };
function robots(M) {   // cada clan robot avanza una casilla cada media hora, de 9:00 a 20:00 de Madrid (solo casillas libres: nunca le quitan nada a nadie)
  if (!M.lados.some(l => l.bot)) return false; const fin = Math.min(ahora(), finDe(M.sem)); let ch = false;
  const cerca = k => Math.abs(k % W - 14.5) + Math.abs((k / W | 0) - 15.5), libre = k => M.own[k] === '.' && !M.X[k] && !M.lock[k];
  while (fin - M.bt >= PASO) {
    M.bt += PASO; ch = true; if (duermen(M.bt - 1)) continue;
    M.lados.forEach((l, i) => {
      if (!l.bot) return; const b = new Set(); for (let k = 0; k < N; k++) if (M.own[k] === String(i)) for (const v of vecinas(k)) if (libre(v)) b.add(v);
      const L = [...b]; if (!L.length) return; const a = L[crypto.randomInt(0, L.length)], z = L[crypto.randomInt(0, L.length)]; toma(M, cerca(a) <= cerca(z) ? a : z, i);
    });
  }
  return ch;
}
async function cambia(path, fn) {   // lee, cambia y guarda; si otro ha escrito mientras tanto, vuelve a empezar
  for (let i = 0; i < 9; i++) { const M = await store.read(path); if (!M) return null; const v = M.v, r = await fn(M); if (r === false) return M; M.v = v + 1; if (await store.swap(path, v, M)) return M; await new Promise(z => setTimeout(z, 40 + Math.random() * 160 * (i + 1))); }
  const e = new Error('Hay mucha gente a la vez. Inténtalo otra vez'); e.code = 409; throw e;
}
module.exports = ({ Err, keyOf, cleanShield, DEV_CLUB, myClub, auth, guardaClub }) => {
  const k0 = u => u.code || keyOf(u.name), guP = u => 'gu/' + k0(u) + '.json';
  async function reparto(sem) {   // el primero que entra en la semana hace los grupos al azar con todos los clanes que hay
    const P = `guerra/${sem}.json`; let R = await store.read(P); if (R) return R;
    const todos = (await store.list('clubs/')).map(x => x.data).filter(c => c && c.name && (c.members || []).length), dev = todos.filter(c => keyOf(c.name) === DEV_CLUB), L = baraja(todos.filter(c => keyOf(c.name) !== DEV_CLUB));
    const ng = Math.ceil(L.length / 4), G = Array.from({ length: ng }, () => []); L.forEach((c, i) => G[i % ng].push(c)); if (dev.length) G.push(dev);   // el clan de desarrollo juega aparte
    R = { v: 1, de: {}, n: G.length }; G.forEach((g, i) => g.forEach(c => { R.de[c.created] = i; }));
    if (!(await store.create(P, R))) return store.read(P);
    for (let i = 0; i < G.length; i++) await store.create(ruta(sem, i), mapaNuevo(sem, i, G[i]));
    return R;
  }
  async function miMapa(c, sem) {   // ruta del mapa de un clan; un clan creado a mitad de semana entra en el sitio de un robot o estrena mapa
    let R = await reparto(sem), g = R.de[c.created];
    for (let i = 0; g == null && i < 6; i++) {
      const v = R.v, secreto = keyOf(c.name) === DEV_CLUB; let sitio = -1;
      if (!secreto) for (let j = 0; j < R.n && sitio < 0; j++) { const M = await store.read(ruta(sem, j)); if (M && M.lados.some(l => l.bot) && !M.lados.some(l => keyOf(l.name) === DEV_CLUB)) sitio = j; }
      if (sitio >= 0) { const M = await cambia(ruta(sem, sitio), M => { const s = M.lados.findIndex(l => l.bot); if (M.lados.some(l => l.id === c.created)) return false; if (s < 0) { sitio = -2; return false; } M.lados[s] = { id: c.created, name: c.name, shield: c.shield || null }; M.own = [...M.own].map((x, k) => x === String(s) && !BASE[s].includes(k) ? '.' : x).join(''); for (const k of Object.keys(M.def || {})) if (M.own[k] === '.') defiende(M, k); }); if (!M || sitio === -2) continue; }
      R.de[c.created] = sitio >= 0 ? sitio : R.n; if (sitio < 0) R.n++; R.v = v + 1;
      if (await store.swap(`guerra/${sem}.json`, v, R)) { g = R.de[c.created]; if (sitio < 0) await store.create(ruta(sem, g), mapaNuevo(sem, g, [c])); } else { R = await reparto(sem); g = R.de[c.created]; }
    }
    if (g == null) throw new Err(409, 'Inténtalo otra vez'); const P = ruta(sem, g);
    if (await store.ver(P) == null) await store.create(P, mapaNuevo(sem, g, [c]));   // por si se cortó al crearlo
    return P;
  }
  const lado = (M, c) => M.lados.findIndex(l => l.id === c.created);
  const guDe = async u => { const g = await store.read(guP(u)), d = fecha(ahora()); return g && g.d === d ? g : { ...(g || {}), v: (g && g.v) || 0, d, n: 0 }; };
  const vista = (M, c, gu) => ({ v: M.v, sem: M.sem, fin: finDe(M.sem), W, H, seed: M.seed, lado: lado(M, c), lados: M.lados.map(l => ({ name: l.name, shield: cleanShield(l.shield), bot: !!l.bot })), own: M.own, X: M.X, pts: puntos(M), total: total(M), eq: M.eq || [], def: M.def || {}, st: Object.values(M.st), lock: Object.fromEntries(Object.entries(M.lock).filter(([, l]) => ahora() - l.t < LOCK)), log: M.log, n: M.n, tries: Math.max(0, TRIES - gu.n), max: TRIES, bots: M.lados.some(l => l.bot) ? M.bt + PASO : 0 });
  const ficha = (M, u, s) => { const k = k0(u) + '.' + s; const f = M.st[k] = M.st[k] || { name: u.name, s, c: 0, d: 0, t: 0, o: 0 }; f.name = u.name; return f; };
  const puede = (M, k, s) => Number.isInteger(k) && k >= 0 && k < N && !esBase(k) && M.own[k] !== String(s) && vecinas(k).some(v => M.own[v] === String(s));
  async function premio(u) {   // premio de la guerra anterior, si queda por cobrar: se apunta al terminar cada mapa
    const sem = lunes(ahora(), 1), q = await store.read(guP(u)), g = q && (q.ult === sem ? q : q.prev && q.prev.ult === sem ? q.prev : null); if (!g || q.cob === sem || !g.map) return null;
    const M = await store.read(g.map); if (!M || M.sem !== sem) return null; const f = M.st[k0(u) + '.' + g.s]; if (!f || f.t < MIN_PREMIO) return null;
    const p = puntos(M), puesto = 1 + p.filter((x, i) => i !== g.s && x > p[g.s]).length, suyos = Object.values(M.st).filter(x => x.s === g.s), mvp = suyos.every(x => nota(x) <= nota(f));
    return { sem, puesto, pct: +(100 * p[g.s] / total(M)).toFixed(1), mvp, clan: M.lados[g.s].name };
  }
  const nota = f => f.c + f.o * (ORO - 1) + (f.x || 0) * (EQUIS - 1) + (f.dp || 0) / 10;   // para elegir al mejor de cada clan: casillas (lo que valen) + 1 por cada 10 % de vida quitada a un jefe
  async function victorias(c) {   // al terminar una guerra se apunta al clan si la ganó (c.gan) y su escudo lleva una estrella por cada 3. c.gsem = última guerra ya mirada
    const ult = lunes(ahora(), 1); if ((c.gsem || '') >= ult) return c; let gan = c.gan || 0;
    for (const a of [3, 2, 1]) { const sem = lunes(ahora(), a); if (sem <= (c.gsem || '')) continue; const R = await store.read(`guerra/${sem}.json`), g = R && R.de[c.created], M = g == null ? null : await store.read(ruta(sem, g)); if (!M) continue;
      const s = lado(M, c), p = puntos(M); if (s >= 0 && p.every(x => x <= p[s]) && Object.values(M.st).some(f => f.s === s && nota(f) > 0)) gan++; }
    c.gsem = ult; c.gan = gan; const e = Math.min(10, Math.floor(gan / 3)); if (e) c.shield = { ...cleanShield(c.shield), e }; await guardaClub(c); return c;
  }
  return {
    victorias,
    async guerra({ name, token, v }) {   // estado del mapa; si no ha cambiado desde la versión v, responde solo «igual»
      const { u, c } = await myClub(name, token), P = await miMapa(c, lunes()); await victorias(c);
      if (+v && await store.ver(P) === +v) return { ok: true, igual: true };
      let M = await store.read(P); const l = M.lados[lado(M, c)], cam = l && (l.name !== c.name || JSON.stringify(l.shield) !== JSON.stringify(c.shield || null));
      if (cam || (M.nx || 15) < NX || (M.lados.some(x => x.bot) && Math.min(ahora(), finDe(M.sem)) - M.bt >= PASO)) M = await cambia(P, M => { const l = M.lados[lado(M, c)]; if (l) { l.name = c.name; l.shield = c.shield || null; } if ((M.nx || 15) < NX) jefes(M); robots(M); });
      return { ok: true, g: vista(M, c, await guDe(u)), premio: +v ? undefined : await premio(u) };
    },
    async guerraGo({ name, token, cell }) {   // empezar un ataque: gasta un intento y reserva la casilla (los jefes no se reservan: podéis pegarle varios a la vez)
      const { u, c } = await myClub(name, token), sem = lunes(), P = await miMapa(c, sem), k = Math.floor(+cell); let gu = await guDe(u);
      if (gu.n >= TRIES) throw new Err(400, 'Ya has usado tus 5 intentos de hoy');
      const id = crypto.randomBytes(5).toString('hex');
      const M = await cambia(P, M => {
        const s = lado(M, c), l = M.lock[k]; if (!puede(M, k, s)) throw new Err(400, 'Solo puedes atacar casillas que toquen las de tu clan');
        if (!M.X[k] || M.X[k].hp === 0) { if (l && l.u !== k0(u) && ahora() - l.t < LOCK) throw new Err(409, l.n + ' ya está luchando por esa casilla'); M.lock[k] = { u: k0(u), n: u.name, s, t: ahora(), id }; }
        for (const q of Object.keys(M.lock)) if (ahora() - M.lock[q].t > LOCK) delete M.lock[q];
        ficha(M, u, s).t++;
      });
      const s = lado(M, c), nu = { ...gu, v: gu.v + 1, n: gu.n + 1, prev: gu.ult && gu.ult !== sem ? { ult: gu.ult, map: gu.map, s: gu.s } : gu.prev || null, ult: sem, map: P, s, at: { id, k, sem, P, s, t: ahora() } };
      if (!(gu.v ? await store.swap(guP(u), gu.v, nu) : await store.create(guP(u), nu))) { const z = await guDe(u); if (z.n >= TRIES) throw new Err(400, 'Ya has usado tus 5 intentos de hoy'); await store.write(guP(u), { ...nu, v: z.v + 1, n: z.n + 1 }); }
      return { ok: true, id, jefe: !!M.X[k] && M.X[k].hp !== 0, hp: M.X[k] ? M.X[k].hp : null, g: vista(M, c, nu) };
    },
    async guerraFin({ name, token, id, win, dmg, max, eq }) {   // resultado de un ataque
      const { u, c } = await myClub(name, token), gu = await store.read(guP(u)), A = gu && gu.at; if (!A || A.id !== id || ahora() - A.t > 40 * 60000) throw new Err(400, 'Ese ataque ya no cuenta');
      if (ahora() > finDe(A.sem) + 10 * 60000) throw new Err(400, 'Esa guerra ya ha terminado');
      await store.write(guP(u), { ...gu, v: gu.v + 1, at: null }); let R = {};
      const M = await cambia(A.P, M => {
        const { k, s } = A, f = ficha(M, u, s), X = M.X[k]; R = {}; if (M.lock[k] && M.lock[k].id === id) delete M.lock[k];
        if (X && X.hp !== 0) {
          if (!X.max) { X.max = Math.max(1, Math.min(1e12, Math.round(+max || 0))); X.hp = X.max; }
          const d = Math.max(0, Math.min(X.hp, Math.round(+dmg || 0))); X.hp -= d; X.d[s] += d; { const e = equipo(u.name, eq); X.e = X.e || {}; if (d && e && d >= ((X.e[s] || [0])[0])) X.e[s] = [d, e]; } f.d += d; f.dp = +((f.dp || 0) + 100 * d / X.max).toFixed(2); R = { jefe: true, d, pct: +(100 * d / X.max).toFixed(1), left: +(100 * X.hp / X.max).toFixed(1) };
          if (X.hp === 0) { const g = X.d.indexOf(Math.max(...X.d)); toma(M, k, g); defiende(M, k, ((X.e || {})[g] || [])[1]); delete X.e; R.cae = true; R.para = g; if (g === s) f.x = (f.x || 0) + 1; M.n[k] = (M.n[k] || 0) + 1; apunta(M, { s: g, n: u.name, k, x: 1 }); }   // se lo queda el clan que más daño le ha hecho y lo defiende el equipo de ese clan que más le quitó de un golpe
          else if (d) apunta(M, { s, n: u.name, k, p: R.pct });
        } else if (win) {
          if (M.own[k] === String(s)) R = { win: true, ya: true };
          else { const de = M.own[k]; toma(M, k, s); defiende(M, k, equipo(u.name, eq)); f.c++; if (esOro(k)) f.o++; M.n[k] = (M.n[k] || 0) + 1; R = { win: true, oro: esOro(k) }; apunta(M, { s, n: u.name, k, o: esOro(k) ? 1 : 0, de: de === '.' ? undefined : +de }); }
        }
      });
      return { ok: true, r: R, g: vista(M, c, await guDe(u)) };
    },
    async guerraPremio({ name, token }) {   // cobrar el premio de la guerra anterior (una sola vez)
      const u = await auth(name, token), p = await premio(u); if (!p) return { ok: true, premio: null };
      const g = await store.read(guP(u)); if (!(await store.swap(guP(u), g.v, { ...g, v: g.v + 1, cob: p.sem }))) throw new Err(409, 'Inténtalo otra vez'); return { ok: true, premio: p };
    },
  };
};
Object.assign(module.exports, { mapaNuevo, finDe, lunes, ESQ, BASE, W, H });
