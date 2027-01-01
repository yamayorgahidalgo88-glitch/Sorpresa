import * as A from './arte.js';
import { expedicion } from './sabana.js';
import { COMIDAS, FIERA } from './rastro.js';
const T = A.T, TAM = A.TAM;
const $ = i => document.getElementById(i), azar = a => a[Math.random() * a.length | 0], lim = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- datos ----------
const ESP = {
  cebra: { n: 'Cebra', casa: 'pradera', g: ['charca', 'flores'], r: 16, niv: 1, d: 'Fácil', c: 'Huye a la mínima', t: 'No hay dos cebras con las mismas rayas: son como una huella dactilar.' },
  jirafa: { n: 'Jirafa', casa: 'arboleda', g: ['acacia', 'charca'], r: 24, niv: 1, d: 'Media', c: 'Lo ve todo desde arriba', t: 'Su lengua mide casi medio metro y duerme muy poco cada día.' },
  rinoceronte: { n: 'Rinoceronte', casa: 'barrizal', g: ['rocas', 'charca'], r: 34, niv: 2, d: 'Difícil', c: 'Ve mal, pero embiste', t: 'El barro le protege la piel del sol y de los insectos.' },
  leon: { n: 'León', casa: 'roquedal', g: ['pelota', 'acacia'], r: 46, niv: 3, d: 'Muy difícil', c: 'Ruge para ponerte a prueba', t: 'Su rugido se puede oír a varios kilómetros de distancia.' },
};
const CASAS = { pradera: { n: 'Pradera', c: 60, m: 0 }, arboleda: { n: 'Arboleda', c: 140, m: 4 }, barrizal: { n: 'Barrizal', c: 280, m: 8 }, roquedal: { n: 'Roquedal', c: 450, m: 12 } };
const ADOR = { charca: { n: 'Charca', c: 40, m: 2 }, flores: { n: 'Flores', c: 40, m: 1 }, acacia: { n: 'Acacia', c: 55, m: 3 }, rocas: { n: 'Rocas', c: 60, m: 2 }, pelota: { n: 'Juguetes', c: 80, m: 4 } };
const TIENDAS = { heladeria: { n: 'Heladería', c: 120, m: 6, r: 10 }, zumos: { n: 'Zumos', c: 200, m: 10, r: 16 } };
const COSA = { ...CASAS, ...ADOR, ...TIENDAS }, UMBRAL = [0, 5, 12, 22, 36], CABEN = 4;
const casas = () => S.ob.filter(o => CASAS[o.t]), tiendas = () => S.ob.filter(o => TIENDAS[o.t]), todos = () => casas().flatMap(o => o.a);
const ENC = [
  ['Construye una pradera', () => S.ob.filter(o => o.t === 'pradera').length, 1, 40], ['Rescata a tu primer animal', () => S.resc, 1, 60],
  ['Pon 2 adornos junto a un recinto', () => Math.max(0, ...casas().map(o => vec(o).filter(v => ADOR[v.t]).length)), 2, 80], ['Recauda 150 monedas', () => S.recog, 150, 80],
  ['Rescata una jirafa', () => +!!S.visto.jirafa, 1, 120], ['Abre una heladería', () => S.ob.filter(o => o.t === 'heladeria').length, 1, 100], ['Ten un animal feliz al 100 %', () => +casas().some(o => o.a.some(a => feliz(o, a) >= 100)), 1, 120],
  ['Que nazca una cría', () => S.crias, 1, 180], ['Sube la reserva al nivel 2', () => nivel(), 2, 200], ['Rescata un rinoceronte', () => +!!S.visto.rinoceronte, 1, 260], ['Ten 8 animales a la vez', () => todos().length, 8, 300],
  ['Sube la reserva al nivel 3', () => nivel(), 3, 350], ['Rescata un león', () => +!!S.visto.leon, 1, 500], ['Haz un rescate sin ningún susto', () => S.limpio, 1, 300], ['Que nazcan 6 crías', () => S.crias, 6, 600], ['Sube la reserva al nivel 5', () => nivel(), 5, 1500]];

// ---------- partida guardada ----------
const CLAVE = 'reserva_querencia_v1';
const nueva = (ep = 0) => ({ v: 1, ep, total: 0, t: Date.now(), con: 130, mad: 8, fama: 0, ob: [], esp: [], visto: {}, enc: 0, tut: 0, resc: 0, crias: 0, recog: 0, limpio: 0, id: 1, son: true });
let S = nueva(), nube = null, sucio = false;
const leer = x => { try { const o = typeof x === 'string' ? JSON.parse(x) : x; return o && o.v === 1 && Array.isArray(o.ob) && Array.isArray(o.esp) && o.ob.every(k => COSA[k.t]) && o.esp.every(e => ESP[e]) ? { ...nueva(), ...o } : null; } catch { return null; } };
try { S = leer(localStorage.getItem(CLAVE)) || S; } catch { }
const mejor = (a, b) => b && (b.ep > a.ep || b.ep === a.ep && b.total > a.total) ? b : a;
function guardar() { S.t = Date.now(); sucio = true; try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch { } }
let subiendo = false;
async function subir() { if (!nube || !sucio || subiendo) return; subiendo = true; sucio = false; try { await nube.set({ j: JSON.stringify(S) }); } catch { sucio = true; } subiendo = false; }
const cargaNube = (async () => {
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return;
    const ref = db.doc('data/users/' + await user.id() + '/reserva'), s = await ref.get();
    if (!s.exists && s.metadata?.fromCache) return;
    const otra = s.exists && leer(s.data().j), m = mejor(S, otra);
    if (m !== S) { S = m; alDia(); pintarTodo(); } nube = ref; sucio = true;
  } catch { }
})();
setInterval(subir, 20000);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (empezado) guardar(); subir(); } else if (empezado) { alDia(); pintarTodo(); } });

