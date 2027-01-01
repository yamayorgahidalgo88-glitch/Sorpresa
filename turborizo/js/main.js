import { THREE, Bolsa, esf, caja, cil, toro, cubo, tirar } from './kit.js';
import * as D from './data.js';
import { crearCoche } from './cars.js';
import { crearPiloto, cabeza, animarPiloto } from './pilot.js';
import { construir, planta, PIEZAS, EDITABLES } from './track.js';
import { crearMundo, cabezaBestia, TEMA } from './world.js';
import { Carrera, OBJ, volanteDorado } from './race.js';
import { IC, PZ } from './iconos.js';
import { son } from './audio.js';

const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], ui = $('#ui'), PI = Math.PI;
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// ---------- guardado ----------
const CL = 'turborizo1', base = { tuercas: 60, vol: {}, mio: {}, coche: D.coche('colmillo'), piloto: { ...D.PILOTOS[0] }, pistas: [], visto: {}, son: true };
let S = base; try { S = { ...base, ...JSON.parse(localStorage.getItem(CL) || '{}') }; } catch (e) { }
const guarda = () => { try { localStorage.setItem(CL, JSON.stringify(S)); } catch (e) { } };
son.poner(S.son);
const bits = n => (n & 1) + (n >> 1 & 1) + (n >> 2 & 1), volantes = () => Object.values(S.vol).reduce((a, b) => a + bits(b), 0);

// ---------- motor ----------
const lz = $('#c'), ren = new THREE.WebGLRenderer({ canvas: lz, antialias: true, alpha: true, powerPreference: 'high-performance' });
ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = .95; ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
const env = (() => { const e = new THREE.Scene(), P = (c, k, p, s) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...s), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) })); m.position.set(...p); e.add(m); }; e.background = new THREE.Color('#8fb0dc'); P('#fff', 7, [0, 9, 0], [7, .1, 9]); P('#fff', 3, [9, 3, 0], [.1, 2.4, 9]); P('#ffe2b8', 3, [-9, 3, 2], [.1, 2, 6]); P('#5a5048', 1, [0, -4, 0], [40, .1, 40]); const g = new THREE.PMREMGenerator(ren), t = g.fromScene(e, .02).texture; g.dispose(); return t; })();
let calidad = 0, W = 1, H = 1; const PR = [2, 1.4, 1.1, .85];
function medir() { W = innerWidth; H = innerHeight; ren.setPixelRatio(Math.min(devicePixelRatio || 1, PR[calidad])); ren.setSize(W, H, false); esce?.medir?.(); if (car) { car.cam.aspect = W / H; car.chis.m.material.uniforms.h.value = H * ren.getPixelRatio() * .8; } }
let esce = null, car = null;      // escena de menú activa / carrera activa
addEventListener('resize', () => { medir(); });

// fotos de coches y pilotos para los botones
const fotos = {}, fEsc = new THREE.Scene(), fCam = new THREE.PerspectiveCamera(26, 1, .1, 60); fEsc.environment = env; fEsc.add(new THREE.HemisphereLight('#fff', '#8899bb', .9)); { const l = new THREE.DirectionalLight('#fff', 2.3); l.position.set(3, 6, 5); fEsc.add(l); }
function foto(k, crear, w, h, cam, mira) {
  if (fotos[k]) return fotos[k]; const o = crear(); fEsc.add(o); fCam.aspect = w / h; fCam.position.set(...cam); fCam.lookAt(...mira); fCam.updateProjectionMatrix();
  const pr = ren.getPixelRatio(); ren.setPixelRatio(1); ren.setSize(w * 2, h * 2, false); ren.setClearColor(0, 0); ren.render(fEsc, fCam); const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; c.getContext('2d').drawImage(lz, 0, 0); ren.setPixelRatio(pr); ren.setSize(W, H, false); tirar(o); return fotos[k] = c.toDataURL();
}
const fotoCoche = o => foto('c' + JSON.stringify(o), () => { const m = crearCoche(o); m.rotation.y = .75; return m; }, 124, 78, [0, 2.7, 8.9], [0, .8, 0]);
const fotoCara = p => foto('p' + JSON.stringify(p), () => { const m = cabeza(p); m.rotation.y = .3; return m; }, 88, 76, [0, .12, 2.15], [0, .05, 0]);

const fotoBestia = t => foto('b' + t, () => { const m = cabezaBestia(t); m.rotation.y = .45; return m; }, 300, 230, [0, 3, 25], [0, t === 'pulpo' ? 1.8 : .6, 0]);

