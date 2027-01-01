/* Minijuegos 3D del modo historia de «Los de las Profundidades». Piezas y fondos hechos en Blender (tools/blender/historia_props.py e historia_fondos.py).
   tunel: Batisko cae por un túnel ondulado, se arrastra la máquina a los lados · campo: Jaspe roba el campamento cuando Batisko está de espaldas */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const _pz = {};
export const piezas = f => _pz[f] || (_pz[f] = new Promise((ok, ko) => new GLTFLoader().load(`assets/models/${f}.glb`, g => { const o = {}; g.scene.traverse(m => { if (m.isMesh) o[m.name] = m.geometry; }); ok(o); }, undefined, e => { delete _pz[f]; ko(e); })));
let _nv; export const nevado = () => _nv || (_nv = Promise.all([piezas('hist_nevado'), new Promise((ok, ko) => new THREE.TextureLoader().load('assets/models/hist_nevado.webp', t => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; ok(t); }, undefined, ko))]).then(([G, map]) => ({ G, map, malla(n, mat) { return new THREE.Mesh(G['n_' + n], mat); }, mat: () => new THREE.MeshLambertMaterial({ map }) })).catch(e => { _nv = null; throw e; }));   // piezas de nieve del usuario (tools/blender/historia_usuario.py piezas): pintadas por delante, siempre de frente
export const R = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function escena(ctx, fov) {
  const col = ctx.el.querySelector('.stcol'), { width: W, height: H } = ctx.fit(), r = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  r.setPixelRatio(Math.min(window.__lowGfx ? 1.6 : 2, devicePixelRatio || 1)); r.setSize(W, H); r.outputColorSpace = THREE.SRGBColorSpace; r.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none'; col.insertBefore(r.domElement, col.querySelector('.stmhd'));
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, W / H, .1, 80), msg = document.createElement('div'); msg.className = 'stmsg'; col.appendChild(msg);
  const e = { r, sc, cam, W, H, col, cv: r.domElement, dead: false, say(t, ms) { msg.textContent = t; clearTimeout(e._m); if (ms) e._m = setTimeout(() => { msg.textContent = ''; }, ms); },
    loop(f) { let last = performance.now(); const go = now => { if (e.dead) return; const dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now; f(dt, now / 1000); r.render(sc, cam); requestAnimationFrame(go); }; requestAnimationFrame(go); },
    fin() { e.dead = true; clearTimeout(e._m); sc.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose()); }); r.dispose(); r.forceContextLoss(); ctx.el.remove(); } };
  return e;
}
export function brillo(c, s) {   // resplandor suave (sprite)
  const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(k), color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.scale.setScalar(s); return m;
}
export const tex = (u, f) => new Promise(ok => new THREE.TextureLoader().load(u, t => { t.colorSpace = THREE.SRGBColorSpace; if (f) f(t); ok(t); }, undefined, () => ok(null)));