// ---------- reglas ----------
const HEX = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]], dist = (q, r) => (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2;
const nivel = () => UMBRAL.filter(u => S.fama >= u).length, radio = () => nivel() + 1, en = (q, r) => S.ob.find(o => o.q === q && o.r === r);
const vec = o => HEX.map(([a, b]) => en(o.q + a, o.r + b)).filter(Boolean);
const feliz = (o, a) => { const v = vec(o).map(x => x.t); return Math.min(100, 30 + ESP[a.e].g.filter(g => v.includes(g)).length * 25 + Math.round(a.c * .2)); };
const publico = o => vec(o).reduce((s, v) => s + (v.a ? v.a.length : 0), 0);
const tope = o => o.a ? 60 + o.a.reduce((s, a) => s + ESP[a.e].r * 6, 0) : 120;
function paso(dt) { // dt en segundos
  for (const o of tiendas()) o.p = Math.min(tope(o), (o.p || 0) + TIENDAS[o.t].r * Math.min(6, publico(o)) * .5 * dt / 60);
  for (const o of casas()) {
    for (const a of o.a) {
      const f = feliz(o, a) / 100; if (a.cria > 0) a.cria = Math.max(0, a.cria - dt);
      o.p = Math.min(tope(o), (o.p || 0) + ESP[a.e].r * f * (a.cria ? .5 : 1) * dt / 60); a.c = Math.max(0, a.c - dt / 90);
    }
    const par = o.a.find((a, i) => !a.cria && feliz(o, a) >= 70 && o.a.some((b, j) => j > i && b.e === a.e && !b.cria));
    if (par && o.a.length < CABEN) { o.n = (o.n || 0) + dt; if (o.n >= 90) { o.n = 0; o.a.push({ i: S.id++, e: par.e, c: 0, cria: 120 }); S.crias++; S.fama += 2; if (empezado && dt < 5) { avisar('¡Ha nacido una cría de ' + ESP[par.e].n + '!'); son('bien'); } mundoSucio = true; } } else o.n = 0;
  }
}
function alDia() { let s = lim((Date.now() - S.t) / 1000, 0, 8 * 3600); while (s > 0) { paso(Math.min(20, s)); s -= 20; } S.t = Date.now(); }
function sumar(c, m = 0) { S.con += c; S.mad += m; if (c > 0) S.total += c; S.total += m; }

// ---------- escena ----------
const r3 = new T.WebGLRenderer({ canvas: $('c'), antialias: true, alpha: true, powerPreference: 'high-performance' });
r3.toneMapping = T.ACESFilmicToneMapping; r3.toneMappingExposure = 1.08; r3.shadowMap.enabled = true; r3.shadowMap.type = T.PCFSoftShadowMap;
await A.cargarEsculturas(); const ENT = A.entorno(r3), FOTO = A.fotos(r3, ENT, [...Object.keys(ESP), ...Object.keys(COSA), 'centro', 'leona', ...Object.keys(COMIDAS).map(c => 'c_' + c)]);
// calidad: se ajusta sola a la fluidez del aparato, o la elige el jugador en Ajustes
const DEDO = matchMedia('(pointer:coarse)').matches; let modoG = 'auto'; try { modoG = localStorage.getItem('reserva_graficos') || 'auto'; } catch { }
let cal = modoG === 'auto' ? (DEDO ? 1 : 2) : +modoG, escala = 1, medidos = 0, sumaT = 0, subio = false;
const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .5, 400), sol = new T.DirectionalLight('#fff', 3), cielo = new T.HemisphereLight('#fff', '#8a7a6a', 1);
sc.environment = ENT; sc.fog = new T.Fog('#bfe6f2', 45, 120); sc.add(sol, sol.target, cielo); sol.castShadow = true; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; sol.shadow.radius = 3.5;
const LEJOS = innerWidth < innerHeight ? 38 : 27, vista = { x: 0, z: 0, d: LEJOS }, xz = (q, r) => [Math.sqrt(3) * (q + r / 2) * TAM, 1.5 * r * TAM];
function talla() { r3.setPixelRatio(Math.min(devicePixelRatio, [1.1, 1.5, 2][cal]) * escala); r3.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
function calidad(c) { cal = c; const m = [1024, 1536, 2048][c]; if (sol.shadow.mapSize.x !== m) { sol.shadow.mapSize.set(m, m); sol.shadow.map?.dispose(); sol.shadow.map = null; } luzFaro.visible = c > 0; talla(); mundoSucio = true; }
addEventListener('resize', () => { talla(); pintarTuto(); });
const isla = A.crearIsla(), mar = A.crearMar(isla.fondo, isla.uL), domo = A.crearCielo(), chispas = A.crearParticulas(), faro = A.modelo('centro'), luzFaro = new T.PointLight('#ffcf7a', 0, 14, 1.6), brilloFaro = A.halo('#ffdf90', 2.4);
faro.scale.setScalar(1.08); brilloFaro.position.set(1.03, 3.46, -.38); luzFaro.position.set(0, 3, 2.4);
const objs = new T.Group(), gente = new T.Group(), lejos = new T.Group(), refugio = new T.Group(); refugio.add(isla.grupo, faro, brilloFaro, luzFaro, objs, gente, lejos); sc.add(refugio, mar, domo, chispas);
for (const [x, z, s, n] of [[-34, -92, 4, 0], [-27, -95, 2.4, 1], [26, -98, 4.5, 2], [33, -95, 2.6, 0], [-92, -30, 10, 2], [94, -20, 9, 0], [-80, 52, 8, 1], [84, 48, 9, 2]]) { const m = A.modelo('escollo' + (n && 2)); m.castShadow = false; m.scale.set(s * 1.7, s, s * 1.4); m.rotation.y = x; m.position.set(x, -1.5, z); lejos.add(m); }
const conchaTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), o = (r, f, y = 0) => { x.fillStyle = f; x.beginPath(); x.arc(64, 64 + y, r, 0, 7); x.fill(); }; o(60, '#fff8e6'); o(50, '#c87a14', 2); const g = x.createLinearGradient(0, 14, 0, 110); g.addColorStop(0, '#ffe27a'); g.addColorStop(1, '#ffb52a'); o(48, g, -2); x.strokeStyle = '#d9901f'; x.lineWidth = 5; x.beginPath(); x.arc(64, 62, 37, 0, 7); x.stroke(); x.fillStyle = '#b56c10'; for (const [a, b, r] of [[64, 72, 13], [45, 58, 6.500], [56, 45, 6.500], [72, 45, 6.500], [83, 58, 6.500]]) { x.beginPath(); x.ellipse(a, b, r, r * .9, 0, 0, 7); x.fill(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; })();
let bichos = [], globos = [], casillas = [], fuegos = [], mundoSucio = true, colocando = null, nace = {};
function mundo() {
  mundoSucio = false; casillas = []; const R = radio(); isla.rehacer(R, cal); isla.pintarMascara(S.ob.map(o => ({ q: o.q, r: o.r, casa: !CASAS[o.t] ? !!TIENDAS[o.t] : true })), xz);
  for (let q = -R; q <= R; q++) for (let r = -R; r <= R; r++) if (dist(q, r) <= R) { const [x, z] = xz(q, r); casillas.push({ q, r, x, z, libre: !!((q || r) && !en(q, r)) }); }
  const antes = new Map(bichos.map(b => [b.userData.a.i, b])); objs.clear(); bichos = []; globos = []; fuegos = [];
  for (const o of S.ob) {
    const [x, z] = xz(o.q, o.r), g = A.modelo(o.t); g.position.set(x, 0, z); objs.add(g); g.userData.o = o; if (nace.i === o.i) { g.userData.nace = 1; nace = {}; }
    if (ADOR[o.t]) { g.scale.setScalar(g.userData.e = { charca: 1.7, flores: 1.6, acacia: 1.35, rocas: 1.55, pelota: 1.5 }[o.t]); if (o.t !== 'charca') g.rotation.y = (o.q * 7 + o.r * 3) % 6 * .5; continue; }
    (o.a || []).forEach((a, i) => { const k = [[-.55, .2], [.6, .35], [0, .95], [.1, -.3]][i], v = antes.get(a.i), cr = a.cria > 0, b = A.modelo(a.e === 'leon' && (cr || a.i % 2) ? 'leona' : a.e); b.scale.setScalar((cr ? .36 : .68) * (a.e === 'rinoceronte' ? .92 : a.e === 'jirafa' ? .82 : 1)); b.userData = v && v.userData.o === o ? { ...v.userData, a, cr } : { a, o, cr, cx: x, cz: z, f: a.i * 1.7, s: 0, px: k[0], pz: k[1], tx: k[0], tz: k[1], an: 0, esp: 1 + i, dir: .3 - i * .3 }; b.position.set(x + b.userData.px, .08, z + b.userData.pz); objs.add(b); bichos.push(b); });
    const s = new T.Sprite(new T.SpriteMaterial({ map: conchaTex, depthTest: false, toneMapped: false, fog: false })); s.renderOrder = 6; s.scale.setScalar(1.35); s.position.set(x, 2.9, z); s.userData = { o, x, z }; s.visible = false; objs.add(s); globos.push(s);
  }
  while (gente.children.length < Math.min(8, casas().filter(o => o.a.length).length * 2)) { const n = 'visita' + gente.children.length % 3, v = A.modelo(n); v.scale.setScalar(.85); const li = azar(casillas.filter(c => c.libre)) || { q: 0, r: 1, x: 0, z: 4 }; v.userData = { n, q: li.q, r: li.r, t: Math.random() * 9, para: Math.random() * 3 }; v.position.set(li.x, 0, li.z); gente.add(v); }
}
let reloj = 0, ult = performance.now(), acum = 0, sombra = 0; const mirar = new T.Vector3();
function hora() { if (!empezado) { const m = A.momento('dia', 'ocaso', .62); m.sol.set(.55, .42, .5).normalize(); m.hi = 1; return m; } if (salida) { const m = A.momento('dia', 'ocaso', .42); m.sol.set(-.52, .55, .5).normalize(); m.hs.set('#a8743a'); return m; } const f = reloj / 300 % 1; return f < .5 ? A.momento('dia', 'dia', 0) : f < .6 ? A.momento('dia', 'ocaso', A.suave(.5, .6, f)) : f < .66 ? A.momento('ocaso', 'ocaso', 0) : f < .74 ? A.momento('ocaso', 'noche', A.suave(.66, .74, f)) : f < .93 ? A.momento('noche', 'noche', 0) : A.momento('noche', 'dia', A.suave(.93, 1, f)); }
function sombras(x, z, l, m) { const s = sol.shadow, c = s.camera, t = l * 2 / s.mapSize.x; x = Math.round(x / t) * t; z = Math.round(z / t) * t; sol.target.position.set(x, 0, z); sol.position.set(x, 0, z).addScaledVector(m.sol, 45); if (c.right !== l) { c.left = c.bottom = -l; c.right = c.top = l; c.near = 5; c.far = 90; c.updateProjectionMatrix(); } }
const giro = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
function cuadro(t) {
  requestAnimationFrame(cuadro); const real = (t - ult) / 1000, dt = Math.min(.1, real); ult = t; if (document.hidden) return; reloj += dt; A.uT.value = reloj;
  if (modoG === 'auto' && real < .5 && reloj > 2) { sumaT += real; if (++medidos >= 80) { const m = sumaT / medidos; medidos = sumaT = 0; if (m > .03) { subio = true; if (cal > 0) calidad(cal - 1); else if (escala > .7) { escala -= .15; talla(); } } else if (m < .0175 && cal < 2 && !subio) { subio = true; calidad(cal + 1); } } }
  if (empezado) { acum += dt; if (acum >= 1) { paso(acum); acum = 0; cabecera(); if (!(reloj % 5 | 0)) guardar(); } }
  if (mundoSucio) mundo();
  const m = hora(); A.aplicar(m, sc, sol, cielo, mar); r3.shadowMap.autoUpdate = cal > 0 || !(sombra++ % 3); refugio.visible = mar.visible = !salida; domo.position.copy(cam.position);
  if (salida) salida.cuadro(dt, reloj, sombras, m); else cuadroRefugio(dt, m); chispas.paso(dt, r3.domElement.height * 1.87); r3.render(sc, cam);
}
function cuadroRefugio(dt, m) {
  brilloFaro.material.opacity = .25 + m.no * .75; luzFaro.intensity = m.no * 26; isla.uGuia.value += ((colocando ? 1 : 0) - isla.uGuia.value) * Math.min(1, dt * 7);
  const bo = isla.adornos.barca; if (bo) { bo.position.y = A.AGUA - .05 + Math.sin(reloj * 1.3) * .035; bo.rotation.set(Math.sin(reloj * 1.1) * .03, .12, Math.sin(reloj * .9) * .05); }
  for (const g of objs.children) { const u = g.userData; if (u.nace) { u.nace = Math.max(0, u.nace - dt * 1.7); const k = 1 - u.nace, e = k >= 1 ? 1 : 1 + Math.sin(k * 11) * .22 * (1 - k) - (1 - k) ** 4; g.scale.set(2 - e || 1, Math.max(.05, e), 2 - e || 1); if (k >= 1) g.scale.setScalar(1); g.scale.multiplyScalar(u.e || 1); } }
  for (const b of bichos) {
    const u = b.userData, n = u.a.e; u.s = Math.max(0, u.s - dt); u.esp -= dt; const dx = u.tx - u.px, dz = u.tz - u.pz, d = Math.hypot(dx, dz), va = d > .04 && !u.s;
    if (va) { const v = Math.min(d, dt * (n === 'rinoceronte' ? .4 : .55)); u.px += dx / d * v; u.pz += dz / d * v; u.dir = giro(u.dir, Math.atan2(dx, dz), Math.min(1, dt * 6)); u.esp = 2 + Math.random() * 5; } else if (u.esp <= 0) { const a = Math.random() * 6.3, r = .3 + Math.random() * .85, nx = Math.cos(a) * r, nz = .28 + Math.sin(a) * r * .75; u.esp = 2; if (!bichos.some(o => o !== b && o.userData.o === u.o && Math.hypot(o.userData.px - nx, o.userData.pz - nz) < .8)) { u.tx = nx; u.tz = nz; } else if (Math.random() < .5) u.fr = 1; } else if (u.fr || u.s) { u.dir = giro(u.dir, 0, Math.min(1, dt * 4)); if (Math.abs(Math.sin(u.dir)) < .1) u.fr = 0; }
    u.an += ((va ? 1 : 0) - u.an) * Math.min(1, dt * 8); b.position.set(u.cx + u.px, .1 + (u.s ? Math.abs(Math.sin(u.s * 9)) * .22 : 0), u.cz + u.pz); b.rotation.y = u.dir; A.animar(b, n, reloj + u.f, u.an, Math.min(1, u.s)); if (u.cr && !u.a.cria) mundoSucio = true;
  }
  for (const s of globos) { s.visible = s.userData.o.p >= 8 && !colocando && empezado; s.position.y = 2.9 + Math.sin(reloj * 2.6 + s.userData.x) * .07; }
  for (const f of fuegos) { f.h.material.opacity = (.1 + m.no * .38) * (.85 + Math.sin(reloj * 11 + f.x) * .1); if (Math.random() < dt * (f.humo ? 3 : 15)) chispas.echar(f.humo ? { x: f.x, y: f.y, z: f.z, vy: .5, vx: .1, v: 2.6, s: .3, s1: 1, c: [.4, .36, .38], a: .3, k: 3 } : { x: f.x + (Math.random() - .5) * .22, y: f.y, z: f.z + (Math.random() - .5) * .22, vy: .8 + Math.random() * .5, v: .7, s: .42, s1: .08, c: [1, .3 + Math.random() * .22, .05], a: .42, k: 10 }); if (Math.random() < dt * 1.6) chispas.echar({ x: f.x, y: f.y + .2, z: f.z, vx: (Math.random() - .5) * .5, vy: 1.1, v: 1.3, s: .07, c: [1, .7, .25], k: 10 }); }
  if (m.no > .4 && Math.random() < dt * 5) { const a = Math.random() * 6.3, r = 2 + Math.random() * radio() * 1.8; chispas.echar({ x: Math.cos(a) * r, y: .3 + Math.random(), z: Math.sin(a) * r, vx: (Math.random() - .5) * .3, vy: .12, vz: (Math.random() - .5) * .3, v: 3.5, s: .16, c: [.85, 1, .35], a: .9, k: 10 }); }
  for (const v of gente.children) { const u = v.userData, [x, z] = xz(u.q, u.r), dx = x + Math.sin(u.t) * .9 - v.position.x, dz = z + Math.cos(u.t) * .9 - v.position.z, d = Math.hypot(dx, dz); u.para -= dt; let va = 0; if (d < .1) { if (u.para < -1) u.para = 1 + Math.random() * 4; if (u.para < 0) { const op = HEX.map(([a, b]) => [u.q + a, u.r + b]).filter(([q, r]) => (q || r) && dist(q, r) <= radio() && !en(q, r)); if (op.length) [u.q, u.r] = azar(op); u.t = Math.random() * 6; u.para = 0; } } else if (u.para <= 0) { va = 1; v.position.x += dx / d * dt * .8; v.position.z += dz / d * dt * .8; u.dir = giro(u.dir || 0, Math.atan2(dx, dz), Math.min(1, dt * 7)); v.rotation.y = u.dir; } u.an = (u.an || 0) + (va - (u.an || 0)) * Math.min(1, dt * 8); A.animar(v, u.n, reloj + u.r * 3 + v.id, u.an); }
  if (!empezado) { const a = Math.sin(reloj * .06) * .35 + .2, ve = innerHeight > innerWidth, D = ve ? 21 : 15; cam.position.set(Math.sin(a) * D, 4.6, Math.cos(a) * D); cam.lookAt(0, ve ? 2 : 1.9, 0); sombras(0, 0, 17, m); mar.u.uLejos.value.set(45, 170); return; }
  const k = Math.min(1, Math.max(0, (vista.d - 11) / 28)), p = .62 + k * .3; mirar.set(vista.x, .6, vista.z); cam.position.set(vista.x, .6 + Math.sin(p) * vista.d, vista.z + Math.cos(p) * vista.d); cam.lookAt(mirar); cam.updateMatrixWorld(); sombras(vista.x, vista.z - vista.d * .06, Math.round(Math.min(32, vista.d * .66)), m); sc.fog.near = 60; sc.fog.far = 170; mar.u.uLejos.value.set(60, 170);
}
// dedo y ratón
const dedos = new Map(); let movido = 0, pinza = 0; const ray = new T.Raycaster(), suelo = new T.Plane(new T.Vector3(0, 1, 0), 0);
const punto = (x, y) => { ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); return ray.ray.intersectPlane(suelo, new T.Vector3()); };
const acotar = () => { const R = radio() * 4; vista.x = lim(vista.x, -R, R); vista.z = lim(vista.z, -R, R); vista.d = lim(vista.d, 11, 62); };
const lienzo = $('c');
lienzo.addEventListener('pointerdown', e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); try { lienzo.setPointerCapture(e.pointerId); } catch { } if (dedos.size === 1) { movido = 0; if (salida) salida.abajo(e.clientX, e.clientY); } pinza = 0; });
lienzo.addEventListener('pointermove', e => {
  const a = dedos.get(e.pointerId); if (!a) return; if (salida) { if (e.pointerId === [...dedos.keys()][0]) salida.mueve(e.clientX, e.clientY); return; } const dx = e.clientX - a[0], dy = e.clientY - a[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]); movido += Math.abs(dx) + Math.abs(dy);
  if (dedos.size === 2) { const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pinza) vista.d *= pinza / d; pinza = d; movido = 99; } else if (movido > 8 && S.tut > 9) { const k = vista.d * .0011 * 800 / innerHeight; vista.x -= dx * k * .85; vista.z -= dy * k * 1.1; } acotar();
});
const soltar = e => { const t = dedos.delete(e.pointerId); if (salida) { if (t && !dedos.size) salida.arriba(); return; } if (t && e.type === 'pointerup' && movido <= 8 && !dedos.size && empezado) tocar(e.clientX, e.clientY); };
lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar);
lienzo.addEventListener('wheel', e => { if (salida) return; vista.d *= 1 + e.deltaY * .001; acotar(); e.preventDefault(); }, { passive: false });
const pantalla = (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
function tocar(px, py) {
  if (!colocando) for (const s of globos) if (s.visible) { const [x, y] = pantalla(s.position.x, s.position.y, s.position.z); if (Math.hypot(x - px, y - py) < 34) return recoger(s.userData.o); }
  const p = punto(px, py); if (!p) return; const c = casillas.reduce((a, b) => Math.hypot(b.x - p.x, b.z - p.z) < Math.hypot(a.x - p.x, a.z - p.z) ? b : a); if (Math.hypot(c.x - p.x, c.z - p.z) > TAM * 1.05) return cerrar();
  if (colocando) return colocar(c);
  const o = en(c.q, c.r); if (!c.q && !c.r) return hojaFaro(); if (!o) return cerrar(); if (o.p >= 8) recoger(o); hojaObra(o);
}

// ---------- sonido propio ----------
let ac, musica; const NOTA = [0, 2, 4, 7, 9, 12, 14, 16];
function tono(f, t, d, v, tipo = 'sine') { const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .05); }
function son(k) { if (!S.son || !ac) return; const t = ac.currentTime; ({ toque: [[520, 0]], concha: [[880, 0], [1175, .06]], poner: [[196, 0], [294, .07]], agua: [[330, 0]], mal: [[220, 0], [175, .15]], bien: [[523, 0], [659, .1], [784, .2], [1047, .3]], grave: [[110, 0], [98, .18]], rugido: [[73, 0], [82, .06], [69, .14], [62, .3], [55, .5]] })[k].forEach(([f, d]) => tono(f, t + d, k === 'rugido' ? .7 : .3, k === 'rugido' ? .16 : .1, k === 'rugido' || k === 'grave' ? 'sawtooth' : 'triangle')); }
function arrancarSon() { try { ac ||= new (window.AudioContext || webkitAudioContext)(); ac.resume(); } catch { return; } if (musica) return; let n = 0, i = 3; musica = setInterval(() => { if (!S.son || document.hidden) return; const t = ac.currentTime + .05, p = n % 16; if ([0, 6, 10].includes(p)) tono([98, 87.3, 73.4, 82.4][(n / 32 | 0) % 4], t, .5, .07); if ([3, 8, 13].includes(p)) tono(196, t, .09, .03, 'triangle'); if (salida ? p % 4 === 0 && Math.random() < .5 : Math.random() < .42) { i = lim(i + azar([-2, -1, 1, 2]), 0, 7); tono(294 * 2 ** (NOTA[i] / 12), t, .55, .03, 'triangle'); } n++; }, 210); }

