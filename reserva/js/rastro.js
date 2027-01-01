// Reglas del rescate en la sabana, sin pantalla (así se pueden probar con jugadores simulados).
export const MITAD = 30;
export const COMIDAS = { hierba: 'Hierba fresca', hojas: 'Hojas de acacia', ramas: 'Ramas tiernas', carne: 'Carne' };
export const FIERA = {
  cebra: { ve: 15, fav: 'hierba', bien: ['hojas', 'ramas'], anda: 1.5, corre: 8, reac: 'huir', oculta: .12, r: .6 },
  jirafa: { ve: 16, fav: 'hojas', bien: ['ramas', 'hierba'], anda: 1.5, corre: 4.2, reac: 'huir', oculta: .24, r: .7 },
  rinoceronte: { ve: 11, fav: 'ramas', bien: ['hierba', 'hojas'], anda: 1.3, corre: 9.5, reac: 'embestir', oculta: .15, r: .9 },
  leon: { ve: 17, fav: 'carne', bien: [], anda: 1.5, corre: 7, reac: 'rugir', oculta: .3, r: .7 },
};
const hip = Math.hypot, lim = (v, a, b) => Math.max(a, Math.min(b, v)), M = MITAD - 1.5;
export function crear(esp, rnd = Math.random) { let s; for (let i = 0; i < 30; i++) { s = generar(esp, rnd); if (transitable(s)) break; } return s; }
// ¿se puede llegar andando a las huellas, al animal y a alguna mancha de hierba alta cercana?
function transitable(s) {
  const P = .3, n = Math.ceil(2 * M / P) + 1, K = new Uint8Array(n * n), OB = [...s.obst, { ...s.agua, r: s.agua.r - .6 }], id = (x, z) => Math.round((x + M) / P) * n + Math.round((z + M) / P), q = [[s.j.x, s.j.z]];
  while (q.length) { const [x, z] = q.pop(); for (const [a, b] of [[P, 0], [-P, 0], [0, P], [0, -P]]) { const X = x + a, Z = z + b; if (Math.abs(X) > M || Z < -M || Z > MITAD - 3) continue; const k = id(X, Z); if (K[k]) continue; K[k] = 1; if (!OB.some(o => hip(o.x - X, o.z - Z) < o.r + .4)) q.push([X, Z]); else K[k] = 2; } }
  const llega = (p, r) => { for (let a = -r; a <= r; a += P) for (let b = -r; b <= r; b += P) if (hip(a, b) <= r && K[id(lim(p.x + a, -M, M), lim(p.z + b, -M, M))] === 1) return true; return false; };
  return llega(s.an, 1.6) && s.pistas.every(p => llega(p, 1.4)) && s.altas.slice(0, 4).some(a => llega(a, .8));
}
function generar(esp, rnd) {
  const R = (a, b) => a + rnd() * (b - a), an = { x: R(-15, 15), z: R(-20, -9), dir: R(0, 6.28), modo: 'quieto', t: 0, alerta: 0, conf: 0 };
  const cam = { x: 0, z: 25 }, s = { esp, F: FIERA[esp], j: { x: 0, z: 22, dir: Math.PI, v: 0, ag: false, caido: 0 }, an, cam, agua: { x: an.x > 0 ? -15 : 15, z: R(-6, 6), r: 4.6 }, obst: [{ x: 0, z: 26, r: 2 }], altas: [], pistas: [], viento: R(0, 6.28), com: { hierba: 4, hojas: 4, ramas: 4, carne: 4 }, tirada: null, sustos: 0, fase: 'rastro', t: 0, ev: [] };
  const lado = an.x > 0 ? -1 : 1, mx = lado * R(8, 14); for (let i = 1; i <= 4; i++) { const t = i / 5.6, a = (1 - t) ** 2, b = 2 * t * (1 - t), c = t * t; s.pistas.push({ x: a * 0 + b * mx + c * an.x, z: a * 20 + b * 4 + c * an.z, vista: false }); }
  const cerca = (x, z, d) => s.obst.some(o => hip(o.x - x, o.z - z) < o.r + d) || hip(s.agua.x - x, s.agua.z - z) < s.agua.r + d;
  const a0 = R(0, 6.28); for (let i = 0; i < 4; i++) s.altas.push({ x: lim(an.x + Math.cos(a0 + i * 1.57) * 6.2, -M, M), z: lim(an.z + Math.sin(a0 + i * 1.57) * 6.2, -M, M), r: 2.3 });
  for (let i = 0; i < 60 && s.altas.length < 15; i++) { const x = R(-M, M), z = R(-M, 18); if (!cerca(x, z, 2) && !s.altas.some(a => hip(a.x - x, a.z - z) < 5)) s.altas.push({ x, z, r: R(1.8, 3) }); }
  for (let i = 0; i < 400 && s.obst.length < 34; i++) { const x = R(-MITAD, MITAD), z = R(-MITAD, 22), k = ['acacia', 'roca', 'termitero', 'arbusto', 'acacia'][rnd() * 5 | 0], r = { acacia: .5, roca: 1, termitero: .7, arbusto: .6 }[k]; if (cerca(x, z, 1.8) || hip(x - an.x, z - an.z) < 4 || s.pistas.some(p => hip(p.x - x, p.z - z) < 2.2) || s.altas.some(a => hip(a.x - x, a.z - z) < a.r + r)) continue; s.obst.push({ x, z, r, k, g: rnd() * 6.28, e: R(.85, 1.25) }); }
  return s;
}
const empuja = (s, p, r) => { for (const o of [...s.obst, { ...s.agua, r: s.agua.r - .6 }]) { const dx = p.x - o.x, dz = p.z - o.z, d = hip(dx, dz) || .01, m = o.r + r; if (d < m) { p.x = o.x + dx / d * m; p.z = o.z + dz / d * m; } } p.x = lim(p.x, -M, M); p.z = lim(p.z, -M, MITAD - 3); };
const hacia = (s, a, x, z, v, dt) => { const dx = x - a.x, dz = z - a.z, d = hip(dx, dz); if (d < .15) return true; const g = Math.atan2(dx, dz); a.dir += Math.atan2(Math.sin(g - a.dir), Math.cos(g - a.dir)) * Math.min(1, dt * 7); const k = Math.min(d, v * dt); a.x += dx / d * k; a.z += dz / d * k; empuja(s, a, s.F.r); return d < .3; };
export const enAlta = (s, p) => s.altas.some(a => hip(a.x - p.x, a.z - p.z) < a.r);
// ¿el viento lleva tu olor hacia el animal? 1 = de lleno, -1 = al revés
export const olor = s => { const dx = s.an.x - s.j.x, dz = s.an.z - s.j.z, d = hip(dx, dz) || 1; return (dx * Math.sin(s.viento) + dz * Math.cos(s.viento)) / d; };
export const distancia = s => hip(s.an.x - s.j.x, s.an.z - s.j.z);
function susto(s, k) { s.sustos++; s.ev.push(k); if (s.sustos >= 3) { s.fase = 'perdido'; s.ev.push('perdido'); } }
export const puedeTirar = s => s.fase === 'acercar' && !s.tirada && s.an.modo === 'quieto' && distancia(s) < 8.5;
export function tirar(s, c) { if (!puedeTirar(s) || !s.com[c]) return false; const d = distancia(s), k = Math.max(.4, 1 - 1.9 / d) ; s.com[c]--; s.tirada = { c, x: s.j.x + (s.an.x - s.j.x) * k * .62, z: s.j.z + (s.an.z - s.j.z) * k * .62, t: 0 }; s.ev.push('tirar'); return true; }
// mx, mz: dirección pedida (-1 a 1); ag: agachado
export function paso(s, dt, mx, mz, ag) {
  if (s.fase === 'ganado' || s.fase === 'perdido') return; s.t += dt; const j = s.j, a = s.an, F = s.F; s.viento += Math.sin(s.t * .13) * .012 * dt;
  let m = Math.min(1, hip(mx, mz)); if (j.caido > 0) { j.caido -= dt; m = 0; } j.ag = ag && s.fase !== 'volver'; const v = m * (s.fase === 'volver' ? 5 : j.ag ? 1.9 : 4.1); j.v = v;
  if (m > .05) { const k = hip(mx, mz); j.x += mx / k * v * dt; j.z += mz / k * v * dt; const g = Math.atan2(mx, mz); j.dir += Math.atan2(Math.sin(g - j.dir), Math.cos(g - j.dir)) * Math.min(1, dt * 11); } empuja(s, j, .35);
  const d = distancia(s);
  if (s.fase === 'rastro') { const p = s.pistas.find(p => !p.vista); if (p && hip(p.x - j.x, p.z - j.z) < 1.9) { p.vista = true; s.ev.push('pista'); } if (!s.pistas.some(p => !p.vista) || d < 13) { s.fase = 'acercar'; for (const p of s.pistas) p.vista = true; s.ev.push('visto'); } }
  if (s.fase === 'volver') { a.alerta = 0; if (d > 2.4) hacia(s, a, j.x, j.z, d > 5 ? 6 : 4.6, dt), a.anda = 1; else a.anda = 0; if (hip(j.x - s.cam.x, j.z - s.cam.z) < 4.6 && d < 7) { s.fase = 'ganado'; s.ev.push('ganado'); } return; }
  a.t += dt; a.anda = 0;
  if (a.modo === 'quieto') {
    if (s.tirada) { const c = s.tirada; if (!c.come) { a.anda = 1; if (hacia(s, a, c.x - Math.sin(a.dir) * .9, c.z - Math.cos(a.dir) * .9, F.anda * 1.5, dt) || hip(a.x - c.x, a.z - c.z) < 1.15 || (c.t += dt) > 7) { c.come = .001; } } else { c.come += dt; if (c.come > 1.9) { const q = c.c === F.fav ? 34 : F.bien.includes(c.c) ? 17 : 0; a.conf = Math.min(100, a.conf + q); s.ev.push(q > 30 ? 'rico' : q ? 'bien' : 'asco'); if (!q) a.alerta = Math.min(95, a.alerta + 25); s.tirada = null; if (a.conf >= 100) { s.fase = 'volver'; s.ev.push('amigo'); return; } } } }
    else if (s.fase === 'rastro' || a.alerta < 25) { if (!a.px || a.t > 6) { a.t = 0; a.px = a.x + Math.sin(s.t * 7.7) * 2.2; a.pz = a.z + Math.cos(s.t * 5.3) * 2.2; } if (a.t < 2) a.anda = hacia(s, a, a.px, a.pz, F.anda * .5, dt) ? 0 : .6; }
    else { const g = Math.atan2(j.x - a.x, j.z - a.z); a.dir += Math.atan2(Math.sin(g - a.dir), Math.cos(g - a.dir)) * Math.min(1, dt * 2.5); }
    if (s.fase !== 'acercar') return; const alta = enAlta(s, j), ve = lim(1 - d / F.ve, 0, 1); let r = ve * (j.ag ? alta ? F.oculta : .38 : alta ? .75 : 1.15) * (.22 + v / 3) * (s.tirada ? .4 : 1) * (1 - a.conf * .006) * 95; const ol = olor(s); if (ol > .45 && d < 13) r += (ol - .3) * 17 * (1 - a.conf * .006); if (d < 2) r += 30;
    a.alerta = lim(a.alerta + (r > 3 ? r : -14) * dt, 0, 100); s.oculto = j.ag && alta; s.huele = ol > .45 && d < 13;
    if (a.alerta >= 100) { s.tirada = null; a.t = 0; if (F.reac === 'huir') { let g = Math.atan2(a.x - j.x, a.z - j.z), mejor = -1; for (let i = -4; i <= 4; i++) { const h = g + i * .4, x = lim(a.x + Math.sin(h) * 12, -M, M), z = lim(a.z + Math.cos(h) * 12, -M, 18), q = hip(x - j.x, z - j.z) - Math.abs(i) * .3 - (hip(x - s.agua.x, z - s.agua.z) < 6 ? 20 : 0); if (q > mejor) { mejor = q; a.hx = x; a.hz = z; } } a.modo = 'huir'; susto(s, 'huye'); } else { a.modo = F.reac === 'embestir' ? 'avisa' : 'rugir'; a.mov = 0; s.ev.push(a.modo); } }
  } else if (a.modo === 'huir') { a.anda = 1.6; if (hacia(s, a, a.hx, a.hz, F.corre, dt) || a.t > 4) { a.modo = 'quieto'; a.alerta = 15; a.t = 0; a.px = 0; } }
  else if (a.modo === 'avisa') { const g = Math.atan2(j.x - a.x, j.z - a.z); a.dir = g; if (a.t > 1.15) { a.modo = 'carga'; a.t = 0; a.cx = Math.sin(g); a.cz = Math.cos(g); } }
  else if (a.modo === 'carga') { a.anda = 1.7; a.x += a.cx * F.corre * dt; a.z += a.cz * F.corre * dt; const bx = a.x, bz = a.z; empuja(s, a, F.r); if (d < 1.35) { j.caido = 1.3; j.x += a.cx * 2; j.z += a.cz * 2; empuja(s, j, .35); a.modo = 'cansado'; a.t = 0; susto(s, 'golpe'); } else if (a.t > 1.5 || hip(a.x - bx, a.z - bz) > .05) { a.modo = 'cansado'; a.t = 0; a.conf = Math.min(90, a.conf + 12); s.ev.push('esquivo'); } }
  else if (a.modo === 'cansado') { a.alerta = 0; if (a.t > 3.5) { a.modo = 'quieto'; a.t = 0; a.px = 0; } }
  else if (a.modo === 'rugir') { a.dir = Math.atan2(j.x - a.x, j.z - a.z); if (a.t > .6 && v > .3) a.mov += dt; if (a.mov > .22) { const dx = j.x - a.x, dz = j.z - a.z, q = hip(dx, dz) || 1; j.x += dx / q * 4; j.z += dz / q * 4; j.caido = 1; empuja(s, j, .35); a.modo = 'quieto'; a.alerta = 30; a.t = 0; a.px = 0; susto(s, 'zarpazo'); } else if (a.t > 2.6) { a.modo = 'quieto'; a.alerta = 20; a.conf = Math.min(90, a.conf + 12); a.t = 0; a.px = 0; s.ev.push('respeto'); } }
  if (s.fase === 'acercar' && !s.tirada && !s.com[F.fav] && !F.bien.some(c => s.com[c])) { s.fase = 'perdido'; s.ev.push('sincomida'); }
}
