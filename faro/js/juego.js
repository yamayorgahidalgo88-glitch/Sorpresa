import * as A from './arte.js';
import { MARES, DIR, mover, crearMapa } from './mar.js';
const T = A.T, TAM = A.TAM;
const $ = i => document.getElementById(i), azar = a => a[Math.random() * a.length | 0], lim = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- datos ----------
const ESP = {
  farolin: { n: 'Farolín', casa: 'duna', g: ['palmera', 'hoguera'], r: 14, t: 'Zorro de playa. Con la cola encendida guía a sus crías de noche.' },
  coralote: { n: 'Coralote', casa: 'laguna', g: ['charca', 'rocas'], r: 15, t: 'Cangrejo que cultiva un coral en la espalda y lo poda cada mañana.' },
  musgorro: { n: 'Musgorro', casa: 'musgo', g: ['flores', 'charca'], r: 20, t: 'Tortuga con un jardín a cuestas. Tarda un día entero en bostezar.' },
  campanuz: { n: 'Campanuz', casa: 'musgo', g: ['campanas', 'flores'], r: 22, t: 'Ciervo de cuernos sonoros. Cada familia tiene su propia melodía.' },
  nublino: { n: 'Nublino', casa: 'nube', g: ['charca', 'campanas'], r: 28, t: 'Oveja hecha de nube. Si se asusta, llueve un poquito.' },
  ventisol: { n: 'Ventisol', casa: 'nube', g: ['palmera', 'campanas'], r: 30, t: 'Ave con cresta de vela: no aletea, navega por el aire.' },
  brasilo: { n: 'Brasilo', casa: 'brasa', g: ['hoguera', 'rocas'], r: 38, t: 'Salamandra de ascuas. Duerme hecha un ovillo para no apagarse.' },
  guijon: { n: 'Guijón', casa: 'brasa', g: ['rocas', 'flores'], r: 40, t: 'Parece una piedra hasta que estornuda. Le crecen cristales.' },
  lunabu: { n: 'Lunabú', casa: 'nube', g: ['hoguera', 'palmera'], r: 50, t: 'Búho con anillo de luna. Cuenta las olas para dormirse.' },
  velamar: { n: 'Velamar', casa: 'laguna', g: ['palmera', 'campanas'], r: 52, t: 'Manta que planea fuera del agua y solo baja para soñar.' },
};
const CASAS = { duna: { n: 'Duna', c: 60, m: 0 }, laguna: { n: 'Laguna', c: 90, m: 4 }, musgo: { n: 'Claro de musgo', c: 160, m: 8 }, nube: { n: 'Nido de nubes', c: 300, m: 14 }, brasa: { n: 'Cueva de brasas', c: 480, m: 20 } };
const ADOR = { palmera: { n: 'Palmera', c: 30, m: 2 }, charca: { n: 'Charca', c: 40, m: 2 }, hoguera: { n: 'Hoguera', c: 45, m: 4 }, flores: { n: 'Flores', c: 50, m: 2 }, rocas: { n: 'Rocas', c: 60, m: 2 }, campanas: { n: 'Campanas', c: 80, m: 5 } };
const COSA = { ...CASAS, ...ADOR }, UMBRAL = [0, 2, 5, 9, 14], CABEN = 3;
const casas = () => S.ob.filter(o => CASAS[o.t]), todos = () => casas().flatMap(o => o.a);
const ENC = [
  ['Construye una duna', () => S.ob.filter(o => o.t === 'duna').length, 1, 40], ['Rescata a tu primera criatura', () => S.resc, 1, 60],
  ['Pon 2 adornos junto a una casa', () => Math.max(0, ...casas().map(o => vec(o).filter(v => ADOR[v.t]).length)), 2, 60], ['Recoge 150 conchas de las casas', () => S.recog, 150, 80],
  ['Ten una criatura feliz al 100 %', () => +casas().some(o => o.a.some(a => feliz(o, a) >= 100)), 1, 80], ['Rescata 4 criaturas', () => S.resc, 4, 120],
  ['Que nazca una cría', () => S.crias, 1, 150], ['Devuelve 2 criaturas al mar abierto', () => S.luz, 2, 200], ['Conoce 4 especies', () => Object.keys(S.visto).length, 4, 220],
  ['Construye 4 casas', () => casas().length, 4, 250], ['Sube el faro al nivel 3', () => nivel(), 3, 350], ['Conoce 7 especies', () => Object.keys(S.visto).length, 7, 450],
  ['Ten 10 criaturas a la vez', () => todos().length, 10, 500], ['Sube el faro al nivel 5', () => nivel(), 5, 800], ['Conoce las 10 especies', () => Object.keys(S.visto).length, 10, 900],
  ['Devuelve una de cada especie', () => Object.keys(S.libre).length, 10, 2000]];

// ---------- partida guardada ----------
const CLAVE = 'faro_querencia_v1';
const nueva = (ep = 0) => ({ v: 1, ep, total: 0, t: Date.now(), con: 130, mad: 12, luz: 0, ob: [], esp: [], visto: {}, libre: {}, enc: 0, tut: 0, resc: 0, crias: 0, recog: 0, id: 1, son: true, fin: false });
let S = nueva(), nube = null, sucio = false;
const leer = x => { try { const o = typeof x === 'string' ? JSON.parse(x) : x; return o && o.v === 1 && Array.isArray(o.ob) && Array.isArray(o.esp) && o.ob.every(k => COSA[k.t]) ? { ...nueva(), ...o } : null; } catch { return null; } };
try { S = leer(localStorage.getItem(CLAVE)) || S; } catch { }
const mejor = (a, b) => b && (b.ep > a.ep || b.ep === a.ep && b.total > a.total) ? b : a;
function guardar() { S.t = Date.now(); sucio = true; try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch { } }
let subiendo = false;
async function subir() { if (!nube || !sucio || subiendo) return; subiendo = true; sucio = false; try { await nube.set({ j: JSON.stringify(S) }); } catch { sucio = true; } subiendo = false; }
const cargaNube = (async () => {
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return;
    const ref = db.doc('data/users/' + await user.id() + '/partida'), s = await ref.get();
    if (!s.exists && s.metadata?.fromCache) return;
    const otra = s.exists && leer(s.data().j), m = mejor(S, otra);
    if (m !== S) { S = m; alDia(); pintarTodo(); } nube = ref; sucio = true;
  } catch { }
})();
setInterval(subir, 20000);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (empezado) guardar(); subir(); } else if (empezado) { alDia(); pintarTodo(); } });