// ---------- interfaz ----------
const V = { concha: '<circle cx="16" cy="16" r="13" fill="#d98a1e"/><circle cx="16" cy="15" r="12" fill="#ffc93c"/><path d="M16 8v14M12 12q4-4 8 0M12 18q4 4 8 0" stroke="#b56c10" stroke-width="2.4" fill="none" stroke-linecap="round"/>', madera: '<rect x="3" y="8" width="26" height="8" rx="4" fill="#a8713f"/><rect x="5" y="17" width="24" height="8" rx="4" fill="#8a5a3a"/><circle cx="7" cy="12" r="2.5" fill="#f0cf8d"/><circle cx="9" cy="21" r="2.5" fill="#f0cf8d"/>', luz: '<path d="m16 3 4 8.500 9 1-6.700 6.200 1.900 9.100L16 23.200l-8.200 4.600 1.900-9.100L3 12.500l9-1z" fill="#f0832e"/>', casa: '<path d="M5 15 16 5l11 10v13H5z" fill="#f0b443"/><path d="m2 16 14-13 14 13" fill="none" stroke="#e4573d" stroke-width="4"/><rect x="12" y="18" width="8" height="10" fill="#8a5a3a"/>', barca: '<path d="M3 13h11V7h8l5 7h2v8H3z" fill="#4f8a5b"/><path d="M16 9h5l3.500 5H16z" fill="#cfeaf0"/><circle cx="9" cy="23" r="4" fill="#2c2f36"/><circle cx="23" cy="23" r="4" fill="#2c2f36"/>', huella: '<g fill="#8a5a3a"><ellipse cx="16" cy="21" rx="7" ry="6"/><circle cx="7" cy="14" r="3"/><circle cx="13" cy="8" r="3"/><circle cx="20" cy="8" r="3"/><circle cx="26" cy="14" r="3"/></g>', libro: '<path d="M4 6q7-3 12 1v20q-5-4-12-1zM28 6q-7-3-12 1v20q5-4 12-1z" fill="#0e5a63"/><path d="M7 11h6m-6 5h6m6-5h6m-6 5h6" stroke="#fff6ea" stroke-width="2"/>', x: '<path d="m6 6 20 20M26 6 6 26" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>', rueda: '<path d="M5 9h22M5 16h22M5 23h22" stroke="#1f2f3a" stroke-width="4" stroke-linecap="round"/>', aceite: '<path d="M16 3q10 13 10 18a10 10 0 0 1-20 0Q6 16 16 3z" fill="#ffd75e"/>', atras: '<path d="M12 7 5 14l7 7M6 14h13a7 7 0 0 1 0 13h-4" fill="none" stroke="currentColor" stroke-width="3.5"/>' };
const ic = n => `<svg viewBox="0 0 32 32" aria-hidden="true">${V[n]}</svg>`, precio = c => `<span class="precio">${ic('concha')}${c.c}${c.m ? ic('madera') + c.m : ''}</span>`, FONDO = { pradera: '#eef0b0,#a9b854', arboleda: '#f6e7a8,#d3a94c', barrizal: '#ead2b4,#b58a66', roquedal: '#ffe2ae,#e2a04e', heladeria: '#ffe3ea,#f2a0b6', zumos: '#fff0c4,#f0b04a' }, img = n => `<img src="${FOTO[n]}" alt="" style="background:radial-gradient(circle at 50% 38%,${FONDO[ESP[n === 'leona' ? 'leon' : n]?.casa || n] || '#e7f6ee,#9ed3c0'})">`;
let tAviso; function avisar(t) { $('aviso').textContent = t; $('aviso').classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(() => $('aviso').classList.remove('ver'), 2800); }
let previo = '';
function cabecera() {
  const n = nivel(), sig = UMBRAL[n], e = ENC[S.enc], v = e && Math.min(e[2], Math.floor(e[1]())), listo = e && v >= e[2];
  const h = `<div class="ficha">${ic('concha')}${Math.floor(S.con)}</div><div class="ficha">${ic('madera')}${S.mad}</div><div class="ficha">${ic('luz')}${S.fama}${sig ? '/' + sig : ''}</div><button data-f="ajustes" aria-label="Ajustes">${ic('rueda')}</button>`
  const k = e ? `<span>${listo ? '¡Hecho! Toca para cobrar ' + e[3] + ' monedas' : e[0] + ' · ' + v + '/' + e[2]}</span><div class="barra"><i style="width:${v / e[2] * 100}%"></i></div>` : 'Todos los encargos hechos';
  if (h + k !== previo) { previo = h + k; $('arriba').innerHTML = h; $('encargo').innerHTML = k; $('encargo').className = listo ? 'listo' : ''; $('nEsp').textContent = S.esp.length || ''; }
}
$('abajo').innerHTML = [['construir', 'casa', 'Construir'], ['mares', 'barca', 'Expedición'], ['animales', 'huella', 'Animales'], ['album', 'libro', 'Álbum']].map(([f, i, t]) => `<button data-f="${f}" id="b-${f}">${ic(i)}${t}${f === 'animales' ? '<b id="nEsp"></b>' : ''}</button>`).join('');
let refrescar = null;
function hoja(t, h, otra) { refrescar = otra || null; $('hoja').innerHTML = `<section class="hoja"><header><h2>${t}</h2><button class="x" data-f="cerrar" aria-label="Cerrar">${ic('x')}</button></header><main>${h}</main></section>`; }
function cerrar() { $('hoja').innerHTML = ''; refrescar = null; }
function dialogo(h) { $('dialogo').innerHTML = h ? `<div id="dial"><div>${h}</div></div>` : ''; }
function pintarTodo() { mundoSucio = true; cabecera(); refrescar?.(); }
const puede = c => S.con >= c.c && S.mad >= c.m;
function hojaConstruir() {
  const abierta = t => Object.values(ESP).some(e => e.casa === t && e.niv <= nivel()), niv = t => Object.values(ESP).find(e => e.casa === t)?.niv;
  const carta = (k, c, s, ok = true) => `<button class="carta ${ok && puede(c) ? '' : 'no'}" id="k-${k}" data-f="elegir" data-a="${ok ? k : ''}">${img(k)}${c.n}<small>${s}</small>${precio(c)}</button>`;
  hoja('Construir', `<h3>Recintos</h3><div class="rej">${Object.entries(CASAS).map(([k, c]) => carta(k, c, abierta(k) ? 'Para: ' + Object.values(ESP).find(e => e.casa === k).n.toLowerCase() : 'Reserva de nivel ' + niv(k), abierta(k))).join('')}</div><h3>Tiendas: venden más pegadas a recintos con animales</h3><div class="rej">${Object.entries(TIENDAS).map(([k, c]) => carta(k, c, 'Hasta ' + c.r * 3 + ' monedas por minuto')).join('')}</div><h3>Adornos: pégalos al recinto de quien los quiera</h3><div class="rej">${Object.entries(ADOR).map(([k, c]) => carta(k, c, 'Gusta a ' + Object.values(ESP).filter(e => e.g.includes(k)).map(e => e.n.toLowerCase()).join(' y '))).join('')}</div>`, hojaConstruir);
}
function elegir(k) { if (!k) return avisar('Sube antes el nivel de la reserva'); if (!puede(COSA[k])) { son('mal'); return avisar(S.con < COSA[k].c ? 'Te faltan monedas' : 'Te falta madera: la consigues en las expediciones'); } empezarPoner({ k }); }
function empezarPoner(c) { colocando = c; cerrar(); mundoSucio = true; $('abajo').hidden = true; $('poner').hidden = false; $('poner').innerHTML = `<b>Toca una casilla clara</b><button class="b s" data-f="nocolocar">Cancelar</button>`; }
function nocolocar() { colocando = null; mundoSucio = true; $('abajo').hidden = false; $('poner').hidden = true; }
function colocar(c) {
  if (!c.libre) return avisar('Ahí no cabe'); const { k, o } = colocando;
  if (o) { o.q = c.q; o.r = c.r; nace = { i: o.i }; polvo(c.x, c.z); } else { const p = COSA[k]; if (!puede(p)) return nocolocar(); S.con -= p.c; S.mad -= p.m; nace = { i: S.id }; polvo(c.x, c.z); S.ob.push({ i: S.id++, t: k, q: c.q, r: c.r, ...(CASAS[k] ? { a: [], p: 0 } : TIENDAS[k] ? { p: 0 } : {}) }); S.total++; }
  son('poner'); nocolocar(); guardar(); pintarTodo(); avanza('puesto');
}
const polvo = (x, z) => { for (let i = 0; i < 16; i++) { const a = i * .39; chispas.echar({ x: x + Math.cos(a) * 1.3, y: .2, z: z + Math.sin(a) * 1.3, vx: Math.cos(a) * .9, vz: Math.sin(a) * .9, vy: .35, v: .8, s: .35, s1: .8, c: [.86, .74, .55], a: .45, k: 3 }); } for (let i = 0; i < 8; i++) chispas.echar({ x: x + Math.random() - .5, y: .5, z: z + Math.random() - .5, vx: Math.random() - .5, vz: Math.random() - .5, vy: 1.6, g: 1.4, v: 1.2, s: .22, c: [1, .85, .4], k: 12 }); };
function recoger(o) { const [gx, gz] = xz(o.q, o.r); if (o.p >= 1) for (let i = 0; i < 9; i++) chispas.echar({ x: gx, y: 2.9, z: gz, vx: (Math.random() - .5) * 2, vz: (Math.random() - .5) * 2, vy: 1 + Math.random() * 1.4, g: 3, v: .9, s: .2, c: [1, .82, .45], k: 12 }); const n = Math.floor(o.p); if (!n) return; o.p -= n; sumar(n); S.recog += n; son('concha'); avisar('+' + n + ' monedas'); guardar(); cabecera(); }
const ficha = (o, a) => { const e = ESP[a.e], f = feliz(o, a); return `<div class="fila">${img(a.e === 'leon' && (a.cria || a.i % 2) ? 'leona' : a.e)}<div><b>${e.n}${a.cria ? ' (cría)' : ''}</b><small>Felicidad ${f} %${a.cria ? ' · crece en ' + Math.ceil(a.cria / 60) + ' min' : ''}</small><div class="barra"><i style="width:${f}%"></i></div></div><button class="b" data-f="mimar" data-a="${a.i}">Mimar</button></div>`; };
function hojaObra(o) {
  if (!S.ob.includes(o)) return cerrar(); const c = COSA[o.t], v = vec(o).map(x => x.t), e = Object.values(ESP).find(e => e.casa === o.t);
  hoja(c.n, (o.a ? (o.a.map(a => ficha(o, a)).join('') || '<p>Vacío. Trae un animal de la expedición.</p>') + `<h3>Les gusta tener al lado</h3><div class="bs">${e.g.map(k => `<span class="gusto ${v.includes(k) ? 'si' : ''}">${img(k)}${ADOR[k].n}${v.includes(k) ? ': puesto' : ''}</span>`).join('')}</div><p>Dos adultos felices al 70 % o más pueden tener una cría si queda sitio (caben ${CABEN}). Cada cría da 2 de fama.</p>` : TIENDAS[o.t] ? `<p>Gana ${c.r * .5 * Math.min(6, publico(o))} monedas por minuto. Hay ${publico(o)} animales en los recintos de al lado; cuentan hasta 6.</p>` : '<p>Da alegría a los recintos que tiene pegados.</p>') + `<div class="bs"><button class="b s" data-f="moverObra" data-a="${o.i}">Mover</button>${o.a?.length ? '' : `<button class="b s" data-f="quitar" data-a="${o.i}">Quitar (+${c.c >> 1})</button>`}</div>`, () => hojaObra(o));
}
const busca = i => { for (const o of casas()) { const a = o.a.find(a => a.i == i); if (a) return [o, a]; } return []; };
function mimar(i) { const [, a] = busca(i); if (!a) return; const q = 20 - (Date.now() - (a.m || 0)) / 1000; if (q > 0) return avisar('Ahora quiere estar tranquilo (' + Math.ceil(q) + ' s)'); a.m = Date.now(); a.c = Math.min(100, a.c + 34); sumar(2); son('bien'); const b = bichos.find(b => b.userData.a === a); if (b) { b.userData.s = 1.4; for (let i = 0; i < 7; i++) chispas.echar({ x: b.position.x + (Math.random() - .5) * .5, y: 1.3 + Math.random() * .3, z: b.position.z, vx: (Math.random() - .5) * .4, vy: .55 + Math.random() * .4, v: 1.5, s: .22, s1: .32, c: [1, .3, .42], k: 1 }); } guardar(); cabecera(); refrescar?.(); }
function subida(n) { if (nivel() > n) { vista.d = Math.min(62, vista.d + 5); const e = Object.values(ESP).find(e => e.niv === nivel()); setTimeout(() => dialogo(`${img('centro')}<h2>¡Reserva de nivel ${nivel()}!</h2><p>Tienes terreno nuevo.${e ? ` Y han visto huellas de <b>${e.n.toLowerCase()}</b> en la sabana.` : ''}</p><button class="b" data-f="nada">¡Vamos!</button>`), 500); } }
function alojar(k) { const sp = S.esp[k], o = sp && casas().find(o => o.t === ESP[sp].casa && o.a.length < CABEN); if (!sp) return; if (!o) { dialogo(''); return avisar('Hace falta sitio en: ' + CASAS[ESP[sp].casa].n); } S.esp.splice(k, 1); o.a.push({ i: S.id++, e: sp, c: 0 }); son('poner'); dialogo(''); guardar(); pintarTodo(); const [x, z] = xz(o.q, o.r); vista.x = x; vista.z = z; avanza('alojado'); verSubida(); }
function hojaAnimales() { hoja('Animales', (S.esp.length ? '<h3>Esperan recinto</h3>' + S.esp.map((e, k) => `<div class="fila">${img(e)}<div><b>${ESP[e].n}</b><small>Vive en: ${CASAS[ESP[e].casa].n}</small></div><button class="b" data-f="alojar" data-a="${k}">Alojar</button></div>`).join('') : '') + '<h3>En la reserva</h3>' + (casas().flatMap(o => o.a.map(a => ficha(o, a))).join('') || '<p>Aún no hay nadie. Sal de expedición.</p>'), hojaAnimales); }
function hojaAlbum() { hoja('Álbum · ' + Object.keys(S.visto).length + ' de 4', `<div class="rej">${Object.entries(ESP).map(([k, e]) => { const v = S.visto[k]; return `<div class="carta ${v ? '' : 'oculta'}">${img(k)}<b>${v ? e.n : '¿?'}</b><small>${v ? e.t : 'Por rescatar'}</small>${v ? `<small>Favorito: ${COMIDAS[FIERA[k].fav].toLowerCase()} · Rescates: ${v}</small>` : ''}</div>`; }).join('')}</div>`); }
function hojaFaro() { const s = UMBRAL[nivel()]; hoja('Reserva · nivel ' + nivel(), `<div class="fila">${img('centro')}<div><b>${s ? `Faltan ${s - S.fama} de fama para el nivel ${nivel() + 1}` : 'Nivel máximo'}</b><small>Ganas fama al rescatar (1), al descubrir una especie (3 más) y con cada cría (2). Cada nivel da terreno nuevo.</small></div></div>`); }
function hojaMares() { hoja('Expedición a la sabana', '<p>Elige un rastro. Cuanto más difícil, mejor recompensa.</p>' + Object.entries(ESP).map(([k, e]) => { const ok = e.niv <= nivel(); return `<div class="fila"><span class="mini ${ok ? '' : 'oculta'}">${img(k)}</span><div><b>${ok ? e.n : '¿?'}</b><small>${ok ? e.d + ' · ' + e.c : 'Reserva de nivel ' + e.niv}</small></div><button class="b" id="m-${k}" data-f="zarpar" data-a="${k}" ${ok ? '' : 'disabled'}>Salir</button></div>`; }).join('')); }
function ajustes() { dialogo(`<h2>Ajustes</h2><button class="b" data-f="sonido">Sonido: ${S.son ? 'sí' : 'no'}</button><div class="bs"><button class="b v" data-f="graficos">Gráficos: ${{ auto: 'automáticos', 0: 'ligeros', 1: 'altos', 2: 'máximos' }[modoG]}</button></div><p>Copia de la partida: guarda este código o pega uno tuyo.</p><textarea id="codigo" aria-label="Código de la partida"></textarea><div class="bs"><button class="b s" data-f="copiar">Copiar</button><button class="b s" data-f="cargar">Cargar código</button><button class="b s" data-f="borrar">Empezar de cero</button></div><button class="b v" data-f="nada">Volver</button>`); $('codigo').value = btoa(JSON.stringify(S)); }

