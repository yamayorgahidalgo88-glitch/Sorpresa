// Edificios, adornos y hábitats. Centro en (0,0), suelo en y=0, fachada hacia +Z.
import * as T from '../../vendor/three.module.min.js';
import { kit, MAT } from './mesh.js'; import { water } from './textures.js'; import { readGLB } from './glb.js';
import { spots } from '../systems/animalAI.js';
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const C = { wood: '#b57a48', dark: '#7a4c2e', cream: '#fff1d6', coral: '#f2695c', teal: '#1f9c9a', navy: '#24466b', sun: '#ffc145', leaf: '#4f9e4a', leaf2: '#3c8246', sand: '#e9cd92', stone: '#b9b4ad', stone2: '#8f8b8a' };
const V = new T.Vector3(), tone = new T.Color(), mixc = (a, b, t) => '#' + tone.set(a).lerp(new T.Color(b), Math.max(0, Math.min(1, t))).getHexString();
// copa de hojas: láminas repartidas por un volumen, con la sombra por dentro y por debajo
const canopy = (k, cell, dark, light, x, y, z, rx, ry, rz, n, size, r, core = .7) => {
  const nor = v => v.set((v.x - x) / rx, (v.y - y) / ry + .35, (v.z - z) / rz), col = (a, b, c) => mixc(dark, light, .12 + .5 * ((b - y) / ry + .7) + .32 * (Math.hypot((a - x) / rx, (c - z) / rz) - .6));
  if (core) k.ball(mixc(dark, '#1d3018', .35), x, y, z, rx * core, ry * core, rz * core, 0, 0, 0, 7);
  for (let i = 0; i < n; i++) { const h = 1 - 2 * (i + .5) / n, a = i * 2.39996 + r() * .5, q = Math.sqrt(1 - h * h), f = .74 + r() * .24, s = size * (.8 + r() * .45), px = x + Math.cos(a) * q * rx * f, py = y + h * ry * f, pz = z + Math.sin(a) * q * rz * f; k.card(cell, col, px, py - s * .42, pz, s, s, -h * .9 + (r() - .5) * .7, Math.PI / 2 - a + (r() - .5) * .9, 0, nor); }
  return k;
};
export const tree = (k, x, z, s = 1, t = 'roble') => {
  const r = rnd(Math.round(Math.abs(x * 91 + z * 57 + s * 131)) + t.length * 7 + 1); for (let i = 0; i < 3; i++) r();
  const roots = (c, w) => { for (let i = 0; i < 4; i++) { const a = i * 1.6 + r(); k.limb(c, [x + Math.cos(a) * w * 2.3, -.01, z + Math.sin(a) * w * 2.3], [x, .16 * s, z], w * .3, w * .75, 5); } };
  if (t === 'roble') { const b = '#6a4f38'; roots(b, .075 * s); k.limb(b, [x, 0, z], [x + .02 * s, .55 * s, z], .085 * s, .06 * s, 8); for (const [a, h] of [[.5, .82], [2.6, .86], [4.5, .9]]) k.limb(b, [x + .02 * s, .46 * s, z], [x + Math.cos(a) * .24 * s, h * s, z + Math.sin(a) * .24 * s], .045 * s, .02 * s, 5); canopy(k, 'hoja', '#3f6a2b', '#8fb552', x, .98 * s, z, .47 * s, .36 * s, .46 * s, 30, .36 * s, r); canopy(k, 'hoja', '#47732f', '#a2c463', x + .12 * s, 1.2 * s, z + .06 * s, .3 * s, .24 * s, .3 * s, 14, .32 * s, r); }
  if (t === 'abeto') { roots('#5b4232', .05 * s); k.limb('#5b4232', [x, 0, z], [x, 1.45 * s, z], .06 * s, .012 * s, 7); for (let i = 0; i < 7; i++) { const y = (.3 + i * .18) * s, l = (.56 - i * .068) * s, n = 9 - (i >> 1); for (let j = 0; j < n; j++) { const a = j / n * 6.283 + i * .5 + r() * .25; k.card('abeto', (a_, b_, c_) => mixc('#1f3f2c', '#57875a', Math.hypot(a_ - x, c_ - z) / (.55 * s) * .75 + i * .03), x, y + .06 * s, z, l * .85, l, Math.PI / 2 + .1, a, 0, v => v.set((v.x - x) * 1.6, .55 * s, (v.z - z) * 1.6), -.28); } } k.card('abeto', '#5f8f60', x, 1.32 * s, z, .2 * s, .28 * s); k.card('abeto', '#5f8f60', x, 1.32 * s, z, .2 * s, .28 * s, 0, 1.57); }
  if (t === 'palmera') { let p = [x, 0, z]; for (let i = 1; i < 9; i++) { const n = [x + .011 * i * i * s * .5, i * .145 * s, z]; k.limb(i % 2 ? '#8d7355' : '#7c6449', p, n, (.064 - i * .003) * s, (.052 - i * .003) * s, 8); p = n; } for (let i = 0; i < 13; i++) { const a = i * 2.4, up = (i % 3) * .34; k.card('palma', (a_, b_, c_) => mixc('#3f6b2c', '#9dbb58', .25 + up * .5 + (b_ - p[1]) / s), p[0], p[1] - .01, z, .34 * s, (.66 - up * .12) * s, .95 - up, a, 0, v => v.set((v.x - p[0]) * .8, .5 * s, (v.z - z) * .8), 1.0); } for (const [a, b] of [[.05, .04], [-.05, .02], [.0, -.055]]) k.ball('#6a4a2c', p[0] + a * s, p[1] - .05 * s, z + b * s, .042 * s, .05 * s, .042 * s, 0, 0, 0, 7); }
  if (t === 'acacia') { const b = '#77604a'; roots(b, .05 * s); k.limb(b, [x, 0, z], [x + .05 * s, .42 * s, z], .055 * s, .042 * s, 7); for (const [a, h, q] of [[.3, .8, .36], [1.9, .84, .3], [3.4, .78, .38], [5, .86, .28]]) { k.limb(b, [x + .05 * s, .4 * s, z], [x + .05 * s + Math.cos(a) * q * s, h * s, z + Math.sin(a) * q * s], .03 * s, .01 * s, 5); canopy(k, 'fina', '#5f7434', '#b5bd62', x + .05 * s + Math.cos(a) * q * s, (h + .05) * s, z + Math.sin(a) * q * s, .3 * s, .085 * s, .3 * s, 11, .27 * s, r, .6); } }
  return k;
};
const bush = (k, x, z, s, r, flor) => { canopy(k, 'hoja', '#3c6a2c', '#8db655', x, .26 * s, z, .36 * s, .27 * s, .36 * s, 20, .26 * s, r); if (flor) for (let i = 0; i < 9; i++) { const a = i * 2.4, q = .35 + r() * .5; k.ball(flor, x + Math.cos(a) * .36 * s * q, (.3 + .22 * (1 - q * .6)) * s, z + Math.sin(a) * .36 * s * q, .035 * s, .03 * s, .035 * s, 0, 0, 0, 6); } return k; };
export const shrub = (k, s = 1, seed = 5) => bush(k, 0, 0, s, rnd(seed));
export const tuft = (k, x, z, s, dark = '#4f7a30', light = '#a5c463', a = 0, cell = 'hierba') => { for (const q of [0, 1.05, 2.1]) k.card(cell, (a_, b_) => mixc(dark, light, b_ / s), x, -.01, z, s * .95, s, (q - 1) * .12, a + q); return k; };
const flower = (k, x, z, c, s = 1) => k.limb('#4f9e4a', [x, 0, z], [x, .16 * s, z], .012).ball(c, x, .18 * s, z, .05 * s, .04 * s, .05 * s).ball(C.sun, x, .215 * s, z, .02 * s);
const B = {
  flores() { const k = kit().soft('#8a5a3a', 0, .05, 0, .9, .1, .9), r = rnd(5), c = ['#f2695c', '#ffc145', '#fff', '#c66bd0', '#ff9fb0']; for (let i = 0; i < 16; i++) flower(k, -.33 + (i % 4) * .22 + r() * .06, -.33 + Math.floor(i / 4) * .22 + r() * .06, c[Math.floor(r() * 5)], 1.1 + r() * .5); return k; },
  arbusto() { return bush(kit(), 0, 0, 1.2, rnd(9), '#f08fa6'); },
  roble() { return tree(kit(), 0, 0, 1.25, 'roble'); }, palmera() { return tree(kit(), -.12, 0, 1.3, 'palmera'); }, abeto() { return tree(kit(), 0, 0, 1.3, 'abeto'); },
};
export const WATER = water('#3d8f9c', .84, 1.2);
// Piezas del entorno (blender/entorno.py): todas con la misma textura, así que un hábitat entero es una sola malla.
let ENV = null; const M4 = new T.Matrix4(), Q = new T.Quaternion(), P3 = new T.Vector3(), S3 = new T.Vector3(), N3 = new T.Matrix3(), UPY = new T.Vector3(0, 1, 0);
export const envGeo = list => {                                                       // list: [pieza, x, y, z, giro, escala x, y, z]
  let nv = 0, ni = 0; for (const [k] of list) { const g = ENV.geos[k]; nv += g.attributes.position.count; ni += g.index.count; } const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), ix = new Uint32Array(ni); let v = 0, n = 0;
  for (const [k, x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = sx, sz = sx] of list) { const g = ENV.geos[k], { position: p, normal: o, uv: u } = g.attributes; M4.compose(P3.set(x, y, z), Q.setFromAxisAngle(UPY, ry), S3.set(sx, sy, sz)); N3.getNormalMatrix(M4); for (let i = 0; i < g.index.count; i++) ix[n++] = v + g.index.getX(i); for (let i = 0; i < p.count; i++, v++) { V.fromBufferAttribute(p, i).applyMatrix4(M4).toArray(pos, v * 3); V.fromBufferAttribute(o, i).applyMatrix3(N3).normalize().toArray(nor, v * 3); uv[v * 2] = u.getX(i); uv[v * 2 + 1] = u.getY(i); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(ix, 1)); return g;
};
export const envMat = () => ENV.mat, envMesh = (...l) => { const m = new T.Mesh(envGeo(l), ENV.mat); m.castShadow = m.receiveShadow = true; return m; };
const PENS = {};
function pen(biome, w, h) {
  const k = kit(), r = rnd(w * 31 + biome.length * 7), L = -w / 2, Z = -h / 2, s = spots(w, h), pond = [L + s.pond[0], Z + s.pond[1], s.pond[2]], wet = biome === 'humedal' || biome === 'hielo', E = [];
  k.soft({ humedal: '#7f9f55', sabana: '#cfae6c', bosque: '#6c8248', hielo: '#d3dde2' }[biome], 0, -.02, 0, w, .12, h);
  for (let a = 0; a < 4; a++) { const n = a % 2 ? h : w, q = (n - .26) / n, d = ((a % 2 ? w : h) - .26) / 2, c = Math.cos(a * Math.PI / 2), e = Math.sin(a * Math.PI / 2); for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * q; E.push(['valla_' + biome, c * u + e * d, .03, c * d - e * u, a * Math.PI / 2, q, .92 + r() * .16, 1]); } }
  const B = -Z, R = -L, put = (n, x, z, a = r() * 6, sc = 1, y = .03) => E.push([n, x, y, z, a, sc]);
  if (biome === 'humedal') { for (let i = 0; i < 46; i++) { const a = Math.floor(r() * 4), t = r() - .5, x = a % 2 ? (a - 2) * (w / 2 - .24 - r() * .2) : t * (w - .5), z = a % 2 ? t * (h - .5) : (a - 1) * (h / 2 - .24 - r() * .2), q = .3 + r() * .22; if (a === 2 && r() < .6) continue; k.card('junco', (a_, b_) => mixc('#4b6d2f', '#a9b765', b_ / .5), x, .03, z, .3, q * 1.5, (r() - .5) * .2, r() * 3); } tree(k, L + .6, Z + .65, .9); put('roca2', R - .62, B - .55); put('nenufar', pond[0] + pond[2] * .45, pond[1] - .25, 1, 1.1, .062); put('nenufar', pond[0] - pond[2] * .5, pond[1] + .2, 4, .9, .062); }
  if (biome === 'sabana') { tree(k, L + .8, Z + .9, 1.5, 'acacia'); tree(k, L + .7, B - .8, 1.1, 'acacia'); put('roca_s', R - .85, B - .8, .4); put('roca_s', L + 1.7, Z + .55, 2, .5); }
  if (biome === 'bosque') { tree(k, L + .62, Z + .62, 1.15, 'abeto'); tree(k, L + 1.35, Z + .55, .85, 'abeto'); tree(k, R - .6, B - .62, 1.05, 'abeto'); tree(k, L + .6, B - .65, .9); put('tronco', .2, B - .6, .15); put('roca1', w > 5 ? .2 : 2 - w / 2 + .3, Z + .62, .8, .8); }
  if (biome === 'hielo') { put('roca_h', L + .85, Z + .75, .3, 1.35); put('roca_h', R - .7, B - .62, 2.4, .75); put('roca_h', L + .6, B - .55, 4, .55); }
  if (wet) E.push([biome === 'hielo' ? 'orilla_h' : 'orilla', pond[0], .035, pond[1], 1.3, pond[2] * .99, 1, pond[2] * .99]);
  const keep = (x, z) => wet && Math.hypot(x - pond[0], z - pond[1]) < pond[2] + .2 || Math.hypot(x - L - s.food[0], z - Z - s.food[1]) < .7;
  if (biome !== 'hielo') { const [d, c, n, t] = { humedal: ['#456f2c', '#a3bd5c', 26, .2], sabana: ['#8f7433', '#e6cd85', 34, .26], bosque: ['#3f5f2a', '#8ba455', 26, .18] }[biome]; for (let i = 0; i < n; i++) { const x = L + .35 + r() * (w - .7), z = Z + .35 + r() * (h - .7); if (!keep(x, z)) tuft(k, x, z, t * (.7 + r() * .7), d, c, r() * 3); } }
  if (biome === 'bosque') for (let i = 0; i < 4; i++) bush(k, L + .5 + r() * (w - 1), i % 2 ? Z + .5 : B - .5, .5 + r() * .25, r);
  E.push([biome === 'hielo' ? 'cubo' : 'comedero', L + s.food[0], .04, Z + s.food[1], 0, biome === 'hielo' ? 1.15 : 1]); return { kit: k.geo(), env: envGeo(E), pond: wet && pond };
}
function habitat(biome, w, h, lvl) {
  const o = PENS[[biome, w, h]] ||= pen(biome, w, h), G = new T.Group(); for (const [g, m] of [[o.kit, MAT], [o.env, ENV.mat]]) { const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; G.add(q); }
  if (o.pond) { const p = new T.Mesh(o.disc ||= new T.CircleGeometry(o.pond[2], 26), WATER); p.rotation.x = -Math.PI / 2; p.position.set(o.pond[0], .062, o.pond[1]); p.receiveShadow = true; G.add(p); }
  if (lvl > 1) G.add(flags(w / 2 - .13, h / 2 - .13, lvl)); return G;
}
// Edificios modelados en blender/edificios.py: una malla y una textura por tipo, más la parte que gira si la tiene.
const LIB = {}, MODELS = ['limonada', 'empanadas', 'almacen', 'recuerdos', 'clinica', 'comedor', 'tiovivo', 'fuente', 'veleta', 'banco', 'farola', 'faro', 'caja', 'globo', 'nido'], SPIN = { tiovivo: [[0, 0, 0], 'y', .5], veleta: [[0, 1.56, .62], 'z', .9] };
export const loadBuildings = () => Promise.all([(async () => { const g = await readGLB('assets/edificios/entorno.glb'); ENV = { ...g, mat: new T.MeshLambertMaterial({ map: g.tex.color }) }; })(), ...MODELS.map(async k => { const g = await readGLB(`assets/edificios/${k}.glb`); LIB[k] = { ...g, mat: new T.MeshLambertMaterial({ map: g.tex.color }) }; })]);
const part = (k, n = 'cuerpo') => { const m = new T.Mesh(LIB[k].geos[n], LIB[k].mat); m.castShadow = m.receiveShadow = true; return m; };
const FLAGS = {}, flags = (x, z, lvl) => { const m = new T.Mesh(FLAGS[[x, z, lvl]] ||= envGeo(Array.from({ length: lvl - 1 }, (_, i) => ['senal' + (1 + i % 2), i ? x : -x, 0, z, i ? Math.PI : 0])), ENV.mat); m.castShadow = true; return m; };
const cache = {};
export function makeItem(type, def, lvl = 1) {
  const g = new T.Group(); if (def.cat === 'habitat') { g.add(habitat(def.biome, def.w, def.h, lvl)); return g; }
  if (LIB[type]) { g.add(part(type)); if (SPIN[type]) { const [p, ax, v] = SPIN[type], s = part(type, 'gira'); s.position.set(...p); s.userData.spin = [ax, v]; g.add(s); g.userData.spinner = s; } }
  else { const m = new T.Mesh(cache[type] ||= B[type]().geo(), MAT); m.castShadow = m.receiveShadow = true; g.add(m); }
  if (lvl > 1) g.add(flags(def.w / 2 - .1, def.h / 2 - .1, lvl));
  return g;
}
export function scaffold(w, h) { const k = kit().box('#d8b678', 0, .03, 0, w - .1, .06, h - .1); for (const x of [-1, 1]) for (const z of [-1, 1]) k.limb(C.wood, [x * (w / 2 - .2), 0, z * (h / 2 - .2)], [x * (w / 2 - .2), 1, z * (h / 2 - .2)], .05); for (const y of [.5, .95]) { for (const z of [-1, 1]) k.soft('#d9a066', 0, y, z * (h / 2 - .2), w - .3, .07, .07); for (const x of [-1, 1]) k.soft('#d9a066', x * (w / 2 - .2), y, 0, .07, .07, h - .3); } return k.soft(C.stone, -.2, .15, 0, .5, .24, .4).soft(C.wood, .35, .12, .2, .6, .18, .25).mesh(); }
export const crate = () => part('caja');
export const balloon = () => part('globo');
export const lighthouse = () => part('faro');
