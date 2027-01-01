// Pistas por piezas: cada letra es una pieza. El circuito se cierra solo.
// Coordenadas locales de pieza: r = derecha, y = arriba, z = adelante.
export const HW = 5.5;               // media anchura de la pista
const { sin, cos, PI, hypot, min, max, abs, ceil, floor } = Math;
const sm = t => { t = min(1, max(0, t)); return t * t * (3 - 2 * t); };

const recta = (len, extra = {}) => ({ len, f: t => [0, 0, len * t, 0, 1, 0], ...extra });
const curva = (a, R, dir, alto = 0, peralte = .42) => ({
  len: a * R, giro: -a * dir,
  f: t => {
    const p = a * t, b = peralte * min(1, 4 * t, 4 * (1 - t));
    return [dir * R * (1 - cos(p)), alto * sm(t), R * sin(p), dir * sin(b) * cos(p), cos(b), -sin(b) * sin(p)];
  }
});
const rampa = (h, len) => ({ len, f: t => [0, h * sm(t), len * t, 0, 1, 0] });

export const PIEZAS = {
  S: { n: 'Salida', ...recta(64) },
  r: { n: 'Recta', ...recta(26) },
  t: { n: 'Turbo', ...recta(26, { pads: [.4] }) },
  i: { n: 'Curva izq.', ...curva(PI / 2, 25, -1) },
  d: { n: 'Curva der.', ...curva(PI / 2, 25, 1) },
  j: { n: 'Media izq.', ...curva(PI / 4, 30, -1) },
  k: { n: 'Media der.', ...curva(PI / 4, 30, 1) },
  u: { n: 'Vuelta izq.', ...curva(PI, 21, -1, 0, .6) },
  v: { n: 'Vuelta der.', ...curva(PI, 21, 1, 0, .6) },
  s: { n: 'Subida', ...rampa(10, 44) },
  b: { n: 'Bajada', ...rampa(-10, 44) },
  c: { n: 'Olas', len: 66, f: t => [0, 1.6 * (1 - cos(6 * PI * t)), 66 * t, 0, 1, 0] },
  e: { n: 'Eses', len: 78, f: t => [-7 * sin(2 * PI * t) * sm(t * 5) * sm((1 - t) * 5), 0, 74 * t, 0, 1, 0] },
  n: { n: 'Túnel', ...recta(40, { tunel: 1 }) },
  g: {
    n: 'Salto', len: 92, pads: [.05], gap: [28 / 88, 54 / 88], salto: 1,
    f: t => {
      const z = 88 * t;
      const y = z < 10 ? 0 : z < 28 ? 2.8 * ((z - 10) / 18) ** 2 : z < 54 ? 2.8 - 1.6 * (z - 28) / 26 : 1.2 * (1 - sm((z - 54) / 30));
      return [0, y, z, 0, 1, 0];
    }
  },
  o: {
    n: 'Rizo', len: 104, pads: [.02], magia: 1,
    f: t => {
      const A = 14, R = 11.5, c = 2 * PI * R, L = 2 * A + c, l = t * L;
      if (l < A) return [0, 0, l, 0, 1, 0];
      if (l > A + c) return [13, 0, l - c, 0, 1, 0];
      const a = (l - A) / R;
      return [13 * sm(a / (2 * PI)), R * (1 - cos(a)), A + R * sin(a), 0, cos(a), -sin(a)];
    }
  },
  x: {
    n: 'Tirabuzón', len: 92, pads: [.02], magia: 1,
    f: t => { const a = 2 * PI * sm((t - .1) / .8), q = 4.8; return [q * sin(a), q * (1 - cos(a)), 86 * t, -sin(a), cos(a), 0]; }
  },
  q: { n: 'Caracol', ...curva(2 * PI, 23, 1, 13, .5) },
};
export const EDITABLES = 'rtidjkuvsbcengoxq';

const fwd = h => [sin(h), cos(h)], rgt = h => [-cos(h), sin(h)];
const mod = (a, m) => ((a % m) + m) % m;