// ---------- expedición ----------
let salida = null;
function zarpar(k) {
  if (S.esp.length >= 3) return avisar('Tienes 3 animales esperando: aloja a alguno antes'); cerrar(); dialogo(''); $('juego').hidden = true; chispas.limpiar();
  salida = expedicion({ sc, cam, chispas, esp: k, nombre: ESP[k].n, cal, ic, foto: n => `<img src="${FOTO[n]}" alt="">`, son, pista: S.visto[k] ? '' : 'Arrastra el dedo por la pantalla para andar hasta la luz', fin: (bien, s) => bien ? ganar(k, s) : perder(k, s) }); avanza('zarpa');
}
function perder(k, s) { const f = S.visto[k]; dialogo(`<h2>${s.sustos >= 3 ? 'Se ha marchado' : 'Te has quedado sin comida'}</h2><p>${{ huir: 'Entra en la hierba alta agachado y quédate quieto antes de ofrecerle comida.', embestir: 'Cuando rasque el suelo, prepárate. En cuanto arranque, muévete hacia un lado.', rugir: 'Cuando ruja, suelta el dedo y no te muevas hasta que se calme.' }[FIERA[k].reac]} Mira también el viento: si sopla de ti hacia el animal, te huele.</p><p>Su comida favorita: <b>${COMIDAS[FIERA[k].fav].toLowerCase()}</b>.</p><div class="bs"><button class="b" data-f="otra" data-a="${k}">Intentarlo otra vez</button><button class="b s" data-f="salirExp">A la reserva</button></div>`); }
function ganar(k, s) {
  const e = ESP[k], nueva = !S.visto[k], n = nivel(), limpio = s.sustos === 0, con = 20 + e.niv * 20 + (limpio ? 25 : 0), mad = 4 + e.niv * 2; S.visto[k] = (S.visto[k] || 0) + 1; S.esp.push(k); S.resc++; S.fama += nueva ? 4 : 1; if (limpio) S.limpio++; sumar(con, mad); guardar();
  const hay = casas().some(o => o.t === e.casa && o.a.length < CABEN); acabar(); dialogo(`${img(k)}<h2>${nueva ? '¡Tu primer rescate de ' + e.n.toLowerCase() + '!' : '¡Rescate conseguido!'}</h2><p>${e.t}</p><span class="precio">${ic('concha')}+${con}${ic('madera')}+${mad}${ic('luz')}+${nueva ? 4 : 1}</span>${limpio ? '<p><b>Sin ningún susto:</b> 25 monedas extra.</p>' : ''}${hay ? `<button class="b" id="llevar" data-f="alojar" data-a="${S.esp.length - 1}">Llevar a su recinto</button>` : `<p>Necesita: <b>${CASAS[e.casa].n}</b>. Te espera en la reserva.</p>`}<button class="b s" data-f="nada">Más tarde</button>`); pend = n; avanza('salvado');
}
let pend = 0; const verSubida = () => { if (pend) { const n = pend; pend = 0; if (S.tut > 9) subida(n); } };
function acabar() { salida?.cerrar(); salida = null; $('juego').hidden = false; dialogo(''); pintarTodo(); }
addEventListener('keyup', e => salida?.tecla(e.key, false));
addEventListener('keydown', e => { if (salida) { if (salida.tecla(e.key, true)) e.preventDefault(); return; } if (e.key === 'Escape' && S.tut > 9) { cerrar(); dialogo(''); if (colocando) nocolocar(); } });