/* ---------- EL DESCENSO ---------- */
export async function tunel(ctx) {
  const { T, S, el } = ctx, E = escena(ctx, 56), { sc, cam } = E, META = 230, RM = .40, YM = 2.3;
  el.querySelector('.stcol').style.background = '#141a40'; E.say(T('Cargando…', 'Loading…'));
  let salir; const fin = new Promise(ok => { salir = r => { E.fin(); quita(); ok(r); }; }); let quita = () => {}; el.querySelector('.xq').onclick = () => salir('exit');
  const [G, fondo] = await Promise.all([piezas('hist_tunel'), tex(ctx.FONDO('tunel'), t => { t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.RepeatWrapping; })]); if (E.dead) return fin;
  cam.position.set(0, 0, 13); sc.fog = new THREE.Fog(0x141a40, 13, 21); sc.add(new THREE.HemisphereLight(0xb8c0ff, 0x4a3a90, 1.5)); const foco = new THREE.PointLight(0xffe0a0, 34, 9, 1.6); foco.position.set(0, YM, 2.6); sc.add(foco);
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(18, 29.03), new THREE.MeshBasicMaterial({ map: fondo, color: 0x8a90c0, fog: false })); pared.position.z = -2.6; if (fondo) fondo.repeat.set(3, 3); sc.add(pared);
  // forma del túnel: centro ondulado y anchura que se va estrechando
  let f1 = 0, f2 = 0; const amp = d => Math.min(1, d / 40), cen = d => (Math.sin(d * .17 + f1) * .85 + Math.sin(d * .41 + f2) * .42) * amp(d), anc = d => (2.0 - .55 * Math.min(1, d / META)) + (d > META - 9 ? (d - META + 9) * .42 : 0) + (d < 3 ? (3 - d) * .5 : 0);
  // paredes de roca (se reciclan por filas)
  const N = 34, PASO = .6, POR = 6, mat = new THREE.MeshLambertMaterial({ flatShading: true }), inst = [0, 1, 2, 3].map(i => { const m = new THREE.InstancedMesh(G['roca' + i], mat, Math.ceil(N * POR / 4)); m.frustumCulled = false; const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let q = 0; q < m.count; q++) m.setMatrixAt(q, z); return m; }), filas = new Array(N).fill(null), O = new THREE.Object3D(), C = new THREE.Color();
  const pon = (slot, i) => { filas[slot] = i; const d = i * PASO; for (let k = 0; k < POR; k++) { const s = k % 2 ? 1 : -1, capa = k >> 1, id = slot * POR + k, e = R(.62, .86) + capa * .3; O.position.set(cen(d) + s * (anc(d) + e * .86 + capa * 1.15), -d + R(-.12, .12), -capa * .35 + R(-.2, .3)); O.rotation.set(R(0, 6), R(0, 6), R(0, 6)); O.scale.setScalar(e); O.updateMatrix(); const m = inst[id % 4], q = id >> 2; m.setMatrixAt(q, O.matrix); m.instanceMatrix.needsUpdate = true; C.setHSL(.70 + R(-.035, .035), .46, (.26 - capa * .07) * R(.82, 1.18)); m.setColorAt(q, C); m.instanceColor.needsUpdate = true; } };
  const mundo = new THREE.Group(); inst.forEach(m => mundo.add(m)); sc.add(mundo);
  // la máquina
  const nave = new THREE.Group(), rig = S.createCharacter('batisko', null); rig.root.scale.multiplyScalar(.98); rig.root.position.y = -.5; nave.add(rig.root); nave.position.set(0, YM, .2); sc.add(nave); const luz = brillo(0xffd880, 3.4); luz.position.set(0, -.5, -.4); nave.add(luz);
  const mats = { pincho: new THREE.MeshLambertMaterial({ color: 0x8f88c8, flatShading: true }), cristal: new THREE.MeshLambertMaterial({ color: 0x58d8ff, emissive: 0x1a78c0, flatShading: true }), roca: new THREE.MeshLambertMaterial({ color: 0x9a86b8, flatShading: true }) };
  const TACTIL = matchMedia('(pointer:coarse)').matches; let tramo = 0;
  let obs = [], sig = 12, d = 0, x = 0, tx = 0, vx = 0, vidas = 3, inv = 0, golpes = 0, fallos = 0, est = 'cae', temb = 0, burb = [];
  const hud = document.createElement('div'); hud.className = 'stm3'; hud.style.cssText = "position:absolute;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 14px);display:flex;justify-content:space-between;font:400 21px 'Lilita One',system-ui;color:#fff;text-shadow:0 2px 4px #0b1430,0 0 8px #0b1430;pointer-events:none;z-index:3"; E.col.appendChild(hud); let hudTx = '';
  const crea = dd => {
    const c = cen(dd), w = anc(dd), p = dd / META, q = Math.random(), o = { d: dd, m: null, c: [] }, s = Math.random() < .5 ? -1 : 1;
    if (q < .22 && p > .12) { o.m = S.createBat(.62, [1.5, .62, .7]); o.bat = { w: w - .45, ph: R(0, 6), v: R(1.5, 2.2) + p }; }
    else if (q < .42 && w > 1.55) { const r = .42; o.m = new THREE.Mesh(G['roca' + (Math.random() * 4 | 0)], mats.roca); o.m.scale.setScalar(r); o.x = c + R(-.35, .35); o.gira = R(-1.4, 1.4); o.c = [[0, 0, r * .92]]; }
    else { const cr = q > .74, l = Math.min(R(1.25, 1.75), 2 * w - 1.2 - .12 * (1 - p)), g = cr ? 1.25 : 1.05; o.m = new THREE.Mesh(G[cr ? 'cristal' : 'pincho'], cr ? mats.cristal : mats.pincho); o.m.scale.set(g, l, g); o.m.rotation.z = s < 0 ? Math.PI / 2 : -Math.PI / 2; o.x = c + s * (w + .12); for (const t of [.12, .4, .66, .9]) o.c.push([-s * l * t, 0, (cr ? .22 : .30) * (1 - t) + .05]); }
    if (o.x == null) o.x = c; o.m.position.set(o.x, -dd, 0); mundo.add(o.m); obs.push(o);
  };
  const limpia = () => { obs.forEach(o => { mundo.remove(o.m); if (o.m.userData.dispose) o.m.userData.dispose(); }); obs = []; };
  const empieza = () => { limpia(); f1 = R(0, 6); f2 = R(0, 6); d = 0; x = tx = vx = 0; vidas = 3; inv = 0; sig = 12; tramo = 0; est = 'cae'; filas.fill(null); E.say(T('¡Agárrate!', 'Hold on!'), 1000); };
  const toque = () => { if (inv > 0 || est !== 'cae') return; vidas--; golpes++; inv = 1.25; temb = .35; S.sfx.boom ? S.sfx.boom() : S.sfx.no(); if (vidas <= 0) { est = 'roto'; fallos++; S.sfx.no(); E.say(T('¡La máquina no aguanta más!\nOtra vez desde arriba', 'The machine can\'t take any more!\nBack to the top')); setTimeout(() => { if (!E.dead) empieza(); }, 1900); } };
  // control: arrastrar en relativo (el dedo no tapa la máquina) o flechas
  let dedo = null; const esc = () => 2 * Math.tan(cam.fov * Math.PI / 360) * 13 / E.H, tec = {}; E.cv.addEventListener('pointerdown', e => { dedo = { id: e.pointerId, x: e.clientX, u: e.clientX, t: tx }; }); const mv = e => { if (!dedo || e.pointerId !== dedo.id) return; tx = clamp(tx + (e.clientX - dedo.u) * esc() * (1.25 + 1.1 * Math.min(1, d / META)), -3.2, 3.2); dedo.u = e.clientX; }, up = () => { dedo = null; }, kd = e => { if (e.code.startsWith('Arrow')) { tec[e.code] = e.type === 'keydown'; e.preventDefault(); } };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('keydown', kd); addEventListener('keyup', kd); quita = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', kd); removeEventListener('keyup', kd); };
  empieza(); el.juego = { cen, anc, META, get d() { return d; }, set d(v) { d = v; sig = Math.max(sig, v + 4); }, get x() { return x; }, set tx(v) { tx = v; }, get obs() { return obs; }, get vidas() { return vidas; }, get est() { return est; } };
  E.loop((dt, t) => {
    const p = Math.min(1, d / META), v = est === 'roto' ? 0 : est === 'fin' ? 2 : 3.2 + (TACTIL ? 8 : 6) * p; d += v * dt; if (est === 'cae' && Math.floor(p * 4) > tramo) { tramo = Math.floor(p * 4); if (tramo < 4) { E.say(T(['', '¡Más rápido!', '¡Mucho más rápido!', '¡No hay quien lo frene!'][tramo], ['', 'Faster!', 'Much faster!', 'No stopping it!'][tramo]), 900); S.sfx.whoosh && S.sfx.whoosh(); } }   // cada vez más rápido (en el móvil, más) y el dedo mueve más la máquina
    inv = Math.max(0, inv - dt); temb = Math.max(0, temb - dt);
    const k = (tec.ArrowRight ? 1 : 0) - (tec.ArrowLeft ? 1 : 0); if (k) tx = clamp(tx + k * 6.5 * dt, -3.2, 3.2);
    const nx = x + clamp((tx - x) * 16 * dt, -9 * dt, 9 * dt); vx += ((nx - x) / Math.max(dt, .001) - vx) * Math.min(1, dt * 10); x = nx;
    const i0 = Math.floor((d - YM - 9) / PASO); for (let i = Math.max(-8, i0); i < i0 + N; i++) { const s = ((i % N) + N) % N; if (filas[s] !== i) pon(s, i); }
    if (est === 'cae') {
      const sep = 3.5 + v * .28; while (sig < d + 15 && sig < META - 10) { crea(sig); sig += sep * R(.85, 1.2); }
      const c = cen(d), w = anc(d) - RM + .12; if (Math.abs(x - c) > w) { toque(); x = c + Math.sign(x - c) * w; tx = x; }
      for (const o of obs) { if (Math.abs(o.d - d) > 1.6) continue; const ox = o.m.position.x, oy = o.d - d; if (o.bat ? Math.hypot(ox - x, oy) < .30 + RM * .8 : o.c.some(q => Math.hypot(ox + q[0] - x, oy - q[1]) < q[2] + RM * .88)) toque(); }
      if (d >= META) { est = 'fin'; E.say(T('¡Has llegado al fondo! 🏆', 'You reached the bottom! 🏆')); S.sfx.win(); setTimeout(() => { if (!E.dead) salir('win'); }, 1700); }
    }
    for (const o of obs) { if (o.bat) { o.m.position.x = o.x + Math.sin(t * o.bat.v + o.bat.ph) * o.bat.w; o.m.rotation.y = Math.cos(t * o.bat.v + o.bat.ph) * .9; o.m.userData.tick(t); } else if (o.gira) { o.m.rotation.x += o.gira * dt; o.m.rotation.y += o.gira * dt * .7; } }
    obs = obs.filter(o => { if (o.d > d - 9) return true; mundo.remove(o.m); if (o.m.userData.dispose) o.m.userData.dispose(); return false; });
    mundo.position.y = d + YM; if (fondo) fondo.offset.y = -d * .62 / 9.677; nave.position.set(x, YM + Math.sin(t * 3) * .05, .2); nave.rotation.set(0, clamp(vx * .07, -.5, .5), clamp(-vx * .055, -.4, .4)); nave.visible = !(inv > 0 && Math.floor(inv * 12) % 2 && est === 'cae'); foco.position.x = x; rig.update(dt, { moving: false });
    cam.position.x = R(-1, 1) * temb * .35; cam.position.y = R(-1, 1) * temb * .35;
    const h = `<span>${'❤️'.repeat(vidas)}${'🖤'.repeat(3 - vidas)}</span><span>⬇ ${Math.min(500, Math.round(d / META * 500))} / 500 m</span>`; if (h !== hudTx) hud.innerHTML = hudTx = h;
  });
  return fin;
}