// ---------- reglas ----------
const HEX = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]], dist = (q, r) => (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2;
const nivel = () => UMBRAL.filter(u => S.luz >= u).length, radio = () => nivel() + 1, en = (q, r) => S.ob.find(o => o.q === q && o.r === r);
const vec = o => HEX.map(([a, b]) => en(o.q + a, o.r + b)).filter(Boolean);
const feliz = (o, a) => { const v = vec(o).map(x => x.t); return 40 + ESP[a.e].g.filter(g => v.includes(g)).length * 30; };
const tope = o => 60 + o.a.reduce((s, a) => s + ESP[a.e].r * 6, 0);
function paso(dt) { // dt en segundos
  for (const o of casas()) {
    for (const a of o.a) {
      const f = feliz(o, a) / 100; if (a.cria > 0) a.cria = Math.max(0, a.cria - dt);
      o.p = Math.min(tope(o), (o.p || 0) + ESP[a.e].r * f * (a.cria ? .5 : 1) * dt / 60); if (!a.cria) a.c = Math.min(100, a.c + f * dt / 3.6);
    }
    const par = o.a.find((a, i) => !a.cria && feliz(o, a) >= 70 && o.a.some((b, j) => j > i && b.e === a.e && !b.cria));
    if (par && o.a.length < CABEN) { o.n = (o.n || 0) + dt; if (o.n >= 90) { o.n = 0; o.a.push({ i: S.id++, e: par.e, c: 0, cria: 120 }); S.crias++; if (empezado && dt < 5) { avisar('¡Ha nacido una cría de ' + ESP[par.e].n + '!'); son('bien'); } mundoSucio = true; } } else o.n = 0;
  }
}
function alDia() { let s = lim((Date.now() - S.t) / 1000, 0, 8 * 3600); while (s > 0) { paso(Math.min(20, s)); s -= 20; } S.t = Date.now(); }
function sumar(c, m = 0) { S.con += c; S.mad += m; if (c > 0) S.total += c; S.total += m; }

// ---------- escena ----------
const r3 = new T.WebGLRenderer({ canvas: $('c'), antialias: true, alpha: true, powerPreference: 'high-performance' });
r3.toneMapping = T.ACESFilmicToneMapping; r3.toneMappingExposure = 1.08; r3.shadowMap.enabled = true; r3.shadowMap.type = T.PCFSoftShadowMap;
await A.cargarEsculturas(); const ENT = A.entorno(r3), FOTO = A.fotos(r3, ENT, [...Object.keys(ESP), ...Object.keys(COSA), 'faro']);
// calidad: se ajusta sola a la fluidez del aparato, o la elige el jugador en Ajustes
const DEDO = matchMedia('(pointer:coarse)').matches; let modoG = 'auto'; try { modoG = localStorage.getItem('faro_graficos') || 'auto'; } catch { }
let cal = modoG === 'auto' ? (DEDO ? 1 : 2) : +modoG, escala = 1, medidos = 0, sumaT = 0, subio = false;
const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .5, 400), sol = new T.DirectionalLight('#fff', 3), cielo = new T.HemisphereLight('#fff', '#8a7a6a', 1);
sc.environment = ENT; sc.fog = new T.Fog('#bfe6f2', 45, 120); sc.add(sol, sol.target, cielo); sol.castShadow = true; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; sol.shadow.radius = 3.5;
const LEJOS = innerWidth < innerHeight ? 27 : 20, vista = { x: 0, z: 0, d: LEJOS }, xz = (q, r) => [Math.sqrt(3) * (q + r / 2) * TAM, 1.5 * r * TAM];
function talla() { r3.setPixelRatio(Math.min(devicePixelRatio, [1.1, 1.5, 2][cal]) * escala); r3.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
function calidad(c) { cal = c; const m = [1024, 1536, 2048][c]; if (sol.shadow.mapSize.x !== m) { sol.shadow.mapSize.set(m, m); sol.shadow.map?.dispose(); sol.shadow.map = null; } luzFaro.visible = c > 0; talla(); mundoSucio = true; }
addEventListener('resize', () => { talla(); if (salida) encajar(); pintarTuto(); });
const isla = A.crearIsla(), mar = A.crearMar(isla.fondo, isla.uL), domo = A.crearCielo(), chispas = A.crearParticulas(), faro = A.modelo('faro'), haz = A.crearHaz(), luzFaro = new T.PointLight('#ffcf7a', 0, 14, 1.6), brilloFaro = A.halo('#ffdf90', 3.4);
faro.scale.setScalar(.92); haz.position.y = brilloFaro.position.y = 3.12; luzFaro.position.set(.3, 3.4, 1.2);
const objs = new T.Group(), gente = new T.Group(), lejos = new T.Group(), refugio = new T.Group(); refugio.add(isla.grupo, faro, haz, brilloFaro, luzFaro, objs, gente, lejos); sc.add(refugio, mar, domo, chispas);
for (const [x, z, s, n] of [[-34, -92, 4, 0], [-27, -95, 2.4, 1], [26, -98, 4.5, 2], [33, -95, 2.6, 0], [-92, -30, 10, 2], [94, -20, 9, 0], [-80, 52, 8, 1], [84, 48, 9, 2]]) { const m = A.modelo('escollo' + n); m.castShadow = false; m.scale.set(s * 1.7, s, s * 1.4); m.rotation.y = x; m.position.set(x, -1.5, z); lejos.add(m); }
const conchaTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.scale(128 / 96, 128 / 96); let g = x.createRadialGradient(38, 30, 4, 48, 48, 46); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#ffe3bd'); x.fillStyle = '#d9853c'; x.beginPath(); x.arc(48, 48, 46, 0, 7); x.fill(); x.fillStyle = g; x.beginPath(); x.arc(48, 48, 42, 0, 7); x.fill(); g = x.createLinearGradient(0, 18, 0, 78); g.addColorStop(0, '#ffb39c'); g.addColorStop(1, '#ef5d5a'); x.fillStyle = g; x.beginPath(); x.moveTo(48, 77); for (let i = 0; i <= 6; i++) { const a = Math.PI * (1.08 + i * .14); x.quadraticCurveTo(48 + Math.cos(a - .07) * 35, 52 + Math.sin(a - .07) * 35, 48 + Math.cos(a) * 30, 52 + Math.sin(a) * 30); } x.closePath(); x.fill(); x.strokeStyle = '#fff3e6cc'; x.lineWidth = 2.6; x.lineCap = 'round'; for (const k of [-20, -11, 0, 11, 20]) { x.beginPath(); x.moveTo(48, 73); x.quadraticCurveTo(48 + k * .6, 52, 48 + k, 29 + Math.abs(k) * .42); x.stroke(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; })();
let bichos = [], globos = [], casillas = [], fuegos = [], mundoSucio = true, colocando = null, nace = {};
function mundo() {
  mundoSucio = false; casillas = []; const R = radio(); isla.rehacer(R, cal); isla.pintarMascara(S.ob.map(o => ({ q: o.q, r: o.r, casa: !!CASAS[o.t] })), xz);
  for (let q = -R; q <= R; q++) for (let r = -R; r <= R; r++) if (dist(q, r) <= R) { const [x, z] = xz(q, r); casillas.push({ q, r, x, z, libre: !!((q || r) && !en(q, r)) }); }
  const antes = new Map(bichos.map(b => [b.userData.a.i, b])); objs.clear(); bichos = []; globos = []; fuegos = [];
  for (const o of S.ob) {
    const [x, z] = xz(o.q, o.r), g = A.modelo(o.t); g.position.set(x, 0, z); objs.add(g); g.userData.o = o; if (nace.i === o.i) { g.userData.nace = 1; nace = {}; }
    if (o.t === 'hoguera' || o.t === 'brasa') { const h = A.halo('#ff7a24', o.t === 'brasa' ? 1.5 : 2.2); h.position.set(x, o.t === 'brasa' ? .9 : .45, o.t === 'brasa' ? z - .6 : z); objs.add(h); fuegos.push({ x, z: h.position.z, y: o.t === 'brasa' ? .85 : .2, h, humo: o.t === 'brasa' }); }
    if (!CASAS[o.t]) { if (o.t !== 'campanas' && o.t !== 'charca') g.rotation.y = (o.q * 7 + o.r * 3) % 6 * .5; continue; }
    o.a.forEach((a, i) => { const k = [[-.42, .12], [.42, .2], [0, .62]][i], v = antes.get(a.i), b = A.modelo(a.e); b.scale.setScalar(a.cria ? .3 : .5); b.userData = v && v.userData.o === o ? { ...v.userData, a } : { a, o, cx: x, cz: z, f: a.i * 1.7, s: 0, px: k[0], pz: k[1], tx: k[0], tz: k[1], an: 0, esp: 1 + i, dir: .3 - i * .3 }; b.position.set(x + b.userData.px, .1, z + b.userData.pz); objs.add(b); bichos.push(b); if (a.e === 'farolin') { const h = A.halo('#ffc95e', .8); b.h.cola.add(h); h.position.set(0, .5, -.2); h.scale.setScalar(1.6); b.userData.h = h; } });
    const s = new T.Sprite(new T.SpriteMaterial({ map: conchaTex, depthTest: false, toneMapped: false, fog: false })); s.renderOrder = 6; s.scale.setScalar(.95); s.position.set(x, 1.9, z); s.userData = { o, x, z }; s.visible = false; objs.add(s); globos.push(s);
  }
  while (gente.children.length < Math.min(8, casas().filter(o => o.a.length).length * 2)) { const n = 'visita' + gente.children.length % 3, v = A.modelo(n); v.scale.setScalar(.62); const li = azar(casillas.filter(c => c.libre)) || { q: 0, r: 1, x: 0, z: 2 }; v.userData = { n, q: li.q, r: li.r, t: Math.random() * 9, para: Math.random() * 3 }; v.position.set(li.x, 0, li.z); gente.add(v); }
}
let reloj = 0, ult = performance.now(), acum = 0, sombra = 0; const mirar = new T.Vector3();
function hora() { if (!empezado) { const m = A.momento('ocaso', 'ocaso', 0); m.sol.set(-.5, .3, -.62).normalize(); m.hi = 1.25; return m; } if (salida) return A.momento(...[['dia', 'dia', 0], ['dia', 'ocaso', .25], ['dia', 'ocaso', .55], ['ocaso', 'ocaso', 0], ['noche', 'ocaso', .12]][salida.i]); const f = reloj / 300 % 1; return f < .5 ? A.momento('dia', 'dia', 0) : f < .6 ? A.momento('dia', 'ocaso', A.suave(.5, .6, f)) : f < .66 ? A.momento('ocaso', 'ocaso', 0) : f < .74 ? A.momento('ocaso', 'noche', A.suave(.66, .74, f)) : f < .93 ? A.momento('noche', 'noche', 0) : A.momento('noche', 'dia', A.suave(.93, 1, f)); }
function sombras(x, z, l, m) { const s = sol.shadow, c = s.camera, t = l * 2 / s.mapSize.x; x = Math.round(x / t) * t; z = Math.round(z / t) * t; sol.target.position.set(x, 0, z); sol.position.set(x, 0, z).addScaledVector(m.sol, 45); if (c.right !== l) { c.left = c.bottom = -l; c.right = c.top = l; c.near = 5; c.far = 90; c.updateProjectionMatrix(); } }
const giro = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
function cuadro(t) {
  requestAnimationFrame(cuadro); const real = (t - ult) / 1000, dt = Math.min(.1, real); ult = t; if (document.hidden) return; reloj += dt; A.uT.value = reloj;
  if (modoG === 'auto' && real < .5 && reloj > 2) { sumaT += real; if (++medidos >= 80) { const m = sumaT / medidos; medidos = sumaT = 0; if (m > .03) { subio = true; if (cal > 0) calidad(cal - 1); else if (escala > .7) { escala -= .15; talla(); } } else if (m < .0175 && cal < 2 && !subio) { subio = true; calidad(cal + 1); } } }
  if (empezado) { acum += dt; if (acum >= 1) { paso(acum); acum = 0; cabecera(); if (!(reloj % 5 | 0)) guardar(); } }
  if (mundoSucio) mundo();
  const m = hora(); A.aplicar(m, sc, sol, cielo, mar); r3.shadowMap.autoUpdate = cal > 0 || !(sombra++ % 3); refugio.visible = !salida; domo.position.copy(cam.position);
  if (salida) cuadroSalida(dt, m); else cuadroRefugio(dt, m); chispas.paso(dt, r3.domElement.height * 1.87); r3.render(sc, cam);
}
function cuadroRefugio(dt, m) {
  haz.visible = m.no > .2; haz.fuerza.value = m.no; haz.rotation.y = reloj * .45; brilloFaro.material.opacity = .25 + m.no * .75; luzFaro.intensity = m.no * 15; isla.uGuia.value += ((colocando ? 1 : 0) - isla.uGuia.value) * Math.min(1, dt * 7);
  const bo = isla.adornos.barca; if (bo) { bo.position.y = A.AGUA - .05 + Math.sin(reloj * 1.3) * .035; bo.rotation.set(Math.sin(reloj * 1.1) * .03, .12, Math.sin(reloj * .9) * .05); }
  for (const g of objs.children) { const u = g.userData; if (u.nace) { u.nace = Math.max(0, u.nace - dt * 1.7); const k = 1 - u.nace, e = k >= 1 ? 1 : 1 + Math.sin(k * 11) * .22 * (1 - k) - (1 - k) ** 4; g.scale.set(2 - e || 1, Math.max(.05, e), 2 - e || 1); if (k >= 1) g.scale.setScalar(1); } }
  for (const b of bichos) {
    const u = b.userData, n = u.a.e; u.s = Math.max(0, u.s - dt); u.esp -= dt; const dx = u.tx - u.px, dz = u.tz - u.pz, d = Math.hypot(dx, dz), va = d > .04 && !u.s;
    if (va) { const v = Math.min(d, dt * (n === 'musgorro' ? .16 : .34)); u.px += dx / d * v; u.pz += dz / d * v; u.dir = giro(u.dir, Math.atan2(dx, dz), Math.min(1, dt * 6)); u.esp = 2 + Math.random() * 5; } else if (u.esp <= 0) { const a = Math.random() * 6.3, r = .2 + Math.random() * .42, nx = Math.cos(a) * r, nz = .18 + Math.sin(a) * r * .9; u.esp = 2; if (!bichos.some(o => o !== b && o.userData.o === u.o && Math.hypot(o.userData.px - nx, o.userData.pz - nz) < .55)) { u.tx = nx; u.tz = nz; } else if (Math.random() < .5) u.fr = 1; } else if (u.fr || u.s) { u.dir = giro(u.dir, 0, Math.min(1, dt * 4)); if (Math.abs(Math.sin(u.dir)) < .1) u.fr = 0; }
    u.an += ((va ? 1 : 0) - u.an) * Math.min(1, dt * 8); b.position.set(u.cx + u.px, .1 + (u.s ? Math.abs(Math.sin(u.s * 9)) * .22 : 0), u.cz + u.pz); b.rotation.y = u.dir; A.animar(b, n, reloj + u.f, u.an, Math.min(1, u.s)); if (u.h) u.h.material.opacity = .25 + m.no * .6; if (b.scale.x < .4 && !u.a.cria) mundoSucio = true;
  }
  for (const s of globos) { s.visible = s.userData.o.p >= 8 && !colocando && empezado; s.position.y = 1.95 + Math.sin(reloj * 2.6 + s.userData.x) * .07; }
  for (const f of fuegos) { f.h.material.opacity = (.1 + m.no * .38) * (.85 + Math.sin(reloj * 11 + f.x) * .1); if (Math.random() < dt * (f.humo ? 3 : 15)) chispas.echar(f.humo ? { x: f.x, y: f.y, z: f.z, vy: .5, vx: .1, v: 2.6, s: .3, s1: 1, c: [.4, .36, .38], a: .3, k: 3 } : { x: f.x + (Math.random() - .5) * .22, y: f.y, z: f.z + (Math.random() - .5) * .22, vy: .8 + Math.random() * .5, v: .7, s: .42, s1: .08, c: [1, .3 + Math.random() * .22, .05], a: .42, k: 10 }); if (Math.random() < dt * 1.6) chispas.echar({ x: f.x, y: f.y + .2, z: f.z, vx: (Math.random() - .5) * .5, vy: 1.1, v: 1.3, s: .07, c: [1, .7, .25], k: 10 }); }
  if (m.no > .4 && Math.random() < dt * 5) { const a = Math.random() * 6.3, r = 2 + Math.random() * radio() * 1.8; chispas.echar({ x: Math.cos(a) * r, y: .3 + Math.random(), z: Math.sin(a) * r, vx: (Math.random() - .5) * .3, vy: .12, vz: (Math.random() - .5) * .3, v: 3.5, s: .16, c: [.85, 1, .35], a: .9, k: 10 }); }
  for (const v of gente.children) { const u = v.userData, [x, z] = xz(u.q, u.r), dx = x + Math.sin(u.t) * .4 - v.position.x, dz = z + Math.cos(u.t) * .4 - v.position.z, d = Math.hypot(dx, dz); u.para -= dt; let va = 0; if (d < .1) { if (u.para < -1) u.para = 1 + Math.random() * 4; if (u.para < 0) { const op = HEX.map(([a, b]) => [u.q + a, u.r + b]).filter(([q, r]) => (q || r) && dist(q, r) <= radio() && !en(q, r)); if (op.length) [u.q, u.r] = azar(op); u.t = Math.random() * 6; u.para = 0; } } else if (u.para <= 0) { va = 1; v.position.x += dx / d * dt * .55; v.position.z += dz / d * dt * .55; u.dir = giro(u.dir || 0, Math.atan2(dx, dz), Math.min(1, dt * 7)); v.rotation.y = u.dir; } u.an = (u.an || 0) + (va - (u.an || 0)) * Math.min(1, dt * 8); A.animar(v, u.n, reloj + u.r * 3 + v.id, u.an); }
  if (!empezado) { const a = Math.sin(reloj * .06) * .5 - .25, ve = innerHeight > innerWidth; cam.position.set(Math.sin(a) * (ve ? 19 : 15), 3.3, Math.cos(a) * (ve ? 19 : 15)); cam.lookAt(0, ve ? 2.1 : 2.4, 0); sombras(0, 0, 14, m); mar.u.uLejos.value.set(40, 150); return; }
  const k = Math.min(1, Math.max(0, (vista.d - 8) / 20)), p = .68 + k * .28; mirar.set(vista.x, .5, vista.z); cam.position.set(vista.x, .5 + Math.sin(p) * vista.d, vista.z + Math.cos(p) * vista.d); cam.lookAt(mirar); cam.updateMatrixWorld(); sombras(vista.x, vista.z - vista.d * .06, Math.round(Math.min(21, vista.d * .68)), m); sc.fog.near = 45; sc.fog.far = 130;
}
// dedo y ratón
let inicio = [0, 0]; const dedos = new Map(); let movido = 0, pinza = 0; const ray = new T.Raycaster(), suelo = new T.Plane(new T.Vector3(0, 1, 0), 0);
const punto = (x, y) => { ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); return ray.ray.intersectPlane(suelo, new T.Vector3()); };
const acotar = () => { const R = radio() * 2.2; vista.x = lim(vista.x, -R, R); vista.z = lim(vista.z, -R, R); vista.d = lim(vista.d, 8, 40); };
const lienzo = $('c');
lienzo.addEventListener('pointerdown', e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); try { lienzo.setPointerCapture(e.pointerId); } catch { } if (dedos.size === 1) { movido = 0; inicio = [e.clientX, e.clientY]; } pinza = 0; });
lienzo.addEventListener('pointermove', e => {
  const a = dedos.get(e.pointerId); if (!a || salida) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]); movido += Math.abs(dx) + Math.abs(dy);
  if (dedos.size === 2) { const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pinza) vista.d *= pinza / d; pinza = d; movido = 99; } else if (movido > 8 && S.tut > 9) { const k = vista.d * .0011 * 800 / innerHeight; vista.x -= dx * k * .85; vista.z -= dy * k * 1.1; } acotar();
});
const soltar = e => { const t = dedos.delete(e.pointerId); if (salida) { if (t && e.type === 'pointerup') soltarMar(e.clientX, e.clientY); return; } if (t && e.type === 'pointerup' && movido <= 8 && !dedos.size && empezado) tocar(e.clientX, e.clientY); };
lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar);
lienzo.addEventListener('wheel', e => { if (salida) return; vista.d *= 1 + e.deltaY * .001; acotar(); e.preventDefault(); }, { passive: false });
const pantalla = (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
function tocar(px, py) {
  if (!colocando) for (const s of globos) if (s.visible) { const [x, y] = pantalla(s.position.x, s.position.y, s.position.z); if (Math.hypot(x - px, y - py) < 34) return recoger(s.userData.o); }
  const p = punto(px, py); if (!p) return; const c = casillas.reduce((a, b) => Math.hypot(b.x - p.x, b.z - p.z) < Math.hypot(a.x - p.x, a.z - p.z) ? b : a); if (Math.hypot(c.x - p.x, c.z - p.z) > TAM) return cerrar();
  if (colocando) return colocar(c);
  const o = en(c.q, c.r); if (!c.q && !c.r) return hojaFaro(); if (!o) return cerrar(); if (o.p >= 8) recoger(o); hojaObra(o);
}

// ---------- sonido propio ----------
let ac, musica; const NOTA = [0, 2, 4, 7, 9, 12, 14, 16];
function tono(f, t, d, v, tipo = 'sine') { const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .05); }
function son(k) { if (!S.son || !ac) return; const t = ac.currentTime; ({ toque: [[520, 0]], concha: [[880, 0], [1175, .06]], poner: [[196, 0], [294, .07]], agua: [[330, 0]], mal: [[220, 0], [175, .15]], bien: [[523, 0], [659, .1], [784, .2], [1047, .3]] })[k].forEach(([f, d]) => tono(f, t + d, .3, .1, 'triangle')); }
function arrancarSon() { try { ac ||= new (window.AudioContext || webkitAudioContext)(); ac.resume(); } catch { return; } if (musica) return; let n = 0, i = 3; musica = setInterval(() => { if (!S.son || document.hidden) return; const t = ac.currentTime + .05; if (n % 8 === 0) tono([131, 110, 87.3, 98][(n / 8 | 0) % 4], t, 3, .05); if (Math.random() < .62) { i = lim(i + azar([-2, -1, 1, 2]), 0, 7); tono(262 * 2 ** (NOTA[i] / 12), t, 1.3, .028, 'triangle'); } n++; }, 360); }