// ---------- tutorial: todo oscuro menos lo que hay que tocar ----------
const TUT = [['b-construir', 'Bienvenido a la reserva. Lo primero, un recinto: toca Construir.'], ['k-pradera', 'Elige la pradera: es para las cebras.'], ['casilla', 'Toca este sitio para ponerla.'], ['b-mares', '¡Perfecto! Ahora a la sabana: toca Expedición.'], ['m-cebra', 'Hay huellas de cebra. ¡Sal a buscarla!'], null, ['llevar', '¡Lo lograste! Llévala a su recinto.']];
function avanza(k) { if (S.tut > 9) return; const q = { puesto: 3, zarpa: 5, salvado: 6 }[k]; if (q) S.tut = q; if (k === 'alojado') { S.tut = 10; guardar(); dialogo(`${img('cebra')}<h2>Ya tiene hogar</h2><p>Le gustan la <b>charca</b> y las <b>flores</b> pegadas a su recinto. Cuanto más feliz, más pagan los visitantes. Trae otra cebra y podrán tener crías.</p><button class="b" data-f="nada">¡Entendido!</button>`); } pintarTuto(); }
let zona = null;
function pintarTuto() {
  const p = empezado && TUT[S.tut]; zona = null; if (!p) return $('tuto').innerHTML = '';
  let r; if (p[0] === 'casilla') { const c = casillas.find(c => c.q === 0 && c.r === 1), [x, y] = pantalla(c.x, 0, c.z); r = { left: x - 42, top: y - 34, width: 84, height: 68 }; } else { const e = $(p[0]); if (!e) return $('tuto').innerHTML = ''; e.scrollIntoView({ block: 'nearest' }); r = e.getBoundingClientRect(); }
  zona = r; const abajo = r.top + r.height / 2 > innerHeight / 2;
  $('tuto').innerHTML = `<div id="foco" style="left:${r.left - 5}px;top:${r.top - 5}px;width:${r.width + 10}px;height:${r.height + 10}px"></div><div id="guia" style="${abajo ? `bottom:${innerHeight - r.top + 22}px` : `top:${r.top + r.height + 22}px`}">${p[1]}<button data-f="saltar">Saltar tutorial</button></div>`;
}
for (const t of ['pointerdown', 'pointerup', 'click']) addEventListener(t, e => { if (!zona || e.target.closest?.('#guia') || e.type === 'click' && !e.detail) return; const x = e.clientX - zona.left, y = e.clientY - zona.top; if (x < 0 || y < 0 || x > zona.width || y > zona.height) { e.stopPropagation(); e.preventDefault(); } }, true);

