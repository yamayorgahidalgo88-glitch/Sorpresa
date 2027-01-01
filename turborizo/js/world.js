// Mundos: cielo, suelo, decorado, malla de la pista y bestias gigantes
import { THREE, Bolsa, MAT, esf, caja, cil, cono, toro, caps, cubo, rnd } from './kit.js';
import { HW } from './track.js';
const PI = Math.PI;
export const TEMA = {
  ciudad: { cielo: ['#1677e8', '#7cc8ff', '#eaf8ff'], suelo: ['#5ecb52', '#4fb847'], niebla: '#bfe6ff', sol: ['#fff3d6', 2.7], amb: ['#cfe8ff', '#5f9a55', 1.0], pista: '#ff7a1a', borde: '#1457ff', linea: '#ffe14a', dir: [60, 90, 40] },
  desierto: { cielo: ['#2f8fe0', '#ffd08a', '#fff0c9'], suelo: ['#eeb468', '#e3a354'], niebla: '#ffdca6', sol: ['#ffe6b8', 2.9], amb: ['#ffe9c9', '#c07a3c', .95], pista: '#14a5c9', borde: '#ffffff', linea: '#ffffff', dir: [-50, 80, 60] },
  volcan: { cielo: ['#2a1248', '#c2347a', '#ff9a4a'], suelo: ['#3d2a3c', '#4a3145'], niebla: '#a8406a', sol: ['#ffc49a', 2.3], amb: ['#ff9ac0', '#a83418', 1.05], pista: '#ffc21a', borde: '#8a1fd0', linea: '#ff4a1a', dir: [40, 70, -60] },
  fortaleza: { cielo: ['#0b0a2a', '#2c2270', '#4f9a8a'], suelo: ['#262a4a', '#2d3156'], niebla: '#2f2f72', sol: ['#bfc8ff', 1.9], amb: ['#9aa4ff', '#2a6a4a', 1.25], pista: '#7a3cf0', borde: '#36e27b', linea: '#36e27b', dir: [-40, 90, -30] },
};

function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }

export function ambiente(esc, id, sombras = true) {
  const T = TEMA[id];
  esc.fog = new THREE.Fog(T.niebla, 130, 620);
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(T.cielo[0]) }, b: { value: new THREE.Color(T.cielo[1]) }, c: { value: new THREE.Color(T.cielo[2]) } },
    vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 p; uniform vec3 a,b,c; void main(){ float h=normalize(p).y; vec3 k=mix(c,b,smoothstep(0.,.22,h)); k=mix(k,a,smoothstep(.15,.75,h)); gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'
  }));
  cielo.renderOrder = -1; esc.add(cielo);
  esc.add(new THREE.HemisphereLight(T.amb[0], T.amb[1], T.amb[2] * .6));
  const sol = new THREE.DirectionalLight(T.sol[0], T.sol[1]); sol.position.set(...T.dir); esc.add(sol, sol.target); sol.dir = new THREE.Vector3(...T.dir).normalize();
  if (sombras) { sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); const c = sol.shadow.camera; c.left = c.bottom = -38; c.right = c.top = 38; c.near = 20; c.far = 200; sol.shadow.bias = -.0012; sol.shadow.normalBias = .05; }
  esc.sol = sol; esc.cielo = cielo; return T;
}
function suelo(esc, T, id) {
  const t = lienzo(256, 256, g => {
    g.fillStyle = T.suelo[0]; g.fillRect(0, 0, 256, 256); g.fillStyle = T.suelo[1];
    if (id === 'ciudad') { g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); }
    else if (id === 'fortaleza') { g.fillRect(0, 0, 250, 250); g.fillStyle = '#3c4274'; for (const [x, y] of [[12, 12], [236, 12], [12, 236], [236, 236]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } }
    else { const r = rnd(5); for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 34, 4 + r() * 7, 0, 0, 7); g.fill(); } }
  }); t.repeat.set(75, 75);
  const m = new THREE.Mesh(new THREE.CircleGeometry(850, 48), new THREE.MeshStandardMaterial({ map: t, roughness: 1, envMapIntensity: .25 })); m.rotation.x = -PI / 2; m.receiveShadow = true; esc.add(m);
}

