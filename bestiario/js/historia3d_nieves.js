/* Minijuegos 3D de «Soldados de las Nieves». Piezas y fondos hechos en Blender (tools/blender/nieves_props.py y nieves_fondos.py).
   dianas: Glacius lanza bolas de nieve a las siluetas · copas: Yuki huye de rama en rama · trampas: Cryo cruza el valle casilla a casilla */
import * as THREE from 'three';
import { piezas, nevado, R, clamp, escena, brillo } from './historia3d.js';
const PI = Math.PI, pick = a => a[Math.random() * a.length | 0];
export const luz = (sc, a, b, k, c, d) => { sc.add(new THREE.HemisphereLight(a, b, k)); const l = new THREE.DirectionalLight(c, d); l.position.set(-3, 7, 4); sc.add(l); };
export function arranca(ctx, fov) {   // lo común: escena, botón de salir y limpieza
  const E = escena(ctx, fov), L = []; let salir; const fin = new Promise(ok => { salir = r => { if (E.dead) return; E.fin(); L.forEach(f => f()); ok(r); }; }); ctx.el.querySelector('.xq').onclick = () => salir('exit'); E.say(ctx.T('Cargando…', 'Loading…'));
  const on = (o, e, f, op) => { o.addEventListener(e, f, op); L.push(() => o.removeEventListener(e, f, op)); }, luego = (f, ms) => setTimeout(() => { if (!E.dead) f(); }, ms);
  const som = document.createElement('div'); som.style.cssText = 'position:absolute;left:0;right:0;top:0;height:calc(env(safe-area-inset-top) + 130px);background:linear-gradient(#14224ecc,#14224e00);pointer-events:none;z-index:2'; E.col.appendChild(som); const ay = E.col.querySelector('.stmhint'); if (ay) { ay.style.transition = 'opacity .6s'; luego(() => { ay.style.opacity = 0; }, 9000); }   // la ayuda se quita sola
  const hud = document.createElement('div'); hud.style.cssText = "position:absolute;left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom) + 14px);display:flex;justify-content:space-between;align-items:center;font:400 22px 'Lilita One',system-ui;color:#fff;text-shadow:0 2px 4px #0b1430,0 0 8px #0b1430;pointer-events:none;z-index:3"; E.col.appendChild(hud); let hx = ''; const pinta = h => { if (h !== hx) hud.innerHTML = hx = h; };
  return { E, fin, salir, on, luego, pinta, hud };
}
export const fondoCss = (E, u, z = 0) => { const d = document.createElement('div'); d.className = 'stbg'; d.style.cssText = `background-image:url(${u});background-size:auto 100%;transition:opacity .2s`; E.col.insertBefore(d, E.col.children[z]); return d; };
export function polvo(sc) {   // nieve, hojas o astillas que saltan
  const L = [], G = new THREE.IcosahedronGeometry(1, 0); return { salta(p, n, c, v = 2.4, s = .07) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ color: Array.isArray(c) ? pick(c) : c })); m.position.copy(p); m.scale.setScalar(R(.5, 1.2) * s); m.v = [R(-v, v), R(.5, 1.6) * v, R(-v, v)]; m.t = 0; sc.add(m); L.push(m); } },
    tick(dt) { for (let i = L.length - 1; i >= 0; i--) { const m = L[i]; m.t += dt; m.v[1] -= 11 * dt; m.position.x += m.v[0] * dt; m.position.y += m.v[1] * dt; m.position.z += m.v[2] * dt; m.rotation.x += dt * 8; if (m.t > .75) { sc.remove(m); m.material.dispose(); L.splice(i, 1); } } } };
}

