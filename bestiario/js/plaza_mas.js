/* GREVOS · MÁS VIDA EN LA PLAZA (la usa js/plaza.js): 1 noche y lluvia · 2 miniespectáculo del circo · 3 palomas · 4 burbujas en la fuente · nieve · 5 comentan tu última victoria · 6 conga · 7 escondite.
   Tiene que ir ligero en móviles: cada cosa repetida (gotas, palomas, peces, confeti) es UNA sola malla de copias, sin sombras ni texturas nuevas. Los personajes que participan llevan `est` con «_» delante y los mueve paso(). */
import * as THREE from 'three';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = k => k * k * (3 - 2 * k);
/* ---------- cielo: de noche cuando es de noche en España; la lluvia, por tramos de 20 minutos iguales para todos ---------- */
/* altura del sol en España (Madrid) en grados, con el día y la hora de verdad: anochece a su hora en verano y en invierno, juegue desde donde juegue */
export function sol(ms = Date.now()) { const g = Math.PI / 180, d = ms / 864e5 - 10957.5, m = (357.529 + .98560028 * d) * g, l = (280.459 + .98564736 * d + 1.915 * Math.sin(m) + .02 * Math.sin(2 * m)) * g, e = 23.439 * g, de = Math.asin(Math.sin(e) * Math.sin(l)), ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), h = (280.46061837 + 360.98564737 * d - 3.7038) * g - ra, f = 40.4168 * g; return Math.asin(Math.sin(f) * Math.sin(de) + Math.cos(f) * Math.cos(de) * Math.cos(h)) / g; }
export const noche = ms => lim((2 - sol(ms)) / 8, 0, 1);   // 0 = de día · 1 = noche cerrada (el sol, 6° por debajo del horizonte)
/* el tiempo, por tramos de 20 minutos: 17 % lluvia; nieve, 20 % en invierno (diciembre a febrero) y 4 % el resto del año */
const tramo = t => { const n = Math.floor(t / 12e5), v = Math.sin(n * 127.1 + 311.7) * 43758.5453, x = v - Math.floor(v), m = new Date(t).getMonth(); return x < .17 ? 'lluvia' : x > (m === 11 || m < 2 ? .8 : .96) ? 'nieve' : ''; };
export const llueve = (t = Date.now()) => tramo(t) === 'lluvia', nieva = (t = Date.now()) => tramo(t) === 'nieve';
export const cubre = (t = Date.now()) => { const s = t % 12e5 / 1000; return nieva(t) ? nieva(t - 12e5) ? 1 : lim(s / 300, 0, 1) : nieva(t - 12e5) ? lim(1 - s / 240, 0, 1) : 0; };   // cuánta nieve hay en el suelo: 5 minutos en cubrirlo todo y 4 en derretirse
/* une varias piezas en una sola malla con el color en los vértices */
function junta(L) {
  const p = [], n = [], c = [], q = new THREE.Color(); for (const [g0, col, m] of L) { const g = g0.index ? g0.toNonIndexed() : g0; if (m) g.applyMatrix4(m); q.set(col); const A = g.attributes; for (let i = 0; i < A.position.count; i++) { p.push(A.position.getX(i), A.position.getY(i), A.position.getZ(i)); n.push(A.normal.getX(i), A.normal.getY(i), A.normal.getZ(i)); c.push(q.r, q.g, q.b); } g.dispose(); g0.dispose(); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return o;
}
const M4 = (x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
export const CIRCO = ['barwinn', 'clomny', 'dirk'];
export function mas(X) {
  const { E, D, sc, mats, R, pick, T, bajo, V, ve, mira, suelta, ocioso, visible, frase, salpica, nodos, FZ, U } = X, dice = (P, t, s = true) => X.dice(P, t, s), plaza = E.sitio === 'plaza', O = { act: null };
  const obj = new THREE.Object3D(), NADA = new THREE.Matrix4().makeScale(0, 0, 0), copias = (g, m, n, orden) => { const q = new THREE.InstancedMesh(g, m, n); q.frustumCulled = false; if (orden != null) q.renderOrder = orden; for (let i = 0; i < n; i++) q.setMatrixAt(i, NADA); sc.add(q); mats.push(g, m, q); return q; };
  const pon = (q, i, x, y, z, s, rx = 0, ry = 0, rz = 0, sy = s, sz = s) => { if (s <= 0) { q.setMatrixAt(i, NADA); return; } obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); obj.scale.set(s, sy, sz); obj.updateMatrix(); q.setMatrixAt(i, obj.matrix); };
  const visto = P => P && P.listo && P.est !== 'mano' && P.est !== 'cae';
  if (!plaza) return { VD: { libera: () => false, par: () => null }, V2: { DEF: {} }, paso() { }, dt() { }, idea: () => false, fiesta: () => false, migas() { }, toca: () => false, fin() { }, puede: () => ({}), comenta() { }, clima: () => '', get act() { return null; } };

  /* ===== 1 · noche y lluvia ===== */
  const velo = document.createElement('div'); velo.className = 'plzvelo'; X.caja.insertBefore(velo, X.lienzo); const nv = [1, 2].map(i => { const e = document.createElement('div'); e.className = 'plznieve'; X.caja.insertBefore(e, velo); return e; });
  let NO = O.n ?? noche(), LL = llueve() ? 1 : 0, revisa = 0, NOf = null, LLf = null;
  const NG = bajo ? 45 : 110, gp = new Float32Array(NG * 6), gd = [], gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(gp, 3).setUsage(THREE.DynamicDrawUsage)); const gm = new THREE.LineBasicMaterial({ color: 0xd6ecff, transparent: true, opacity: .55, depthTest: false, depthWrite: false }), lluvia = new THREE.LineSegments(gg, gm); lluvia.frustumCulled = false; lluvia.renderOrder = 50; lluvia.visible = false; sc.add(lluvia); mats.push(gg, gm); for (let i = 0; i < NG; i++) gd.push({ x: R(0, 1), y: R(0, 1), v: R(1150, 1500), l: R(26, 44) });
  const NC = bajo ? 8 : 18, am = new THREE.MeshBasicMaterial({ color: 0xe4f4ff, transparent: true, opacity: .55, depthWrite: false }), aros = copias(new THREE.RingGeometry(.78, 1, 14), am, NC, -2), ad = [...Array(NC)].map(() => ({ t: 9, d: 0 }));
  /* nieve: copos que caen y dos capas pintadas que van apareciendo (primero manchas, luego todo blanco con el agua helada): tools/plaza_nieve.py */
  let NV = 0, CU = 0, CUf = null, NVf = null, loc = 0, locT = 0; const NS = bajo ? 36 : 90, copos = copias(new THREE.CircleGeometry(1, 7), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .92, depthTest: false, depthWrite: false }), NS, 51), cd = [...Array(NS)].map(() => ({ x: R(0, 1), y: R(0, 1), v: R(70, 135), s: R(2.2, 5.2), f: R(0, 6) })); copos.visible = false;
  const nevar = dt => {
    if (locT > 0) { locT -= dt; loc = Math.min(1, loc + dt / 14); } else loc = Math.max(0, loc - dt / 90); const cae = Math.max(O.nv, locT > 0 ? 1 : 0); NV += (cae - NV) * Math.min(1, dt * .8); if (NV < .004) NV = 0; const obj = D.tema ? 0 : Math.max(O.cu, loc); CU = O.pri2 ? CU + lim(obj - CU, -dt * .15, dt * .15) : obj; O.pri2 = 1; E.nieve = CU; E.hielo = CU > .6; X.HI.value = lim((CU - .5) / .35, 0, 1);
    [lim(CU * 2.6, 0, 1) * lim((1.02 - CU) * 8, 0, 1), lim((CU - .25) / .65, 0, 1)].forEach((o, i) => { o = Math.round(o * 50) / 50; const e = nv[i]; if (e.o === o) return; e.o = o; if (o && !e.style.backgroundImage) e.style.backgroundImage = `url(assets/social/plaza_nieve${i + 1}.webp)`; e.style.opacity = o; e.style.display = o ? 'block' : 'none'; });
    copos.visible = NV > .02; if (!copos.visible) return; const w = cam.right - cam.left, h = cam.top - cam.bottom; cd.forEach((c, i) => { c.y += c.v * dt / h; if (c.y > 1) { c.y -= 1.04; c.x = R(0, 1); } pon(copos, i, cam.left + c.x * w + Math.sin(T.value * .9 + c.f) * 22, cam.top - c.y * h, 0, c.s * NV); }); copos.instanceMatrix.needsUpdate = true; };
  const luces0 = X.focos.map(l => l.intensity);
  const cielo = dt => {
    if ((revisa -= dt) <= 0) { revisa = 5; O.no = NOf ?? noche(); O.ll = LLf ?? (llueve() ? 1 : 0); O.nv = NVf ?? (nieva() ? 1 : 0); O.cu = CUf ?? cubre(); if (O.pri == null) { NO = O.no; LL = O.ll; O.pri = 1; } }
    NO += (O.no - NO) * Math.min(1, dt * .8); LL += (O.ll - LL) * Math.min(1, dt * .8); if (NO < .004) NO = 0; if (LL < .004) LL = 0;
    const a = Math.min(.66, NO * .56 + LL * .16), k = Math.round(a * 200) / 200; if (k !== O.k) { O.k = k; velo.style.opacity = k; velo.style.display = k ? 'block' : 'none'; } U.value = k; X.focos.forEach((l, i) => { l.intensity = luces0[i] * (1 - NO * .42 - LL * .12); }); E.noche = NO; E.nom.classList.toggle('noche', NO > .35);
    nevar(dt); lluvia.visible = LL > .02; aros.visible = lluvia.visible; if (!lluvia.visible) return;
    gm.opacity = .5 * LL; const w = cam.right - cam.left, h = cam.top - cam.bottom; gd.forEach((g, i) => { g.y += g.v * dt / h; if (g.y > 1) { g.y -= 1.05; g.x = R(0, 1.1); } const x = cam.left + (g.x - g.y * .1) * w, y = cam.top - g.y * h; gp[i * 6] = x; gp[i * 6 + 1] = y; gp[i * 6 + 3] = x + g.l * .12; gp[i * 6 + 4] = y + g.l; }); gg.attributes.position.needsUpdate = true;
    ad.forEach((q, i) => { q.t += dt; if (q.t > q.d) { q.t = 0; q.d = R(.35, .7); const [ex, ey] = X.ejes(); q.x = ex; q.y = ey; } const f = q.t / q.d, s = (4 + 13 * f) * LL * (f < .9 ? 1 : (1 - f) * 10); pon(aros, i, q.x, -q.y, -2800, s, 0, 0, 0, s * .55); }); aros.instanceMatrix.needsUpdate = true;
  };
  const cam = X.cam;

  /* ===== 3 · palomas: picotean por el suelo y salen volando si alguien se acerca ===== */
  const NP = bajo ? 3 : 6, pm = new THREE.MeshLambertMaterial({ vertexColors: true }), es = () => new THREE.SphereGeometry(1, 10, 8);
  const cuerpo = junta([[es(), 0x9aa3c4, M4(0, 6.5, 0, 4.6, 4.2, 7)], [es(), 0x6f7aa8, M4(0, 12, 5.6, 3, 3.3, 3)], [es(), 0x4fae9a, M4(0, 9.6, 5, 2.9, 2.2, 2.7)], [new THREE.ConeGeometry(1, 3.4, 6), 0xffb03a, M4(0, 11.6, 9.4, 1, 1, 1, Math.PI / 2)], [new THREE.BoxGeometry(4.6, 1, 6), 0x5a648f, M4(0, 7, -8, 1, 1, 1, .25)], [es(), 0x1c1740, M4(2.4, 12.8, 7, .7)], [es(), 0x1c1740, M4(-2.4, 12.8, 7, .7)], [new THREE.BoxGeometry(.9, 3, .9), 0xff8a5a, M4(1.7, 1.4, 0)], [new THREE.BoxGeometry(.9, 3, .9), 0xff8a5a, M4(-1.7, 1.4, 0)]]);
  const ala = junta([[es(), 0x7f89b5, M4(4.6, 0, 0, 5.4, .8, 4.4)], [es(), 0x4d5787, M4(8.6, 0, -1.2, 2.8, .7, 3.2)]]), aves = copias(cuerpo, pm, NP), alas = copias(ala, pm, NP * 2);
  const SITIO = D.tema ? ['s2', 'so', 'ne', 's', 's3', 't2'].map(n => D.nodos[n]) : [[455, 1085], [600, 1015], [300, 940], [700, 760], [440, 1180], [640, 1375], [360, 1450]]; let BAN = null, vuelta = 1;
  const posa = () => { const [x, y] = pick(SITIO.filter(s => !E.P.some(P => Math.hypot(P.x - s[0], P.y - s[1]) < 95) && s[0] > E.ox + 20)) || SITIO[0]; BAN = { x, y, fase: 'baja', t: 0, L: [...Array(NP)].map((_, i) => ({ x: x + R(-46, 46), y: y + R(-20, 20), an: R(0, 6.3), p: R(0, 9), s: R(1.7, 2.05), dx: R(-1, 1), h: 0, ha: R(230, 330), el: R(0, .5) })) }; };
  const espanta = () => { if (!BAN || BAN.fase === 'sube') return; BAN.fase = 'sube'; BAN.t = 0; const lado = Math.random() < .5 ? -1 : 1; for (const b of BAN.L) { b.dx = lado * R(130, 240); b.v = R(260, 380); b.el = R(0, .25); b.an = lado * 1.35; } };
  const palomas = dt => {
    if (!BAN) { if ((vuelta -= dt) <= 0 && LL < .5 && NV < .5) posa(); else return; if (!BAN) return; } const B = BAN; B.t += dt; if (B.fase === 'suelo' && (LL > .6 || NV > .6 || E.P.some(P => P.listo && Math.hypot((P.x - B.x) / 88, (P.y - B.y) / 58) < 1))) espanta();
    let vivas = 0; B.L.forEach((b, i) => {
      let x = b.x, y = b.y, al = 0, ale = .06, cab = 0, bat = 0; const t = B.t - b.el;
      if (B.fase === 'baja') { const k = lim(t / 1.3, 0, 1), q = 1 - (1 - k) ** 2; al = (1 - q) * b.ha; x += (1 - q) * b.dx * 160; bat = 1 - k > .02 ? 1 : 0; }
      else if (B.fase === 'sube') { const k = Math.max(0, t); al = b.v * k + 90 * k * k; x += b.dx * k; bat = k > 0 ? 1 : 0; b.fx = x; if (al > 1700) return pon(aves, i, 0, 0, 0, 0), pon(alas, i * 2, 0, 0, 0, 0), pon(alas, i * 2 + 1, 0, 0, 0, 0); }
      else { b.p += dt; const c = b.p % 3.2; if (c < 1.5) cab = Math.max(0, Math.sin(c * 12)) * .75; else if (c > 2.4 && c < 2.9) { b.x += Math.sin(b.an) * 16 * dt; b.y += Math.cos(b.an) * 10 * dt; al = Math.abs(Math.sin((c - 2.4) * 12.5)) * 3; } else if (c > 3.15 && Math.random() < .2) b.an += R(-1.4, 1.4); }
      vivas++; const z = (al > 30 ? D.H : y) * FZ; pon(aves, i, x, -y + al, z, b.s, cab + .35, b.an, 0); const w = bat ? Math.sin(T.value * 38 + i * 2) * .95 : -1.15; const yo = b.s * 8.2;
      pon(alas, i * 2, x + Math.cos(b.an) * 3 * b.s, -y + al + yo, z + 6, b.s, .35, b.an, bat ? w : -1.2); pon(alas, i * 2 + 1, x - Math.cos(b.an) * 3 * b.s, -y + al + yo, z + 6, b.s, .35, b.an + Math.PI, bat ? w : -1.2);
    }); aves.instanceMatrix.needsUpdate = alas.instanceMatrix.needsUpdate = true;
    if (B.fase === 'baja' && B.t > 1.9) { B.fase = 'suelo'; B.t = 0; } if (B.fase === 'suelo' && B.t > 40) espanta(); if (B.fase === 'sube' && (!vivas || B.t > 6)) { BAN = null; vuelta = R(7, 14); for (let i = 0; i < NP; i++) { pon(aves, i, 0, 0, 0, 0); pon(alas, i * 2, 0, 0, 0, 0); pon(alas, i * 2 + 1, 0, 0, 0, 0); } } };

  /* ===== 4 · la fuente: los peces no se ven, solo sus burbujas; suben muchas donde caen las migas (las echa la gente o tú tocando el agua) ===== */
  const PZ = 862 * FZ - 2, NF = bajo ? 7 : 14, bm = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .8, depthWrite: false }), burb = copias(junta([[new THREE.CircleGeometry(1, 14), 0x8fe0ff, M4(0, 0, 0)], [new THREE.RingGeometry(.78, 1, 16), 0xe8fbff, M4(0, 0, .01)], [new THREE.CircleGeometry(.26, 8), 0xffffff, M4(-.36, .38, .02)]]), bm, NF, -3);
  const BU = [...Array(NF)].map((_, i) => ({ t: -R(0, 4), d: 1, x: 489, y: 870, r: 3, g: i % 2 }));   // burbujas: los peces no se ven, solo se nota que andan por ahí
  const mm = new THREE.MeshBasicMaterial({ color: 0xffe0a0 }), migas = copias(new THREE.CircleGeometry(2.6, 7), mm, 6, -2); let MIG = null;
  const enAgua = (x, y) => Math.hypot((x - 489) / 122, (y - 846) / 50) < 1;
  const echa = (x, y, x0, y0) => { x = lim(x, 400, 580); y = lim(y, 868, 884); MIG = { x, y, x0, y0, t: 0, L: [...Array(6)].map(() => [R(-20, 20), R(-6, 6), R(0, .25)]) }; };
  const nada = dt => {
    const M = MIG; if (M) { M.t += dt; M.L.forEach((m, i) => { const k = lim((M.t - m[2]) / .7, 0, 1), fin = M.t > 2.2 + i * .45; pon(migas, i, M.x0 + (M.x + m[0] - M.x0) * k, -(M.y0 + (M.y + m[1] - M.y0) * k) + Math.sin(k * Math.PI) * 60, k < 1 ? D.H * FZ : PZ + 1, k <= 0 || fin ? 0 : 1); if (k >= 1 && !m[3]) { m[3] = 1; if (i % 3 === 0) salpica(M.x + m[0], M.y + m[1], 3); } if (fin && !m[4]) { m[4] = 1; salpica(M.x + m[0], M.y + m[1], 2); } }); migas.instanceMatrix.needsUpdate = true; if (M.t > 5.2) MIG = null; }
    const come = M && M.t > .8; BU.forEach((q, i) => {
      if ((q.t += dt) > q.d) { q.t = come ? -R(0, .25) : -R(.3, 3.2); q.d = R(.8, 1.4); q.r = R(2, 4.6); if (come) { q.x = M.x + R(-26, 26); q.y = M.y + R(-5, 7); } else { const a = R(.35, 2.8); q.x = 489 + Math.cos(a) * 104; q.y = 853 + Math.sin(a) * 31; } } else if (come && q.t < -.3) q.t = -R(0, .3);
      const k = q.t / q.d; pon(burb, i, q.x + Math.sin(q.t * 7 + i) * 1.6, -q.y + Math.max(0, k) * 9, PZ, k <= 0 || k > 1 || E.hielo ? 0 : q.r * Math.min(1, k * 4) * (k > .9 ? 1.3 : 1)); }); burb.instanceMatrix.needsUpdate = true; };

  /* ===== movimientos comunes: _ir (andar en línea recta hasta un punto) ===== */
  const a_ = (P, x, y, v, fin) => { P.est = '_ir'; P.meta = { x, y, v, fin }; P.ruta = []; }, anda = (P, x, y, v, dt) => { const dx = x - P.x, dy = y - P.y, d = Math.hypot(dx, dy); if (d < 3) { P.anda = false; return true; } const q = Math.min(d, v * dt); P.x += dx / d * q; P.y += dy / d * q; mira(P, dx, dy); P.anda = true; return false; };
  const suelto = P => { P.anda = false; P.jue = null; P.corre = 1; if (P.est[0] === '_') { P.est = 'para'; P.ruta = []; P.espera = R(.4, 1.6); } P.frio = R(3, 7); };
  const cercano = (x, y) => nodos.slice().sort((p, q) => Math.hypot(D.nodos[p][0] - x, D.nodos[p][1] - y) - Math.hypot(D.nodos[q][0] - x, D.nodos[q][1] - y))[0];

  /* ===== 6 · conga: uno abre camino alrededor de la fuente y los demás van detrás, en fila ===== */
  const VUELTA = ['no', 'tf', 'ne', 'e', 'se', 's', 'so', 'o'];
  const conga = L => {
    const a = L.slice().sort((p, q) => Math.hypot(p.x - 490, p.y - 870) - Math.hypot(q.x - 490, q.y - 870))[0], G = [a, ...L.filter(P => P !== a).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y)).slice(0, 5)]; if (G.length < 3) return false;
    let i = VUELTA.indexOf(VUELTA.slice().sort((p, q) => Math.hypot(D.nodos[p][0] - a.x, D.nodos[p][1] - a.y) - Math.hypot(D.nodos[q][0] - a.x, D.nodos[q][1] - a.y))[0]); const s = Math.random() < .5 ? 1 : 7; for (const P of G) { suelta(P); P.est = '_conga'; P.ruta = []; P.anda = true; }
    O.act = { k: 'conga', G, t: 0, fin: R(17, 22), i, s, H: [[a.x, a.y]] }; dice(a, frase('conga')); return true; };
  const congaDt = (A, dt) => {   // el rastro del primero; cada uno va a su distancia
    A.G = A.G.filter(P => P.est === '_conga'); if (A.G.length < 2 || A.t > A.fin) { A.G.forEach(P => { P.nd = cercano(P.x, P.y); suelto(P); }); return true; }
    const a = A.G[0], [nx, ny] = D.nodos[VUELTA[A.i]], listo = A.G.slice(1).every(P => P.enfila), v = listo || A.t < .1 ? 58 : 26, ex = 1 + 34 / Math.max(1, Math.hypot(nx - 490, ny - 872)), tx = 490 + (nx - 490) * ex, ty = 872 + (ny - 872) * ex; if (anda(a, tx, ty, v, dt)) A.i = (A.i + A.s) % 8; a.anda = true;
    const h = A.H; if (Math.hypot(h[0][0] - a.x, h[0][1] - a.y) > 5) { h.unshift([a.x, a.y]); if (h.length > 130) h.pop(); }
    let ac = 0, j = 0; A.G.forEach((P, i) => { if (!i) return; ac += (A.G[i - 1].rx + P.rx) * .92 + 6; let q = Math.min(h.length - 1, Math.round(ac / 5)); const m = h[q]; P.enfila = Math.hypot(P.x - m[0], P.y - m[1]) < 26 || (q === h.length - 1 && Math.hypot(P.x - m[0], P.y - m[1]) < 60); if (q === h.length - 1 && P.enfila) { P.anda = false; return; } anda(P, m[0], m[1], P.enfila ? 72 : 125, dt); P.anda = true; });
    for (const P of A.G) for (const [x, y, w, h2] of D.no) { const d = Math.hypot((P.x - x) / (w + P.rx * .5), (P.y - y) / h2); if (d < 1 && d > 0) { P.x = x + (P.x - x) / d; P.y = y + (P.y - y) / d; } }   // nadie cruza por dentro de la fuente
    A.G.forEach((P, i) => { P.meneo = Math.sin(A.t * 7 + i * .5) * .16; P.salto = Math.floor(A.t * 1.1) % 4 === 3 ? .2 : 0; }); if (A.t > 8 && !A.f2) { A.f2 = 1; dice(pick(A.G.slice(1)), frase('conga')); } };

  /* ===== 7 · escondite: uno cuenta en la fuente, los demás se esconden (las siluetas del dibujo los tapan) y luego los va encontrando ===== */
  const ESC = D.esc || [['f2', 600, 1448], ['c3', 868, 988], ['t1', 196, 764], ['tf', 505, 768]];
  const escondite = L => {
    const a = L.slice().sort((p, q) => Math.hypot(p.x - 548, p.y - 1040) - Math.hypot(q.x - 548, q.y - 1040))[0], S2 = ESC.filter(s => s[1] > E.ox + 30 && s[1] < E.ox + E.w / E.esc - 10).sort(() => Math.random() - .5), G = L.filter(P => P !== a).slice(0, Math.min(3, S2.length)); if (G.length < 2) return false;
    suelta(a); a_(a, 512, 1042, 90, () => { a.est = '_cuenta'; mira(a, -.15, -1); }); const Q = G.map((P, i) => { suelta(P); const [n, x, y] = S2[i]; P.est = '_corre'; P.ruta = X.camino(P.nd, n); P.esc = [n, x, y]; return P; }); O.act = { k: 'escondite', a, G: Q, t: 0, c: 0, n: 0, fase: 'cuenta' }; return true; };
  const porRuta = (P, v, dt) => { const n = P.ruta[0]; if (!n) return true; const [x, y] = D.nodos[n]; if (anda(P, x, y, v, dt)) { P.nd = n; P.ruta.shift(); } P.anda = true; return !P.ruta.length; };
  const esconditeDt = (A, dt) => {
    const a = A.a; A.G = A.G.filter(P => P.est[0] === '_' && P.esc); if (a.est[0] !== '_' || A.t > 75) { for (const P of A.G) sale(P); suelto(a); a.nd = cercano(a.x, a.y); return true; }
    for (const P of A.G) { if (P.est === '_corre') { if (porRuta(P, 150, dt)) { const [, x, y] = P.esc; a_(P, x, y, 110, () => { P.est = '_esc'; mira(P, 0, 1); P.aso = R(2, 5); }); } } else if (P.est === '_esc') { P.anda = false; P.aso -= dt; if (P.aso < 0) { P.aso = R(3, 6); P.salto = .35; } } }
    if (A.fase === 'cuenta') { if (a.est !== '_cuenta') return; a.anda = false; if ((A.c -= dt) <= 0) { const L = window.LANG === 'en' ? ['One… two…', 'Three… four…', 'Five… six…', 'Ready or not, here I come!'] : ['Uno… dos…', 'Tres… cuatro…', 'Cinco… seis…', '¡Allá voy!']; if (A.n < 4) { if (dice(a, L[A.n], A.n)) { A.n++; A.c = 2.1; } else A.c = .4; } else if (A.G.every(P => P.est === '_esc') || A.t > 20) { A.fase = 'busca'; A.orden = A.G.slice().sort(() => Math.random() - .5); a.nd = 's'; } else A.c = .5; } return; }
    const P = A.orden[0]; if (!P || !A.G.length) { if (A.fase !== 'fin') { A.fase = 'fin'; A.t2 = 0; a.anda = false; a.est = '_gana'; mira(a, 0, 1); a.salto = 1.6; dice(a, frase('escFin')); } if ((A.t2 += dt) > 2.4) { suelto(a); return true; } return; } if (!A.G.includes(P)) { A.orden.shift(); a.ruta = []; A.va = 0; return; }
    a.est = '_busca'; if (!A.va) { A.va = 1; a.ruta = a.nd === P.esc[0] ? [] : X.camino(a.nd, P.esc[0]); } if (A.va === 1) { if (porRuta(a, 105, dt)) { A.va = 2; A.e = .5; a.anda = false; mira(a, P.x - a.x, P.y - a.y); a.salto = .7; dice(a, frase('pilloEsc')); } } else if ((A.e -= dt) <= 0) { A.orden.shift(); A.va = 0; A.G = A.G.filter(q => q !== P); sale(P); a.nd = P.esc ? P.esc[0] : a.nd; P.esc = null; } };
  const sale = P => { const n = P.esc ? P.esc[0] : cercano(P.x, P.y), [x, y] = D.nodos[n]; P.nd = n; P.anda = false; P.est = 'cae'; P.cae = { x0: P.x, y0: P.y, x: x + R(-14, 14), y: y + 14, t: 0, q: null }; P.salto = 1; };

  /* ===== 2 · miniespectáculo: Barwinn presenta, Clomny hace malabares y Dirk lanza sus cuchillas por el aro; confeti y aplausos ===== */
  let bolas = null, aro = null, cuch = null, conf = null, pista = null, tig = null, aro2 = null; const cosas = () => { if (bolas) return;
    bolas = copias(new THREE.SphereGeometry(7.5, 12, 9), new THREE.MeshLambertMaterial({ color: 0xffffff }), 4); [0xff3b4e, 0xffd23a, 0x35c8ff, 0x7be04a].forEach((c, i) => bolas.setColorAt(i, new THREE.Color(c)));
    const am2 = new THREE.MeshLambertMaterial({ color: 0xffb02a, emissive: 0xff7a00, emissiveIntensity: .55 }), ag = new THREE.TorusGeometry(24, 3.6, 8, 26); aro = new THREE.Mesh(ag, am2); aro.visible = false; sc.add(aro); mats.push(ag, am2);
    // la pista (una alfombra redonda), el aro grande con su pie y el tigre
    const R2 = r => new THREE.CircleGeometry(r, 40), pg = junta([[R2(1), 0xffc93d, M4(0, 0, 0)], [R2(.95), 0xc8242f, M4(0, 0, .01)], [R2(.62), 0xffc93d, M4(0, 0, .02)], [R2(.58), 0xe23a3f, M4(0, 0, .03)], ...[...Array(5)].map((_, i) => [new THREE.CircleGeometry(.36, 3).rotateZ(Math.PI / 2 + i * Math.PI * .4), 0xffe08a, M4(Math.cos(Math.PI / 2 + i * Math.PI * .4) * .12, Math.sin(Math.PI / 2 + i * Math.PI * .4) * .12, .04 + i * .002)])]), pm2 = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true }); pista = new THREE.Mesh(pg, pm2); pista.visible = false; pista.position.set(PIS[0], -PIS[1], -2850); sc.add(pista); mats.push(pg, pm2);
    const g2 = junta([[new THREE.TorusGeometry(34, 4.2, 9, 30), 0xffb02a, M4(0, 0, 0)], ...[...Array(8)].map((_, i) => [new THREE.SphereGeometry(5.4, 8, 6), i % 2 ? 0xff3b4e : 0xfff2dc, M4(Math.cos(i * Math.PI / 4) * 34, Math.sin(i * Math.PI / 4) * 34, 0)])]), m2 = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xffffff, emissiveIntensity: .12 }); aro2 = new THREE.Mesh(g2, m2); aro2.visible = false; sc.add(aro2); mats.push(g2, m2);
    cuch = copias(new THREE.ConeGeometry(3.4, 26, 5), new THREE.MeshLambertMaterial({ color: 0xdfe9ff, emissive: 0x5a78b8, emissiveIntensity: .35 }), 3); const nc = bajo ? 24 : 60; conf = copias(new THREE.PlaneGeometry(8, 5), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), nc); for (let i = 0; i < nc; i++) conf.setColorAt(i, new THREE.Color([0xff3b6e, 0xffd23a, 0x35c8ff, 0x7be04a, 0xb06bff][i % 5])); conf.L = [...Array(nc)].map(() => ({ x: R(280, 610), v: R(120, 210), f: R(0, 6), d: R(0, .9) })); };
  const PIS = [452, 1086], PISTA = { barwinn: [452, 1046], clomny: [372, 1080], dirk: [545, 1066] }, PUB = D.tema ? [D.nodos.s2, D.nodos.so, D.nodos.s3, D.nodos.t3] : [[448, 1236], [392, 1222], [508, 1216], [430, 1330]];
  const traeTigre = P => { if (tig) return; const g = window.__sapi.createProp(/hercu|leon/.test(P.tex || '') ? 'sk_barwinn_leon' : 'barwinn_tigre', 1, false); tig = new THREE.Group(); const inc = new THREE.Group(); inc.rotation.x = .5; inc.add(g); tig.add(inc); tig.g = g; tig.visible = false; sc.add(tig); mats.push(g.userData); };
  const circo = () => {
    const C = CIRCO.map(t => E.P.find(P => P.t === t)); if (C.some(P => !P || !ocioso(P))) return false; cosas(); traeTigre(C[0]); const pub = E.P.filter(P => !C.includes(P) && ocioso(P)).slice(0, 4); for (const P of [...C, ...pub]) suelta(P);
    C.forEach(P => { const [x, y] = PISTA[P.t]; P.est = '_corre'; P.ruta = X.camino(P.nd, P.t === 'dirk' ? 's' : 'so'); P.sit = [x, y]; }); pub.forEach((P, i) => { P.est = '_corre'; P.ruta = X.camino(P.nd, i ? 's2' : 's3'); P.sit = PUB[i]; }); O.act = { k: 'circo', C, pub, G: [...C, ...pub], t: 0, f: -1, tf: 0 }; return true; };
  const circoDt = (A, dt) => {
    const [bw, cl, dk] = A.C, roto = A.C.some(P => P.est[0] !== '_'); A.pub = A.pub.filter(P => P.est[0] === '_');
    if (roto || A.f >= 6 || A.t > 85) { for (const P of [...A.C, ...A.pub]) if (P.est[0] === '_') { P.nd = cercano(P.x, P.y); suelto(P); } for (let i = 0; i < 4; i++) pon(bolas, i, 0, 0, 0, 0); for (let i = 0; i < 3; i++) pon(cuch, i, 0, 0, 0, 0); conf.L.forEach((c, i) => pon(conf, i, 0, 0, 0, 0)); bolas.instanceMatrix.needsUpdate = cuch.instanceMatrix.needsUpdate = conf.instanceMatrix.needsUpdate = true; aro.visible = pista.visible = tig.visible = aro2.visible = false; return true; }
    { const s = Math.min(1, A.t * .7, A.f === 5 ? Math.max(0, 1 - A.tf * 2.4) : 1); pista.visible = s > 0; pista.scale.set(168 * s, 74 * s, 1); pista.material.opacity = s; }
    for (const P of [...A.C, ...A.pub]) if (P.est === '_corre' && porRuta(P, 140, dt)) { const s = P.sit; a_(P, s[0], s[1], 110, () => { P.est = '_show'; P.anda = false; const c = A.C.includes(P); mira(P, c ? 0 : 440 - P.x, c ? 1 : 1040 - P.y); }); }
    if (A.f < 0) { if (A.C.every(P => P.est === '_show') || A.t > 25) { A.f = 0; A.tf = 0; } else return; }
    A.tf += dt; const t = A.tf, dur = [3.6, 7, 7.4, 8.6, 4.2, .5][A.f]; if (!A.d) { A.d = 1; const [P, k] = [[bw, 'circo0'], [cl, 'circo1'], [dk, 'circo2'], [bw, 'circo4'], [bw, 'circo3'], []][A.f] || []; if (P) { dice(P, frase(k), true); P.salto = 1.2; } }
    // malabares de Clomny
    for (let i = 0; i < 4; i++) { const on = A.f === 1 && i < 3 + (t > 3.4), k = ((t * .95 + i / (t > 3.4 ? 4 : 3)) % 1), l = Math.floor(t * .95 + i / 3) % 2 ? 1 : -1; pon(bolas, i, cl.x + (k * 2 - 1) * l * 27, -(cl.y - cl.h * .55) + Math.sin(k * Math.PI) * 92, cl.y * FZ + 80, on ? Math.min(1, t * 3, (dur - t) * 3) : 0); } bolas.instanceMatrix.needsUpdate = true; if (A.f === 1) { cl.salto = .1; cl.meneo = Math.sin(t * 6) * .07; }
    // el aro de Barwinn y las cuchillas de Dirk
    const ax = bw.x, ay = -(bw.y - bw.h * 1.12); aro.visible = A.f === 2; if (aro.visible) { const s = Math.max(0, Math.min(1, (t - 2.3) * 3, (dur - t) * 3)); aro.position.set(ax, ay, bw.y * FZ + 90); aro.rotation.set(0, 1.0, 0); aro.scale.setScalar(Math.max(.01, s)); if (t < .3) mira(dk, bw.x - dk.x, bw.y - dk.y); }
    for (let i = 0; i < 3; i++) { const k = (t - 3 - i * 1.3) / .8, on = A.f === 2 && k > 0 && k < 1; if (on && !A['c' + i]) { A['c' + i] = 1; dk.salto = .4; } const x0 = dk.x - 14, y0 = -(dk.y - dk.h * .6), x1 = ax * 2 - x0, y = y0 + (ay - y0) * Math.sin(k * Math.PI); pon(cuch, i, x0 + (x1 - x0) * k, y, dk.y * FZ + 120, on ? 1 : 0, 0, 0, k * 19); if (k > .5 && !A['p' + i] && A.f === 2) { A['p' + i] = 1; A.pub.forEach(P => { P.salto = .8; }); } } cuch.instanceMatrix.needsUpdate = true;
    // el tigre: sale por la izquierda, salta por el aro, da la vuelta, vuelve a saltar y se queda sentado junto a Barwinn
    { const on = A.f === 3 || A.f === 4, HX = 452, HY = 1112, h = -HY + 62; aro2.visible = A.f === 3; if (aro2.visible) { const s = Math.max(0, Math.min(1, (t - .5) * 3, (dur - .5 - t) * 3)); aro2.position.set(HX, h, HY * FZ); aro2.rotation.set(.12, 1.08, 0); aro2.scale.setScalar(Math.max(.01, s * (1 + .04 * Math.sin(t * 6)))); if (t < .2) { mira(dk, HX - dk.x, 30); mira(cl, HX - cl.x, 30); } }
      tig.visible = on; if (on) { const TT = 78, q = A.f === 4 ? 9 : t; let x, y = HY, al = 0, dir = 1, pit = 0, v = 0; const salta = k => { al = Math.sin(k * Math.PI) * 44; pit = -Math.cos(k * Math.PI) * .42; };
        if (q < 2.4) { const k = lim((q - 1) / 1.4, 0, 1); x = 205 + 165 * k; y = 1096 + 16 * k; v = k > 0 && k < 1 ? 1 : 0; } else if (q < 3.3) { const k = (q - 2.4) / .9; x = 370 + 164 * k; salta(k); } else if (q < 4.6) { const k = (q - 3.3) / 1.3; x = 534; dir = k < .5 ? 1 : -1; dir = lim(1 - (k - .25) * 4, -1, 1); } else if (q < 5.5) { const k = (q - 4.6) / .9; x = 534 - 164 * k; dir = -1; salta(k); } else { const k = lim((q - 5.7) / 1.2, 0, 1); x = 370 + 82 * k; y = HY + 6 * k; dir = k < 1 ? 1 : 0; v = k > 0 && k < 1 ? .6 : 0; if (k >= 1) dir = 0; }
        const yaw = dir * 1.45, bot = v ? Math.abs(Math.sin(q * 13)) * 7 : 0; tig.position.set(x, -y + al + bot, y * FZ + (al ? 90 : 60)); tig.rotation.set(0, 0, 0); tig.scale.setScalar(TT * (A.f === 4 ? 1 - lim((t - dur + .4) / .4, 0, 1) || .01 : 1)); tig.children[0].children[0].rotation.set(pit, yaw, v ? Math.sin(q * 13) * .06 : 0, 'YXZ');
        for (const [n, tt] of [['s1', 2.85], ['s2', 5.05]]) if (A.f === 3 && t > tt && !A[n]) { A[n] = 1; bw.salto = .5; A.pub.forEach(P => { P.salto = 1; }); cl.salto = .6; } } }
    if (A.f === 4) { for (const P of [...A.C, ...A.pub]) P.salto = .3; if (t < .1) { mira(dk, 0, 1); mira(cl, 0, 1); } }
    conf.L.forEach((c, i) => { const u = t - c.d, on = A.f === 4 && u > 0; pon(conf, i, c.x + Math.sin(u * 3 + c.f) * 16, -780 - c.v * u, D.H * FZ, on ? Math.min(1, (dur - t) * 2) : 0, u * 4 + c.f, u * 3, c.f); }); conf.instanceMatrix.needsUpdate = true;
    if (t > dur) { A.f++; A.tf = 0; A.d = 0; } };

  /* ===== 5 · comentan tu última victoria ===== */
  let tiempo = R(14, 24); const ganada = () => { const h = ((X.prog() || {}).hist || []).find(r => r.win && Date.now() - r.when < 36e5 * 48); return h && h.score ? h : null; };
  const comenta = P => { const h = ganada(); if (!h || !X.prog().name) return false; mira(P, 0, 1); return X.dice(P, frase('victoria').replace('{s}', h.score.join('-')).replace('{r}', (h.opp || {}).name || 'Rival')); };

  const V2 = X.EV.eventos(X, { pon, copias, junta, M4, porRuta, a_, suelto, cercano });
  const VD = X.VI.vida(X, { pon, copias, junta, M4, porRuta, a_, suelto, cercano });   // novios, sentarse y cumpleaños
  const trio = k => { const A = V2.empieza(k); if (!A) return false; if (A.def.nieve) { if (CU < .5) dice(A.C[2], frase('nvTrae')); if (CU < .9 || NV < .5) locT = 75; } O.act = A; return true; };
  const HAZ = { conga, escondite, circo, trio: k => trio(k), posa: () => { BAN = null; posa(); return true; }, espanta, echa: () => { echa(470, 876, 420, 1000); return true; }, victoria: L => comenta(L[0]) };
  return {
    VD, fiesta() { const A = VD.fiesta(); if (A) { O.act = A; VD.hecha(A); } return !!A; },
    foco: () => ({ circo: [1.62, 452, 1062], trio: [1.55, 445, 1056], cumple: [1.2, 490, 880] })[(O.act || {}).k],
    get act() { return O.act; }, get animo() { return O.animo; }, V2, haz: (k, L) => (V2.DEF[k] ? trio(k) : HAZ[k](L || E.P.filter(ocioso))), cielo: (n, l, nv, cu) => { NOf = n; LLf = l; NVf = nv ?? 0; CUf = cu ?? nv ?? 0; O.pri2 = 0; revisa = 0; },
    tiempo: (n, c) => { NOf = n; LLf = c == null ? null : c === 'lluvia' ? 1 : 0; NVf = CUf = c == null ? null : c === 'nieve' ? 1 : 0; revisa = 0; }, animar: w => { V2.ult(); O.animo = V2.animo({ w, s: w ? [3, 1] : [1, 3], st: {} }); return true; },   // js/plaza_dev.js; null = como de verdad circoYa: () => CIRCO.every(t => E.P.some(P => P.t === t)),
    paso(P, dt) { if (P.est === '_ir') { const m = P.meta; if (anda(P, m.x, m.y, m.v, dt)) m.fin(); } P.salto = Math.max(0, P.salto - dt); P.an += Math.atan2(Math.sin(P.dir - P.an), Math.cos(P.dir - P.an)) * Math.min(1, dt * 8); },
    dt(dt) { cielo(dt); palomas(dt); nada(dt); if (!O.visto && E.P.length && E.P.every(P => P.listo) && window.__sueltas) { O.visto = 1; const u = V2.ult(); if (VD.deberia()) O.fies = 2.5; else if (u && E.P.length > 1) O.animo = V2.animo(u); } if (O.fies > 0 && !O.act && !X.hablando() && (O.fies -= dt) <= 0) { VD.libera(); if (!this.fiesta()) O.fies = 1; } VD.dt(dt, O.act || O.animo); if (O.animo && V2.animoDt(O.animo, dt)) O.animo = null; V2.cae(dt); for (const P of E.P) if (P.meneo && !(O.act && O.act.G && O.act.G.includes(P))) P.meneo = 0; const A = O.act; if (A) { A.t += dt; if ({ conga: congaDt, escondite: esconditeDt, circo: circoDt, trio: V2.sigue, cumple: VD.fiestaDt }[A.k](A, dt)) { for (const P of E.P) P.meneo = 0; O.act = null; } } },
    clima: () => LL > .6 ? 'lluvia' : NV > .6 || CU > .6 ? 'nieve' : '',
    // lo que podría pasar ahora mismo (js/plaza.js elige al azar): conga, escondite y el evento de cada trío que esté al completo
    puede() { const L = () => E.P.filter(ocioso), o = { conga: () => conga(L()), escondite: () => escondite(L()) }; if (CIRCO.every(t => E.P.some(P => P.t === t))) o.circo = circo; for (const k of V2.claves) if (V2.cabe(k)) o[k] = () => trio(k); return o; },
    // de vez en cuando uno suelta algo sobre el tiempo, la noche o tu última victoria (cuenta como conversación)
    comenta(dt, L) { if ((tiempo -= dt) > 0) return; tiempo = R(22, 40); const l = L(); if (!l.length) return; const P = pick(l), k = LL > .6 ? 'lluvia' : NV > .6 ? 'nieve' : CU > .6 ? 'nevado' : NO > .8 && Math.random() < .6 ? 'noche' : '', de = window.__sueltas.deClima[k === 'nevado' ? 'nieve' : k]; if (!k) return void comenta(P); mira(P, 0, 1); X.dice(P, de && de[P.t] && Math.random() < .5 ? de[P.t][window.LANG === 'en' ? 1 : 0] : frase(k)); },
    migas(P, x, y) { echa(x, y, P.x, P.y - P.h * .55); }, toca: (x, y) => { if (VD.toca(x, y, O.act)) return true; if (BAN && BAN.fase === 'suelo' && Math.hypot((x - BAN.x) / 80, (y - BAN.y) / 50) < 1) { espanta(); return true; } if (enAgua(x, y) && !MIG && !E.hielo) { echa(x, y, x + R(-30, 30), y + 70); return true; } return false; },
    fin() { velo.remove(); nv.forEach(e => e.remove()); }
  };
}