// ---------- garaje ----------
class Garaje {
  constructor() {
    const e = this.esc = new THREE.Scene(); e.background = new THREE.Color('#1237c9'); e.environment = env; e.add(new THREE.HemisphereLight('#dfe8ff', '#5060a0', .55));
    const l = new THREE.DirectionalLight('#fff4e0', 2.5); l.position.set(4, 9, 7); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); const c = l.shadow.camera; c.left = c.bottom = -6; c.right = c.top = 6; l.shadow.bias = -.001; l.shadow.normalBias = .03; e.add(l);
    const b = new Bolsa(); b.add(cil(1, 1, 64), 'mate', '#2450ea', { p: [0, -.16, 0], s: [30, .1, 30] });
    for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; if (i % 2) b.add(caja(), 'mate', '#1b43d6', { p: [Math.sin(a) * 14, -.1, Math.cos(a) * 14], r: [0, a, 0], s: [1.4, .02, 20] }); }
    // pared con rizo de pista
    for (let i = 0; i < 22; i++) { const a = -1.5 + i / 21 * 3; b.add(caja(), 'mate', i % 2 ? '#0f2fb5' : '#1237c9', { p: [Math.sin(a) * 15, 5, -Math.cos(a) * 15], r: [0, -a, 0], s: [2.2, 14, .4] }); }
    b.add(toro(.17, PI * 2, 48), 'brillo', '#ff7a1a', { p: [-4.6, 4, -9], r: [0, .25, 0], s: [3.4, 3.4, 5] }); b.add(toro(.045, PI * 2, 48), 'luz', '#ffe14a', { p: [-4.6, 4, -8.4], r: [0, .25, 0], s: 3.05 });
    b.add(cubo(.1), 'brillo', '#ff7a1a', { p: [-4, .5, -8.6], r: [0, .05, 0], s: [26, .3, 1.7] });
    // neumáticos, cajas de herramientas y bidones
    for (const [x, z, n] of [[5.3, -4.8, 4], [6.6, -4.3, 3], [-6.4, -4.6, 3]]) for (let i = 0; i < n; i++) b.add(toro(.35), 'mate', '#17181c', { p: [x + (i % 2) * .08, .1 + i * .42, z], r: [PI / 2, 0, 0], s: [.5, .5, .62] });
    b.add(cubo(.1), 'brillo', '#e8202a', { p: [4.3, .75, -6.6], s: [2.4, 1.8, 1] }); for (let i = 0; i < 4; i++) { b.add(cubo(.1), 'brillo', '#ff4a48', { p: [4.3, .2 + i * .42, -6.08], s: [2.2, .34, .08] }); b.add(caja(), 'cromo', '#dfe3ea', { p: [4.3, .25 + i * .42, -6.01], s: [.8, .05, .05] }); }
    b.add(cil(1, 1, 20), 'brillo', '#ffc400', { p: [-5.2, .6, -5.4], s: [.55, 1.5, .55] }); b.add(toro(.08), 'brillo', '#15171c', { p: [-5.2, .6, -5.4], r: [PI / 2, 0, 0], s: .56 });
    const m = b.malla(); m.traverse(q => { q.castShadow = false; q.receiveShadow = true; }); e.add(m);
    this.plato = new THREE.Group(); const p = new Bolsa(); p.add(cil(1, 1.04, 64), 'brillo', '#ffffff', { p: [0, -.06, 0], s: [3.3, .12, 3.3] }); for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2; p.add(caja(), 'mate', i % 2 ? '#15171c' : '#ffffff', { p: [Math.sin(a) * 2.95, .002, Math.cos(a) * 2.95], r: [0, a, 0], s: [.93, .012, .4] }); } p.add(toro(.015, PI * 2, 64), 'luz', '#ffe14a', { p: [0, -.06, 0], r: [PI / 2, 0, 0], s: 3.42 }); const pm = p.malla(); pm.traverse(q => { q.receiveShadow = true; q.castShadow = false; }); this.plato.add(pm); e.add(this.plato);
    this.cam = new THREE.PerspectiveCamera(30, 1, .1, 120); this.ang = .7; this.vista = 'casa'; this.t = 0; this.cp = new THREE.Vector3(0, 3, 14); this.cl = new THREE.Vector3(0, 1, 0);
  }
  poner() { if (this.co) tirar(this.co); this.co = crearCoche(S.coche, this.vista === 'coche' ? S.piloto : null); this.plato.add(this.co); if (this.pi) tirar(this.pi); this.pi = crearPiloto(S.piloto); this.esc.add(this.pi); this.ver(this.vista); }
  ver(v, quien) {
    const antes = this.vista; this.vista = v; if ((antes === 'coche') !== (v === 'coche') && this.co) { tirar(this.co); this.co = crearCoche(S.coche, v === 'coche' ? S.piloto : null); this.plato.add(this.co); }
    if (this.inv) { tirar(this.inv); this.inv = null; } this.pi.visible = v !== 'coche'; this.plato.visible = v !== 'piloto' && v !== 'dialogo'; this.pi.pose = v === 'casa' ? 'saludo' : 'quieto'; this.pi.position.set(0, 0, 0); this.pi.rotation.y = 0;
    if (v === 'casa') { this.pi.position.set(1.5, 0, 2.5); this.pi.rotation.y = -.1; this.ang = -.72; }
    if (v === 'dialogo') { this.pi.visible = quien === 'yo'; if (quien !== 'yo') { this.inv = crearPiloto(quien === 'baron' ? D.BARON : D.BUJIA); this.inv.pose = quien === 'baron' ? 'malo' : 'saludo'; this.esc.add(this.inv); } }
  }
  medir() { this.cam.aspect = W / H; }
  paso(dt) {
    this.t += dt; if (!this.arr) this.ang += dt * (this.vista === 'coche' ? .35 : this.vista === 'casa' ? .0 : 0); this.plato.rotation.y = this.ang; if (this.vista === 'piloto') this.pi.rotation.y = this.ang - .62; animarPiloto(this.pi, this.t); if (this.inv) { animarPiloto(this.inv, this.t); }
    const h = $('.hueco', ui), q = h ? h.getBoundingClientRect() : { left: 0, top: 0, width: W, height: H }; if (q.height < 40) return;
    const v = this.vista, [an, al, y] = v === 'casa' ? [5.3, 3.3, 1.0] : v === 'coche' ? [5.7, 3.1, .85] : v === 'piloto' ? [1.9, 2.35, 1.0] : [1.9, v === 'dialogo' && this.inv ? 1.9 : 1.6, this.inv ? 1.4 : 1.25], tg = Math.tan(this.cam.fov * PI / 360) * 2;
    const d = Math.max(an * H / q.width, al * H / q.height) / tg, el = v === 'coche' ? .3 : v === 'casa' ? .17 : .04, k = 1 - Math.exp(-dt * 7);
    this.cp.lerp(tv.set(0, y + d * Math.sin(el), d * Math.cos(el)), k); this.cl.lerp(tv.set(0, y, 0), k); this.cam.position.copy(this.cp); this.cam.lookAt(this.cl); this.cam.setViewOffset(W, H, W / 2 - (q.left + q.width / 2), H / 2 - (q.top + q.height / 2), W, H);
  }
  arrastra(dx) { this.ang += dx * .01; }
}
const tv = new THREE.Vector3(); let garaje;
// ---------- escena del editor ----------
class Mesa {
  constructor() { this.cam = new THREE.PerspectiveCamera(45, 1, 1, 2500); this.a = .5; this.el = .8; this.zoom = 1; this.c = new THREE.Vector3(); this.d = 200; }
  poner(tr, mundo, sel) { if (this.esc) tirar(this.esc); this.tr = tr; this.esc = crearMundo(mundo, tr, { simple: 1, fantasma: 1 }); this.esc.fog = null; this.esc.environment = env; this.marca(sel); }
  marca(sel) { if (this.fl) tirar(this.fl); const tr = this.tr, f = { P: tv.clone(), T: tv.clone(), U: tv.clone(), R: tv.clone() }; tr.at(tr.sDe(sel + 1, .999), f); const b = new Bolsa(); b.add(new THREE.ConeGeometry(1, 1, 4), 'luz', '#ff2f8a', { p: [0, 9, 0], r: [PI, 0, 0], s: [4, 7, 4] }); this.fl = b.malla(); this.fl.position.copy(f.P); this.esc.add(this.fl); }
  medir() { this.cam.aspect = W / H; this.cam.updateProjectionMatrix(); }
  paso(dt) {
    this.t = (this.t || 0) + dt; const q = $('.hueco', ui)?.getBoundingClientRect(); if (!q || !this.tr) return; const c = this.tr.caja, k = 1 - Math.exp(-dt * 5), D0 = (c.r + 14) * 2 / (2 * Math.tan(this.cam.fov * PI / 360)) * Math.max(H / q.width, H / q.height * .8) * .84 / this.zoom;
    this.d += (D0 - this.d) * k; this.c.lerp(tv.set(c.cx, 2, c.cz), k); this.cam.position.set(this.c.x + Math.sin(this.a) * Math.cos(this.el) * this.d, this.c.y + Math.sin(this.el) * this.d, this.c.z + Math.cos(this.a) * Math.cos(this.el) * this.d); this.cam.lookAt(this.c); this.cam.setViewOffset(W, H, W / 2 - (q.left + q.width / 2), H / 2 - (q.top + q.height / 2), W, H);
    if (this.fl) { this.fl.position.y += Math.sin(this.t * 5) * dt * 6; this.fl.rotation.y += dt * 2; } if (this.esc.pista.flechas) this.esc.pista.flechas.offset.y -= dt;
  }
  arrastra(dx, dy) { this.a -= dx * .008; this.el = Math.max(.25, Math.min(1.5, this.el + dy * .006)); }
}
let mesa;
// arrastrar y pellizcar sobre el lienzo
{
  const P = new Map(); let pin = 0;
  lz.addEventListener('pointerdown', e => { P.set(e.pointerId, e); lz.setPointerCapture(e.pointerId); if (esce) esce.arr = 1; });
  lz.addEventListener('pointermove', e => { const a = P.get(e.pointerId); if (!a) return; if (P.size === 2) { P.set(e.pointerId, e); const [x, y] = [...P.values()], d = Math.hypot(x.clientX - y.clientX, x.clientY - y.clientY); if (pin && esce?.zoom) esce.zoom = Math.max(.6, Math.min(5, esce.zoom * d / pin)); pin = d; return; } esce?.arrastra?.(e.clientX - a.clientX, e.clientY - a.clientY); P.set(e.pointerId, e); });
  for (const n of ['pointerup', 'pointercancel']) lz.addEventListener(n, e => { P.delete(e.pointerId); pin = 0; if (esce && !P.size) esce.arr = 0; }); lz.addEventListener('wheel', e => { if (esce?.zoom) esce.zoom = Math.max(.6, Math.min(5, esce.zoom * (e.deltaY < 0 ? 1.12 : .89))); }, { passive: true });
}