// ¿Se pisan dos tramos? (en planta cerca y a la misma altura)
function pisan(a, b, saltaA, saltaB) {
  for (let i = 0; i < a.length; i += 3) {
    if (saltaA && saltaA(i)) continue;
    for (let k = 0; k < b.length; k += 3) {
      if (saltaB && saltaB(i, k)) continue;
      const dx = a[i].x - b[k].x, dz = a[i].z - b[k].z;
      if (dx * dx + dz * dz < 150 && abs(a[i].y - b[k].y) < 6.5) return true;
    }
  }
  return false;
}

// Camino curva-recta-curva desde el final hasta la salida
function cierre(pts, P0, h0) {
  const P1 = { x: 0, y: 0, z: 0 }, h1 = 0, cand = [];
  for (const R of [24, 34, 48]) for (const e0 of [0, 24, 60, 110]) for (const e1 of [6, 40, 90]) {
    const f0 = fwd(h0), A = { x: P0.x + f0[0] * e0, z: P0.z + f0[1] * e0 }, B = { x: P1.x, z: P1.z - e1 };
    for (const a of [1, -1]) for (const b of [1, -1]) {
      const r0 = rgt(h0), r1 = rgt(h1);
      const C1 = [A.x + r0[0] * a * R, A.z + r0[1] * a * R], C2 = [B.x + r1[0] * b * R, B.z + r1[1] * b * R];
      const vx = C2[0] - C1[0], vz = C2[1] - C1[1], dd = hypot(vx, vz);
      if (dd < 1) continue;
      let del = 0;
      if (a !== b) { if (dd < 2 * R) continue; del = Math.asin(-2 * a * R / dd); }
      const hD = Math.atan2(vx, vz) + del;
      let g1 = mod(a * (h0 - hD), 2 * PI), g2 = mod(b * (hD - h1), 2 * PI);
      if (g1 > 2 * PI - .02) g1 = 0; if (g2 > 2 * PI - .02) g2 = 0;
      const st = a === b ? dd : dd * cos(del);
      cand.push({ R, e0, e1, a, b, g1, g2, st, len: e0 + e1 + R * (g1 + g2) + st + (g1 > 4.5 ? 150 : 0) + (g2 > 4.5 ? 150 : 0) });
    }
  }
  cand.sort((p, q) => p.len - q.len);
  const traza = (c, alto) => {
    const out = [], real = c.e0 + c.e1 + c.R * (c.g1 + c.g2) + c.st;
    let x = P0.x, z = P0.z, h = h0, l = 0;
    const paso = (L, k) => {
      const n = max(1, ceil(L / 1.5)); if (L < .01) return;
      for (let i = 0; i < n; i++) {
        const ds = L / n; h -= k * ds / 2; x += sin(h) * ds; z += cos(h) * ds; h -= k * ds / 2; l += ds;
        const u = l / real, y = P0.y * (1 - sm(u)) + alto * sm(u / .3) * sm((1 - u) / .3);
        out.push({ x, y, z, h, k, l });
      }
    };
    paso(c.e0, 0); paso(c.R * c.g1, c.a / c.R); paso(c.st, 0); paso(c.R * c.g2, c.b / c.R); paso(c.e1, 0);
    return { out, real };
  };
  const n = pts.length;
  for (const alto of [0, 9, 18, 28]) for (const c of cand) {
    const real = c.e0 + c.e1 + c.R * (c.g1 + c.g2) + c.st;
    if (abs(P0.y) * 1.5 / real + alto * 1.5 / (.3 * real) > .5) continue;
    const { out } = traza(c, alto), m = out.length;
    if (pisan(out, pts, null, (i, k) => (i < 14 && k > n - 30) || (i > m - 14 && k < 30))) continue;
    if (pisan(out, out, null, (i, k) => abs(out[i].l - out[k].l) < 45)) continue;
    return out;
  }
  return traza(cand[0], 0).out;
}

