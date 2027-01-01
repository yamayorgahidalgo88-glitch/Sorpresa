// Utilidades 3D: todo se junta en pocas mallas para que vaya ligero en el móvil
import * as THREE from './three.module.min.js';
export const MAT = {
  brillo: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .25, roughness: .28 }),
  cromo: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .95, roughness: .16 }),
  mate: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, roughness: .72, envMapIntensity: .4 }),
  piel: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, roughness: .55, envMapIntensity: .5 }),
  luz: new THREE.MeshBasicMaterial({ vertexColors: true }),
  cristal: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .3, roughness: .05, transparent: true, opacity: .34, depthWrite: false }),
};
for (const k in MAT) MAT[k].userData.fijo = 1;
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Color();

export class Bolsa {
  constructor() { this.g = {}; }
  // o: {p:[x,y,z], r:[x,y,z], s:[x,y,z]|n}
  add(geo, mat, color, o = {}) {
    const s = o.s ?? 1, e = Array.isArray(s) ? s : [s, s, s];
    M.compose(A.fromArray(o.p || [0, 0, 0]), Q.setFromEuler(E.fromArray(o.r || [0, 0, 0])), B.fromArray(e));
    (this.g[mat] ||= []).push({ geo, color, m: M.clone(), inv: e[0] * e[1] * e[2] < 0 });
    return this;
  }
  // dos copias simétricas en x
  par(geo, mat, color, o = {}) {
    this.add(geo, mat, color, o); const p = o.p || [0, 0, 0], r = o.r || [0, 0, 0], s = o.s ?? 1, e = Array.isArray(s) ? s : [s, s, s];
    return this.add(geo, mat, color, { p: [-p[0], p[1], p[2]], r: [r[0], -r[1], -r[2]], s: e });
  }
  malla(mats = {}) {
    const G = new THREE.Group();
    for (const k in this.g) {
      const m = new THREE.Mesh(unir(this.g[k]), mats[k] || MAT[k]);
      m.castShadow = k !== 'cristal' && k !== 'luz'; m.receiveShadow = false; if (k === 'cristal') m.renderOrder = 2; G.add(m);
    }
    return G;
  }
  geo(k) { return unir(this.g[k]); }
}
function unir(l) {
  let nv = 0, ni = 0;
  for (const q of l) { nv += q.geo.attributes.position.count; ni += q.geo.index ? q.geo.index.count : q.geo.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = new Float32Array(nv * 3), idx = new Uint32Array(ni);
  let v = 0, i = 0; const N3 = new THREE.Matrix3();
  for (const { geo, color, m, inv } of l) {
    const a = geo.attributes, n = a.position.count; N3.getNormalMatrix(m); C.set(color || '#ffffff');
    for (let k = 0; k < n; k++) {
      A.fromBufferAttribute(a.position, k).applyMatrix4(m).toArray(pos, (v + k) * 3);
      A.fromBufferAttribute(a.normal, k).applyMatrix3(N3).normalize().toArray(nor, (v + k) * 3);
      if (a.uv) { uv[(v + k) * 2] = a.uv.getX(k); uv[(v + k) * 2 + 1] = a.uv.getY(k); }
      col[(v + k) * 3] = C.r; col[(v + k) * 3 + 1] = C.g; col[(v + k) * 3 + 2] = C.b;
    }
    const c = geo.index ? geo.index.count : n;
    for (let k = 0; k < c; k++) { const kk = inv ? k - k % 3 + (2 - k % 3) : k; idx[i + k] = v + (geo.index ? geo.index.getX(kk) : kk); }
    v += n; i += c;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}
// Geometrías básicas (con caché)
const cache = {}; const c$ = (k, f) => cache[k] ||= Object.assign(f(), { fijo: 1 });
export const esf = (w = 18, h = 12) => c$('e' + w + '_' + h, () => new THREE.SphereGeometry(1, w, h));
export const caja = () => c$('b', () => new THREE.BoxGeometry(1, 1, 1));
export const cil = (a = 1, b = 1, n = 16) => c$(`c${a}_${b}_${n}`, () => new THREE.CylinderGeometry(a, b, 1, n));
export const cono = (n = 12) => c$('k' + n, () => new THREE.ConeGeometry(1, 1, n));
export const toro = (r, arco = Math.PI * 2, n = 28, m = 8) => c$(`t${r}_${arco}_${n}`, () => new THREE.TorusGeometry(1, r, m, n, arco));
export const caps = (r, l) => c$(`p${r}_${l}`, () => new THREE.CapsuleGeometry(r, l, 4, 12));
// caja de cantos redondos
export const cubo = (r = .18) => c$('q' + r, () => {
  const g = new THREE.BoxGeometry(1, 1, 1, 6, 6, 6), p = g.attributes.position, n = g.attributes.normal, h = .5 - r;
  for (let i = 0; i < p.count; i++) { A.fromBufferAttribute(p, i); B.set(Math.max(-h, Math.min(h, A.x)), Math.max(-h, Math.min(h, A.y)), Math.max(-h, Math.min(h, A.z))); A.sub(B).normalize(); n.setXYZ(i, A.x, A.y, A.z); A.multiplyScalar(r).add(B); p.setXYZ(i, A.x, A.y, A.z); }
  return g;
});
// Carrocería por secciones: cada estación {z,w,a,b,t,e} = posición, semiancho, bajo, alto, estrechez arriba, cuadratura
export function loft(est, e = 3.4, ns = 32, nr = 44) {
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  const val = (k, u) => { const n = est.length - 1, x = Math.min(n - 1e-6, u * n), i = Math.floor(x), g = j => est[Math.max(0, Math.min(n, j))][k]; return cr(g(i - 1), g(i), g(i + 1), g(i + 2), x - i); };
  const pos = [], uv = [], idx = [], fila = (z, w, a, b, t, q, u) => {
    for (let j = 0; j <= ns; j++) {
      const an = -Math.PI / 2 + j / ns * Math.PI * 2, c = Math.cos(an), s = Math.sin(an), p = 2 / e;
      const y = Math.sign(s) * Math.abs(s) ** p, x = Math.sign(c) * Math.abs(c) ** p * (1 + (t - 1) * Math.max(0, y * .5 + .5));
      pos.push(x * w * q, (a + b) / 2 + y * (b - a) / 2 * q, z); uv.push(u, j / ns);
    }
  };
  const z0 = est[0].z, z1 = est[est.length - 1].z, rs = [];
  for (const q of [0, .55, .86]) rs.push([0, q, -(1 - q) * .1]);
  for (let i = 0; i <= nr; i++) rs.push([i / nr, 1, 0]);
  for (const q of [.86, .55, 0]) rs.push([1, q, (1 - q) * .1]);
  for (const [u, q, dz] of rs) { const z = val('z', u); fila(z + dz, val('w', u), val('a', u), val('b', u), val('t', u), q, (z - z0) / (z1 - z0)); }
  for (let i = 0; i < rs.length - 1; i++) for (let j = 0; j < ns; j++) { const a = i * (ns + 1) + j, b = a + ns + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // coser la costura
  const n = g.attributes.normal; for (let i = 0; i < rs.length; i++) { const a = i * (ns + 1), b = a + ns; A.fromBufferAttribute(n, a).add(B.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, A.x, A.y, A.z); n.setXYZ(b, A.x, A.y, A.z); }
  return g;
}
export const E$ = (z, w, a, b, t = .9) => ({ z, w, a, b, t });
export function tirar(o) { o.traverse?.(m => { if (m.geometry && !m.geometry.fijo) m.geometry.dispose(); const l = m.material ? [].concat(m.material) : []; l.forEach(x => { if (!x.userData.fijo) { x.map?.dispose(); x.dispose(); } }); }); o.parent?.remove(o); }
export function rnd(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export { THREE };