// ---------- interfaz ----------
const V = { concha: '<path d="M16 28 4 17a12 12 0 0 1 24 0z" fill="#ff8e72"/><path d="M16 27 9 10m7 17V7m0 20 7-17" stroke="#fff6ea" stroke-width="2"/>', madera: '<rect x="3" y="8" width="26" height="8" rx="4" fill="#a8713f"/><rect x="5" y="17" width="24" height="8" rx="4" fill="#8a5a3a"/><circle cx="7" cy="12" r="2.5" fill="#f0cf8d"/><circle cx="9" cy="21" r="2.5" fill="#f0cf8d"/>', luz: '<path d="M11 13h10l3 16H8z" fill="#e4573d"/><path d="M10 19h12l.7 4H9.3z" fill="#fff6ea"/><rect x="11" y="6" width="10" height="7" fill="#ffc933"/><path d="m9 7 7-5 7 5z" fill="#2c3e50"/>', casa: '<path d="M5 15 16 5l11 10v13H5z" fill="#f0b443"/><path d="m2 16 14-13 14 13" fill="none" stroke="#e4573d" stroke-width="4"/><rect x="12" y="18" width="8" height="10" fill="#8a5a3a"/>', barca: '<path d="M3 20h26l-5 8H8z" fill="#e4573d"/><path d="M15 3v15H6z" fill="#0e5a63"/><path d="M17 6v12h8z" fill="#f0b443"/>', huella: '<g fill="#8a5a3a"><ellipse cx="16" cy="21" rx="7" ry="6"/><circle cx="7" cy="14" r="3"/><circle cx="13" cy="8" r="3"/><circle cx="20" cy="8" r="3"/><circle cx="26" cy="14" r="3"/></g>', libro: '<path d="M4 6q7-3 12 1v20q-5-4-12-1zM28 6q-7-3-12 1v20q5-4 12-1z" fill="#0e5a63"/><path d="M7 11h6m-6 5h6m6-5h6m-6 5h6" stroke="#fff6ea" stroke-width="2"/>', x: '<path d="m6 6 20 20M26 6 6 26" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>', rueda: '<path d="M5 9h22M5 16h22M5 23h22" stroke="#1f2f3a" stroke-width="4" stroke-linecap="round"/>', aceite: '<path d="M16 3q10 13 10 18a10 10 0 0 1-20 0Q6 16 16 3z" fill="#ffd75e"/>', atras: '<path d="M12 7 5 14l7 7M6 14h13a7 7 0 0 1 0 13h-4" fill="none" stroke="currentColor" stroke-width="3.5"/>' };
const ic = n => `<svg viewBox="0 0 32 32" aria-hidden="true">${V[n]}</svg>`, precio = c => `<span class="precio">${ic('concha')}${c.c}${c.m ? ic('madera') + c.m : ''}</span>`, FONDO = { duna: '#ffe6b0,#f2b96c', laguna: '#c6f2f0,#5cc3cf', musgo: '#dcf2b4,#86c05a', nube: '#e9f3ff,#a5c4ee', brasa: '#ffd9b5,#e07f55' }, img = n => `<img src="${FOTO[n]}" alt="" style="background:radial-gradient(circle at 50% 38%,${FONDO[ESP[n]?.casa || n] || '#e7f6ee,#9ed3c0'})">`;
let tAviso; function avisar(t) { $('aviso').textContent = t; $('aviso').classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(() => $('aviso').classList.remove('ver'), 2800); }
let previo = '';
function cabecera() {
  const n = nivel(), sig = UMBRAL[n], e = ENC[S.enc], v = e && Math.min(e[2], Math.floor(e[1]())), listo = e && v >= e[2];
  const h = `<div class="ficha">${ic('concha')}${Math.floor(S.con)}</div><div class="ficha">${ic('madera')}${S.mad}</div><div class="ficha">${ic('luz')}${S.luz}${sig ? '/' + sig : ''}</div><button data-f="ajustes" aria-label="Ajustes">${ic('rueda')}</button>`
  const k = e ? `<span>${listo ? '¡Hecho! Toca para cobrar ' + e[3] + ' conchas' : e[0] + ' · ' + v + '/' + e[2]}</span><div class="barra"><i style="width:${v / e[2] * 100}%"></i></div>` : 'Todos los encargos hechos';
  if (h + k !== previo) { previo = h + k; $('arriba').innerHTML = h; $('encargo').innerHTML = k; $('encargo').className = listo ? 'listo' : ''; $('nEsp').textContent = S.esp.length || ''; }
}
$('abajo').innerHTML = [['construir', 'casa', 'Construir'], ['mares', 'barca', 'Barca'], ['animales', 'huella', 'Criaturas'], ['album', 'libro', 'Álbum']].map(([f, i, t]) => `<button data-f="${f}" id="b-${f}">${ic(i)}${t}${f === 'animales' ? '<b id="nEsp"></b>' : ''}</button>`).join('');
let refrescar = null;
function hoja(t, h, otra) { refrescar = otra || null; $('hoja').innerHTML = `<section class="hoja"><header><h2>${t}</h2><button class="x" data-f="cerrar" aria-label="Cerrar">${ic('x')}</button></header><main>${h}</main></section>`; }
function cerrar() { $('hoja').innerHTML = ''; refrescar = null; }
function dialogo(h) { $('dialogo').innerHTML = h ? `<div id="dial"><div>${h}</div></div>` : ''; }
function pintarTodo() { mundoSucio = true; cabecera(); refrescar?.(); }
const puede = c => S.con >= c.c && S.mad >= c.m;
function hojaConstruir() {
  const abierta = t => Object.values(ESP).some(e => e.casa === t && MARES.findIndex(m => m.sp.some(s => ESP[s] === e)) < nivel());
  const carta = (k, c, s, ok = true) => `<button class="carta ${ok && puede(c) ? '' : 'no'}" id="k-${k}" data-f="elegir" data-a="${ok ? k : ''}">${img(k)}${c.n}<small>${s}</small>${precio(c)}</button>`;
  hoja('Construir', `<h3>Casas</h3><div class="rej">${Object.entries(CASAS).map(([k, c]) => carta(k, c, abierta(k) ? Object.keys(ESP).filter(e => ESP[e].casa === k).map(e => S.visto[e] ? ESP[e].n : '¿?').join(', ') : 'Sube el faro', abierta(k))).join('')}</div><h3>Adornos: ponlos pegados a la casa de quien los quiera</h3><div class="rej">${Object.entries(ADOR).map(([k, c]) => carta(k, c, 'Gusta a ' + (Object.values(ESP).filter((e, i) => e.g.includes(k) && S.visto[Object.keys(ESP)[i]]).map(e => e.n).join(', ') || '¿?'))).join('')}</div>`, hojaConstruir);
}
function elegir(k) { if (!k) return avisar('Necesitas más luz en el faro'); if (!puede(COSA[k])) { son('mal'); return avisar(S.con < COSA[k].c ? 'Te faltan conchas' : 'Te falta madera: recógela con la barca'); } empezarPoner({ k }); }
function empezarPoner(c) { colocando = c; cerrar(); mundoSucio = true; $('abajo').hidden = true; $('poner').hidden = false; $('poner').innerHTML = `<b>Toca una casilla clara</b><button class="b s" data-f="nocolocar">Cancelar</button>`; }
function nocolocar() { colocando = null; mundoSucio = true; $('abajo').hidden = false; $('poner').hidden = true; }
function colocar(c) {
  if (!c.libre) return avisar('Ahí no cabe'); const { k, o } = colocando;
  if (o) { o.q = c.q; o.r = c.r; nace = { i: o.i }; polvo(c.x, c.z); } else { const p = COSA[k]; if (!puede(p)) return nocolocar(); S.con -= p.c; S.mad -= p.m; nace = { i: S.id }; polvo(c.x, c.z); S.ob.push({ i: S.id++, t: k, q: c.q, r: c.r, ...(CASAS[k] ? { a: [], p: 0 } : {}) }); S.total++; }
  son('poner'); nocolocar(); guardar(); pintarTodo(); avanza('puesto');
}
const polvo = (x, z) => { for (let i = 0; i < 16; i++) { const a = i * .39; chispas.echar({ x: x + Math.cos(a) * .7, y: .15, z: z + Math.sin(a) * .7, vx: Math.cos(a) * .9, vz: Math.sin(a) * .9, vy: .35, v: .8, s: .35, s1: .8, c: [.86, .74, .55], a: .45, k: 3 }); } for (let i = 0; i < 8; i++) chispas.echar({ x: x + Math.random() - .5, y: .5, z: z + Math.random() - .5, vx: Math.random() - .5, vz: Math.random() - .5, vy: 1.6, g: 1.4, v: 1.2, s: .22, c: [1, .85, .4], k: 12 }); };
function recoger(o) { const [gx, gz] = xz(o.q, o.r); if (o.p >= 1) for (let i = 0; i < 9; i++) chispas.echar({ x: gx, y: 1.9, z: gz, vx: (Math.random() - .5) * 2, vz: (Math.random() - .5) * 2, vy: 1 + Math.random() * 1.4, g: 3, v: .9, s: .2, c: [1, .82, .45], k: 12 }); const n = Math.floor(o.p); if (!n) return; o.p -= n; sumar(n); S.recog += n; son('concha'); avisar('+' + n + ' conchas'); guardar(); cabecera(); }
const ficha = (o, a) => { const e = ESP[a.e], f = feliz(o, a), lista = a.c >= 100; return `<div class="fila">${img(a.e)}<div><b>${e.n}${a.cria ? ' (cría)' : ''}</b><small>Felicidad ${f} % · ${a.cria ? 'crece en ' + Math.ceil(a.cria / 60) + ' min' : 'confianza ' + Math.floor(a.c) + ' %'}</small><div class="barra"><i style="width:${a.c}%"></i></div></div><button class="b ${lista ? 'v' : ''}" data-f="${lista ? 'soltar' : 'mimar'}" data-a="${a.i}">${lista ? 'Soltar' : 'Mimar'}</button></div>`; };
function hojaObra(o) {
  if (!S.ob.includes(o)) return cerrar(); const c = COSA[o.t], v = vec(o).map(x => x.t), g = [...new Set((o.a || []).flatMap(a => ESP[a.e].g))];
  hoja(c.n, (o.a ? (o.a.map(a => ficha(o, a)).join('') || '<p>Vacía. Trae a una criatura con la barca.</p>') + (g.length ? `<h3>Les gusta tener al lado</h3><div class="bs">${g.map(k => `<span class="gusto ${v.includes(k) ? 'si' : ''}">${img(k)}${ADOR[k].n}${v.includes(k) ? ': puesto' : ''}</span>`).join('')}</div>` : '') + (o.a.length ? `<p>Dos adultos de la misma especie, felices al 70 % o más, pueden tener una cría si queda sitio (caben ${CABEN}).</p>` : '') : `<p>Da alegría a las casas que tiene pegadas.</p>`) + `<div class="bs"><button class="b s" data-f="moverObra" data-a="${o.i}">Mover</button>${o.a?.length ? '' : `<button class="b s" data-f="quitar" data-a="${o.i}">Quitar (+${c.c >> 1})</button>`}</div>`, () => hojaObra(o));
}
const busca = i => { for (const o of casas()) { const a = o.a.find(a => a.i == i); if (a) return [o, a]; } return []; };
function mimar(i) { const [, a] = busca(i); if (!a) return; const q = 20 - (Date.now() - (a.m || 0)) / 1000; if (a.cria) return avisar('Está jugando: espera a que crezca'); if (q > 0) return avisar('Ahora quiere estar tranquilo (' + Math.ceil(q) + ' s)'); a.m = Date.now(); a.c = Math.min(100, a.c + 8); sumar(2); son('bien'); const b = bichos.find(b => b.userData.a === a); if (b) { b.userData.s = 1.4; for (let i = 0; i < 7; i++) chispas.echar({ x: b.position.x + (Math.random() - .5) * .5, y: .9 + Math.random() * .2, z: b.position.z, vx: (Math.random() - .5) * .4, vy: .55 + Math.random() * .4, v: 1.5, s: .22, s1: .32, c: [1, .3, .42], k: 1 }); } guardar(); cabecera(); refrescar?.(); }
function soltar1(i) { const [, a] = busca(i); if (!a || a.c < 100) return; const e = ESP[a.e]; dialogo(`${img(a.e)}<h2>¿Devolver a ${e.n} al mar abierto?</h2><p>Ya confía en ti y está fuerte. El faro gana 1 luz y tú ${e.r * 6} conchas.</p><div class="bs"><button class="b" data-f="soltarSi" data-a="${i}">Decir adiós</button><button class="b s" data-f="nada">Todavía no</button></div>`); }
function soltarSi(i) {
  const [o, a] = busca(i); dialogo(''); if (!a) return; const n = nivel(); o.a.splice(o.a.indexOf(a), 1); S.luz++; S.libre[a.e] = (S.libre[a.e] || 0) + 1; sumar(ESP[a.e].r * 6); son('bien'); guardar(); pintarTodo();
  if (nivel() > n) { vista.d = Math.min(40, vista.d + 3.5); dialogo(`${img('faro')}<h2>¡Faro de nivel ${nivel()}!</h2><p>La luz llega más lejos: hay tierra nueva y se abre <b>${MARES[nivel() - 1].n}</b>.</p><button class="b" data-f="nada">¡Vamos!</button>`); }
  else if (!S.fin && Object.keys(S.libre).length === 10) { S.fin = true; guardar(); dialogo(`${img('faro')}<h2>¡El mar vuelve a brillar!</h2><p>Has devuelto a las diez especies. El archipiélago recordará tu faro. Puedes seguir jugando.</p><button class="b" data-f="nada">Seguir</button>`); } else avisar('¡Buen viaje, ' + ESP[a.e].n + '! +1 luz');
}
function alojar(k) { const sp = S.esp[k], o = sp && casas().find(o => o.t === ESP[sp].casa && o.a.length < CABEN); if (!sp) return; if (!o) { dialogo(''); return avisar('Hace falta sitio en: ' + CASAS[ESP[sp].casa].n); } S.esp.splice(k, 1); o.a.push({ i: S.id++, e: sp, c: 0 }); son('poner'); dialogo(''); guardar(); pintarTodo(); const [x, z] = xz(o.q, o.r); vista.x = x; vista.z = z; avanza('alojado'); }
function hojaAnimales() { hoja('Criaturas', (S.esp.length ? '<h3>Esperan en el embarcadero</h3>' + S.esp.map((e, k) => `<div class="fila">${img(e)}<div><b>${ESP[e].n}</b><small>Vive en: ${CASAS[ESP[e].casa].n}</small></div><button class="b" data-f="alojar" data-a="${k}">Alojar</button></div>`).join('') : '') + '<h3>En el refugio</h3>' + (casas().flatMap(o => o.a.map(a => ficha(o, a))).join('') || '<p>Aún no hay nadie. Sal con la barca.</p>'), hojaAnimales); }
function hojaAlbum() { hoja('Álbum · ' + Object.keys(S.visto).length + ' de 10', `<div class="rej">${Object.entries(ESP).map(([k, e]) => { const v = S.visto[k]; return `<div class="carta ${v ? '' : 'oculta'}">${img(k)}<b>${v ? e.n : '¿?'}</b><small>${v ? e.t : 'Vive en ' + MARES.find(m => m.sp.includes(k)).n}</small>${v ? `<small>Devueltos: ${S.libre[k] || 0}</small>` : ''}</div>`; }).join('')}</div>`); }
function hojaFaro() { const s = UMBRAL[nivel()]; hoja('Faro · nivel ' + nivel(), `<div class="fila">${img('faro')}<div><b>${s ? `Faltan ${s - S.luz} luces para el nivel ${nivel() + 1}` : 'Nivel máximo'}</b><small>Ganas una luz al soltar a una criatura con la confianza al 100 %. Cada nivel da tierra nueva y otro mar.</small></div></div>`); }
function hojaMares() { hoja('¿Adónde vamos?', MARES.map((m, i) => { const ok = i < nivel(); return `<div class="fila">${m.sp.map(e => `<span class="mini ${S.visto[e] ? '' : 'oculta'}">${img(e)}</span>`).join('')}<div><b>${m.n}</b><small>${ok ? m.sp.map(e => S.visto[e] ? ESP[e].n : '¿?').join(' y ') : 'Faro de nivel ' + (i + 1)}</small></div><button class="b" id="m-${i}" data-f="zarpar" data-a="${i}" ${ok ? '' : 'disabled'}>Zarpar</button></div>`; }).join('')); }
function ajustes() { dialogo(`<h2>Ajustes</h2><button class="b" data-f="sonido">Sonido: ${S.son ? 'sí' : 'no'}</button><div class="bs"><button class="b v" data-f="graficos">Gráficos: ${{ auto: 'automáticos', 0: 'ligeros', 1: 'altos', 2: 'máximos' }[modoG]}</button></div><p>Copia de la partida: guarda este código o pega uno tuyo.</p><textarea id="codigo" aria-label="Código de la partida"></textarea><div class="bs"><button class="b s" data-f="copiar">Copiar</button><button class="b s" data-f="cargar">Cargar código</button><button class="b s" data-f="borrar">Empezar de cero</button></div><button class="b v" data-f="nada">Volver</button>`); $('codigo').value = btoa(JSON.stringify(S)); }