// ---------- malla de la pista ----------
export function mallaPista(tr, T, o = {}) {
  const G = new THREE.Group(), { N, ds, pos, U, R } = tr;
  const tira = (perfil, color, conUV, filtro) => {        // perfil: [[r,u],[r,u]] por cara
    const P = [], V = [], C = [], I = [], col = new THREE.Color(); let n = 0;
    for (const [a, b, c] of perfil) for (let i = 0; i < N; i++) {
      const j = (i + 1) % N; if (tr.gap[i] || (filtro && !filtro(i))) continue;
      col.set(c || color); const ba = n;
      for (const [q, k] of [[i, 0], [j, 1]]) for (const [e, w] of [[a, 0], [b, 1]]) { const d = q * 3; P.push(pos[d] + R[d] * e[0] + U[d] * e[1], pos[d + 1] + R[d + 1] * e[0] + U[d + 1] * e[1], pos[d + 2] + R[d + 2] * e[0] + U[d + 2] * e[1]); V.push(w, (i + k) * ds / 13); C.push(col.r, col.g, col.b); n++; }
      I.push(ba, ba + 1, ba + 2, ba + 1, ba + 3, ba + 2);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(V, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  };
  const tex = lienzo(256, 256, g => {
    g.fillStyle = T.pista; g.fillRect(0, 0, 256, 256);
    g.globalAlpha = .1; g.fillStyle = '#000'; for (const x of [44, 128, 212]) g.fillRect(x - 1.5, 0, 3, 256); g.globalAlpha = .13; g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 6); g.globalAlpha = .1; g.fillStyle = '#000'; g.fillRect(0, 250, 256, 6); g.globalAlpha = 1;
    g.fillStyle = T.linea; g.fillRect(9, 0, 7, 256); g.fillRect(240, 0, 7, 256);
    g.globalAlpha = .85; g.beginPath(); g.moveTo(128, 88); g.lineTo(150, 118); g.lineTo(150, 142); g.lineTo(128, 112); g.lineTo(106, 142); g.lineTo(106, 118); g.fill();
  });
  const W = HW, cerr = i => tr.pieza[i] < 0;
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: .5, metalness: 0, envMapIntensity: .35, side: THREE.DoubleSide });
  const sup = new THREE.Mesh(tira([[[W, 0], [-W, 0]]], '#fff', 1, o.fantasma ? i => !cerr(i) : null), mat); sup.receiveShadow = true; G.add(sup);
  const caras = [[[W, 0], [W, .75], T.borde], [[W, .75], [W + .55, .75], T.borde], [[W + .55, .75], [W + .55, -.5], T.borde], [[W + .55, -.5], [-W - .55, -.5], T.borde], [[-W - .55, -.5], [-W - .55, .75], T.borde], [[-W - .55, .75], [-W, .75], T.borde], [[-W, .75], [-W, 0], T.borde]].map(([a, b, c]) => [b, a, c]);
  const bor = new THREE.Mesh(tira(caras, T.borde, 0, o.fantasma ? i => !cerr(i) : null), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, metalness: .05, envMapIntensity: .5, side: THREE.DoubleSide })); bor.castShadow = !!o.sombra; G.add(bor);
  if (o.fantasma) { const f = new THREE.Mesh(tira([[[W, 0], [-W, 0]]], '#fff', 1, cerr), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false })); G.add(f); }
  // flechas de turbo
  const q = { P: new THREE.Vector3(), T: new THREE.Vector3(), U: new THREE.Vector3(), R: new THREE.Vector3() };
  if (tr.pads.length) {
    const P = [], V = [], I = []; let n = 0;
    for (const s of tr.pads) for (let i = 0; i < 6; i++) { const b = n; for (const k of [0, 1]) { tr.at(s + (i + k) * 1.6, q); for (const e of [3, -3]) { P.push(q.P.x + q.R.x * e + q.U.x * .05, q.P.y + q.R.y * e + q.U.y * .05, q.P.z + q.R.z * e + q.U.z * .05); V.push(e > 0 ? 0 : 1, (i + k) / 2); n++; } } I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(V, 2)); g.setIndex(I);
    const t = lienzo(64, 64, g => { g.fillStyle = '#0d1b4a'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#4af0ff'; g.beginPath(); g.moveTo(32, 6); g.lineTo(60, 34); g.lineTo(60, 52); g.lineTo(32, 24); g.lineTo(4, 52); g.lineTo(4, 34); g.fill(); });
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); G.add(m); G.flechas = t;
  }
  // túneles de aros
  const aros = new Bolsa(), mm = new THREE.Matrix4(), eu = new THREE.Euler(); let hay = 0;
  for (const [a, b] of tr.tuneles) for (let s = a + 2, i = 0; s < b; s += 5, i++) { tr.at(s, q); mm.makeBasis(q.R.clone().negate(), q.U, q.T); eu.setFromRotationMatrix(mm); aros.add(toro(.05, PI, 20, 8), i % 2 ? 'luz' : 'brillo', i % 2 ? '#4af0ff' : T.borde, { p: q.P.toArray(), r: [eu.x, eu.y, eu.z], s: [W + 1, W + .6, 7] }); hay = 1; }
  if (hay) G.add(aros.malla());
  // pilares
  const pl = [], paso = Math.round(16 / ds);
  for (let i = 4; i < N; i += paso) {
    const a = i * 3; if (tr.gap[i] || U[a + 1] < .75 || pos[a + 1] < 2.4) continue; const y = pos[a + 1];
    let ok = 1; for (let k = 0; k < N; k += 3) { const b = k * 3; if (pos[b + 1] < y - 4 && (pos[b] - pos[a]) ** 2 + (pos[b + 2] - pos[a + 2]) ** 2 < 62) { ok = 0; break; } } if (ok) pl.push([pos[a], y - .4, pos[a + 2]]);
  }
  if (pl.length) { const im = new THREE.InstancedMesh(cil(.8, 1.15, 10), new THREE.MeshStandardMaterial({ color: '#f4f6fa', roughness: .5 }), pl.length), m = new THREE.Matrix4(); pl.forEach(([x, y, z], i) => { m.makeScale(.7, y, .7); m.setPosition(x, y / 2, z); im.setMatrixAt(i, m); }); G.add(im); }
  // arco de salida
  const s0 = o.salida ?? tr.salida; tr.at(s0, q); const ar = new Bolsa();
  for (const s of [1, -1]) { ar.add(cil(1, 1, 16), 'brillo', s > 0 ? '#e8202a' : '#1457ff', { p: [s * (W + 1.3), 4, 0], s: [.6, 9.6, .6] }); ar.add(esf(), 'brillo', '#ffc400', { p: [s * (W + 1.3), 9.2, 0], s: 1 }); }
  ar.add(cubo(.2), 'brillo', '#15171c', { p: [0, 7.4, 0], s: [2 * W + 2.4, 2.4, .7] });
  for (let x = 0; x < 20; x++) for (let y = 0; y < 2; y++) if ((x + y) % 2) { ar.add(caja(), 'mate', '#ffffff', { p: [-W + .27 + x * (2 * W / 20), 6.75 + y * 1.1, 0], s: [.55, .55, .76] }); }
  for (let x = 0; x < 10; x++) for (let y = 0; y < 2; y++) ar.add(caja(), 'mate', (x + y) % 2 ? '#ffffff' : '#15171c', { p: [-W + 1.1 * (x + .5), .03, (y - .5) * 1.1], s: [1.1, .02, 1.1] });
  const am = ar.malla(); mm.makeBasis(q.R.clone().negate(), q.U, q.T); am.quaternion.setFromRotationMatrix(mm); am.position.copy(q.P); G.add(am);
  return G;
}