export function construir(codigo) {
  const pts = [], rangos = [];
  let P = { x: 0, y: 0, z: 0 }, h = 0;
  const lista = ['S', ...[...codigo].filter(c => PIEZAS[c] && c !== 'S')];
  let choque = -1;
  lista.forEach((cod, idx) => {
    const pz = PIEZAS[cod], n = ceil(pz.len / 1.2), f = fwd(h), r = rgt(h), nuevos = [];
    for (let i = (idx ? 1 : 0); i <= n; i++) {
      const t = i / n, q = pz.f(t);
      nuevos.push({
        x: P.x + f[0] * q[2] + r[0] * q[0], y: P.y + q[1], z: P.z + f[1] * q[2] + r[1] * q[0],
        ux: f[0] * q[5] + r[0] * q[3], uy: q[4], uz: f[1] * q[5] + r[1] * q[3],
        p: idx, t, gap: pz.gap && t > pz.gap[0] && t < pz.gap[1] ? 1 : 0
      });
    }
    if (choque < 0 && idx && pisan(nuevos, pts, null, (i, k) => k > pts.length - 14 && i < 14)) choque = idx - 1;
    const ini = pts.length; pts.push(...nuevos); rangos.push([ini, pts.length - 1]);
    const u = pts[pts.length - 1]; P = { x: u.x, y: u.y, z: u.z }; h += pz.giro || 0;
  });
  const nPiezas = pts.length;
  const cola = cierre(pts, P, h);
  // peralte suave del cierre según la curvatura
  cola.forEach((c, i) => {
    let k = 0, w = 0; for (let j = -7; j <= 7; j++) { const e = cola[i + j]; if (e) k += e.k; w++; }
    const b = max(-.42, min(.42, k / w * 11)) * min(1, i / 8, (cola.length - 1 - i) / 8), r = rgt(c.h);
    pts.push({ x: c.x, y: c.y, z: c.z, ux: r[0] * sin(b), uy: cos(b), uz: r[1] * sin(b), p: -1, t: 0, gap: 0 });
  });
  pts.pop();                                      // el último coincide con la salida
  // longitud acumulada y remuestreo uniforme
  const m = pts.length, ac = [0];
  for (let i = 1; i <= m; i++) { const a = pts[i - 1], b = pts[i % m]; ac.push(ac[i - 1] + hypot(b.x - a.x, b.y - a.y, b.z - a.z)); }
  const L = ac[m], N = ceil(L / 1.2), ds = L / N;
  const pos = new Float32Array(N * 3), T = new Float32Array(N * 3), U = new Float32Array(N * 3), R = new Float32Array(N * 3), K = new Float32Array(N);
  const gap = new Uint8Array(N), pieza = new Int16Array(N), tt = new Float32Array(N);
  for (let i = 0, j = 0; i < N; i++) {
    const s = i * ds; while (ac[j + 1] < s) j++;
    const a = pts[j], b = pts[(j + 1) % m], w = (s - ac[j]) / (ac[j + 1] - ac[j] || 1);
    pos[i * 3] = a.x + (b.x - a.x) * w; pos[i * 3 + 1] = a.y + (b.y - a.y) * w; pos[i * 3 + 2] = a.z + (b.z - a.z) * w;
    U[i * 3] = a.ux + (b.ux - a.ux) * w; U[i * 3 + 1] = a.uy + (b.uy - a.uy) * w; U[i * 3 + 2] = a.uz + (b.uz - a.uz) * w;
    gap[i] = a.gap && b.gap ? 1 : 0; pieza[i] = a.p; tt[i] = a.t;
  }
  let suelo = 1e9;
  for (let i = 0; i < N; i++) {
    const a = mod(i - 1, N) * 3, b = (i + 1) % N * 3, c = i * 3;
    let x = pos[b] - pos[a], y = pos[b + 1] - pos[a + 1], z = pos[b + 2] - pos[a + 2], l = hypot(x, y, z); x /= l; y /= l; z /= l;
    T[c] = x; T[c + 1] = y; T[c + 2] = z;
    let ux = U[c], uy = U[c + 1], uz = U[c + 2];
    let rx = y * uz - z * uy, ry = z * ux - x * uz, rz = x * uy - y * ux; l = hypot(rx, ry, rz); rx /= l; ry /= l; rz /= l;
    R[c] = rx; R[c + 1] = ry; R[c + 2] = rz;
    U[c] = ry * z - rz * y; U[c + 1] = rz * x - rx * z; U[c + 2] = rx * y - ry * x;
    suelo = min(suelo, pos[c + 1] - abs(ry) * 6.4);
  }
  for (let i = 0; i < N; i++) pos[i * 3 + 1] += 1.7 - suelo;
  const k0 = new Float32Array(N);
  for (let i = 0; i < N; i++) { const a = mod(i - 1, N) * 3, b = (i + 1) % N * 3, c = i * 3; k0[i] = ((T[b] - T[a]) * R[c] + (T[b + 1] - T[a + 1]) * R[c + 1] + (T[b + 2] - T[a + 2]) * R[c + 2]) / (2 * ds); }
  for (let i = 0; i < N; i++) { let k = 0; for (let j = -5; j <= 5; j++) k += k0[mod(i + j, N)]; K[i] = k / 11; }
  const pads = [], tuneles = [];
  const sDe = (idx, t) => { for (let i = 0; i < N; i++) if (pieza[i] === idx && tt[i] >= t) return i * ds; return 0; };
  lista.forEach((c, i) => {
    (PIEZAS[c].pads || []).forEach(t => pads.push(sDe(i, t)));
    if (PIEZAS[c].tunel) tuneles.push([sDe(i, 0), sDe(i, .97)]);
  });
  const tr = { codigo, lista, L, N, ds, pos, T, U, R, K, gap, pieza, tt, pads, tuneles, choque, salida: 46, sDe };
  tr.at = (s, o) => {
    s = mod(s, L) / ds; let i = floor(s); const w = s - i; i %= N; const j = (i + 1) % N, a = i * 3, b = j * 3;
    for (const [n, A] of [['P', pos], ['T', T], ['U', U], ['R', R]]) { const v = o[n]; v.x = A[a] + (A[b] - A[a]) * w; v.y = A[a + 1] + (A[b + 1] - A[a + 1]) * w; v.z = A[a + 2] + (A[b + 2] - A[a + 2]) * w; if (n !== 'P') v.normalize(); }
    o.k = K[i] + (K[j] - K[i]) * w; o.i = i; o.gap = gap[i]; o.pz = pieza[i]; return o;
  };
  // ¿hay pista a menos de `d` de (x,z)?  (yMax: solo cuenta pista por debajo de esa altura)
  tr.cerca = (x, z, d, yMax = 1e9) => { const d2 = d * d; for (let i = 0; i < N; i += 2) { const a = i * 3, dx = pos[a] - x, dz = pos[a + 2] - z; if (dx * dx + dz * dz < d2 && pos[a + 1] < yMax) return true; } return false; };
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y1 = 0;
  for (let i = 0; i < N; i++) { x0 = min(x0, pos[i * 3]); x1 = max(x1, pos[i * 3]); z0 = min(z0, pos[i * 3 + 2]); z1 = max(z1, pos[i * 3 + 2]); y1 = max(y1, pos[i * 3 + 1]); }
  tr.caja = { x0, x1, z0, z1, y1, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, r: hypot(x1 - x0, z1 - z0) / 2 };
  return tr;
}
// Dibujo en planta (para tarjetas y minimapa)
export function planta(tr, w, h, mg = 8) {
  const c = tr.caja, e = min((w - 2 * mg) / (c.x1 - c.x0), (h - 2 * mg) / (c.z1 - c.z0));
  const X = x => w / 2 - (x - c.cx) * e, Y = z => h / 2 - (z - c.cz) * e; let d = '';
  for (let i = 0; i < tr.N; i += 4) d += (i ? 'L' : 'M') + X(tr.pos[i * 3]).toFixed(1) + ' ' + Y(tr.pos[i * 3 + 2]).toFixed(1);
  return { d: d + 'Z', X, Y };
}