// ---------- salida en barca ----------
let salida = null;
const LADO = 1.5, mar3 = new T.Group(); mar3.visible = false; sc.add(mar3);
const PF = 192, fondoS = new T.DataTexture(new Uint8Array(PF * PF), PF, PF, T.RedFormat); fondoS.magFilter = fondoS.minFilter = T.LinearFilter; const uLS = { value: 12 };
const sitio = p => { const m = salida.m; return [(p % m.w - (m.w - 1) / 2) * LADO, ((p / m.w | 0) - (m.h - 1) / 2) * LADO]; };
function montarMar() {
  const s = salida, m = s.m, r = A.azarS(m.min * 97 + m.animal + 5), rocas = []; mar3.clear(); chispas.limpiar(); mar3.visible = true; s.obj = { madera: {}, marcas: [] };
  const pon = (n, x, z, k, y = A.AGUA, a = r() * 6.3) => { const o = A.modelo(n); o.position.set(x, y, z); o.scale.setScalar(k); o.rotation.y = a; mar3.add(o); return o; };
  m.c.forEach((k, p) => { const [x, z] = sitio(p); if (k === 'R') { rocas.push([x, z, .62]); pon('escollo' + (r() * 3 | 0), x, z, 1.02 + r() * .22, A.AGUA - .14); } if (k === 'W') { const o = A.plano('remolino', LADO * 1.02); o.position.set(x, A.AGUA + .03, z); mar3.add(o); } if (k >= '0' && k <= '3') { const o = A.plano('corriente', LADO * .98); o.rotation.z = -k * Math.PI / 2; o.position.set(x, A.AGUA + .03, z); mar3.add(o); } if (k === 'M') s.obj.madera[p] = pon('troncos', x, z, .92, A.AGUA - .04, r() * 1 - .5); });
  const W = m.w * LADO / 2, H = m.h * LADO / 2; for (let i = 0; i < 26; i++) { const lado = i % 4, f = r() * 2 - 1, e = 1.4 + r() * 4.5, x = lado < 2 ? (lado ? 1 : -1) * (W + e) : f * (W + 3), z = lado < 2 ? f * (H + 3) : (lado === 2 ? -1 : 1) * (H + e); if (lado === 3 && Math.abs(x) < 2.2) continue; const k = .7 + r() * 1.3; if (rocas.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.5)) continue; rocas.push([x, z, k * .62]); pon('escollo' + (r() * 3 | 0), x, z, k, A.AGUA - .14); }
  const [px, pz] = sitio(m.puerto); for (const i of [0, 1, 2]) pon('muelle', px, pz + 1.05 + i * .95, 1, A.AGUA + .02, 0);
  const [ax, az] = sitio(m.animal); s.obj.balsa = pon('balsa', ax, az, 1.15, A.AGUA, .2); s.obj.bicho = pon(s.sp, ax, az, .72, A.AGUA + .12, 0); s.obj.aro = A.plano('aro', 2.1); s.obj.aro.position.set(ax, A.AGUA + .05, az); mar3.add(s.obj.aro); s.obj.sos = A.halo('#ffe28a', 2.6); s.obj.sos.position.set(ax, .5, az); mar3.add(s.obj.sos);
  s.obj.barca = new T.Group(); const b = A.modelo('barca'); b.scale.setScalar(.86); s.obj.casco = b; s.obj.capi = A.modelo('visita0'); s.obj.capi.scale.setScalar(.5); s.obj.capi.position.set(0, .2, -.42); s.obj.barca.add(b, s.obj.capi); mar3.add(s.obj.barca); [s.bx, s.bz] = sitio(s.pos); s.dir = Math.PI; for (let i = 0; i < 4; i++) { const k = A.plano('marca', LADO * .98); k.position.y = A.AGUA + .06; mar3.add(k); s.obj.marcas.push(k); }
  const L = uLS.value = Math.max(W, H) + 8, d = fondoS.image.data; for (let j = 0; j < PF; j++) for (let i = 0; i < PF; i++) { const x = ((i + .5) / PF * 2 - 1) * L, z = ((j + .5) / PF * 2 - 1) * L; let h = -1.75; for (const [a, b, k] of rocas) { const q = Math.hypot(x - a, z - b) / k; if (q < 2.2) h = Math.max(h, -.25 - Math.max(0, q - .6) * 1.05); } d[j * PF + i] = Math.max(0, Math.min(255, (h + 2.6) / 2.6 * 255)); } fondoS.needsUpdate = true;
  mar.u.uF.value = fondoS; mar.u.uL = mar.material.uniforms.uL = uLS; mar.u.uRej.value.set(-W, -H, W * 2, H * 2); encajar();
}
function encajar() { // coloca la cámara para que el tablero quepa entre la cabecera y el pie
  const s = salida, m = s.m, W = m.w * LADO / 2 + .15, H = m.h * LADO / 2 + .1, arr = 118, aba = 62, v = new T.Vector3(), an = 1.02; let d = 8, cz = 0, k; cam.up.set(0, 1, 0);
  for (let i = 0; i < 60; i++) { cam.position.set(0, Math.sin(an) * d, cz + Math.cos(an) * d); cam.lookAt(0, 0, cz); cam.updateMatrixWorld(); let x1 = 0, y0 = 9, y1 = -9; for (const [x, y, z] of [[-W, 1, -H], [W, 1, -H], [-W, 0, H + .9], [W, 0, H + .9]]) { v.set(x, y, z).project(cam); x1 = Math.max(x1, Math.abs(v.x)); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } const su = 1 - arr / innerHeight * 2, ba = -1 + aba / innerHeight * 2; k = Math.max(x1 / .99, (y1 - y0) / (su - ba)); const medio = (y0 + y1) / 2 - (su + ba) / 2; cz -= medio * d * .27; d *= 1 + (k - 1) * .6; } s.cam = [d, cz, an];
}
function desmontar() { mar3.clear(); mar3.visible = false; chispas.limpiar(); mar.u.uF.value = isla.fondo; mar.material.uniforms.uL = isla.uL; mar.u.uRej.value.set(0, 0, 0, 0); }
function cuadroSalida(dt, m) {
  const s = salida, o = s.obj; if (!o) return; const [tx, tz] = sitio(s.pos), dx = tx - s.bx, dz = tz - s.bz, d = Math.hypot(dx, dz), v = Math.min(d, dt * LADO / .17); if (d > .01) { s.bx += dx / d * v; s.bz += dz / d * v; s.dir = giro(s.dir, Math.atan2(dx, dz), Math.min(1, dt * 14)); if (Math.random() < dt * 60) for (const l of [-1, 1]) chispas.echar({ x: s.bx - Math.sin(s.dir) * .5 + Math.cos(s.dir) * l * .25, y: A.AGUA + .06, z: s.bz - Math.cos(s.dir) * .5 - Math.sin(s.dir) * l * .25, vx: Math.cos(s.dir) * l * .35, vz: -Math.sin(s.dir) * l * .35, v: 1.1, s: .22, s1: .75, c: [1, 1, 1], a: .5, k: 3 }); }
  o.barca.position.set(s.bx, A.AGUA - .06 + Math.sin(reloj * 2) * .04, s.bz); o.barca.rotation.set(Math.sin(reloj * 1.7) * .05 - (d > .01 ? .07 : 0), s.dir, Math.sin(reloj * 1.3) * .07); A.animar(o.capi, 'visita0', reloj, 0);
  const [ax, az] = sitio(s.m.animal), y = A.AGUA + Math.sin(reloj * 1.5 + 1) * .04; o.balsa.position.y = y; o.balsa.rotation.z = Math.sin(reloj * 1.2) * .05; o.aro.visible = o.sos.visible = !s.lleva; if (s.lleva) { if (o.bicho.parent !== o.barca) { o.barca.add(o.bicho); o.bicho.rotation.y = 0; o.bicho.scale.setScalar(.42); o.bicho.position.set(0, .24, .42); } } else { if (o.bicho.parent !== mar3) { mar3.add(o.bicho); o.bicho.scale.setScalar(.72); } o.bicho.position.set(ax, y + .13, az); o.bicho.rotation.y = giro(o.bicho.rotation.y, Math.atan2(s.bx - ax, s.bz - az), Math.min(1, dt * 3)); } A.animar(o.bicho, s.sp, reloj, 0, s.lleva ? .5 : .25 + Math.max(0, Math.sin(reloj * .9)) * .5);
  for (const [p, t] of Object.entries(o.madera)) { t.visible = !s.mad.includes(+p); t.position.y = A.AGUA - .05 + Math.sin(reloj * 1.6 + +p) * .035; t.rotation.z = Math.sin(reloj * 1.1 + +p) * .06; }
  const va = s.mov || s.fin ? [] : vecinas(); o.marcas.forEach((k, i) => { k.visible = va[i] >= 0; if (k.visible) { const [x, z] = sitio(va[i]); k.position.x = x; k.position.z = z; } });
  const [D, cz, an] = s.cam; cam.position.set(Math.sin(reloj * .25) * .12, Math.sin(an) * D, cz + Math.cos(an) * D); cam.lookAt(0, 0, cz); sombras(0, 0, 15, m); sc.fog.near = D + 14; sc.fog.far = D + 90;
}
const vecinas = () => { const s = salida, m = s.m; return DIR.map(([a, b]) => { const x = s.pos % m.w + a, y = (s.pos / m.w | 0) + b; return x >= 0 && y >= 0 && x < m.w && y < m.h && m.c[y * m.w + x] !== 'R' ? y * m.w + x : -1; }); };
function soltarMar(x, y) { const dx = x - inicio[0], dy = y - inicio[1]; if (Math.hypot(dx, dy) > 30) return remarDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)); const p = punto(x, y), m = salida.m; if (!p) return; const i = Math.floor(p.x / LADO + m.w / 2), j = Math.floor(p.z / LADO + m.h / 2), [q, r] = [i - salida.pos % m.w, j - (salida.pos / m.w | 0)]; if (!q && !r) return; remarDir(Math.abs(q) > Math.abs(r) ? (q > 0 ? 1 : 3) : (r > 0 ? 2 : 0)); }
function zarpar(i) { if (S.esp.length >= 3) return avisar('El embarcadero está lleno: aloja a alguien antes'); cerrar(); const M = MARES[i], nuevas = M.sp.filter(e => !S.visto[e]), sp = S.resc === 0 ? 'farolin' : nuevas.length ? nuevas[0] : azar(M.sp); empezarSalida(i, crearMapa(+i), sp); avanza('zarpa'); }
function empezarSalida(i, m, sp) { salida = { i, m, sp, pos: m.puerto, ac: m.aceite, lleva: false, mad: [], atras: [] }; $('juego').hidden = true; pintarSalida(true); }
function pintarSalida(entera) {
  const s = salida; if (entera) { montarMar(); $('mar').innerHTML = `<div id="salida"><header><h2 id="meta"></h2><button class="x" data-f="deshacer" aria-label="Deshacer">${ic('atras')}</button><button class="x" data-f="rendirse" aria-label="Volver a casa">${ic('x')}</button></header><div id="aceite"></div><p>Toca una casilla marcada o desliza el dedo. Cada paso gasta 1 de aceite; el remolino, 2 más. Las flechas arrastran.</p></div>`; }
  $('meta').textContent = s.lleva ? '¡A bordo! Vuelve al muelle' : 'Llega hasta ' + (S.visto[s.sp] ? ESP[s.sp].n : 'la criatura'); $('aceite').innerHTML = `${ic('aceite')}<div class="barra"><i style="width:${Math.max(0, s.ac) / s.m.aceite * 100}%"></i></div>${Math.max(0, s.ac)}`;
}
async function remarDir(d) {
  const s = salida; if (!s || s.mov || s.fin) return; const r = mover(s.m, s.pos, d); if (!r) return son('mal');
  s.atras.push([s.pos, s.ac, s.lleva, [...s.mad]]); s.mov = true; s.ac -= r.cost; son('agua'); let casa = false;
  for (const p of r.path) { s.pos = p; if (p === s.m.animal && !s.lleva) { s.lleva = true; son('bien'); } if (s.m.c[p] === 'M' && !s.mad.includes(p)) { s.mad.push(p); son('concha'); } if (s.lleva && p === s.m.puerto) casa = true; pintarSalida(); await new Promise(f => setTimeout(f, 170)); if (salida !== s) return; if (casa) break; }
  s.mov = false; if (casa && s.ac >= 0) ganar(); else if (s.ac <= 0) { s.fin = true; son('mal'); dialogo(`<h2>Se acabó el aceite</h2><p>La marea te trae de vuelta, sano y salvo. La criatura te espera.</p><div class="bs"><button class="b" data-f="repetir">Repetir este mapa</button><button class="b s" data-f="otro">Otro mapa</button><button class="b s" data-f="rendirse">Al refugio</button></div>`); }
}
function ganar() {
  const s = salida, sp = s.sp, e = ESP[sp], nueva = !S.visto[sp], mad = 3 + s.i + s.mad.length * 2, con = 15 + s.i * 12 + Math.max(0, s.ac) * 2; s.fin = true; S.visto[sp] = 1; S.esp.push(sp); S.resc++; sumar(con, mad); guardar(); son('bien');
  const hay = casas().some(o => o.t === e.casa && o.a.length < CABEN); acabar(); dialogo(`${img(sp)}<h2>${nueva ? '¡Nueva especie: ' + e.n + '!' : '¡' + e.n + ' a salvo!'}</h2><p>${e.t}</p><span class="precio">${ic('concha')}+${con}${ic('madera')}+${mad}</span>${hay ? `<button class="b" id="llevar" data-f="alojar" data-a="${S.esp.length - 1}">Llevar a su casa</button>` : `<p>Necesita: <b>${CASAS[e.casa].n}</b>. Te espera en el embarcadero.</p>`}<button class="b s" data-f="nada">Más tarde</button>`); avanza('salvado');
}
function acabar() { salida = null; desmontar(); $('mar').innerHTML = ''; $('juego').hidden = false; dialogo(''); pintarTodo(); }
addEventListener('keydown', e => { const d = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key); if (salida && d >= 0) { e.preventDefault(); remarDir(d); } if (e.key === 'Escape' && !salida && S.tut > 9) { cerrar(); dialogo(''); if (colocando) nocolocar(); } });