/* ---------- SIN QUE TE VEA ---------- */
// nombre, x, z, escala, velocidad máxima al arrastrar (lo que pesa va lento), giro
const COSAS = [['libro', -1.15, -.5, .72, 6.5, .3], ['taza', .55, .15, .95, 7.5, -.5], ['brujula', 1.35, .75, .72, 6, .4], ['farol', -1.5, 1.05, .62, 4.2, 0], ['radio', 1.35, -.95, .72, 3.2, -.25], ['pico', -.2, 1.15, .95, 2.7, .2], ['mochila', -.45, -1.35, .78, 2.0, .2], ['baul', -1.55, -1.95, .85, 1.25, .35], ['olla', .5, -1.05, .78, 1.05, 0]];
export async function campo(ctx) {
  const { T, S, el } = ctx, E = escena(ctx, 61.93), { sc, cam } = E, AGUA = 2.45, col = E.col;
  col.insertAdjacentHTML('afterbegin', `<div class="stbg" style="background-image:url(${ctx.FONDO('campjuego')});background-size:auto 100%"></div><div class="stojo"></div>`); const ojo = col.querySelector('.stojo'); ojo.style.cssText = 'position:absolute;inset:0;z-index:2;pointer-events:none;box-shadow:inset 0 0 90px 30px #ff2a2a;opacity:0;transition:opacity .15s';
  E.say(T('Cargando…', 'Loading…')); let quita = () => {}, salir; const fin = new Promise(ok => { salir = r => { E.fin(); quita(); ok(r); }; }); el.querySelector('.xq').onclick = () => salir('exit');
  const G = await piezas('hist_campo'); if (E.dead) return fin;
  cam.position.set(0, 5.6, 7.2); cam.lookAt(0, .35, -1.05); sc.add(new THREE.HemisphereLight(0xf0e8ff, 0x6a4a90, 2.5)); const fu = new THREE.PointLight(0xff9a40, 26, 9, 1.5); fu.position.set(1.75, 1.3, -4); sc.add(fu); const lu = new THREE.DirectionalLight(0xfff0d8, 1.5); lu.position.set(-2, 6, 4); sc.add(lu);
  const sombraM = new THREE.MeshBasicMaterial({ color: 0x120a2a, transparent: true, opacity: .38, depthWrite: false }), sombra = r => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), sombraM); m.rotation.x = -Math.PI / 2; m.position.y = .012; sc.add(m); return m; };
  const bat = S.createCharacter('batisko', null); bat.root.scale.multiplyScalar(1.35); bat.root.position.set(.15, 0, -3.1); sc.add(bat.root); const sb = sombra(.85); sb.position.x = .15; sb.position.z = -3.1;
  const jas = S.createCharacter('jaspe', null); jas.root.scale.multiplyScalar(1.05); jas.root.position.set(-1.35, -.72, 3.55); jas.root.rotation.y = Math.PI - .35; sc.add(jas.root);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), onda = new THREE.Mesh(new THREE.RingGeometry(.42, .5, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, depthWrite: false })); onda.rotation.x = -Math.PI / 2; onda.visible = false; sc.add(onda);
  const cosas = COSAS.map(([n, x, z, e, v, g]) => { const m = new THREE.Mesh(G[n], mat); m.scale.setScalar(e); m.rotation.y = g; sc.add(m); G[n].computeBoundingSphere(); return { n, m, x0: x, z0: z, v, s: sombra(G[n].boundingSphere.radius * e * .62), alto: G[n].boundingSphere.center.y * e }; });
  const bocad = document.createElement('div'); bocad.style.cssText = "position:absolute;z-index:3;transform:translate(-50%,-100%);font:400 46px 'Lilita One',system-ui;color:#ffd84a;-webkit-text-stroke:7px #1b1030;paint-order:stroke fill;pointer-events:none"; col.appendChild(bocad); const cu = document.createElement('div'); cu.style.cssText = "position:absolute;right:14px;bottom:calc(env(safe-area-inset-bottom) + 14px);z-index:3;font:400 24px 'Lilita One',system-ui;color:#fff;text-shadow:0 2px 4px #0b1430,0 0 8px #0b1430;pointer-events:none"; col.appendChild(cu);
  let est = 'juega', mira = 'atras', tm = 3, giro = Math.PI, fallos = 0, coge = null, gotas = [], n = 0;
  const empieza = () => { cosas.forEach(c => { c.m.position.set(c.x0, 0, c.z0); c.m.visible = c.s.visible = true; c.hecho = 0; c.m.rotation.z = 0; }); n = 0; est = 'juega'; mira = 'atras'; tm = 3; coge = null; ojo.style.opacity = 0; E.say(T('¡Ahora, que no mira!', 'Now, he\'s not looking!'), 1300); };
  const V = new THREE.Vector3(), ray = new THREE.Raycaster(), suelo = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.25), pant = v => { V.copy(v).project(cam); return [(V.x + 1) / 2 * E.W, (1 - V.y) / 2 * E.H]; };
  const punto = e => { const b = E.cv.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - b.left) / b.width * 2 - 1, y: 1 - (e.clientY - b.top) / b.height * 2 }, cam); return ray.ray.intersectPlane(suelo, new THREE.Vector3()); };
  const pillado = () => { est = 'pillado'; coge = null; fallos++; S.sfx.no(); ojo.style.opacity = 1; bocad.textContent = '❗'; bat.play('attack'); E.say(T('¡Te ha pillado!\nBatisko lo coloca todo otra vez', 'He caught you!\nBatisko puts everything back')); setTimeout(() => { if (!E.dead) empieza(); }, 2100); };
  const alAgua = c => { c.hecho = .01; n++; if (coge && coge.c === c) coge = null; S.sfx.place(); for (let i = 0; i < 12; i++) { const g = new THREE.Mesh(new THREE.SphereGeometry(R(.03, .07), 6, 5), new THREE.MeshBasicMaterial({ color: 0x9fe4ff })); g.position.copy(c.m.position); g.v = [R(-1.4, 1.4), R(2, 4), R(-1.2, 1.2)]; sc.add(g); gotas.push(g); }
    if (n === cosas.length) { est = 'fin'; S.sfx.win(); E.say(T('¡Campamento vacío! 🏆', 'Camp emptied! 🏆')); setTimeout(() => { if (!E.dead) salir('win'); }, 1900); } };
  const down = e => { if (est !== 'juega' || coge) return; const b = E.cv.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top; let mejor = null, md = E.H * .085; for (const c of cosas) { if (c.hecho) continue; const [a, d] = pant(V.set(c.m.position.x, c.alto, c.m.position.z)), q = Math.hypot(a - px, d - py); if (q < md) { md = q; mejor = c; } } if (!mejor) return; const p = punto(e); if (!p) return; coge = { c: mejor, id: e.pointerId, x: p.x, z: p.z, dx: mejor.m.position.x - p.x, dz: mejor.m.position.z - p.z }; S.sfx.click(); if (mejor.v < 1.5) E.say(T('¡Uf, cómo pesa!', 'Phew, so heavy!'), 900); };
  const mv = e => { if (!coge || e.pointerId !== coge.id) return; const p = punto(e); if (p) { coge.x = p.x; coge.z = p.z; } }, up = e => { if (coge && e.pointerId === coge.id) coge = null; };
  E.cv.addEventListener('pointerdown', down); addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); quita = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  empieza(); el.juego = { cosas, pant: c => pant(new THREE.Vector3(c.m.position.x, c.alto, c.m.position.z)), get mira() { return mira; }, get tm() { return tm; }, get n() { return n; }, get est() { return est; }, get fallos() { return fallos; } };
  E.loop((dt, t) => {
    if (est === 'juega') {
      tm -= dt; const p = n / cosas.length;
      if (tm <= 0) {
        if (mira === 'atras') { mira = 'duda'; tm = .62 - .14 * p; bocad.textContent = '❓'; }
        else if (mira === 'duda') { if (n > 2 && Math.random() < .25) { mira = 'atras'; tm = R(1, 2); bocad.textContent = ''; } else { mira = 'gira'; tm = .2; } }   // a veces solo amaga
        else if (mira === 'gira') { mira = 'mira'; tm = R(1.1, 1.9); bocad.textContent = '👀'; ojo.style.opacity = .75; }
        else { mira = 'atras'; tm = R(2.2, 4.2) - 1.0 * p; bocad.textContent = ''; ojo.style.opacity = 0; }
      }
      if (mira === 'mira' && coge) pillado();
    }
    const quiere = mira === 'gira' || mira === 'mira' || est === 'pillado' ? 0 : mira === 'duda' ? Math.PI - .35 * Math.sin(t * 9) : Math.PI; giro += (quiere - giro) * Math.min(1, dt * 14); bat.root.rotation.y = giro; bat.update(dt, { moving: false }); jas.update(dt, { moving: false, cheer: est === 'fin' }); jas.root.position.y = -.72 + Math.sin(t * 1.7) * .04;
    const [bx, by] = pant(V.set(.15, 2.2, -3.1)); bocad.style.left = bx + 'px'; bocad.style.top = by + 'px'; fu.intensity = 24 + Math.sin(t * 13) * 3 + Math.sin(t * 7.3) * 3;
    onda.visible = !!coge;
    if (coge) { const c = coge.c, P = c.m.position, tx = clamp(coge.x + coge.dx, -2.3, 2.3), tz = clamp(coge.z + coge.dz, -2.4, 3.4), dx = tx - P.x, dz = tz - P.z, l = Math.hypot(dx, dz), m = Math.min(l, c.v * dt); if (l > .001) { P.x += dx / l * m; P.z += dz / l * m; } P.y = l > .05 ? Math.abs(Math.sin(t * 11)) * (c.v > 3 ? .1 : .03) + (c.v > 3 ? .1 : .02) : .06; c.m.rotation.z = Math.sin(t * 11) * (l > .05 ? .07 : 0); onda.position.set(P.x, .02, P.z); if (P.z > AGUA) alAgua(c); }
    for (const c of cosas) { if (c.hecho) { c.hecho += dt; c.m.position.y = -.12 - c.hecho * .5; c.m.position.z += dt * .5; c.m.rotation.z += dt * .8; if (c.hecho > 1.6) c.m.visible = false; c.s.visible = false; } else if (!coge || coge.c !== c) c.m.position.y = Math.max(0, c.m.position.y - dt * 3); c.s.position.x = c.m.position.x; c.s.position.z = c.m.position.z; }
    gotas = gotas.filter(g => { g.v[1] -= 9 * dt; g.position.x += g.v[0] * dt; g.position.y += g.v[1] * dt; g.position.z += g.v[2] * dt; if (g.position.y > -.3) return true; sc.remove(g); g.material.dispose(); g.geometry.dispose(); return false; });
    const h = `🎒 ${n}/${cosas.length}`; if (cu.textContent !== h) cu.textContent = h;
  });
  return fin;
}