// ---------- decorado ----------
const PROPS = {
  ciudad(r) {
    const l = [], col = ['#ff5a4a', '#ffc21a', '#2f7bff', '#ffffff', '#ff8ac0', '#14c8a0'];
    for (let k = 0; k < 4; k++) { const b = new Bolsa(), h = [16, 26, 38, 11][k], w = [9, 8, 9, 12][k], c = col[k], c2 = col[(k + 3) % 6]; b.add(cubo(.06), 'mate', c, { p: [0, h / 2, 0], s: [w, h, w] }); b.add(cubo(.1), 'mate', c2, { p: [0, h + .4, 0], s: [w * 1.08, 1.2, w * 1.08] }); for (let y = 3; y < h - 2; y += 4) for (const q of [0, PI / 2]) b.add(caja(), 'brillo', '#bfe8ff', { p: [0, y, 0], r: [0, q, 0], s: [w * .66, 1.9, w * 1.015] }); for (const [x, z] of [[-.25, -.25], [.25, .25], [-.25, .25], [.25, -.25]]) b.add(cil(1, 1, 14), 'mate', c, { p: [x * w, h + 1.5, z * w], s: [w * .15, 1.2, w * .15] }); l.push([b, w * .75, 16]); }
    { const b = new Bolsa(); b.add(cil(.7, 1, 8), 'mate', '#9a5a2c', { p: [0, 1.5, 0], s: [.6, 3, .6] }); b.add(esf(12, 8), 'mate', '#2fa84a', { p: [0, 4.6, 0], s: 2.5 }); b.add(esf(10, 8), 'mate', '#48c55c', { p: [1, 5.9, .5], s: 1.6 }); l.push([b, 2.5, 46]); }
    { const b = new Bolsa(); b.add(esf(18, 12), 'brillo', '#ff4fa8', { p: [0, 3.2, 0], s: 3.2 }); b.add(toro(.16), 'brillo', '#ffffff', { p: [0, 3.2, 0], r: [.6, .3, 0], s: 3.15 }); l.push([b, 3.5, 9]); }
    return l;
  },
  desierto(r) {
    const l = [];
    for (let k = 0; k < 3; k++) { const b = new Bolsa(), h = [22, 34, 14][k], w = [13, 11, 17][k]; for (let i = 0; i < 5; i++) b.add(cil(.93, 1, 9), 'mate', ['#c9562c', '#e57a3c', '#b8482a', '#f0934a', '#d2622e'][i], { p: [Math.sin(i * 2) * .5, h * (i + .5) / 5, Math.cos(i * 3) * .5], r: [0, i * .5, 0], s: [w * (1 - i * .07), h / 5 + .1, w * (1 - i * .07)] }); l.push([b, w, 11]); }
    { const b = new Bolsa(), c = '#2f9e4f'; b.add(caps(.5, 2.6), 'mate', c, { p: [0, 3.2, 0], s: [1.9, 1.9, 1.9] }); for (const s of [1, -1]) { b.add(caps(.3, .8), 'mate', c, { p: [s * 1.5, 3.2 + s * .5, 0], r: [0, 0, PI / 2], s: 1.5 }); b.add(caps(.3, 1.1), 'mate', c, { p: [s * 2.3, 4.5 + s * .5, 0], s: 1.5 }); } b.add(esf(8, 6), 'mate', '#ff4fa8', { p: [0, 6.9, 0], s: .6 }); l.push([b, 3, 48]); }
    { const b = new Bolsa(); b.add(esf(7, 5), 'mate', '#c97a48', { p: [0, .7, 0], r: [.2, .5, 0], s: [2.3, 1.5, 1.8] }); b.add(esf(6, 5), 'mate', '#dc9058', { p: [2.1, .4, .8], s: [1.1, .9, 1] }); l.push([b, 3, 34]); }
    return l;
  },
  volcan(r) {
    const l = [];
    { const b = new Bolsa(); b.add(cil(.28, 1, 14), 'mate', '#4a2a44', { p: [0, 20, 0], s: [30, 40, 30] }); b.add(cil(1, 1, 14), 'luz', '#ff7a1a', { p: [0, 40.05, 0], s: [7.6, .2, 7.6] }); for (let i = 0; i < 7; i++) { const a = i * .9; b.add(caps(.5, 4), 'luz', i % 2 ? '#ff5a1a' : '#ffa62a', { p: [Math.sin(a) * 15, 27 - (i % 3) * 3, Math.cos(a) * 15], r: [Math.cos(a) * -.5, 0, Math.sin(a) * .5], s: [1.2, 3, 1.2] }); } l.push([b, 31, 5]); }
    { const b = new Bolsa(); for (let i = 0; i < 6; i++) { const a = i * 1.1; b.add(cil(1, 1, 6), 'mate', i % 2 ? '#5b3a56' : '#6b4562', { p: [Math.sin(a) * 2, 2 + i * .7, Math.cos(a) * 2], s: [1.5, 4 + i * 1.4, 1.5] }); } l.push([b, 4, 30]); }
    { const b = new Bolsa(); b.add(cil(1, 1, 18), 'luz', '#ff6a1a', { p: [0, .06, 0], s: [8, .1, 6] }); b.add(cil(1, 1, 16), 'luz', '#ffc23a', { p: [.6, .09, .4], s: [5, .12, 3.6] }); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; b.add(esf(7, 5), 'mate', '#33202f', { p: [Math.sin(a) * 8, .2, Math.cos(a) * 6], s: [1.7, 1, 1.5] }); } l.push([b, 9, 26]); }
    { const b = new Bolsa(); for (let i = 0; i < 5; i++) { const a = i * 1.26; b.add(cono(6), 'brillo', i % 2 ? '#ff4fd0' : '#b45aff', { p: [Math.sin(a) * 1, 2 + i % 2, Math.cos(a) * 1], r: [Math.cos(a) * .4, 0, -Math.sin(a) * .4], s: [.8, 4.6, .8] }); } l.push([b, 2.5, 26]); }
    return l;
  },
  fortaleza(r) {
    const l = [];
    for (let k = 0; k < 3; k++) { const b = new Bolsa(), h = [30, 20, 44][k], w = [6, 9, 5][k]; b.add(cil(.85, 1, 12), 'mate', ['#4a3a7a', '#39406e', '#553a6a'][k], { p: [0, h / 2, 0], s: [w, h, w] }); b.add(toro(.14), 'mate', '#c8622a', { p: [0, h, 0], r: [PI / 2, 0, 0], s: [w * .9, w * .9, w * 1.4] }); for (let y = 4; y < h - 3; y += 6) for (let i = 0; i < 6; i++) b.add(cubo(), 'luz', (y / 2 + i) % 3 < 1 ? '#36e27b' : '#ffcf3a', { p: [Math.sin(i * 1.047) * w * .94, y, Math.cos(i * 1.047) * w * .94], r: [0, i * 1.047, 0], s: [1.1, 1.8, .5] }); l.push([b, w, 12]); }
    { const b = new Bolsa(), e = (x, y, R, c) => { b.add(cil(1, 1, 20), 'cromo', c, { p: [x, y, 0], r: [PI / 2, 0, 0], s: [R, 1.4, R] }); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; b.add(caja(), 'cromo', c, { p: [x + Math.cos(a) * R, y + Math.sin(a) * R, 0], r: [0, 0, a], s: [R * .36, R * .3, 1.4] }); } b.add(cil(1, 1, 16), 'mate', '#1d1f3a', { p: [x, y, 0], r: [PI / 2, 0, 0], s: [R * .4, 1.6, R * .4] }); }; e(0, 7, 6, '#c8622a'); e(8.6, 5, 3.6, '#8a90a6'); l.push([b, 11, 14]); }
    { const b = new Bolsa(); for (let i = 0; i < 9; i++) b.add(cubo(), 'cromo', ['#c8622a', '#8a90a6', '#7a4a8a', '#b9a24a'][i % 4], { p: [Math.sin(i * 2.1) * 2.2, .9 + (i % 3) * 1.1, Math.cos(i * 1.7) * 2.2], r: [i, i * .7, i * .4], s: [2.2, 1.3, 1.7] }); l.push([b, 4.5, 30]); }
    return l;
  },
};
function decorado(esc, id, tr, evita) {
  const r = rnd(tr.N * 7 + 3), c = tr.caja, caben = (x, z, d) => !tr.cerca(x, z, d + HW + 3.5) && !evita.some(e => Math.hypot(e.x - x, e.z - z) < d + 13), puestos = [];
  for (const [b, rad, n] of PROPS[id](r)) {
    const M = []; let int = 0;
    while (M.length < n && int++ < n * 14) {
      const lejos = rad > 12 ? 90 : 0, an = r() * PI * 2, d = lejos ? c.r + 40 + r() * 120 : Math.sqrt(r()) * (c.r + 75), x = c.cx + Math.sin(an) * d, z = c.cz + Math.cos(an) * d;
      if (!caben(x, z, rad) || puestos.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2] + rad)) continue; puestos.push([x, z, rad]);
      const e = .8 + r() * .55; M.push(new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), id === 'ciudad' ? Math.floor(r() * 4) * PI / 2 : r() * 6.3), new THREE.Vector3(e, e * (.85 + r() * .4), e)));
    }
    if (!M.length) continue;
    for (const k in b.g) { const im = new THREE.InstancedMesh(b.geo(k), MAT[k], M.length); M.forEach((m, i) => im.setMatrixAt(i, m)); im.computeBoundingSphere(); esc.add(im); }
  }
  // montañas y nubes del fondo
  const fo = new Bolsa(), T = TEMA[id], cm = { ciudad: '#8fc7ee', desierto: '#eb9f62', volcan: '#7a3162', fortaleza: '#2d2a66' }[id];
  for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, R = 560 + r() * 60, h = 50 + r() * 90; fo.add(id === 'desierto' ? cil(.7, 1, 7) : id === 'fortaleza' ? cil(.9, 1, 6) : cono(7), 'mate', cm, { p: [c.cx + Math.sin(a) * R, h / 2 - 4, c.cz + Math.cos(a) * R], r: [0, r() * 6, 0], s: [50 + r() * 45, h, 50 + r() * 45] }); }
  const fm = fo.malla(); fm.traverse(m => m.castShadow = false); esc.add(fm);
  if (id === 'ciudad' || id === 'desierto') { const nb = new Bolsa(); for (let i = 0; i < 16; i++) { const a = r() * 6.28, R = 200 + r() * 260, x = c.cx + Math.sin(a) * R, z = c.cz + Math.cos(a) * R, y = 95 + r() * 60; for (let k = 0; k < 4; k++) nb.add(esf(10, 7), 'nube', '#ffffff', { p: [x + (k - 1.5) * 13, y + (k % 2) * 5, z + k * 3], s: [14 - Math.abs(k - 1.5) * 3, 8, 10] }); } const m = nb.malla({ nube: new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, transparent: true, opacity: .9 }) }); m.traverse(q => q.castShadow = false); esc.add(m); }
  else { const P = []; for (let i = 0; i < 400; i++) { const a = r() * 6.28, h = .12 + r() * .85, k = Math.sqrt(1 - h * h); P.push(Math.sin(a) * k * 820, h * 820, Math.cos(a) * k * 820); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); esc.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#fff', size: 2.4, sizeAttenuation: false, fog: false, transparent: true, opacity: .8 }))); }
}