// ---------- tutorial: todo oscuro menos lo que hay que tocar ----------
const TUT = [['b-construir', 'Bienvenido al faro. Lo primero, una casa: toca Construir.'], ['k-duna', 'Elige la duna: es la casa del Farolín.'], ['casilla', 'Toca esta casilla para ponerla.'], ['b-mares', '¡Perfecto! Ahora sal a rescatar: toca Barca.'], ['m-0', 'Zarpa hacia los Bajíos Tibios.'], null, ['llevar', '¡Lo lograste! Llévalo a su casa.']];
function avanza(k) { if (S.tut > 9) return; const q = { puesto: 3, zarpa: 5, salvado: 6 }[k]; if (q) S.tut = q; if (k === 'alojado') { S.tut = 10; guardar(); dialogo(`${img('farolin')}<h2>Ya tiene hogar</h2><p>Le gustan la <b>palmera</b> y la <b>hoguera</b> pegadas a su casa. Cuanto más feliz, más conchas y antes confiará en ti. Al 100 % de confianza podrás soltarlo y encender más el faro.</p><button class="b" data-f="nada">¡Entendido!</button>`); } pintarTuto(); }
let zona = null;
function pintarTuto() {
  const p = empezado && TUT[S.tut]; zona = null; if (!p) return $('tuto').innerHTML = '';
  let r; if (p[0] === 'casilla') { const c = casillas.find(c => c.q === 0 && c.r === 1), [x, y] = pantalla(c.x, 0, c.z); r = { left: x - 38, top: y - 32, width: 76, height: 64 }; } else { const e = $(p[0]); if (!e) return $('tuto').innerHTML = ''; e.scrollIntoView({ block: 'nearest' }); r = e.getBoundingClientRect(); }
  zona = r; const abajo = r.top + r.height / 2 > innerHeight / 2;
  $('tuto').innerHTML = `<div id="foco" style="left:${r.left - 5}px;top:${r.top - 5}px;width:${r.width + 10}px;height:${r.height + 10}px"></div><div id="guia" style="${abajo ? `bottom:${innerHeight - r.top + 22}px` : `top:${r.top + r.height + 22}px`}">${p[1]}<button data-f="saltar">Saltar tutorial</button></div>`;
}
for (const t of ['pointerdown', 'pointerup', 'click']) addEventListener(t, e => { if (!zona || e.target.closest?.('#guia') || e.type === 'click' && !e.detail) return; const x = e.clientX - zona.left, y = e.clientY - zona.top; if (x < 0 || y < 0 || x > zona.width || y > zona.height) { e.stopPropagation(); e.preventDefault(); } }, true);