/* ---------- GLACIUS: LAS DIANAS DE MADERA ---------- */
export async function dianas(ctx) {
  const { T, S } = ctx, { E, fin, salir, on, luego, pinta } = arranca(ctx, 73.74), { sc, cam } = E, META = 30, DUR = 45;
  fondoCss(E, ctx.FONDO('ddianas')); const NV = await nevado(); if (E.dead) return fin; const nm = NV.mat();
  cam.position.set(0, 3.9, 6.4); cam.lookAt(0, 1.75, -6); luz(sc, 0xffffff, 0x8fa8e0, 2.5, 0xffe8c8, 1.5); const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), P = polvo(sc), asp = clamp(E.W / E.H, .4, .62) / .462;
  const sm = new THREE.MeshBasicMaterial({ color: 0x5a78b8, transparent: true, opacity: .28, depthWrite: false }), sombra = (x, z, a, b) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24), sm); m.rotation.x = -PI / 2; m.position.set(x, .02, z); m.scale.set(a, b, 1); sc.add(m); };
  // puestos: cada silueta sale de detrás de un muro, un montículo o una caja
  const PU = []; for (const [z, e, L] of [[-.6, .92, [[-1.25, 'muro'], [1.25, 'monton']]], [-3.5, 1.05, [[-2.2, 'monton'], [0, 'caja'], [2.2, 'muro']]], [-7, 1.25, [[-3.3, 'caja'], [-1.1, 'muro'], [1.1, 'monton'], [3.3, 'caja']]]])
    for (const [x0, q] of L) { const x = x0 * asp, m = NV.malla({ muro: 'fuerte', monton: 'rocas', caja: 'cajan' }[q], nm), [a, b, c] = { muro: [1.75, .86, 1], monton: [1.55, .74, 1], caja: [1.15, .68, .8] }[q]; m.position.set(x, 0, z); m.scale.set(a * e, b * e, c * e); m.rotation.y = R(-.08, .08); sc.add(m); sombra(x, z + .15, 1.25 * e, .6 * e); const eje = new THREE.Group(), s = {}; eje.position.set(x, .28 * e, z - .62 * e); for (const n of ['silueta', 'dorada', 'bebe']) { const k = s[n] = NV.malla({ silueta: 'diana', dorada: 'reyp', bebe: 'criap' }[n], nm); k.scale.setScalar(e * (n === 'bebe' ? .95 : n === 'dorada' ? .98 : 1.05)); k.scale.z *= .5; k.visible = false; eje.add(k); } eje.rotation.x = -PI / 2; sc.add(eje); PU.push({ eje, s, x, z: z - .62 * e, e, a: 0, quiere: 0, t: 0, tipo: null, espera: 0, giro: 0 }); }
  const gla = S.createCharacter('glacius', null); gla.root.position.set(0, 0, 2.35); gla.root.rotation.y = PI; sc.add(gla.root); sombra(0, 2.35, .6, .5); let gy = PI, gq = PI;
  const barra = document.createElement('div'); barra.style.cssText = 'position:absolute;left:8%;right:8%;top:calc(env(safe-area-inset-top) + 98px);height:14px;border-radius:9px;border:3px solid #1b2a5a;background:#1b2a5a88;overflow:hidden;z-index:3'; barra.innerHTML = '<i style="display:block;height:100%;background:linear-gradient(#ffe07a,#ff9a2a);transform-origin:left"></i>'; E.col.appendChild(barra); const bi = barra.firstChild;
  let est = 'listo', t = DUR, pts = 0, prox = 0, cd = 0, bolas = [], racha = 0, fallos = 0, lanz = 0;
  const empieza = () => { t = DUR; pts = 0; racha = 0; prox = .3; bolas.forEach(b => sc.remove(b.m)); bolas = []; PU.forEach(p => { p.quiere = 0; p.tipo = p.a > .1 ? p.tipo : null; p.espera = 0; }); est = 'listo'; E.say(T('¿Preparado?', 'Ready?')); luego(() => { est = 'juega'; E.say(T('¡A lanzar!', 'Throw!'), 700); }, 1000); };
  const V = new THREE.Vector3(), ray = new THREE.Raycaster(), suelo = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), fondo = new THREE.Plane(new THREE.Vector3(0, 0, 1), 11), pant = v => { V.copy(v).project(cam); return [(V.x + 1) / 2 * E.W, (1 - V.y) / 2 * E.H]; }, centro = p => new THREE.Vector3(p.x, .28 * p.e + (p.tipo === 'bebe' ? .7 : .72) * p.e * 1.05, p.z + .05);
  const globo = (v, tx, c) => { const [x, y] = pant(v), d = document.createElement('div'); d.textContent = tx; d.style.cssText = `position:absolute;left:${x}px;top:${y - 30}px;transform:translate(-50%,-50%);font:400 30px 'Lilita One',system-ui;color:${c};-webkit-text-stroke:5px #14204a;paint-order:stroke fill;pointer-events:none;z-index:3;transition:transform .6s ease-out,opacity .6s`; E.col.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => { d.style.transform = 'translate(-50%,-190%)'; d.style.opacity = 0; })); setTimeout(() => d.remove(), 700); };
  const lanza = (px, py) => {
    if (est !== 'juega' || cd > 0) return; cd = .16; lanz++; let mejor = null, md = 1e9;
    for (const p of PU) if (p.tipo && p.quiere) { const [a, b] = pant(centro(p)), [, c] = pant(V.set(p.x, centro(p).y + .62 * p.e, p.z)), r = Math.max(26, (b - c) * 1.25), q = Math.hypot(a - px, (b - py) * .75); if (q < r && q < md) { md = q; mejor = p; } }
    let q; if (mejor) q = centro(mejor); else { ray.setFromCamera({ x: px / E.W * 2 - 1, y: 1 - py / E.H * 2 }, cam); q = ray.ray.intersectPlane(suelo, new THREE.Vector3()); if (!q || q.z < -11) q = ray.ray.intersectPlane(fondo, new THREE.Vector3()) || new THREE.Vector3(0, 1, -11); }
    const a = new THREE.Vector3(gla.root.position.x + .35, 1.25, 1.9), m = NV.malla('bola', nm); m.scale.setScalar(.42); m.position.copy(a); sc.add(m); bolas.push({ m, a, b: q, t: 0, d: .17 + a.distanceTo(q) * .016, p: mejor }); gq = PI - Math.atan2(q.x - a.x, a.z - q.z); gla.play('attack'); S.sfx.shoot ? S.sfx.shoot() : S.sfx.click();
  };
  on(E.cv, 'pointerdown', e => { const b = E.cv.getBoundingClientRect(); lanza(e.clientX - b.left, e.clientY - b.top); });
  const da = (b) => {   // la bola llega
    P.salta(b.b, 9, [0xffffff, 0xdbe9ff], 2.2, .09); const p = b.p; if (!p || !p.tipo || !p.quiere || p.a < .45) { racha = 0; return; }
    const bb = p.tipo === 'bebe', n = bb ? -3 : p.tipo === 'dorada' ? 3 : 1; pts = Math.max(0, pts + n); racha = bb ? 0 : racha + 1; p.quiere = 0; p.vel = 13; globo(b.b, bb ? '−3 🐧' : '+' + n, bb ? '#ff8a8a' : n > 1 ? '#ffd84a' : '#ffffff'); S.sfx[bb ? 'no' : 'hit'] ? S.sfx[bb ? 'no' : 'hit']() : S.sfx.click(); if (bb) E.say(T('¡A las crías no!', 'Not the chicks!'), 800); else P.salta(b.b, 6, [0xa46c40, 0xe02a3a], 2.6, .07);
    if (pts >= META && est === 'juega') { est = 'fin'; S.sfx.win(); E.say(T('¡Qué puntería! 🏆', 'What an aim! 🏆')); luego(() => salir('win'), 1800); }
  };
  empieza(); ctx.el.juego = { PU, lanza, pant: p => pant(centro(p)), META, get t() { return t; }, set t(v) { t = v; }, get pts() { return pts; }, get est() { return est; }, get fallos() { return fallos; }, get lanz() { return lanz; } };
  E.loop(dt => {
    cd -= dt; const k = 1 - t / DUR;
    if (est === 'juega') {
      t -= dt; prox -= dt; if (prox <= 0) { prox = R(.5, .8) - .22 * k; const L = PU.filter(p => !p.tipo && p.espera <= 0); if (L.length > 3) { const p = pick(L), q = Math.random(); p.tipo = q < .15 ? 'bebe' : q < .23 ? 'dorada' : 'silueta'; p.quiere = 1; p.vel = 9; p.t = p.tipo === 'dorada' ? .95 : R(1.25, 1.75) - .45 * k; for (const n in p.s) p.s[n].visible = n === p.tipo; } }
      if (t <= 0) { t = 0; est = 'mal'; fallos++; S.sfx.no(); E.say(T(`¡Se acabó el tiempo!\n${pts} de ${META}. ¡Otra vez!`, `Time's up!\n${pts} of ${META}. Try again!`)); luego(empieza, 2200); }
    }
    for (const p of PU) { p.espera -= dt; if (p.quiere && (p.t -= dt) <= 0) { p.quiere = 0; p.vel = 8; } p.a += clamp(p.quiere - p.a, -p.vel * dt, p.vel * dt) || 0; const b = p.quiere && p.a > .98 ? Math.sin(p.t * 9) * .035 : 0; p.eje.rotation.x = -PI / 2 * (1 - p.a) * 1.02 + b; if (!p.quiere && p.a <= .01 && p.tipo) { p.s[p.tipo].visible = false; p.tipo = null; p.espera = .5; } }
    bolas = bolas.filter(b => { b.t += dt / b.d; const j = Math.min(1, b.t); b.m.position.lerpVectors(b.a, b.b, j); b.m.position.y += Math.sin(j * PI) * .55; b.m.rotation.x -= dt * 14; if (b.t < 1) return true; sc.remove(b.m); da(b); return false; });
    gq += (PI - gq) * Math.min(1, dt * 1.5); gy += (gq - gy) * Math.min(1, dt * 16); gla.root.rotation.y = gy; gla.update(dt, { moving: false, cheer: est === 'fin' }); P.tick(dt); bi.style.transform = `scaleX(${t / DUR})`; pinta(`<span>🎯 ${pts} / ${META}</span><span>⏱ ${Math.ceil(t)}</span>`);
  });
  return fin;
}