// ---------- utilidades de interfaz ----------
function aviso(t) { $('.aviso')?.remove(); const d = document.createElement('div'); d.className = 'aviso'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2400); }
function pinta(html, clase = '') { ui.className = clase; ui.innerHTML = html; }
document.addEventListener('click', e => { const b = e.target.closest('[data-f]'); son.abrir(); if (!b || b.disabled) return; son.toc(); ACC[b.dataset.f]?.(b.dataset.v, b); });
document.addEventListener('pointerdown', () => son.abrir(), { once: true });
const cab = (t, atras = 'casa') => `<div class="arriba"><button class="red" data-f="${atras}" aria-label="Volver">${IC.atras}</button><h2>${t}</h2><div class="ficha">${IC.volante}${volantes()}</div><div class="ficha">${IC.tuerca}<span id="din">${S.tuercas}</span></div></div>`;
function velo(html) { $('.velo')?.remove(); const d = document.createElement('div'); d.className = 'velo'; d.innerHTML = `<div class="carta">${html}</div>`; document.body.append(d); return d; }
const quita = () => $('.velo')?.remove();

const ACC = { casa, aventura, coche: () => taller('modelo'), piloto: () => persona('base'), editor: () => editor(), cerrar: quita, son() { S.son = !S.son; son.poner(S.son); guarda(); $$('[data-f=son]').forEach(b => b.innerHTML = S.son ? IC.son : IC.mudo); } };
function enMenu(v) { if (car) { car.tirar(); car = null; son.motor(-1); } $('#hud')?.remove(); quita(); son.modo = 'menu'; if (v === 'mesa') esce = mesa ||= new Mesa(); else { esce = garaje; if (!garaje.pi) garaje.poner(); garaje.ver(v); } medir(); }