// ---------- botones ----------
const F = {
  construir: hojaConstruir, mares: hojaMares, animales: hojaAnimales, album: hojaAlbum, ajustes, cerrar, elegir, nocolocar, mimar, soltar: soltar1, soltarSi, alojar: a => alojar(+a), zarpar: a => zarpar(+a), nada: () => dialogo(''),
  moverObra: i => empezarPoner({ o: S.ob.find(o => o.i == i) }), quitar: i => { const k = S.ob.findIndex(o => o.i == i); if (k < 0) return; if (S.ob[k].p) recoger(S.ob[k]); S.con += COSA[S.ob[k].t].c >> 1; S.ob.splice(k, 1); cerrar(); guardar(); pintarTodo(); },
  deshacer: () => { const s = salida; if (!s || s.mov || s.fin || !s.atras.length) return; [s.pos, s.ac, s.lleva, s.mad] = s.atras.pop(); pintarSalida(); }, rendirse: () => { if (S.tut === 5) return avisar('Primero rescata al Farolín: puedes deshacer o repetir'); acabar(); },
  repetir: () => { dialogo(''); empezarSalida(salida.i, salida.m, salida.sp); }, otro: () => { dialogo(''); empezarSalida(salida.i, crearMapa(salida.i), salida.sp); },
  graficos: () => { modoG = { auto: '2', 2: '1', 1: '0', 0: 'auto' }[modoG]; try { localStorage.setItem('faro_graficos', modoG); } catch { } escala = 1; subio = false; calidad(modoG === 'auto' ? (DEDO ? 1 : 2) : +modoG); ajustes(); },
  sonido: () => { S.son = !S.son; guardar(); ajustes(); }, copiar: () => { $('codigo').select(); navigator.clipboard?.writeText($('codigo').value).then(() => avisar('Código copiado'), () => avisar('Mantén pulsado el código para copiarlo')); },
  cargar: () => { let n = null; try { n = leer(atob($('codigo').value.trim())); } catch { } if (!n) return avisar('Ese código no vale'); n.ep = Math.max(S.ep, n.ep) + 1; S = n; alDia(); guardar(); dialogo(''); cerrar(); pintarTodo(); avisar('Partida cargada'); },
  borrar: () => dialogo('<h2>¿Empezar de cero?</h2><p>Se pierde todo lo conseguido.</p><div class="bs"><button class="b" data-f="borrarSi">Sí, borrar</button><button class="b s" data-f="nada">No</button></div>'), borrarSi: () => { S = nueva(S.ep + 1); gente.clear(); guardar(); dialogo(''); cerrar(); vista.x = vista.z = 0; vista.d = LEJOS; mundo(); pintarTodo(); pintarTuto(); },
  saltar: () => { S.tut = 10; guardar(); pintarTuto(); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; if (b.dataset.f !== 'remar') son('toque'); F[b.dataset.f](b.dataset.a); if (S.tut < 2 && $('hoja').innerHTML) S.tut = 1; if (b.dataset.f === 'elegir' && colocando && S.tut < 3) S.tut = 2; if (b.dataset.f === 'mares' && S.tut === 3) S.tut = 4; if (b.dataset.f === 'cerrar' && S.tut < 3) S.tut = 0; requestAnimationFrame(pintarTuto); });
$('encargo').addEventListener('click', () => { const e = ENC[S.enc]; if (!e) return; if (e[1]() < e[2]) return avisar('Recompensa: ' + e[3] + ' conchas'); S.enc++; sumar(e[3]); son('bien'); guardar(); cabecera(); });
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
if (new URLSearchParams(location.search).has('prueba')) window.__j = { get S() { return S; }, set S(v) { S = v; }, get salida() { return salida; }, paso, pintarTodo, F, vista, reloj: v => reloj = v, vecina: () => { const [x, z] = sitio(vecinas().find(v => v >= 0)); return pantalla(x, A.AGUA, z); }, casillas: () => casillas, pantalla, guardar };
