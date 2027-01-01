import * as T from './three.module.min.js';
import { modelo, fotos } from './modelos.js';
import { MARES, DIR, mover, crearMapa } from './mar.js';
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
const r3 = new T.WebGLRenderer({ canvas: $('c'), antialias: true, alpha: true, powerPreference: 'low-power' });
const FOTO = fotos(r3, [...Object.keys(ESP), ...Object.keys(COSA), 'faro']);
const sc = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 1, 120), sol = new T.DirectionalLight('#fff', 2), cielo = new T.HemisphereLight('#fff', '#8a7a6a', 2);
sc.add(sol, cielo); sol.position.set(6, 12, 7); sc.fog = new T.Fog('#1b8a92', 30, 70); sc.background = new T.Color('#1b8a92');
const LEJOS = innerWidth < innerHeight ? 23 : 17, vista = { x: 0, z: 0, d: LEJOS }, TAM = 1.25, xz = (q, r) => [Math.sqrt(3) * (q + r / 2) * TAM, 1.5 * r * TAM];
function talla() { r3.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r3.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
addEventListener('resize', () => { talla(); if (salida) pintarSalida(); pintarTuto(); }); talla();
const tierra = new T.InstancedMesh(new T.CylinderGeometry(TAM * .97, TAM * .8, .7, 6), new T.MeshLambertMaterial({ flatShading: true }), 130); tierra.frustumCulled = false; sc.add(tierra);
const espuma = new T.InstancedMesh(new T.CylinderGeometry(TAM * 1.17, TAM * 1.17, .04, 6), new T.MeshBasicMaterial({ color: '#8fdcd8' }), 130); espuma.frustumCulled = false; sc.add(espuma);
const faro = modelo('faro'); faro.scale.setScalar(.95); sc.add(faro);
const haz = new T.Group(); for (const s of [0, Math.PI]) { const g = new T.ConeGeometry(.8, 9, 12, 1, true); g.rotateZ(Math.PI / 2); g.translate(-4.5, 0, 0); g.scale(-1, 1, 1); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: .13, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); m.rotation.y = s; haz.add(m); } haz.position.y = 2.85; sc.add(haz);
const objs = new T.Group(), gente = new T.Group(), marca = new T.Mesh(new T.RingGeometry(.85, 1.08, 6), new T.MeshBasicMaterial({ color: '#ffd75e' })); marca.rotation.x = -Math.PI / 2; marca.visible = false; sc.add(objs, gente, marca);
const conchaTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#fff6ea'; x.beginPath(); x.arc(48, 48, 44, 0, 7); x.fill(); x.fillStyle = '#ff8e72'; x.beginPath(); x.moveTo(48, 78); x.arc(48, 46, 30, Math.PI * .9, Math.PI * 2.1); x.fill(); x.strokeStyle = '#fff6ea'; x.lineWidth = 4; for (const k of [-18, -6, 6, 18]) { x.beginPath(); x.moveTo(48, 76); x.lineTo(48 + k * 1.3, 22 + Math.abs(k) * .5); x.stroke(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
let bichos = [], globos = [], casillas = [], mundoSucio = true, colocando = null;
function mundo() {
  mundoSucio = false; casillas = []; const R = radio(), m = new T.Matrix4(), c = new T.Color(); let n = 0;
  for (let q = -R; q <= R; q++) for (let r = -R; r <= R; r++) if (dist(q, r) <= R) {
    const [x, z] = xz(q, r), libre = (q || r) && !en(q, r); casillas.push({ q, r, x, z, libre });
    tierra.setMatrixAt(n, m.makeTranslation(x, -.35, z)); tierra.setColorAt(n, c.set(colocando && libre ? '#fff3b8' : dist(q, r) === R ? ((q - r) % 2 ? '#ecd49a' : '#f2dcaa') : ['#9ccb6b', '#a8d376', '#92c164'][((q - r) % 3 + 3) % 3])); espuma.setMatrixAt(n++, m.makeTranslation(x, -.6, z));
  }
  tierra.count = espuma.count = n; tierra.instanceMatrix.needsUpdate = espuma.instanceMatrix.needsUpdate = tierra.instanceColor.needsUpdate = true;
  objs.clear(); bichos = []; globos = [];
  for (const o of S.ob) {
    const [x, z] = xz(o.q, o.r), g = modelo(o.t); g.position.set(x, 0, z); objs.add(g); if (!CASAS[o.t]) { g.rotation.y = (o.q * 7 + o.r * 3) % 6 * .5; g.scale.setScalar(.95); continue; }
    o.a.forEach((a, i) => { const b = modelo(a.e), k = [[-.42, .1], [.42, .15], [0, .6]][i]; b.position.set(x + k[0], .16, z + k[1]); b.scale.setScalar(a.cria ? .25 : .43); b.userData = { a, x: x + k[0], z: z + k[1], f: a.i * 1.7, s: 0 }; objs.add(b); bichos.push(b); });
    const s = new T.Sprite(new T.SpriteMaterial({ map: conchaTex, depthTest: false })); s.scale.setScalar(.85); s.position.set(x, 1.75, z); s.userData = { o, x, z }; s.visible = false; objs.add(s); globos.push(s);
  }
  while (gente.children.length < Math.min(8, casas().filter(o => o.a.length).length * 2)) { const v = modelo('visita'); v.scale.setScalar(.75); v.userData = { q: 0, r: 1, k: 1 }; const [x, z] = xz(0, 1); v.position.set(x, 0, z); gente.add(v); }
}
const DIA = [['#1b8a92', '#ffffff', 2.2, 2], ['#e58a62', '#ffc890', 1.8, 1.5], ['#16355c', '#9fb4ff', .9, 1.1], ['#1b8a92', '#ffffff', 2.2, 2]].map(([a, b, c, d]) => [new T.Color(a), new T.Color(b), c, d]);
let reloj = 0, ult = performance.now(), acum = 0;
function cuadro(t) {
  requestAnimationFrame(cuadro); const dt = Math.min(.1, (t - ult) / 1000); ult = t; if (salida || document.hidden) return; reloj += dt;
  if (empezado) { acum += dt; if (acum >= 1) { paso(acum); acum = 0; cabecera(); if (!(reloj % 5 | 0)) guardar(); } }
  if (mundoSucio) mundo();
  const f = reloj / 240 % 1, [i, k] = f < .45 ? [0, 0] : f < .55 ? [0, (f - .45) * 10] : f < .65 ? [1, (f - .55) * 10] : f < .9 ? [2, 0] : [2, (f - .9) * 10], A = DIA[i], B = DIA[i + 1];
  sc.background.lerpColors(A[0], B[0], k); sc.fog.color.copy(sc.background); sol.color.lerpColors(A[1], B[1], k); sol.intensity = A[2] + (B[2] - A[2]) * k; cielo.intensity = A[3] + (B[3] - A[3]) * k;
  haz.visible = f > .5 || !empezado; haz.rotation.y = reloj * .5;
  for (const b of bichos) { const u = b.userData, w = reloj * 1.3 + u.f, salto = Math.max(0, Math.sin(w * 2)) * (Math.sin(w * .37) > .5 ? .14 : .02); u.s = Math.max(0, u.s - dt); b.position.y = .16 + salto + (u.s ? Math.abs(Math.sin(u.s * 12)) * .3 : 0); b.rotation.y = Math.sin(w * .3) * .9; if (b.scale.x < .4 && !u.a.cria) mundoSucio = true; }
  for (const s of globos) { s.visible = s.userData.o.p >= 8 && !colocando; s.position.y = 1.75 + Math.sin(reloj * 3 + s.userData.x) * .08; }
  for (const v of gente.children) { const u = v.userData, [x, z] = xz(u.q, u.r), dx = x - v.position.x, dz = z - v.position.z, d = Math.hypot(dx, dz); if (d < .08) { const op = HEX.map(([a, b]) => [u.q + a, u.r + b]).filter(([q, r]) => (q || r) && dist(q, r) <= radio() && !en(q, r)); if (op.length) [u.q, u.r] = azar(op); } else { v.position.x += dx / d * dt * .7; v.position.z += dz / d * dt * .7; v.position.y = Math.abs(Math.sin(reloj * 7 + u.q)) * .06; v.rotation.y = Math.atan2(dx, dz); } }
  cam.position.set(vista.x, vista.d * .82, vista.z + vista.d * .72); cam.lookAt(vista.x, .3, vista.z); r3.render(sc, cam);
}
// dedo y ratón
const dedos = new Map(); let movido = 0, pinza = 0; const ray = new T.Raycaster(), suelo = new T.Plane(new T.Vector3(0, 1, 0), 0);
const punto = (x, y) => { ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); return ray.ray.intersectPlane(suelo, new T.Vector3()); };
const acotar = () => { const R = radio() * 2.2; vista.x = lim(vista.x, -R, R); vista.z = lim(vista.z, -R, R); vista.d = lim(vista.d, 9, 34); };
const lienzo = $('c');
lienzo.addEventListener('pointerdown', e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); try { lienzo.setPointerCapture(e.pointerId); } catch { } if (dedos.size === 1) movido = 0; pinza = 0; });
lienzo.addEventListener('pointermove', e => {
  const a = dedos.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]); movido += Math.abs(dx) + Math.abs(dy);
  if (dedos.size === 2) { const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pinza) vista.d *= pinza / d; pinza = d; movido = 99; } else if (movido > 8 && S.tut > 9) { const k = vista.d * .0011 * 800 / innerHeight; vista.x -= dx * k * .85; vista.z -= dy * k * 1.1; } acotar();
});
const soltar = e => { const t = dedos.delete(e.pointerId); if (t && e.type === 'pointerup' && movido <= 8 && !dedos.size && empezado) tocar(e.clientX, e.clientY); };
lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar);
lienzo.addEventListener('wheel', e => { vista.d *= 1 + e.deltaY * .001; acotar(); e.preventDefault(); }, { passive: false });
const pantalla = (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
function tocar(px, py) {
  if (!colocando) for (const s of globos) if (s.visible) { const [x, y] = pantalla(s.position.x, s.position.y, s.position.z); if (Math.hypot(x - px, y - py) < 30) return recoger(s.userData.o); }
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
const ic = n => `<svg viewBox="0 0 32 32" aria-hidden="true">${V[n]}</svg>`, precio = c => `<span class="precio">${ic('concha')}${c.c}${c.m ? ic('madera') + c.m : ''}</span>`, img = n => `<img src="${FOTO[n]}" alt="">`;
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
  if (o) { o.q = c.q; o.r = c.r; } else { const p = COSA[k]; if (!puede(p)) return nocolocar(); S.con -= p.c; S.mad -= p.m; S.ob.push({ i: S.id++, t: k, q: c.q, r: c.r, ...(CASAS[k] ? { a: [], p: 0 } : {}) }); S.total++; }
  son('poner'); nocolocar(); guardar(); pintarTodo(); avanza('puesto');
}
function recoger(o) { const n = Math.floor(o.p); if (!n) return; o.p -= n; sumar(n); S.recog += n; son('concha'); avisar('+' + n + ' conchas'); guardar(); cabecera(); }
const ficha = (o, a) => { const e = ESP[a.e], f = feliz(o, a), lista = a.c >= 100; return `<div class="fila">${img(a.e)}<div><b>${e.n}${a.cria ? ' (cría)' : ''}</b><small>Felicidad ${f} % · ${a.cria ? 'crece en ' + Math.ceil(a.cria / 60) + ' min' : 'confianza ' + Math.floor(a.c) + ' %'}</small><div class="barra"><i style="width:${a.c}%"></i></div></div><button class="b ${lista ? 'v' : ''}" data-f="${lista ? 'soltar' : 'mimar'}" data-a="${a.i}">${lista ? 'Soltar' : 'Mimar'}</button></div>`; };
function hojaObra(o) {
  if (!S.ob.includes(o)) return cerrar(); const c = COSA[o.t], v = vec(o).map(x => x.t), g = [...new Set((o.a || []).flatMap(a => ESP[a.e].g))];
  hoja(c.n, (o.a ? (o.a.map(a => ficha(o, a)).join('') || '<p>Vacía. Trae a una criatura con la barca.</p>') + (g.length ? `<h3>Les gusta tener al lado</h3><div class="bs">${g.map(k => `<span class="gusto ${v.includes(k) ? 'si' : ''}">${img(k)}${ADOR[k].n}${v.includes(k) ? ': puesto' : ''}</span>`).join('')}</div>` : '') + (o.a.length ? `<p>Dos adultos de la misma especie, felices al 70 % o más, pueden tener una cría si queda sitio (caben ${CABEN}).</p>` : '') : `<p>Da alegría a las casas que tiene pegadas.</p>`) + `<div class="bs"><button class="b s" data-f="moverObra" data-a="${o.i}">Mover</button>${o.a?.length ? '' : `<button class="b s" data-f="quitar" data-a="${o.i}">Quitar (+${c.c >> 1})</button>`}</div>`, () => hojaObra(o));
}
const busca = i => { for (const o of casas()) { const a = o.a.find(a => a.i == i); if (a) return [o, a]; } return []; };
function mimar(i) { const [, a] = busca(i); if (!a) return; const q = 20 - (Date.now() - (a.m || 0)) / 1000; if (a.cria) return avisar('Está jugando: espera a que crezca'); if (q > 0) return avisar('Ahora quiere estar tranquilo (' + Math.ceil(q) + ' s)'); a.m = Date.now(); a.c = Math.min(100, a.c + 8); sumar(2); son('bien'); const b = bichos.find(b => b.userData.a === a); if (b) b.userData.s = 1; guardar(); cabecera(); refrescar?.(); }
function soltar1(i) { const [, a] = busca(i); if (!a || a.c < 100) return; const e = ESP[a.e]; dialogo(`${img(a.e)}<h2>¿Devolver a ${e.n} al mar abierto?</h2><p>Ya confía en ti y está fuerte. El faro gana 1 luz y tú ${e.r * 6} conchas.</p><div class="bs"><button class="b" data-f="soltarSi" data-a="${i}">Decir adiós</button><button class="b s" data-f="nada">Todavía no</button></div>`); }
function soltarSi(i) {
  const [o, a] = busca(i); dialogo(''); if (!a) return; const n = nivel(); o.a.splice(o.a.indexOf(a), 1); S.luz++; S.libre[a.e] = (S.libre[a.e] || 0) + 1; sumar(ESP[a.e].r * 6); son('bien'); guardar(); pintarTodo();
  if (nivel() > n) { vista.d = Math.min(34, vista.d + 3); dialogo(`${img('faro')}<h2>¡Faro de nivel ${nivel()}!</h2><p>La luz llega más lejos: hay tierra nueva y se abre <b>${MARES[nivel() - 1].n}</b>.</p><button class="b" data-f="nada">¡Vamos!</button>`); }
  else if (!S.fin && Object.keys(S.libre).length === 10) { S.fin = true; guardar(); dialogo(`${img('faro')}<h2>¡El mar vuelve a brillar!</h2><p>Has devuelto a las diez especies. El archipiélago recordará tu faro. Puedes seguir jugando.</p><button class="b" data-f="nada">Seguir</button>`); } else avisar('¡Buen viaje, ' + ESP[a.e].n + '! +1 luz');
}
function alojar(k) { const sp = S.esp[k], o = sp && casas().find(o => o.t === ESP[sp].casa && o.a.length < CABEN); if (!sp) return; if (!o) { dialogo(''); return avisar('Hace falta sitio en: ' + CASAS[ESP[sp].casa].n); } S.esp.splice(k, 1); o.a.push({ i: S.id++, e: sp, c: 0 }); son('poner'); dialogo(''); guardar(); pintarTodo(); const [x, z] = xz(o.q, o.r); vista.x = x; vista.z = z; avanza('alojado'); }
function hojaAnimales() { hoja('Criaturas', (S.esp.length ? '<h3>Esperan en el embarcadero</h3>' + S.esp.map((e, k) => `<div class="fila">${img(e)}<div><b>${ESP[e].n}</b><small>Vive en: ${CASAS[ESP[e].casa].n}</small></div><button class="b" data-f="alojar" data-a="${k}">Alojar</button></div>`).join('') : '') + '<h3>En el refugio</h3>' + (casas().flatMap(o => o.a.map(a => ficha(o, a))).join('') || '<p>Aún no hay nadie. Sal con la barca.</p>'), hojaAnimales); }
function hojaAlbum() { hoja('Álbum · ' + Object.keys(S.visto).length + ' de 10', `<div class="rej">${Object.entries(ESP).map(([k, e]) => { const v = S.visto[k]; return `<div class="carta ${v ? '' : 'oculta'}">${img(k)}<b>${v ? e.n : '¿?'}</b><small>${v ? e.t : 'Vive en ' + MARES.find(m => m.sp.includes(k)).n}</small>${v ? `<small>Devueltos: ${S.libre[k] || 0}</small>` : ''}</div>`; }).join('')}</div>`); }
function hojaFaro() { const s = UMBRAL[nivel()]; hoja('Faro · nivel ' + nivel(), `<div class="fila">${img('faro')}<div><b>${s ? `Faltan ${s - S.luz} luces para el nivel ${nivel() + 1}` : 'Nivel máximo'}</b><small>Ganas una luz al soltar a una criatura con la confianza al 100 %. Cada nivel da tierra nueva y otro mar.</small></div></div>`); }
function hojaMares() { hoja('¿Adónde vamos?', MARES.map((m, i) => { const ok = i < nivel(); return `<div class="fila">${m.sp.map(e => `<img src="${FOTO[e]}" alt="" style="width:52px;height:52px;${S.visto[e] ? '' : 'filter:brightness(0);opacity:.3'}">`).join('')}<div><b>${m.n}</b><small>${ok ? m.sp.map(e => S.visto[e] ? ESP[e].n : '¿?').join(' y ') : 'Faro de nivel ' + (i + 1)}</small></div><button class="b" id="m-${i}" data-f="zarpar" data-a="${i}" ${ok ? '' : 'disabled'}>Zarpar</button></div>`; }).join('')); }
function ajustes() { dialogo(`<h2>Ajustes</h2><button class="b" data-f="sonido">Sonido: ${S.son ? 'sí' : 'no'}</button><p>Copia de la partida: guarda este código o pega uno tuyo.</p><textarea id="codigo" aria-label="Código de la partida"></textarea><div class="bs"><button class="b s" data-f="copiar">Copiar</button><button class="b s" data-f="cargar">Cargar código</button><button class="b s" data-f="borrar">Empezar de cero</button></div><button class="b v" data-f="nada">Volver</button>`); $('codigo').value = btoa(JSON.stringify(S)); }

// ---------- salida en barca ----------
let salida = null;
const DIB = { R: '<path d="M4 25 9 11l7-5 8 6 4 13z" fill="#7d8894"/><path d="m9 11 7-5 2 9-6 3z" fill="#a9b3bd"/>', W: '<g fill="none" stroke="#bff0ee" stroke-width="2.6" stroke-linecap="round"><path d="M27 16a11 11 0 1 0-11 11"/><path d="M22 16a6 6 0 1 0-6 6"/><circle cx="16" cy="16" r="1.5"/></g>', M: V.madera };
const flecha = d => `<g transform="rotate(${d * 90} 16 16)" fill="none" stroke="#9be7e2" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="m8 15 8-8 8 8M8 25l8-8 8 8"/></g>`;
function zarpar(i) { if (S.esp.length >= 3) return avisar('El embarcadero está lleno: aloja a alguien antes'); cerrar(); const M = MARES[i], nuevas = M.sp.filter(e => !S.visto[e]), sp = S.resc === 0 ? 'farolin' : nuevas.length ? nuevas[0] : azar(M.sp); empezarSalida(i, crearMapa(+i), sp); avanza('zarpa'); }
function empezarSalida(i, m, sp) { salida = { i, m, sp, pos: m.puerto, ac: m.aceite, lleva: false, mad: [], atras: [] }; $('juego').hidden = true; pintarSalida(true); }
function pintarSalida(entera) {
  const s = salida, m = s.m;
  if (entera || !$('tab')) $('mar').innerHTML = `<div id="salida"><header><h2 id="meta"></h2><button class="x" data-f="deshacer" aria-label="Deshacer">${ic('atras')}</button><button class="x" data-f="rendirse" aria-label="Volver a casa">${ic('x')}</button></header><div id="aceite"></div><div id="caja"><div id="tab"></div></div><p>Cada paso gasta 1 de aceite; el remolino, 2 más. Las flechas te arrastran.</p></div>`;
  const b = $('caja').getBoundingClientRect(), l = Math.floor(Math.min((b.width - 14) / m.w, (b.height - 14) / m.h, 82)), t = $('tab'), xy = p => `translate(${p % m.w * l}px,${(p / m.w | 0) * l}px)`;
  t.style.cssText = `--l:${l}px;width:${l * m.w}px;height:${l * m.h}px`; const va = [0, 1, 2, 3].map(d => { const x = s.pos % m.w + DIR[d][0], y = (s.pos / m.w | 0) + DIR[d][1]; return x >= 0 && y >= 0 && x < m.w && y < m.h && m.c[y * m.w + x] !== 'R' ? y * m.w + x : -1; });
  if (!t.children.length) t.innerHTML = m.c.map((k, p) => `<button data-f="remar" data-a="${p}" style="transform:${xy(p)}"></button>`).join('') + `<div id="nau">${img(s.sp)}</div><div id="barca"><svg viewBox="0 0 32 32">${V.barca}</svg></div>`;
  m.c.forEach((k, p) => { const e = t.children[p]; e.style.transform = xy(p); e.className = va.includes(p) ? 'ok' : ''; const d = p === m.puerto ? V.luz : k === 'M' && s.mad.includes(p) ? '' : k >= '0' && k <= '3' ? flecha(+k) : DIB[k] || ''; if (e._d !== d) { e._d = d; e.innerHTML = d ? `<svg viewBox="-2 -2 36 36">${d}</svg>` : ''; } });
  $('barca').style.transform = xy(s.pos); $('nau').style.transform = s.lleva ? xy(s.pos) + ` translate(${l * .28}px,${-l * .28}px) scale(.6)` : xy(m.animal); $('nau').style.zIndex = s.lleva ? 3 : 1;
  $('meta').textContent = s.lleva ? '¡A bordo! Vuelve al faro' : 'Llega hasta ' + (S.visto[s.sp] ? ESP[s.sp].n : 'la criatura'); $('aceite').innerHTML = `${ic('aceite')}<div class="barra"><i style="width:${Math.max(0, s.ac) / m.aceite * 100}%"></i></div>${Math.max(0, s.ac)}`;
}
async function remar(p) {
  const s = salida; if (!s || s.mov || s.fin) return; const m = s.m, d = DIR.findIndex(([a, b]) => s.pos % m.w + a === p % m.w && (s.pos / m.w | 0) + b === (p / m.w | 0)); if (d < 0) return; remarDir(d);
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
function acabar() { salida = null; $('mar').innerHTML = ''; $('juego').hidden = false; dialogo(''); pintarTodo(); }
addEventListener('keydown', e => { const d = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key); if (salida && d >= 0) { e.preventDefault(); remarDir(d); } if (e.key === 'Escape' && !salida && S.tut > 9) { cerrar(); dialogo(''); if (colocando) nocolocar(); } });
let roce; $('mar').addEventListener('pointerdown', e => roce = [e.clientX, e.clientY]); $('mar').addEventListener('pointerup', e => { if (!roce) return; const x = e.clientX - roce[0], y = e.clientY - roce[1]; roce = null; if (Math.hypot(x, y) > 30) remarDir(Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : (y > 0 ? 2 : 0)); });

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
  construir: hojaConstruir, mares: hojaMares, animales: hojaAnimales, album: hojaAlbum, ajustes, cerrar, elegir, nocolocar, mimar, soltar: soltar1, soltarSi, alojar: a => alojar(+a), zarpar: a => zarpar(+a), remar: a => remar(+a), nada: () => dialogo(''),
  moverObra: i => empezarPoner({ o: S.ob.find(o => o.i == i) }), quitar: i => { const k = S.ob.findIndex(o => o.i == i); if (k < 0) return; if (S.ob[k].p) recoger(S.ob[k]); S.con += COSA[S.ob[k].t].c >> 1; S.ob.splice(k, 1); cerrar(); guardar(); pintarTodo(); },
  deshacer: () => { const s = salida; if (!s || s.mov || s.fin || !s.atras.length) return; [s.pos, s.ac, s.lleva, s.mad] = s.atras.pop(); pintarSalida(); }, rendirse: () => { if (S.tut === 5) return avisar('Primero rescata al Farolín: puedes deshacer o repetir'); acabar(); },
  repetir: () => { dialogo(''); empezarSalida(salida.i, salida.m, salida.sp); }, otro: () => { dialogo(''); empezarSalida(salida.i, crearMapa(salida.i), salida.sp); },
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
requestAnimationFrame(cuadro);
Promise.race([cargaNube, new Promise(f => setTimeout(f, 5000))]).then(() => { $('jugar').textContent = 'Jugar'; });
if (new URLSearchParams(location.search).has('prueba')) window.__j = { get S() { return S; }, set S(v) { S = v; }, get salida() { return salida; }, paso, pintarTodo, F, vista, casillas: () => casillas, pantalla, guardar };