// ---------- botones ----------
const F = {
  construir: hojaConstruir, mares: hojaMares, animales: hojaAnimales, album: hojaAlbum, ajustes, cerrar, elegir, nocolocar, mimar, alojar: a => alojar(+a), zarpar, nada: () => { dialogo(''); verSubida(); }, comida: c => salida?.comida(c), agachar: () => salida?.agachar(), otra: k => { salida?.cerrar(); salida = null; zarpar(k); }, salirExp: () => { if (S.tut === 5) { dialogo(''); salida?.cerrar(); salida = null; return zarpar('cebra'); } acabar(); },
  moverObra: i => empezarPoner({ o: S.ob.find(o => o.i == i) }), quitar: i => { const k = S.ob.findIndex(o => o.i == i); if (k < 0) return; if (S.ob[k].p) recoger(S.ob[k]); S.con += COSA[S.ob[k].t].c >> 1; S.ob.splice(k, 1); cerrar(); guardar(); pintarTodo(); },
  graficos: () => { modoG = { auto: '2', 2: '1', 1: '0', 0: 'auto' }[modoG]; try { localStorage.setItem('reserva_graficos', modoG); } catch { } escala = 1; subio = false; calidad(modoG === 'auto' ? (DEDO ? 1 : 2) : +modoG); ajustes(); },
  sonido: () => { S.son = !S.son; guardar(); ajustes(); }, copiar: () => { $('codigo').select(); navigator.clipboard?.writeText($('codigo').value).then(() => avisar('Código copiado'), () => avisar('Mantén pulsado el código para copiarlo')); },
  cargar: () => { let n = null; try { n = leer(atob($('codigo').value.trim())); } catch { } if (!n) return avisar('Ese código no vale'); n.ep = Math.max(S.ep, n.ep) + 1; S = n; alDia(); guardar(); dialogo(''); cerrar(); pintarTodo(); avisar('Partida cargada'); },
  borrar: () => dialogo('<h2>¿Empezar de cero?</h2><p>Se pierde todo lo conseguido.</p><div class="bs"><button class="b" data-f="borrarSi">Sí, borrar</button><button class="b s" data-f="nada">No</button></div>'), borrarSi: () => { S = nueva(S.ep + 1); gente.clear(); guardar(); dialogo(''); cerrar(); vista.x = vista.z = 0; vista.d = LEJOS; mundo(); pintarTodo(); pintarTuto(); },
  saltar: () => { S.tut = 10; guardar(); pintarTuto(); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; if (!salida) son('toque'); F[b.dataset.f](b.dataset.a); if (S.tut < 2 && $('hoja').innerHTML) S.tut = 1; if (b.dataset.f === 'elegir' && colocando && S.tut < 3) S.tut = 2; if (b.dataset.f === 'mares' && S.tut === 3) S.tut = 4; if (b.dataset.f === 'cerrar' && S.tut < 3) S.tut = 0; requestAnimationFrame(pintarTuto); });
