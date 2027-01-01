// Modelador por piezas: junta primitivas en UNA sola malla con color por vértice, para dibujar mucho con pocas llamadas.
import * as T from '../../vendor/three.module.min.js';
export const MAT = new T.MeshLambertMaterial({ vertexColors: true });
const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), c = new T.Color(), v = new T.Vector3();
export class Kit {
  constructor(low) { this.p = []; this.low = low; }   // low = lados de las esferas, para cosas que se repiten cientos de veces
  // col: color o función (x,y,z ya colocados) => color, para rayas y manchas
  add(geo, col, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) { m4.compose(new T.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new T.Vector3(sx, sy, sz)); this.p.push([geo, m4.clone(), col]); return this; }
  ball(col, x, y, z, sx, sy = sx, sz = sx, rx, ry, rz, d = this.low || (Math.max(sx, sy, sz) < .07 ? 7 : Math.max(sx, sy, sz) < .16 ? 11 : 14)) { return this.add(ball(d), col, x, y, z, sx, sy, sz, rx, ry, rz); }
  box(col, x, y, z, sx, sy, sz, rx, ry, rz) { return this.add(BOX, col, x, y, z, sx, sy, sz, rx, ry, rz); }
  soft(col, x, y, z, sx, sy, sz, rx, ry, rz) { return this.add(Math.max(sx, sy, sz) < .5 || this.low ? SOFT2 : SOFT, col, x, y, z, sx, sy, sz, rx, ry, rz); }
  tube(col, x, y, z, r0, r1, h, rx, ry, rz, n = 10) { return this.add(tube(r1 / r0, n), col, x, y, z, r0, h, r0, rx, ry, rz); }   // r0 abajo, r1 arriba
  cone(col, x, y, z, r, h, rx, ry, rz, n = 10) { return this.add(tube(0, n), col, x, y, z, r, h, r, rx, ry, rz); }
  limb(col, a, b, r0, r1 = r0, n = 9) { const d = new T.Vector3(...b).sub(new T.Vector3(...a)), l = d.length(); q.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); m4.compose(new T.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new T.Vector3(r0, l, r0)); this.p.push([tube(r1 / r0, n), m4.clone(), col]); return this; }
  ring(col, x, y, z, r, t, rx = 0, ry = 0, rz = 0) { return this.add(new T.TorusGeometry(r, t, 7, 22), col, x, y, z, 1, 1, 1, rx, ry, rz); }
  geo() {
    let nv = 0, ni = 0; for (const [g] of this.p) { nv += g.attributes.position.count; ni += g.index.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), nm = new T.Matrix3(); let a = 0, b = 0;
    for (const [g, m, col] of this.p) {
      const pos = g.attributes.position, nor = g.attributes.normal; nm.getNormalMatrix(m); const flip = m.determinant() < 0;
      if (typeof col !== 'function') c.set(col);
      for (let i = 0; i < pos.count; i++) { const k = (a + i) * 3; v.fromBufferAttribute(pos, i).applyMatrix4(m); v.toArray(P, k); if (typeof col === 'function') c.set(col(v.x, v.y, v.z)); c.toArray(C, k); v.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize().toArray(N, k); }
      for (let i = 0; i < g.index.count; i += 3) { I[b + i] = g.index.getX(i) + a; I[b + i + 1] = g.index.getX(i + (flip ? 2 : 1)) + a; I[b + i + 2] = g.index.getX(i + (flip ? 1 : 2)) + a; }
      a += pos.count; b += g.index.count;
    }
    const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(P, 3)); o.setAttribute('normal', new T.BufferAttribute(N, 3)); o.setAttribute('color', new T.BufferAttribute(C, 3)); o.setIndex(new T.BufferAttribute(I, 1)); return o;
  }
  mesh(mat = MAT) { const m = new T.Mesh(this.geo(), mat); m.castShadow = true; m.receiveShadow = true; return m; }
}
const balls = {}, tubes = {};
const ball = d => balls[d] ||= new T.SphereGeometry(1, d, Math.round(d * .7));
const tube = (k, n) => tubes[k.toFixed(2) + n] ||= new T.CylinderGeometry(k, 1, 1, n, 1);
const BOX = new T.BoxGeometry(1, 1, 1);
const mkSoft = (a, b) => { const g = new T.SphereGeometry(1, a, b), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = w => Math.sign(w) * Math.pow(Math.abs(w), .42) * .5; p.setXYZ(i, f(p.getX(i)), f(p.getY(i)), f(p.getZ(i))); } g.computeVertexNormals(); return g; };   // caja muy redondeada
const SOFT = mkSoft(16, 12), SOFT2 = mkSoft(8, 6);
export const kit = low => new Kit(low);