// ---------- bestias ----------
export function cabezaBestia(t) {
  const b = new Bolsa(), ojo = (x, y, z, r, c = '#ffe14a') => { b.par(esf(), 'brillo', '#ffffff', { p: [x, y, z], s: r }); b.par(esf(), 'luz', c, { p: [x * 1.02, y, z + r * .55], s: r * .62 }); b.par(esf(), 'mate', '#0b0b0e', { p: [x * 1.03, y, z + r * .98], s: [r * .22, r * .5, r * .25] }); b.par(cubo(.3), 'mate', '#15171c', { p: [x, y + r * .95, z + r * .3], r: [.2, 0, .45], s: [r * 2.3, r * .5, r * 1.4] }); };
  const diente = (x, y, z, l, r = .3) => b.par(cono(8), 'brillo', '#fffbe8', { p: [x, y, z], r: [PI, 0, 0], s: [r, l, r] });
  if (t === 'pulpo') { b.add(esf(24, 16), 'brillo', '#ff4f8a', { p: [0, 2.2, -1], s: [3.6, 4, 3.6] }); b.add(esf(20, 14), 'brillo', '#ff4f8a', { p: [0, -.2, .6], s: [2.9, 2, 2.9] }); ojo(1.35, .9, 2.3, .95); b.add(cil(.8, 1, 16), 'cromo', '#ffc400', { p: [0, -.9, 3.1], r: [PI / 2, 0, 0], s: [.7, 1, .7] }); for (let i = 0; i < 7; i++) b.add(esf(10, 8), 'brillo', '#ffc400', { p: [Math.sin(i * 2.4) * 2.7, 3.6 + Math.cos(i * 1.9) * 1.3, -1 + Math.cos(i * 2.4) * 2.7], s: .55 }); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; b.add(toro(.2, PI * 1.2, 16), 'brillo', '#d9306c', { p: [Math.sin(a) * 2.6, -1.9, Math.cos(a) * 2.2], r: [0, a + PI / 2, 2.4], s: 1.7 }); } }
  if (t === 'cobra') { b.add(esf(22, 14), 'brillo', '#2fb85a', { p: [0, .4, .6], s: [2.1, 1.3, 2.9] }); b.add(esf(22, 14), 'brillo', '#ffc21a', { p: [0, -.5, .5], s: [1.8, .7, 2.6] }); b.add(esf(22, 14), 'brillo', '#1f8f45', { p: [0, -.4, -2.2], s: [4.6, 3.6, .7] }); b.par(toro(.22), 'brillo', '#ffc21a', { p: [2.1, .2, -1.6], s: [1, 1.2, .5] }); ojo(1.15, 1.15, 1.8, .66, '#ff3a1a'); diente(.75, -1.2, 2.7, 1.7); b.add(caps(.12, 1.6), 'brillo', '#ff2a4a', { p: [0, -.5, 3.8], r: [PI / 2 + .2, 0, 0] }); }
  if (t === 'dragon') { b.add(cubo(.35), 'brillo', '#d0281e', { p: [0, .7, 0], s: [3.7, 2.8, 3.8] }); b.add(cubo(.35), 'brillo', '#e8442a', { p: [0, .2, 2.8], s: [2.7, 1.4, 3.2] }); b.add(cubo(.35), 'brillo', '#8c1a1a', { p: [0, -1.1, 2.3], r: [.25, 0, 0], s: [2.4, .7, 3.4] }); b.add(esf(), 'luz', '#ffb02a', { p: [0, -.5, 2], s: [1.1, .5, 1.6] }); ojo(1.25, 1.6, 1.55, .7, '#9bff4a'); for (const z of [3.9, 3.1, 2.3]) diente(.95, -.65, z, .9, .22); b.par(esf(8, 6), 'luz', '#ff7a1a', { p: [.6, .7, 4.35], s: .25 }); b.par(cono(10), 'cromo', '#ffc400', { p: [1.3, 2.9, -1.3], r: [-.9, 0, -.3], s: [.55, 3, .55] }); for (let i = 0; i < 4; i++) b.add(cono(5), 'cromo', '#ffc400', { p: [0, 2.3, 1 - i * .9], r: [-.3, 0, 0], s: [.3, 1.1, .6] }); }
  if (t === 'garra') { b.add(cubo(.2), 'cromo', '#ffb31a', { p: [0, .8, 0], s: [3.4, 2.6, 3.4] }); for (let i = 0; i < 4; i++) b.add(caja(), 'mate', '#15171c', { p: [-1.3 + i * .85, .8, 1.72], r: [0, 0, .5], s: [.36, 2.4, .06] }); ojo(.85, 1, 1.8, .6, '#ff2a2a'); for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + PI / 4; b.add(cubo(), 'cromo', '#8a90a6', { p: [Math.sin(a) * 2, -1, Math.cos(a) * 2], r: [Math.cos(a) * -.5, 0, Math.sin(a) * .5], s: [.9, 2.4, .9] }); b.add(cono(6), 'cromo', '#dfe3ea', { p: [Math.sin(a) * 2, -2.9, Math.cos(a) * 2], r: [PI + Math.cos(a) * -.4, 0, Math.sin(a) * .4], s: [.6, 2, .6] }); } }
  return b.malla();
}
export function crearBestia(tipo, tr) {
  const q = { P: new THREE.Vector3(), T: new THREE.Vector3(), U: new THREE.Vector3(), R: new THREE.Vector3() }; let best = null;
  for (let i = 60; i < tr.N - 30; i += 4) {
    const s = i * tr.ds; let ok = 1; for (let k = -12; k <= 12; k += 3) { tr.at(s + k, q); if (Math.abs(q.k) > .012 || q.U.y < .99 || q.gap || Math.abs(q.T.y) > .1) ok = 0; } if (!ok) continue; tr.at(s, q); if (q.P.y > 24) continue;
    for (const l of [1, -1]) { const x = q.P.x + q.R.x * l * 17, z = q.P.z + q.R.z * l * 17; if (tr.cerca(x, z, 12.5)) continue; const nota = -Math.abs(s / tr.L - .55); if (!best || nota > best.nota) best = { s, l, x, z, nota }; }
  }
  if (!best) return null; tr.at(best.s, q);
  const G = new THREE.Group(), cab = cabezaBestia(tipo), N = 13, col = { pulpo: ['#ff4f8a', '#d9306c'], cobra: ['#2fb85a', '#ffc21a'], dragon: ['#d0281e', '#8c1a1a'], garra: ['#8a90a6', '#ffb31a'] }[tipo];
  const seg = new THREE.InstancedMesh(tipo === 'garra' ? cil(1, 1, 12) : esf(14, 10), new THREE.MeshStandardMaterial({ roughness: .3, metalness: tipo === 'garra' ? .8 : .2 }), N); for (let i = 0; i < N; i++) seg.setColorAt(i, new THREE.Color(col[i % 2])); seg.frustumCulled = false; seg.castShadow = true; G.add(seg, cab);
  const ba = new Bolsa(); ba.add(cil(.9, 1, 20), 'cromo', '#5a5f72', { p: [0, .7, 0], s: [5, 1.4, 5] }); for (let i = 0; i < 8; i++) ba.add(esf(8, 6), 'cromo', '#c8622a', { p: [Math.sin(i * .785) * 4.3, 1.45, Math.cos(i * .785) * 4.3], s: .4 }); const bm = ba.malla(); bm.position.set(best.x, 0, best.z); G.add(bm);
  const aviso = new THREE.Mesh(new THREE.RingGeometry(.1, 1, 32), new THREE.MeshBasicMaterial({ color: '#ff2020', transparent: true, opacity: .6, depthWrite: false })); aviso.visible = false; G.add(aviso);
  const B = { G, s: best.s, d: 0, x: best.x, z: best.z, t: 0, fase: 'espera', golpe: false, P: q.P.clone(), R: q.R.clone(), T: q.T.clone() };
  const base = new THREE.Vector3(best.x, 1, best.z), cabP = new THREE.Vector3(), obj = new THREE.Vector3(), med = new THREE.Vector3(), v = new THREE.Vector3(), m = new THREE.Matrix4(), look = new THREE.Vector3(), yo = q.P.y; cabP.copy(base).y += 16;
  B.paso = (dt, reloj) => {
    B.t += dt; B.golpe = false;
    const alto = v.copy(base).lerp(B.P, .35); alto.y = yo + 13 + Math.sin(reloj * 1.3) * 1.2; alto.addScaledVector(B.T, Math.sin(reloj * .9) * 4);
    if (B.fase === 'espera') { obj.copy(alto); if (B.t > 2) { B.fase = 'avisa'; B.t = 0; B.d = (Math.floor(reloj * 7.3) % 3 - 1) * 3; } }
    else if (B.fase === 'avisa') { obj.copy(alto).y += 3; if (B.t > 1.05) { B.fase = 'cae'; B.t = 0; } }
    else if (B.fase === 'cae') { obj.copy(B.P).addScaledVector(B.R, B.d); obj.y += 2.4; if (B.t > .22 && !B.dado) { B.dado = 1; B.golpe = true; } if (B.t > .95) { B.fase = 'espera'; B.t = 0; B.dado = 0; } }
    cabP.lerp(obj, 1 - Math.exp(-dt * (B.fase === 'cae' ? 20 : 3.5))); cab.position.copy(cabP);
    look.copy(B.P).addScaledVector(B.T, -18); look.y = Math.min(cabP.y, yo + 9); if (B.fase === 'cae') look.y = cabP.y; cab.lookAt(look);
    med.copy(base).lerp(cabP, .25); med.y = Math.max(cabP.y + 5, yo + 15);
    for (let i = 0; i < N; i++) { const t = i / N, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t, r = tipo === 'garra' ? 1.1 : 1.9 - t * .75; m.makeScale(r, tipo === 'garra' ? 1.5 : r, r); m.setPosition(base.x * a + med.x * b + cabP.x * c, base.y * a + med.y * b + cabP.y * c, base.z * a + med.z * b + cabP.z * c); seg.setMatrixAt(i, m); } seg.instanceMatrix.needsUpdate = true;
    aviso.visible = B.fase === 'avisa' || (B.fase === 'cae' && B.t < .25);
    if (aviso.visible) { aviso.position.copy(B.P).addScaledVector(B.R, B.d); aviso.position.y += .1; aviso.rotation.x = -PI / 2; aviso.scale.setScalar(3.4 + Math.sin(reloj * 18) * .25); }
  };
  return B;
}

export function crearMundo(id, tr, o = {}) {
  const esc = new THREE.Scene(), T = ambiente(esc, id, o.sombras); suelo(esc, T, id);
  esc.pista = mallaPista(tr, T, o); esc.add(esc.pista);
  if (o.bestia) { esc.bestia = crearBestia(o.bestia, tr); if (esc.bestia) esc.add(esc.bestia.G); }
  if (!o.simple) decorado(esc, id, tr, esc.bestia ? [esc.bestia] : []);
  return esc;
}