$('encargo').addEventListener('click', () => { const e = ENC[S.enc]; if (!e) return; if (e[1]() < e[2]) return avisar('Recompensa: ' + e[3] + ' monedas'); S.enc++; sumar(e[3]); son('bien'); guardar(); cabecera(); });
let empezado = false;
function empezar() {
  // Si se cerró el juego a mitad del tutorial, se retoma en un paso válido.
  if (S.tut < 10) { if (todos().length) S.tut = 10; else if (S.esp.length) S.tut = 10; else S.tut = casas().length ? 3 : 0; }
  empezado = true; reloj = 0; arrancarSon(); alDia(); $('titulo').hidden = true; $('juego').hidden = false; pintarTodo(); mundo(); guardar(); requestAnimationFrame(() => requestAnimationFrame(pintarTuto));
  cargaNube.then(() => { if (S.tut > 9) pintarTuto(); });
}
$('jugar').addEventListener('click', empezar);
calidad(cal); requestAnimationFrame(cuadro);
Promise.race([cargaNube, new Promise(f => setTimeout(f, 5000))]).then(() => { $('jugar').textContent = 'Jugar'; });
if (new URLSearchParams(location.search).has('prueba')) window.__j = { get S() { return S; }, set S(v) { S = v; }, get salida() { return salida; }, paso, pintarTodo, F, vista, reloj: v => reloj = v, zarpar, casillas: () => casillas, pantalla, guardar };
