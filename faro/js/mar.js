// Lógica pura de las salidas en barca (sin pantalla, para poder probarla).
// Casillas: '.' agua, 'R' roca, 'W' remolino (gasta 2 más), 'M' madera, '0'-'3' corriente (arriba, derecha, abajo, izquierda).
export const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];

// Mueve la barca una casilla y deja que las corrientes la arrastren. null = no se puede.
export function mover(m, pos, d) {
  const path = []; let cost = 1, x = pos % m.w, y = (pos / m.w) | 0;
  for (let i = 0; i < 12; i++) {
    const nx = x + DIR[d][0], ny = y + DIR[d][1];
    if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h || m.c[ny * m.w + nx] === 'R') break;
    x = nx; y = ny; const p = y * m.w + x, k = m.c[p]; path.push(p);
    if (k === 'W') cost += 2;
    if (k >= '0' && k <= '3') d = +k; else break;
  }
  return path.length ? { path, end: path[path.length - 1], cost } : null;
}

// Aceite mínimo para ir, recoger al animal y volver. Infinity = imposible.
export function minimo(m) {
  const n = m.w * m.h, dist = Array(n * 2).fill(Infinity), cola = [[0, m.puerto]]; dist[m.puerto] = 0;
  while (cola.length) {
    cola.sort((a, b) => a[0] - b[0]); const [c, s] = cola.shift();
    if (c > dist[s]) continue;
    for (let d = 0; d < 4; d++) {
      const r = mover(m, s % n, d); if (!r) continue;
      let lleva = s >= n; const t = c + r.cost;
      for (const p of r.path) { if (p === m.animal) lleva = true; if (lleva && p === m.puerto) return_min(t); }
      const e = r.end + (lleva ? n : 0);
      if (t < dist[e]) { dist[e] = t; cola.push([t, e]); }
    }
  }
  return mejor();
  function return_min(t) { m._b = Math.min(m._b ?? Infinity, t); }
  function mejor() { const b = m._b ?? Infinity; delete m._b; return b; }
}

export const MARES = [
  { n: 'Bajíos Tibios', w: 5, h: 6, R: 5, W: 1, C: 0, M: 2, min: 10, extra: 6, sp: ['farolin', 'coralote'] },
  { n: 'Canal del Musgo', w: 6, h: 7, R: 8, W: 2, C: 3, M: 3, min: 13, extra: 6, sp: ['musgorro', 'campanuz'] },
  { n: 'Paso de las Brumas', w: 6, h: 8, R: 9, W: 4, C: 5, M: 3, min: 15, extra: 5, sp: ['nublino', 'ventisol'] },
  { n: 'Aguas de Ceniza', w: 7, h: 8, R: 12, W: 5, C: 7, M: 4, min: 17, extra: 5, sp: ['brasilo', 'guijon'] },
  { n: 'Mar sin Luna', w: 7, h: 9, R: 14, W: 6, C: 9, M: 4, min: 19, extra: 5, sp: ['lunabu', 'velamar'] },
];

export function crearMapa(i, rnd = Math.random) {
  const M = MARES[i];
  for (let t = 0; t < 4000; t++) {
    const n = M.w * M.h, m = { w: M.w, h: M.h, c: Array(n).fill('.') };
    m.puerto = (M.h - 1) * M.w + (M.w >> 1); m.animal = ((rnd() * 2) | 0) * M.w + ((rnd() * M.w) | 0);
    const libres = [...Array(n).keys()].filter(p => p !== m.puerto && p !== m.animal).sort(() => rnd() - .5);
    for (const [k, q] of [['R', M.R], ['W', M.W], ['C', M.C], ['M', M.M]])
      for (let j = 0; j < q; j++) m.c[libres.pop()] = k === 'C' ? String((rnd() * 4) | 0) : k;
    const b = minimo(m);
    if (b >= (t < 2500 ? M.min : 8) && b < 45) { m.min = b; m.aceite = b + M.extra; return m; }
  }
  // Mapa de reserva: siempre se puede ganar.
  const m = { w: M.w, h: M.h, c: Array(M.w * M.h).fill('.') };
  m.puerto = (M.h - 1) * M.w + (M.w >> 1); m.animal = 0; m.min = minimo(m); m.aceite = m.min + M.extra; return m;
}