/* ---------- YUKI: LA HUIDA POR LAS COPAS ---------- */
export async function copas(ctx) {
  const { T, S } = ctx, { E, fin, salir, on, luego, pinta } = arranca(ctx, 58), { sc, cam } = E, META = 430, NIEVE = 285, GR = 21, VY = 7.4;
  const f1 = fondoCss(E, ctx.FONDO('dcopasnieve')), f2 = fondoCss(E, ctx.FONDO('copas'), 1); f2.style.transition = 'none'; const G = await piezas('hist_copas'); if (E.dead) return fin; f1.style.display = 'block';
  const asp = clamp(E.W / E.H, .42, .62) / .462; cam.position.set(0, 3.5, 6.6); cam.lookAt(0, .75, -4.5); luz(sc, 0xffffff, 0x7fb090, 2.4, 0xfff0c8, 1.7); const cB = new THREE.Color(0xb8e8a8), cN = new THREE.Color(0xdceaff); sc.fog = new THREE.Fog(0xb8e8a8, 17, 44);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), P = polvo(sc), mk = (n, s) => { const m = new THREE.Mesh(G[n], mat); if (s) m.scale.setScalar(s); return m; }, mundo = new THREE.Group(); sc.add(mundo);
  const yu = S.createCharacter('yuki', null); yu.root.rotation.y = PI; sc.add(yu.root); const ni = [-1, 1].map(s => { const r = S.createCharacter('ninjaV', null); r.root.rotation.y = PI; sc.add(r.root); return { r, s, f: s > 0 ? 1.3 : 0 }; });
  const sb = new THREE.Mesh(new THREE.CircleGeometry(.34, 20), new THREE.MeshBasicMaterial({ color: 0x10202a, transparent: true, opacity: .35, depthWrite: false })); sb.rotation.x = -PI / 2; sc.add(sb);
  let d = 0, y = 0, vy = 0, x = 0, suelo = null, vidas = 3, inv = 0, est = 'listo', ramas = [], nun = [], deco = [], sigR = 0, sigD = 0, buf = 0, coy = 0, cerca = 0, fallos = 0, temb = 0, ultX = 0, saltos = 0;
  const vel = () => 6.3 + 3.9 * Math.min(1, d / META), TS = 2 * VY / GR;   // el salto dura siempre lo mismo
  const rama = (a, l, rx, ry) => {   // plataforma: de «a» a «a + l» metros
    const g = new THREE.Group(), m = mk('rama'), t = mk('tapa'), nv = a > NIEVE - 18; m.scale.set(1.25, 1.2, l); t.scale.set(1.25, 1.2, 1); t.position.z = l / 2 + .02; g.add(m, t); if (nv) { const c = mk('capa'); c.scale.set(1.1, 1, l * .985); c.position.y = .0; g.add(c); }
    for (let i = 0; i < 2 + l / 3; i++) { const h = mk(nv ? 'hojasN' : 'hojas', R(.42, .7)), s = Math.random() < .5 ? -1 : 1; h.position.set(s * R(.95, 1.3), R(-.75, -.35), R(-l / 2, l / 2)); h.rotation.y = R(0, 6); g.add(h); } g.position.set(rx, ry, -(a + l / 2)); mundo.add(g); const o = { g, a, b: a + l, x: rx, y: ry }; ramas.push(o); return o;
  };
  const genera = () => {
    while (sigR < d + 48) { const p = Math.min(1, sigR / META), v = 6.3 + 3.9 * p, l = sigR === 0 ? 16 : R(4.6, 9.5) + 2.5 * p, rx = sigR === 0 ? 0 : clamp(ultX + R(-.75, .75), -.8, .8) * Math.min(1, asp), ry = sigR === 0 ? 0 : R(-.32, .32), fin_ = sigR > META - 4, o = rama(sigR, fin_ ? 60 : l, fin_ ? 0 : rx, fin_ ? 0 : ry); ultX = rx;
      if (!fin_ && sigR > 14 && l > v * TS + 3.0 && Math.random() < .42 + .3 * p) { const m = mk('nunchaku', .95), q = o.a + v * .25 + (l - v * .3) * .5; m.position.set(rx, ry + .42, 0); mundo.add(m); const br = brillo(0xff5a4a, 1.5); m.add(br); nun.push({ m, q, y: ry + .42, x: rx }); }
      sigR = fin_ ? 1e9 : o.b + v * TS * R(.40, .68); }
    while (sigD < d + 50) { const nv = sigD > NIEVE; for (const s of [-1, 1]) { const m = mk(nv ? 'pinoN' : 'tronco', R(.85, 1.15)); m.position.set(s * R(3.3, 5.4) * asp, R(-1.5, 0), -sigD + R(-1.5, 1.5)); m.rotation.y = R(0, 6); mundo.add(m); deco.push({ m, d: sigD }); for (let i = 0; i < 2; i++) { const h = mk(nv ? 'hojasN' : 'hojas', R(1.1, 1.9)); h.position.set(s * R(2.4, 5) * asp, i && !nv ? R(3.6, 5.5) : R(-3.6, -2.2), -sigD + R(-2, 2)); h.rotation.y = R(0, 6); mundo.add(h); deco.push({ m: h, d: sigD }); } } const h = mk(nv ? 'hojasN' : 'hojas', R(1.6, 2.3)); h.position.set(R(-1.6, 1.6), R(-5, -4), -sigD); mundo.add(h); deco.push({ m: h, d: sigD }); sigD += 4.2; }
    const cut = L => L.filter(o => { if ((o.b ?? o.q ?? o.d) > d - 9) return true; mundo.remove(o.g || o.m); return false; }); ramas = cut(ramas); deco = cut(deco); nun = nun.filter(o => { if (!o.fuera) return true; mundo.remove(o.m); return false; });
  };
  const empieza = () => { [...ramas.map(o => o.g), ...nun.map(o => o.m), ...deco.map(o => o.m)].forEach(m => mundo.remove(m)); ramas = []; nun = []; deco = []; d = 2; y = 0; vy = 0; x = ultX = 0; sigR = 0; sigD = -6; vidas = 3; inv = 0; buf = coy = cerca = 0; genera(); suelo = ramas[0]; est = 'listo'; E.say(T('¡Que vienen!', 'They\'re coming!')); luego(() => { est = 'corre'; E.say(T('¡Corre!', 'Run!'), 700); }, 1000); };
  const golpe = cae => { if (inv > 0 && !cae) return; vidas--; temb = .35; cerca = Math.min(1, cerca + .5); S.sfx.boom ? S.sfx.boom() : S.sfx.no(); if (vidas <= 0) { est = 'mal'; fallos++; S.sfx.no(); E.say(T('¡Te han atrapado!\nOtra vez desde el principio', 'They caught you!\nBack to the start')); return luego(empieza, 2000); } inv = 1.5; if (cae) { const o = ramas.find(q => q.a > d - .5) || ramas[ramas.length - 1]; d = o.a + .8; x = o.x; y = o.y + 2.2; vy = 0; suelo = null; nun.forEach(q => { if (q.q < d + 9 && q.q > d - 3) q.fuera = 1; }); E.say(T('¡Uf, por los pelos!', 'Phew, close one!'), 800); } };
  const toca = () => { if (est === 'corre') buf = .13; };
  on(E.cv, 'pointerdown', toca); on(window, 'keydown', e => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) toca(); } });
  empieza(); ctx.el.juego = { META, TS, vel, toca, get d() { return d; }, set d(v) { d = v; }, get y() { return y; }, get suelo() { return suelo; }, get nun() { return nun; }, get ramas() { return ramas; }, get vidas() { return vidas; }, get est() { return est; }, get fallos() { return fallos; }, get saltos() { return saltos; } };
  E.loop((dt, t) => {
    const v = est === 'corre' ? vel() : est === 'fin' ? 3 : 0; d += v * dt; inv = Math.max(0, inv - dt); buf -= dt; temb = Math.max(0, temb - dt); cerca = Math.max(0, cerca - dt * .12); genera();
    if (est === 'corre' || est === 'fin') {
      if (suelo) { coy = .09; if (d > suelo.b + .12) suelo = null; else y += (suelo.y - y) * Math.min(1, dt * 20); } else coy -= dt;
      if (buf > 0 && (suelo || coy > 0)) { vy = VY; suelo = null; coy = 0; buf = 0; saltos++; yu.play('attack'); S.sfx.click(); P.salta(new THREE.Vector3(x, y + .05, .2), 6, d > NIEVE ? [0xffffff, 0xdbe9ff] : [0x5cb84a, 0x8fd46a], 1.6, .07); }
      if (!suelo) { const y0 = y; vy -= GR * dt; y += vy * dt; const o = ramas.find(q => d > q.a - .22 && d < q.b + .12); if (o && vy <= 0 && y0 >= o.y - .30 && y <= o.y) { suelo = o; y = o.y; vy = 0; P.salta(new THREE.Vector3(x, y + .05, 0), 5, d > NIEVE ? 0xffffff : 0x74c858, 1.3, .06); } if (y < -4.2) golpe(true); }
      const o = suelo || ramas.find(q => q.b > d + .3); if (o) x += (o.x - x) * Math.min(1, dt * 7);
      if (d >= META && est === 'corre') { est = 'fin'; S.sfx.win(); E.say(T('¡Los has despistado! 🏆', 'You lost them! 🏆')); luego(() => salir('win'), 2000); }
    }
    for (const o of nun) { const r = (o.q - d) * 1.75; o.m.position.set(o.x, o.y + Math.sin(t * 7) * .04, -(d + r)); o.m.rotation.set(.25, t * 17, 0); o.m.visible = r < 34; if (est === 'corre' && Math.abs(r) < .42 && Math.abs(o.x - x) < .9 && y - (o.y - .42) < .62) { if (inv <= 0) { golpe(); o.fuera = 1; P.salta(new THREE.Vector3(x, y + .5, 0), 10, [0xb83a30, 0xffcf4a], 2.4); } } if (r < -8) o.fuera = 1; }
    const k = clamp((d - NIEVE + 30) / 55, 0, 1); sc.fog.color.lerpColors(cB, cN, k); f2.style.opacity = 1 - k; mundo.position.z = d; yu.root.position.set(x, y, 0); yu.root.rotation.x = suelo ? 0 : clamp(-vy * .035, -.25, .25); yu.root.visible = !(inv > 0 && est === 'corre' && Math.floor(inv * 12) % 2); yu.update(dt * (est === 'corre' ? 1.5 : 1), { moving: est === 'corre' && !!suelo, cheer: est === 'fin' && t % 1 > 0 });
    const oo = ramas.find(q => d > q.a && d < q.b); sb.visible = !!oo && y > oo.y - .1; if (oo) sb.position.set(x, oo.y + (d > NIEVE - 18 ? .05 : .035), 0);
    for (const n of ni) { const lejos = est === 'fin' ? (n.z = (n.z || 0) + dt * 4) : (n.z = 0), h = Math.abs(Math.sin(t * 2.6 + n.f)); n.r.root.position.set(n.s * (1.38 - cerca * .35) * asp, -.75 + h * 1.0, 2.35 - cerca * 1.1 + lejos); n.r.root.rotation.x = (h - .5) * .25; n.r.update(dt * 1.4, { moving: true }); }
    P.tick(dt); cam.position.x = x * .35 + R(-1, 1) * temb * .3; cam.position.y = 3.5 + R(-1, 1) * temb * .3; pinta(`<span>${'❤️'.repeat(Math.max(0, vidas))}${'🖤'.repeat(3 - Math.max(0, vidas))}</span><span>🥷 ${Math.min(500, Math.round(Math.max(0, d - 2) / (META - 2) * 500))} / 500 m</span>`);
  });
  return fin;
}