// ---------- inicio ----------
function casa() {
  enMenu('casa');
  pinta(`<div class="arriba casaT"><div class="ficha">${IC.volante}${volantes()} / 36</div><div class="ficha">${IC.tuerca}${S.tuercas}</div><span style="flex:1"></span><button class="red" data-f="son" aria-label="Sonido">${S.son ? IC.son : IC.mudo}</button></div>
  <h1 class="logo">Turbo<b>Rizo</b></h1><div class="hueco"></div>
  <div class="casa"><button class="bt g" data-f="aventura">${IC.bandera}Aventura</button><button class="bt az" data-f="editor">${IC.pista}Circuitos</button><button class="bt az" data-f="coche">${IC.coche}Coche</button><button class="bt az" data-f="piloto">${IC.casco}Piloto</button></div>`);
}
// ---------- opciones con precio ----------
const tengo = (k, precio) => precio === 0 || S.mio[k];
const precioH = (k, p) => tengo(k, p) ? '' : p < 0 ? `<small>${IC.candado}</small>` : `<small>${IC.tuerca}${p}</small>`;
function compra(k, p) { if (tengo(k, p)) return true; if (p < 0) { aviso('Se consigue venciendo al Barón en la Fortaleza'); return false; } if (S.tuercas < p) { aviso(`Te faltan ${p - S.tuercas} tuercas. Gana carreras para conseguirlas`); return false; } S.tuercas -= p; S.mio[k] = 1; son.volante(); $('#din') && ($('#din').textContent = S.tuercas); return true; }
const colores = (lista, campo, act) => `<div class="fila">${lista.map(c => `<button class="col ${act === c ? 'on' : ''}" style="background:${c}" data-f="pon" data-v="${campo}|${c}" aria-label="Color ${c}"></button>`).join('')}</div>`;
const ops = (lista, campo, act, pre) => `<div class="fila">${lista.map(([id, n, p = 0]) => `<button class="op ${act === id ? 'on' : ''}" data-f="pon" data-v="${campo}|${id}|${pre || ''}|${p}">${n}${precioH(pre + id, p)}</button>`).join('')}</div>`;
let tab = '', quien = 'coche';
function pestañas(l) { return `<div class="tabs">${l.map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" data-f="tab" data-v="${k}">${n}</button>`).join('')}</div>`; }
ACC.tab = v => quien === 'coche' ? taller(v) : persona(v);
ACC.pon = v => { const [campo, val, pre, p] = v.split('|'); if (pre && !compra(pre + val, +p)) return; const o = quien === 'coche' ? S.coche : S.piloto; o[campo] = campo === 'piel' ? +val : val; guarda(); garaje.poner(); repinta(); };
function repinta() { const sc = $$('.tabs,.fila', ui).map(e => e.scrollLeft), py = $('.panel').scrollTop; (quien === 'coche' ? taller : persona)(tab, 1); $$('.tabs,.fila', ui).forEach((e, i) => e.scrollLeft = sc[i] || 0); $('.panel').scrollTop = py; }
// ---------- coche ----------
function taller(t, re) {
  tab = t; quien = 'coche'; if (!re) enMenu('coche'); const c = S.coche; let h = '';
  if (t === 'modelo') { const q = D.CARROS.find(x => x.id === c.id); h = `<div class="fila">${D.CARROS.map(x => `<button class="op foto ${c.id === x.id ? 'on' : ''}" data-f="modelo" data-v="${x.id}"><img alt="" src="${fotoCoche(x.id === 'yunque' ? D.COCHE_BARON : { ...c, id: x.id })}">${x.n}${precioH('car' + x.id, x.precio)}</button>`).join('')}</div><div class="et">${q.d}</div><div class="stats">${['Velocidad', 'Arranque', 'Manejo', 'Turbo'].map((n, i) => `<div><span>${n}</span><i style="--v:${q.st[i]}"></i></div>`).join('')}</div>`; }
  if (t === 'pintura') h = `<div class="et">Color principal</div>${colores(D.COLORES, 'c1', c.c1)}<div class="et">Segundo color</div>${colores(D.COLORES, 'c2', c.c2)}<div class="et">Acabado</div><div class="fila">${D.ACABADOS.map(([id, n]) => `<button class="op ${c.acabado === id ? 'on' : ''}" data-f="acabado" data-v="${id}">${n}${id === 'oro' && volantes() < 30 ? `<small>${IC.volante}30</small>` : ''}</button>`).join('')}</div>`;
  if (t === 'dibujo') h = `<div class="et">Dibujo de la carrocería (usa el segundo color)</div>${ops(D.DIBUJOS, 'dibujo', c.dibujo, 'dib')}<div class="et">Segundo color</div>${colores(D.COLORES, 'c2', c.c2)}`;
  if (t === 'ruedas') h = `<div class="et">Llantas</div>${ops(D.RUEDAS, 'rueda', c.rueda, 'rue')}<div class="et">Color de las ruedas</div>${colores(D.COLORES, 'crueda', c.crueda)}`;
  if (t === 'extras') h = `<div class="et">Alerón</div>${ops(D.ALERONES, 'aleron', c.aleron, 'ale')}<div class="et">Fuego del turbo</div>${colores(['#14c8e0', '#ff6a13', '#7bd61c', '#f02c9a', '#6a2be0', '#ffc400'], 'llama', c.llama)}`;
  pinta(`${cab('Tu coche')}<div class="hueco"></div><div class="panel">${pestañas([['modelo', 'Modelo'], ['pintura', 'Pintura'], ['dibujo', 'Dibujo'], ['ruedas', 'Ruedas'], ['extras', 'Alerón y fuego']])}${h}</div>`, 'lat');
}
ACC.modelo = id => { const q = D.CARROS.find(x => x.id === id); if (!compra('car' + id, q.precio)) return; S.coche.id = id; guarda(); garaje.poner(); repinta(); };
ACC.acabado = id => { if (id === 'oro' && volantes() < 30) return aviso('El oro puro se gana con 30 volantes dorados'); S.coche.acabado = id; guarda(); garaje.poner(); repinta(); };
// ---------- piloto ----------
function persona(t, re) {
  tab = t; quien = 'piloto'; if (!re) enMenu('piloto'); const p = S.piloto; let h = '';
  if (t === 'base') h = `<div class="fila">${D.PILOTOS.map(x => `<button class="op cara ${p.id === x.id ? 'on' : ''}" data-f="quien" data-v="${x.id}"><img alt="" src="${fotoCara(x)}">${x.n}</button>`).join('')}</div><div class="et">${esc(D.PILOTOS.find(x => x.id === p.id)?.d || '')}</div><div class="pie"><label class="et" style="padding:0" for="nom">Nombre</label><input id="nom" maxlength="12" value="${esc(p.n)}" autocomplete="off"></div>`;
  if (t === 'cara') h = `<div class="et">Piel</div><div class="fila">${D.PIELES.map((c, i) => `<button class="col ${p.piel === i ? 'on' : ''}" style="background:${c}" data-f="pon" data-v="piel|${i}" aria-label="Tono ${i + 1}"></button>`).join('')}</div><div class="et">Ojos</div>${colores(['#3a2a1c', '#2f7bff', '#2f9e4f', '#8a5230', '#7a3be0', '#15171c'], 'cojos', p.cojos || '#3a2a1c')}`;
  if (t === 'pelo') h = `<div class="et">Peinado</div>${ops(D.PELOS, 'pelo', p.pelo)}<div class="et">Color</div>${colores(D.COLPELO, 'cpelo', p.cpelo)}`;
  if (t === 'ropa') h = `<div class="et">Estilo</div>${ops(D.TRAJES, 'traje', p.traje)}<div class="et">Color principal</div>${colores(D.COLORES, 'c1', p.c1)}<div class="et">Detalles</div>${colores(D.COLORES, 'c2', p.c2)}`;
  if (t === 'comp') h = `<div class="et">Complemento</div>${ops(D.COMPLEMENTOS, 'comp', p.comp)}`;
  pinta(`${cab('Tu piloto')}<div class="hueco"></div><div class="panel">${pestañas([['base', 'Personaje'], ['cara', 'Cara'], ['pelo', 'Pelo'], ['ropa', 'Ropa'], ['comp', 'Complementos']])}${h}</div>`, 'lat');
  const n = $('#nom'); if (n) n.oninput = () => { S.piloto.n = n.value.trim() || D.PILOTOS.find(x => x.id === p.id).n; guarda(); };
}
ACC.quien = id => { S.piloto = { ...D.PILOTOS.find(x => x.id === id) }; guarda(); garaje.poner(); garaje.pi.pose = 'saludo'; repinta(); };

// ---------- aventura ----------
const plan = {}; const dibujo = (cod, col, w = 112, h = 82) => plan[cod + w] ||= (() => { const p = planta(construir(cod), w, h, 12); return `<svg viewBox="0 0 ${w} ${h}" fill="none" stroke-linejoin="round"><path d="${p.d}" stroke="#0004" stroke-width="9" transform="translate(0 2)"/><path d="${p.d}" stroke="#fff" stroke-width="7"/><path d="${p.d}" stroke="${col}" stroke-width="3.500"/></svg>`; })();
const tres = n => [0, 1, 2].map(i => `<span class="${n >> i & 1 ? '' : 'no'}">${IC.volante}</span>`).join('');
function aventura(ir) {
  enMenu('casa'); const V = volantes();
  pinta(`${cab('Aventura')}<div class="mundos">${D.MUNDOS.map((m, i) => `<section class="mundo" style="--a:${m.c[0]};--z:${m.c[0]}cc"><h2>${m.n}</h2>${V < m.pide ? `<div class="cand">${IC.candado}<p>Consigue ${m.pide} volantes dorados para entrar.<br>Tienes ${V}.</p></div>` : m.pistas.map((p, j) => { const k = m.id + j, ab = !j || S.vol[m.id + (j - 1)] & 1; return `<button class="car" data-f="correr" data-v="${i}|${j}" ${ab ? '' : 'disabled'}>${dibujo(p[1], TEMA[m.id].pista)}<span><b>${p[0]}</b><small>${ab ? (j === 2 ? `Jefe: ${m.nb}` : `${p[2]} vueltas`) : 'Sube al podio en la anterior'}</small><span class="vs">${tres(S.vol[k] || 0)}</span></span></button>`; }).join('')}<img class="bes ${V < m.pide ? 'som' : ''}" alt="${m.nb}" src="${fotoBestia(m.bestia)}"></section>`).join('')}</div>`);
  const c = $('.mundos'); let a = ir | 0; if (ir === undefined || ir === '' || isNaN(+ir)) { a = 0; D.MUNDOS.forEach((m, i) => { if (V >= m.pide) a = i; }); } c.scrollLeft = (c.children[a].offsetLeft - (c.clientWidth - c.children[a].clientWidth) / 2);
}
ACC.correr = v => {
  const [i, j] = v.split('|').map(Number), m = D.MUNDOS[i], ya = () => empezar({ codigo: m.pistas[j][1], vueltas: m.pistas[j][2], mundo: m.id, bestia: j === 2 ? m.bestia : null, baron: j === 2, dif: .865 + i * .026 + j * .01, clave: m.id + j, i, j, nombre: m.pistas[j][0] });
  const h = j === 2 ? 'jefe' : j === 0 ? 'intro' : null; if (h && !S.visto[m.id + h]) { S.visto[m.id + h] = 1; guarda(); dialogo(m[h], ya); } else ya();
};
function dialogo(l, fin) {
  enMenu('dialogo'); let i = 0; const sig = () => {
    if (i >= l.length) return fin(); const [q, t] = l[i++]; garaje.ver('dialogo', q); if (q === 'baron') son.malo(); const n = q === 'yo' ? S.piloto.n : q === 'baron' ? D.BARON.n : D.BUJIA.n;
    pinta(`<div class="arriba"><span style="flex:1"></span><button class="bt bl" style="min-height:42px;font-size:16px" data-f="saltar">Saltar</button></div><div class="hueco"></div><button class="dial ${q === 'baron' ? 'malo' : ''}" data-f="sigue"><b>${esc(n)}</b><p>${esc(t)}</p><small>Toca para seguir</small></button>`);
  }; ACC.sigue = sig; ACC.saltar = fin; sig();
}

// ---------- editor ----------
const ED = { cod: 'rtdgrdc', sel: 6, mundo: 'ciudad', vueltas: 3, hist: [], i: -1, n: '' };
function editor(cod) {
  enMenu('mesa'); if (cod) Object.assign(ED, { cod, sel: cod.length - 1, hist: [] });
  const tr = construir(ED.cod); ED.sel = Math.min(ED.sel, ED.cod.length - 1); mesa.poner(tr, ED.mundo, ED.sel); mesa.medir(); edUI(tr);
}
function edUI(tr) {
  const ps = $('.pal')?.scrollLeft || 0;
  pinta(`<div class="arriba"><button class="red" data-f="casa" aria-label="Volver">${IC.atras}</button><h2>Crea tu circuito</h2><button class="red" data-f="edLista" aria-label="Mis circuitos">${IC.lista}</button></div>
  <div class="hueco"></div><div class="panel edit"><div class="tira" id="tira"><span>Salida</span>${[...ED.cod].map((c, i) => `<button class="${i === ED.sel ? 'on' : ''}" data-f="edSel" data-v="${i}" aria-label="Pieza ${i + 1}: ${PIEZAS[c].n}">${PZ[c]}</button>`).join('')}<span>${Math.round(tr.L)} m</span></div>
  <div class="pal">${[...EDITABLES].map(c => `<button data-f="edMas" data-v="${c}">${PZ[c]}${PIEZAS[c].n}</button>`).join('')}</div>
  <div class="acc"><button class="bt bl ic" data-f="edDes" aria-label="Deshacer">${IC.deshacer}</button><button class="bt bl ic" data-f="edQuita" aria-label="Quitar pieza">${IC.papelera}</button><button class="bt bl ic" data-f="edAzar" aria-label="Circuito al azar">${IC.dado}</button><button class="bt az" data-f="edGuarda">${IC.guardar}Guardar</button></div>
  <div class="acc"><select id="edM" aria-label="Mundo">${D.MUNDOS.map(m => `<option value="${m.id}" ${m.id === ED.mundo ? 'selected' : ''}>${m.n}</option>`).join('')}</select><button class="bt" data-f="edProbar">${IC.bandera}¡A correr!</button></div></div>`, 'lat edit');
  $('#edM').onchange = e => { ED.mundo = e.target.value; editor(); }; $('.pal').scrollLeft = ps; const t = $('#tira'), on = $('.on', t); if (on) t.scrollLeft = on.offsetLeft - t.clientWidth / 2;
}
function edCambia(cod, sel, rec = 1) { const tr = construir(cod); if (tr.choque >= 0) { son.golpe(); return aviso('Esa pieza choca con otro tramo. Prueba con una subida o gira hacia el otro lado'); } if (rec) ED.hist.push([ED.cod, ED.sel]); ED.cod = cod; ED.sel = sel; mesa.poner(tr, ED.mundo, sel); edUI(tr); }
Object.assign(ACC, {
  edSel: i => { ED.sel = +i; mesa.marca(ED.sel); $$('#tira button').forEach((b, k) => b.classList.toggle('on', k === ED.sel)); },
  edMas: c => { if (ED.cod.length >= 26) return aviso('Máximo 26 piezas'); edCambia(ED.cod.slice(0, ED.sel + 1) + c + ED.cod.slice(ED.sel + 1), ED.sel + 1); },
  edQuita: () => { if (!ED.cod) return; edCambia(ED.cod.slice(0, ED.sel) + ED.cod.slice(ED.sel + 1), Math.max(ED.cod.length > 1 ? 0 : -1, ED.sel - 1)); },
  edDes: () => { const h = ED.hist.pop(); if (h) edCambia(h[0], h[1], 0); },
  edAzar: () => { const b = 'rtidjkuvsbcengoxqttggoo'; for (let n = 0; n < 200; n++) { const l = 6 + Math.random() * 6 | 0; let c = ''; for (let i = 0; i < l; i++) c += b[Math.random() * b.length | 0]; if ((c.match(/[q]/g) || []).length > 1) continue; if (construir(c).choque < 0) return edCambia(c, c.length - 1); } },
  edProbar: () => empezar({ codigo: ED.cod, vueltas: 3, mundo: ED.mundo, dif: .94, propio: 1, nombre: ED.n || 'Tu circuito' }),
  edGuarda: () => { velo(`<h2>Guardar circuito</h2><label for="edN">Nombre</label><input id="edN" maxlength="22" value="${esc(ED.n || 'Circuito ' + (S.pistas.length + 1))}"><div class="dos"><button class="bt bl" data-f="cerrar">Cancelar</button><button class="bt" data-f="edSi">Guardar</button></div>`); },
  edSi: () => { const n = $('#edN').value.trim() || 'Mi circuito', i = S.pistas.findIndex(p => p.n === n), q = { n, c: ED.cod, m: ED.mundo }; if (i >= 0) S.pistas[i] = q; else S.pistas.unshift(q); ED.n = n; guarda(); quita(); aviso('Circuito guardado'); },
  edLista: () => { velo(`<h2>Mis circuitos</h2>${S.pistas.length ? S.pistas.map((p, i) => `<div style="display:flex;gap:8px;align-items:center"><button class="car" style="--a:${TEMA[p.m].borde};flex:1" data-f="edAbre" data-v="${i}">${dibujo(p.c, TEMA[p.m].pista)}<span><b>${esc(p.n)}</b><small>${D.MUNDOS.find(m => m.id === p.m).n}</small></span></button><button class="red" style="color:#fff" data-f="edBorra" data-v="${i}" aria-label="Borrar ${esc(p.n)}">${IC.papelera}</button></div>`).join('') : '<p style="margin:0;text-align:center">Aún no has guardado ninguno.</p>'}<label for="edC">Código para compartir (pega aquí el de un amigo)</label><div class="dos"><input id="edC" value="${ED.mundo[0]}-${ED.cod}" autocapitalize="off" autocomplete="off" spellcheck="false"><button class="bt az" style="flex:none" data-f="edCopia" aria-label="Copiar código">${IC.copiar}</button></div><div class="dos"><button class="bt bl" data-f="cerrar">Cerrar</button><button class="bt" data-f="edCarga">Cargar código</button></div>`); },
  edAbre: i => { const p = S.pistas[i]; ED.mundo = p.m; ED.n = p.n; editor(p.c); }, edBorra: i => { S.pistas.splice(i, 1); guarda(); ACC.edLista(); },
  edCopia: () => { const e = $('#edC'); e.select(); navigator.clipboard?.writeText(e.value).then(() => aviso('Código copiado'), () => aviso('Mantén pulsado el código para copiarlo')); },
  edCarga: () => { const v = $('#edC').value.trim().toLowerCase(), m = /^([cdvf])-([a-z]{1,26})$/.exec(v); if (!m || [...m[2]].some(c => !EDITABLES.includes(c)) || construir(m[2]).choque >= 0) return aviso('Ese código no es válido'); ED.mundo = D.MUNDOS.find(w => w.id[0] === m[1]).id; ED.n = ''; editor(m[2]); },
});

// ---------- carrera ----------
const inp = { dir: 0, deriva: false, turbo: false, freno: false }, tec = {}; let pausa = false, orden = null, pistaM = null, sug = [];
function empezar(o) {
  orden = o; if (car) { car.tirar(); car = null; } esce = null; quita(); $('#hud')?.remove(); pinta(''); $('#carga').style.display = 'grid'; $('#cargaT').textContent = o.nombre; son.abrir(); son.motor(-1);
  setTimeout(() => {
    Object.assign(inp, { dir: 0, deriva: false, turbo: false, freno: false }); for (const k in tec) tec[k] = 0; pausa = false;
    car = new Carrera({ ...o, coche: S.coche, piloto: S.piloto, volanteYa: (S.vol[o.clave] || 0) & 4, sombras: calidad < 2, avisar }); car.esc.environment = env; son.modo = o.bestia ? 'jefe' : 'carrera'; hud(); medir(); ren.compile(car.esc, car.cam); $('#carga').style.display = 'none'; med.t = med.n = 0;
    sug = S.visto.tuto ? [] : [[.2, 'Usa las flechas para girar. El coche acelera solo'], [6, 'Mantén Derrape en las curvas para llenar el turbo'], [13, 'Toca Turbo cuando el anillo esté rojo'], [20, 'Recoge cajas y lanza lo que te toque']]; if (!o.propio && !S.visto.tuto) { S.visto.tuto = 1; guarda(); }
  }, 40);
}
function hud() {
  const h = document.createElement('div'); h.id = 'hud';
  h.innerHTML = `<div class="num pos" id="hP">6<small>º</small></div><div class="vue" id="hV"></div><div class="der"><button class="red" data-f="pausa" aria-label="Pausa">${IC.pausa}</button><canvas id="mapa" width="192" height="192"></canvas><div class="ficha">${IC.tuerca}<span id="hT">0</span></div></div><div class="num" id="gran"></div><div id="msg" role="status"></div>
  <div class="ctl" id="dir"><i>${IC.izq}</i><i>${IC.der}</i></div><div class="ctl rb" id="bF">${IC.freno}</div><div class="ctl rb" id="bD">${IC.derrape}<span>Derrape</span></div><div class="ctl rb" id="bT" style="--m:30">${IC.fuego}<span>Turbo</span></div><div class="ctl rb nada" id="bO">${IC.caja}</div>`;
  document.body.append(h);
  const d = $('#dir'), [A, B] = $$('i', d); const mueve = e => { const r = d.getBoundingClientRect(); inp.dir = e.clientX < r.left + r.width / 2 ? -1 : 1; A.classList.toggle('on', inp.dir < 0); B.classList.toggle('on', inp.dir > 0); }; let id = null;
  d.onpointerdown = e => { id = e.pointerId; d.setPointerCapture(id); mueve(e); }; d.onpointermove = e => { if (e.pointerId === id) mueve(e); }; d.onpointerup = d.onpointercancel = e => { if (e.pointerId !== id) return; id = null; inp.dir = 0; A.classList.remove('on'); B.classList.remove('on'); };
  for (const [q, k] of [['#bF', 'freno'], ['#bD', 'deriva'], ['#bT', 'turbo']]) { const b = $(q); b.onpointerdown = e => { b.setPointerCapture(e.pointerId); inp[k] = true; b.classList.add('on'); }; b.onpointerup = b.onpointercancel = () => { inp[k] = false; b.classList.remove('on'); }; }
  $('#bO').onpointerdown = () => car?.usar(car.yo); h.oncontextmenu = e => e.preventDefault();
  const p = planta(car.tr, 192, 192, 16), c = document.createElement('canvas'); c.width = c.height = 192; const g = c.getContext('2d'), q = new Path2D(p.d); g.lineJoin = 'round'; g.strokeStyle = '#0a1f7dcc'; g.lineWidth = 15; g.stroke(q); g.strokeStyle = '#fff'; g.lineWidth = 8; g.stroke(q); pistaM = { c, p }; hud.u = {};
}
const pon = (q, k, v, f) => { if (hud.u[k] !== v) { hud.u[k] = v; f($(q), v); } };
function avisar(t, v) {
  const G = $('#gran'); const pum = x => { G.textContent = x; G.classList.remove('p'); void G.offsetWidth; G.classList.add('p'); };
  if (t === 'cuenta') pum(v > 0 ? v : '¡Ya!'); if (t === 'vuelta') pum(v === car.o.vueltas ? '¡Última!' : `Vuelta ${v}`), G.style.fontSize = '64px'; if (t === 'msg') msg(v); if (t === 'volante') msg('¡Volante dorado!'); if (t === 'aire' && !S.visto.pir) { S.visto.pir = 1; msg('¡Pulsa Derrape en el aire para hacer una pirueta!', 2200); } if (t === 'fin') setTimeout(final, 1900);
}
let mt; function msg(t, d = 1500) { const m = $('#msg'); if (!m) return; m.textContent = t; m.style.opacity = 1; clearTimeout(mt); mt = setTimeout(() => m.style.opacity = 0, d); }
function pintaHud() {
  const y = car.yo, tr = car.tr; pon('#hP', 'p', car.pos, (e, v) => e.innerHTML = `${v}<small>º / 6</small>`); pon('#hV', 'v', Math.min(car.o.vueltas, Math.max(1, (car.vu || 0) + 1)), (e, v) => e.textContent = `Vuelta ${v} de ${car.o.vueltas}`); pon('#hT', 't', car.tuercas, (e, v) => e.textContent = v);
  pon('#bT', 'm', Math.round(y.medidor / 2) * 2, (e, v) => { e.style.setProperty('--m', v); e.classList.toggle('vacio', v < 4); }); pon('#bO', 'o', y.obj || '', (e, v) => { e.innerHTML = v ? IC[v] + { escudo: 'Escudo', cohete: 'Cohete', aceite: 'Aceite' }[v] : IC.caja; e.classList.toggle('nada', !v); });
  if ((pintaHud.n = (pintaHud.n || 0) + 1) % 3) return; const g = $('#mapa').getContext('2d'), { c, p } = pistaM; g.clearRect(0, 0, 192, 192); g.drawImage(c, 0, 0);
  const pt = (s, col, r) => { const i = Math.floor(((s % tr.L + tr.L) % tr.L) / tr.ds) % tr.N * 3; g.beginPath(); g.arc(p.X(tr.pos[i]), p.Y(tr.pos[i + 2]), r, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 3; g.strokeStyle = '#0a1f7d'; g.stroke(); }; if (!car.volante) pt(car.vol.s, '#ffc21a', 7); for (const q of car.cs) if (!q.yo) pt(q.s, q.baron ? '#8a2be0' : '#8fa4d8', 7); pt(y.s, '#ff3b30', 11);
}
ACC.pausa = () => { if (!car || car.estado === 'fin') return; pausa = true; son.motor(-1); velo(`<h2>Pausa</h2><button class="bt" data-f="sigueC">Seguir</button><button class="bt az" data-f="repite">Empezar de nuevo</button><button class="bt az" data-f="son" aria-label="Sonido">${S.son ? IC.son : IC.mudo}</button><button class="bt bl" data-f="sale">Salir de la carrera</button>`); };
ACC.sigueC = () => { quita(); pausa = false; }; ACC.repite = () => empezar(orden); ACC.sale = () => { $('#hud')?.remove(); orden.propio ? editor() : aventura(orden.i); };
document.addEventListener('visibilitychange', () => { if (document.hidden && car && !pausa) ACC.pausa(); });
function final() {
  if (!car) return; const o = orden, p = car.yo.puesto, gano = (p <= 3 ? 1 : 0) | (p === 1 ? 2 : 0) | (car.volante ? 4 : 0), antes = S.vol[o.clave] || 0, V0 = volantes(), premio = Math.round((car.tuercas + [60, 42, 30, 18, 12, 8][p - 1]) * (o.propio ? .6 : 1)); S.tuercas += premio; son.motor(-1); son.modo = 'menu'; p <= 3 ? son.volante() : son.malo();
  // los volantes solo cuentan si acabas la carrera
  if (!o.propio) S.vol[o.clave] = antes | gano; const nuevo = volantes(); let extra = ''; const jefeOK = !o.propio && o.j === 2 && p <= 3, m = D.MUNDOS[o.i];
  if (jefeOK && m.id === 'fortaleza' && !S.mio.caryunque) { S.mio.caryunque = 1; extra += '<p style="margin:0;text-align:center">¡Has desbloqueado El Yunque!</p>'; } const ab = D.MUNDOS.find(w => w.pide > V0 && w.pide <= nuevo); if (ab) extra += `<p style="margin:0;text-align:center">¡Nuevo mundo abierto: ${ab.n}!</p>`; guarda();
  $('#hud').style.display = 'none'; const or = car.orden(), t = car.yo.fin, fm = s => `${s / 60 | 0}:${(s % 60).toFixed(1).padStart(4, '0')}`;
  const sig = o.propio ? '' : o.j < 2 ? (S.vol[o.clave] & 1 ? `${o.i}|${o.j + 1}` : '') : '';
  const v = velo(`<div class="num pu">${p === 1 ? '¡Has ganado!' : p + 'º puesto'}</div>${o.propio ? '' : `<div class="premio">${[['Podio', 1], ['Ganar', 2], ['Volante de la pista', 4]].map(([n, b], i) => `<div class="${gano & b ? 'si' : ''}" style="--i:${i}"><div class="${(gano | antes) & b ? '' : 'no'}">${IC.volante}</div>${n}</div>`).join('')}</div>`}${extra}
  <div class="clas">${or.map((c, i) => `<div class="${c.yo ? 'yo' : ''}"><b>${i + 1}</b><span>${esc(c.n)}</span>${c.fin ? fm(c.fin) : ''}</div>`).join('')}</div><div class="ficha" style="align-self:center;color:#fff">${IC.tuerca}+${premio} tuercas</div>
  <div class="dos"><button class="bt az" data-f="repite">Repetir</button>${sig ? `<button class="bt" data-f="correr" data-v="${sig}">Siguiente</button>` : `<button class="bt" data-f="finSale">${jefeOK ? 'Seguir' : 'Salir'}</button>`}</div>${sig ? '<button class="bt bl" data-f="sale">Salir</button>' : ''}`); $('.carta', v).classList.add('fin', 'ancho');
  ACC.finSale = () => { if (jefeOK && !S.visto[m.id + 'fin']) { S.visto[m.id + 'fin'] = 1; guarda(); dialogo(m.fin, () => aventura()); } else ACC.sale(); };
}
// teclado (para jugar en ordenador)
const TEC = { ArrowLeft: 'i', a: 'i', A: 'i', ArrowRight: 'd', d: 'd', D: 'd', ' ': 'deriva', Shift: 'turbo', ArrowUp: 'turbo', w: 'turbo', ArrowDown: 'freno', s: 'freno' };
for (const [n, v] of [['keydown', 1], ['keyup', 0]]) addEventListener(n, e => { if (!car || /INPUT|SELECT/.test(e.target.tagName)) return; const k = TEC[e.key]; if (k) { e.preventDefault(); tec[k] = v; if (k.length === 1) inp.dir = (tec.d ? 1 : 0) - (tec.i ? 1 : 0); else inp[k] = !!v; } if (v && !e.repeat) { if (e.key === 'e' || e.key === 'Enter') car.usar(car.yo); if (e.key === 'Escape') pausa ? ACC.sigueC() : ACC.pausa(); } });

// ---------- bucle ----------
const med = { t: 0, n: 0 }; let ult = 0;
function cuadro(now) {
  requestAnimationFrame(cuadro); const real = Math.min(.25, (now - ult) / 1000 || .016), dt = Math.min(.05, real); ult = now;
  if (car) {
    if (!pausa) { const n = dt > .022 ? 2 : 1; for (let i = 0; i < n; i++) car.paso(dt / n, inp); if (car.estado !== 'fin') { pintaHud(); son.motor(car.yo.v * (car.yo.aire ? 1.25 : 1)); if (sug.length && car.tc > sug[0][0]) msg(sug.shift()[1], 3200); }
      med.t += real; if (++med.n >= 70) { const m = med.t / med.n; if (m > .0235 && calidad < 3 && !juego.fija) { calidad++; medir(); if (calidad >= 2) car.esc.sol.castShadow = false; } med.t = med.n = 0; } }
    ren.render(car.esc, car.cam);
  } else if (esce?.esc) { esce.paso(dt); ren.render(esce.esc, esce.cam); }
}
const juego = window.juego = { S, ED, get car() { return car; }, empezar, casa, aventura, editor, taller, persona, dialogo, inp, D, final, fija: false };
document.fonts?.load('20px "Racing Sans One"').catch(() => { }); medir(); garaje = new Garaje(); casa(); $('#carga').style.display = 'none'; requestAnimationFrame(cuadro);