/* ---------- CRYO: EL VALLE DE LAS TRAMPAS ---------- */
export async function trampas(ctx) {
  const { T, S } = ctx, W_ = 5.9, D = 13, asp0 = ctx.fit(), { E, fin, salir, on, luego, pinta } = arranca(ctx, 2 * Math.atan(W_ / 2 / D / (asp0.width / asp0.height)) * 180 / PI), { sc, cam } = E;
  E.col.style.background = 'linear-gradient(#cfe4ff,#eaf4ff)'; const [G, NV] = await Promise.all([piezas('hist_trampas'), nevado()]); if (E.dead) return fin; const nm = NV.mat(), NIE = { arbol: ['pino', 1.55], bolon: ['bola', 1.1], bandera: ['farol', 1] }; luz(sc, 0xffffff, 0x8aa4e0, 2.3, 0xfff0d8, 1.7); sc.fog = new THREE.Fog(0xd4e6ff, 19, 40);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), P = polvo(sc), mundo = new THREE.Group(); sc.add(mundo); const mk = (n, x, y, z, s, g = mundo) => { const v = NIE[n], m = v ? NV.malla(v[0], nm) : new THREE.Mesh(G[n], mat); if (v) s = (s || 1) * v[1]; m.position.set(x, y, z); if (s) m.scale.setScalar(s); g.add(m); return m; };
  const cry = S.createCharacter('cryo', null); cry.root.scale.multiplyScalar(.74); sc.add(cry.root); const som = new THREE.Mesh(new THREE.CircleGeometry(.36, 20), new THREE.MeshBasicMaterial({ color: 0x1a2a5a, transparent: true, opacity: .3, depthWrite: false })); som.rotation.x = -PI / 2; sc.add(som);
  // recorrido: tramos cada vez más difíciles con un descanso entre ellos; '.' nieve, 'P' pinchos, 'B' bola gigante, 'H' hielo que se rompe, 'A' hacha, 'C' cepos, 'F' bandera (punto de control)
  const TR = ['..P.B.', 'C.PP.F', 'B.HH.A', '.CPB.F', 'HHH.AB', 'PCPBB.', 'F..'], FILAS = ('..' + TR.join('')).split(''), N = FILAS.length;
  let filas = [], c = 0, r = 0, vidas = 3, est = 'listo', mov = null, cola = null, chk = 0, inv = 0, fallos = 0, camZ = 0, gy = PI, temb = 0, cae = 0, clk = 0;
  const camino = [];   // columna que siempre queda libre en cada fila de cepos/hielo (así el nivel siempre se puede pasar)
  const monta = () => {
    while (mundo.children.length) mundo.remove(mundo.children[0]); filas = []; let q = 0;
    const lo = new THREE.InstancedMesh(G.losa, new THREE.MeshLambertMaterial({ vertexColors: true }), (N + 14) * 5), O = new THREE.Object3D(), C = new THREE.Color(); let li = 0; lo.frustumCulled = false; const losa = (x, z, k) => { O.position.set(x, 0, -z); O.updateMatrix(); lo.setMatrixAt(li, O.matrix); C.set(k ? 0xffffff : 0xdfeaff); lo.setColorAt(li++, C); };
    for (let z = -5; z < N + 5; z++) {
      const k = z >= 0 && z < N ? FILAS[z] : '.', F = { k, z, L: [] }; q = clamp(q + (Math.random() * 3 | 0) - 1, -2, 2); F.q = q; const p = clamp(z / N, 0, 1);
      for (let x = -2; x <= 2; x++) if (k !== 'H') losa(x, z, (x + z) & 1);
      if (k === 'P') { const m = Math.random() < .5 ? 0 : 1; for (let x = -2; x <= 2; x++) { mk('base', x, 0, -z); F.L.push({ x, m: mk('pinchos', x, -.8, -z), f: (m ? (x + 2) % 2 : Math.abs(x) % 3 === 0 ? 0 : 1) * 1.15 }); } F.T = 2.3 - .35 * p; }
      if (k === 'B') { const s = Math.random() < .5 ? -1 : 1; F.s = s; F.v = 2.1 + 1.3 * p; F.sep = 4.4 - .5 * p; F.L = [0, 1, 2].map(i => ({ m: mk('bolon', 0, .5, -z), i })); F.f = R(0, 4); }
      if (k === 'A') { mk('portico', 0, 0, -z); F.h = mk('hacha', 0, 3.9, -z); F.w = 1.9 + .5 * p; F.f = R(0, 6); }
      if (k === 'C') for (let x = -2; x <= 2; x++) if (x !== q && Math.random() < .68) F.L.push({ x, m: mk('cepo', x, 0, -z, .98) });
      if (k === 'H') for (let x = -2; x <= 2; x++) { if (x !== q && Math.random() < .34) { F.L.push({ x, roto: 1, m: null }); continue; } F.L.push({ x, m: mk('fragil', x, 0, -z), t: -1 }); }
      if (k === 'F') { mk('bandera', -2.35, 0, -z, .9); mk('bandera', 2.35, 0, -z, .9); }
      if (z % 2 === 0) for (const s of [-1, 1]) { const pa = Math.random() < .55, m = mk(pa ? 'pared' : 'arbol', s * R(3.3, 3.7), -.1, -z + R(-.4, .4), R(.85, 1.15)); m.rotation.y = pa ? R(0, 6) : R(-.3, .3); const m2 = mk('arbol', s * R(4.6, 5.8), 0, -z + R(-.8, .8), R(1, 1.5)); m2.rotation.y = R(-.3, .3); }
      filas[z] = F;
    }
    lo.count = li; mundo.add(lo); const s = new THREE.Mesh(new THREE.PlaneGeometry(40, N + 60), new THREE.MeshLambertMaterial({ color: 0xe6f0ff })); s.rotation.x = -PI / 2; s.position.set(0, -.55, -N / 2); mundo.add(s); mk('fuerte', 0, 0, -(N + 4.6), 1);
  };
  const empieza = () => { monta(); c = 0; r = 0; chk = 0; vidas = 3; camZ = 0; mov = cola = null; cae = 0; inv = 0; est = 'juega'; E.say(T('¡Con cuidado!', 'Careful!'), 900); };
  const muere = (tx, hu) => { if (est !== 'juega' || inv > 0) return; vidas--; temb = .35; S.sfx.boom ? S.sfx.boom() : S.sfx.no(); mov = cola = null; cae = hu ? .01 : 0; est = 'mal'; P.salta(cry.root.position.clone().add(new THREE.Vector3(0, .5, 0)), 14, [0xffffff, 0x8fdcff], 2.6, .09);
    if (vidas <= 0) { fallos++; S.sfx.no(); E.say(T('¡El valle puede contigo!\nOtra vez desde el principio', 'The valley beat you!\nBack to the start')); return luego(empieza, 2100); } E.say(tx + '\n' + T('Vuelves a la bandera', 'Back to the flag')); luego(() => { r = chk; c = 0; cae = 0; inv = 1.3; est = 'juega'; for (const F of filas) if (F && F.k === 'H') F.L.forEach(o => { if (o.m && o.roto) { o.roto = 0; o.m.visible = true; } if (o.m) o.m.position.y = 0; o.t = -1; o.e = 0; }); }, 1100); };
  const paso = (dx, dz) => { if (est !== 'juega') return; if (mov) { cola = [dx, dz]; return; } const nc = clamp(c + dx, -2, 2), nr = clamp(r + dz, 0, N); if (nc === c && nr === r) return; const F = filas[r]; if (F.k === 'H') { const o = F.L.find(q => q.x === c); if (o && !o.roto && o.t < 0) o.t = 0; } mov = { c0: c, r0: r, c: nc, r: nr, t: 0 }; S.sfx.click(); };
  let pd = null; on(E.cv, 'pointerdown', e => { pd = { x: e.clientX, y: e.clientY, id: e.pointerId }; }); on(window, 'pointermove', e => { if (!pd || e.pointerId !== pd.id) return; const dx = e.clientX - pd.x, dy = e.clientY - pd.y; if (Math.max(Math.abs(dx), Math.abs(dy)) > 26) { pd = null; Math.abs(dx) > Math.abs(dy) ? paso(Math.sign(dx), 0) : paso(0, dy < 0 ? 1 : -1); } }); on(window, 'pointerup', e => { if (pd && e.pointerId === pd.id) { pd = null; paso(0, 1); } }); on(window, 'pointercancel', () => { pd = null; });
  on(window, 'keydown', e => { const k = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.code]; if (k) { e.preventDefault(); if (!e.repeat) paso(...k); } });
  const fase = (F, o, t) => { const k = ((t + o.f) % F.T) / F.T; return k < .50 ? 0 : k < .62 ? 1 : 2; };   // pinchos: escondidos, avisan, fuera
  const bx = (F, i, t) => { const L = F.sep * 3, u = (((t * F.v + F.f + i * F.sep) % L) + L) % L; return F.s * (u - L / 2); }, hx = (F, t) => Math.sin(t * F.w + F.f) * .82;
  const peligro = (cc, rr, t) => { const F = filas[rr]; if (!F) return ''; if (F.k === 'P') { const o = F.L[Math.round(cc) + 2]; if (o && fase(F, o, t) === 2) return 'P'; } if (F.k === 'B') for (let i = 0; i < 3; i++) if (Math.abs(bx(F, i, t) - cc) < .74) return 'B'; if (F.k === 'A' && Math.abs(Math.sin(hx(F, t)) * 3.5 - cc) < .82 && Math.abs(hx(F, t)) < 1) return 'A'; if (F.k === 'C' && F.L.some(o => o.x === Math.round(cc) && !o.usado)) return 'C'; if (F.k === 'H') { const o = F.L[Math.round(cc) + 2]; if (!o || o.roto) return 'H'; } return ''; };
  const DI = () => ({ P: T('¡Pinchos!', 'Spikes!'), B: T('¡Arrollado!', 'Squashed!'), A: T('¡Zas!', 'Whack!'), C: T('¡Un cepo!', 'A snare!'), H: T('¡Al agua!', 'Splash!') });
  empieza(); ctx.el.juego = { N, FILAS, paso, peligro, get filas() { return filas; }, get c() { return c; }, get r() { return r; }, set r(v) { r = v; }, get clk() { return clk; }, get mov() { return mov; }, get est() { return est; }, get vidas() { return vidas; }, get fallos() { return fallos; } };
  E.loop((dt, t) => {
    clk += dt; inv = Math.max(0, inv - dt); temb = Math.max(0, temb - dt); let x = c, z = r, y = 0;
    if (mov) { mov.t += dt / .15; const k = Math.min(1, mov.t); x = mov.c0 + (mov.c - mov.c0) * k; z = mov.r0 + (mov.r - mov.r0) * k; y = Math.sin(k * PI) * .42; const g = Math.atan2(mov.c - mov.c0, -(mov.r - mov.r0)); let dg = g - gy; dg = Math.atan2(Math.sin(dg), Math.cos(dg)); gy += dg * Math.min(1, dt * 22); if (k >= 1) { c = mov.c; r = mov.r; mov = null; P.salta(new THREE.Vector3(c, .05, -r), 3, 0xffffff, 1.1, .06); if (FILAS[r] === 'F' && r > chk) { chk = r; S.sfx.place && S.sfx.place(); E.say(T('¡Punto de control! 🚩', 'Checkpoint! 🚩'), 900); } if (r >= N && est === 'juega') { est = 'fin'; S.sfx.win(); E.say(T('¡Has llegado a la puerta! 🏆', 'You reached the gate! 🏆')); luego(() => salir('win'), 2000); } else if (cola) { const q = cola; cola = null; paso(...q); } } }
    for (const F of filas) { if (!F || Math.abs(F.z - r) > 24) continue;
      if (F.k === 'P') for (const o of F.L) { const f = fase(F, o, clk), q = f === 2 ? .02 : f === 1 ? -.52 : -.85; o.m.position.y += (q - o.m.position.y) * Math.min(1, dt * (f === 2 ? 26 : 12)); }
      if (F.k === 'B') for (const o of F.L) { const u = bx(F, o.i, clk); o.m.position.x = u; o.m.rotation.z = -u / .55; o.m.visible = Math.abs(u) < 5.2; }
      if (F.k === 'A') F.h.rotation.z = hx(F, clk);
      if (F.k === 'H') for (const o of F.L) if (o.t >= 0 && o.m && !o.roto) { o.t += dt; o.m.position.y = Math.sin(clk * 60) * .02; if (o.t > .42) { o.roto = 1; o.m.visible = false; P.salta(new THREE.Vector3(o.x, 0, -F.z), 9, [0x7cc8f4, 0xffffff], 1.8, .09); } }
    }
    if (est === 'juega') { const F = filas[r]; if (!mov && F.k === 'H') { const o = F.L[c + 2]; if (o && !o.roto) { o.e = (o.e || 0) + dt; if (o.e > .8 && o.t < 0) o.t = 0; } /* si te quedas parado encima, también se rompe */ }
      const rr = mov ? (mov.t < .5 ? mov.r0 : mov.r) : r, p = (!mov || mov.t > .75 || 'BA'.includes(filas[rr].k)) && peligro(x, rr, clk); if (p && !(p === 'H' && mov)) { if (p === 'C') { const o = filas[rr].L.find(q => q.x === Math.round(x)); if (o && inv <= 0) { o.m.scale.set(.98, 2.1, .55); setTimeout(() => o.m.scale.setScalar(.98), 900); } } muere(DI()[p], p === 'H'); } }
    if (cae) { cae += dt; y = -cae * 3.2; } camZ += ((mov ? z : r) - camZ) * Math.min(1, dt * 5); cry.root.position.set(x, y, -z); cry.root.rotation.y = gy; cry.root.visible = !(inv > 0 && Math.floor(inv * 12) % 2) && y > -1.6; cry.update(dt, { moving: !!mov, cheer: est === 'fin' }); som.position.set(x, .03, -z); som.visible = !cae;
    P.tick(dt); cam.position.set(R(-1, 1) * temb * .3, 10.6, -camZ + 7.2); cam.lookAt(cam.position.x * .5, 0, -camZ - 2.3); pinta(`<span>${'❤️'.repeat(Math.max(0, vidas))}${'🖤'.repeat(3 - Math.max(0, vidas))}</span><span>🏰 ${Math.min(100, Math.round(r / N * 100))} %</span>`);
  });
  return fin;
}
