// La carrera: física sobre la pista, rivales, objetos y cámara
import { THREE, Bolsa, MAT, esf, cil, toro, cubo, caja, cono, rnd, tirar } from './kit.js';
import { crearCoche } from './cars.js';
import { crearMundo } from './world.js';
import { construir, HW } from './track.js';
import { CARROS, RIVALES, COCHE_BARON, PILOTOS, BARON, MUNDOS } from './data.js';
import { son } from './audio.js';
const { min, max, abs, sign, exp, sin, cos, PI } = Math, V = () => new THREE.Vector3(), lim = (x, a, b) => max(a, min(b, x));
const marco = () => ({ P: V(), T: V(), U: V(), R: V() });
export const OBJ = ['escudo', 'cohete', 'aceite'];
const MAXD = HW - 1.15;

export function volanteDorado(r = 1) {
  const b = new Bolsa(), c = '#ffc21a'; b.add(toro(.17, PI * 2, 32, 12), 'cromo', c, { s: r }); b.add(cil(1, 1, 20), 'cromo', '#ffd95a', { r: [PI / 2, 0, 0], s: [r * .32, r * .26, r * .32] });
  for (const a of [0, 2.1, -2.1]) b.add(cubo(), 'cromo', c, { p: [sin(a) * r * .62, -cos(a) * r * .62, 0], r: [0, 0, a], s: [r * .22, r * .66, r * .12] }); b.add(cono(5), 'luz', '#fff3b0', { p: [0, 0, r * .15], r: [PI / 2, 0, 0], s: [r * .18, r * .05, r * .18] }); return b.malla();
}

class Chispas {
  constructor(esc, n = 220) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3).fill(-999); this.c = new Float32Array(n * 4); this.v = new Float32Array(n * 3); this.t = new Float32Array(n); this.d = new Float32Array(n).fill(1); this.s = new Float32Array(n);
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.c, 4)); g.setAttribute('tam', new THREE.BufferAttribute(this.s, 1));
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 400 } }, vertexShader: 'attribute vec4 col; attribute float tam; uniform float h; varying vec4 c; void main(){ c=col; vec4 q=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*q; gl_PointSize=min(90.,tam*h/max(.5,-q.z)); }', fragmentShader: 'varying vec4 c; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(c.rgb,c.a*smoothstep(.5,.25,d)); }' })); this.m.frustumCulled = false; esc.add(this.m);
  }
  echa(P, vel, col, tam, dur) { const i = this.i = (this.i + 1) % this.n; P.toArray(this.p, i * 3); vel.toArray(this.v, i * 3); K.set(col); this.c[i * 4] = K.r; this.c[i * 4 + 1] = K.g; this.c[i * 4 + 2] = K.b; this.c[i * 4 + 3] = 1; this.s[i] = tam; this.t[i] = this.d[i] = dur; }
  paso(dt) { for (let i = 0; i < this.n; i++) { if (this.t[i] <= 0) continue; this.t[i] -= dt; const k = i * 3; for (let j = 0; j < 3; j++) this.p[k + j] += this.v[k + j] * dt; this.v[k + 1] -= 14 * dt; this.c[i * 4 + 3] = max(0, this.t[i] / this.d[i]); if (this.t[i] <= 0) this.p[k + 1] = -999; } for (const a of ['position', 'col', 'tam']) this.g.attributes[a].needsUpdate = true; }
}
const K = new THREE.Color(), tv = V(), tv2 = V(), tm = new THREE.Matrix4(), tq = new THREE.Quaternion();

export class Carrera {
  // o: {codigo, mundo, vueltas, bestia, baron, nivel(0..), coche, piloto, volanteYa, sombras, avisar(tipo,dato)}
  constructor(o) {
    this.o = o; const tr = this.tr = construir(o.codigo); this.esc = crearMundo(o.mundo, tr, { bestia: o.bestia, sombras: o.sombras }); this.cam = new THREE.PerspectiveCamera(66, 1, .3, 1500);
    this.t = 0; this.cuenta = 3.6; this.estado = 'salida'; this.ini = tr.salida; this.rng = rnd(tr.N + 11); this.f = marco(); this.f2 = marco(); this.chis = new Chispas(this.esc); this.peligros = []; this.cohetes = []; this.toma = 0; this.tuercas = 0; this.volante = false; this.sacude = 0;
    const r = this.rng, pil = PILOTOS.filter(p => p.id !== o.piloto.id).sort(() => r() - .5), cs = RIVALES.slice().sort(() => r() - .5), idc = cs.filter(c => c.id !== o.coche.id);
    const lista = []; for (let i = 0; i < 5; i++) lista.push({ n: pil[i].n, piloto: pil[i], coche: idc[i % idc.length] }); if (o.baron) lista[4] = { n: BARON.n, piloto: BARON, coche: COCHE_BARON, baron: 1 };
    lista.push({ n: o.piloto.n, piloto: o.piloto, coche: o.coche, yo: 1 });
    this.cs = lista.map((q, i) => {
      const st = CARROS.find(c => c.id === q.coche.id).st, m = crearCoche(q.coche, q.piloto); this.esc.add(m);
      const sh = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .32, depthWrite: false })); sh.scale.set(1.35, 2.5, 1); sh.rotation.x = -PI / 2; const so = new THREE.Group(); so.add(sh); this.esc.add(so);
      const es = new THREE.Mesh(esf(20, 14), new THREE.MeshBasicMaterial({ color: '#5ad8ff', transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending })); es.scale.set(2, 1.7, 2.9); es.position.y = .9; es.visible = false; m.add(es);
      return { ...q, m, so, es, s: this.ini - 5 - i * 4.4, d: (i % 2 ? 1 : -1) * 2.2, v: 0, yaw: 0, h: 0, vy: 0, y: 0, aire: false, boost: 0, medidor: q.yo ? 30 : 50, spin: 0, lento: 0, escudo: 0, obj: null, inv: 0, giro: 0, dir: 0, truco: 0, tr0: 0, drift: 0, td: 0, tIA: r() * 2, usaIA: 2 + r() * 5, carril: (r() - .5) * 6, estC: 0, nivel: q.baron ? 1.035 : 1.0 - i * .012, st: { v: 41.5 + st[0] * 1.3, a: .62 + st[1] * .09, m: .8 + st[2] * .075, t: .75 + st[3] * .1 }, fin: 0 };
    });
    this.yo = this.cs[5]; this.cosas(); this.camP = V(); this.camU = new THREE.Vector3(0, 1, 0); this.camL = V(); this.camIni = 1; this.mover(0, 0);
  }
  cosas() {
    const tr = this.tr, r = this.rng, libre = (s, a = 0) => { for (let k = -a; k <= a; k += 2) { this.tr.at(s + k, this.f2); if (this.f2.gap) return false; } return true; };
    this.mon = []; let s = this.ini + 30;
    while (s < tr.L + this.ini - 30) { const d = (r() * 2 - 1) * 3.4, d2 = (r() * 2 - 1) * 3.4, n = 5; for (let i = 0; i < n; i++) { const q = s + i * 4.5; if (libre(q, 2)) this.mon.push({ s: q % tr.L, d: d + (d2 - d) * i / n, v: 1 }); } s += 50 + r() * 34; }
    const b = new Bolsa(); b.add(cil(1, 1, 6), 'cromo', '#ffc21a', { r: [PI / 2, 0, 0], s: [.62, .24, .62] }); b.add(cil(1, 1, 14), 'mate', '#8a5a00', { r: [PI / 2, 0, 0], s: [.3, .26, .3] });
    this.monI = ['cromo', 'mate'].map(k => { const im = new THREE.InstancedMesh(b.geo(k), MAT[k], max(1, this.mon.length)); im.frustumCulled = false; this.esc.add(im); return im; });
    // cajas sorpresa
    this.cajas = []; const cg = new Bolsa(); cg.add(cubo(.16), 'brillo', '#ff2f8a', { s: 1.5 }); for (const q of [[1.56, .34, 1.56], [.34, 1.56, 1.56], [1.56, 1.56, .34]]) cg.add(cubo(.16), 'brillo', '#ffe14a', { s: q });
    for (const fr of [.22, .5, .8]) { let q = this.ini + fr * tr.L, n = 0; while (n++ < 30 && !(libre(q, 6) && this.tr.at(q, this.f2).U.y > .95)) q += 4; for (const d of [-3.2, 0, 3.2]) { const m = cg.malla(); this.esc.add(m); this.cajas.push({ s: q % tr.L, d, m, v: 0 }); } }
    // el volante dorado flotante: cerca de un borde y en un sitio vistoso
    const ix = tr.lista.findIndex(c => 'ox'.includes(c)); let vs = ix > 0 ? tr.sDe(ix, .5) : this.ini + tr.L * .62; while (!libre(vs, 4)) vs += 3; this.vol = { s: vs % tr.L, d: 3.1, m: volanteDorado(1.15) }; if (this.o.volanteYa) this.vol.m.traverse(m => { if (m.material) { m.material = new THREE.MeshStandardMaterial({ color: '#bcd', transparent: true, opacity: .45 }); } }); this.esc.add(this.vol.m);
    for (const q of [...this.cajas, this.vol, ...this.mon]) { tr.at(q.s, this.f2); q.P = this.f2.P.clone().addScaledVector(this.f2.R, q.d).addScaledVector(this.f2.U, 1.25); q.U = this.f2.U.clone(); q.T = this.f2.T.clone(); }
  }
  prog(c) { return c.s - this.ini; }
  orden() { return this.cs.slice().sort((a, b) => (a.fin && b.fin) ? a.fin - b.fin : a.fin ? -1 : b.fin ? 1 : b.s - a.s); }

  paso(dt, inp) {
    this.t += dt; const E = this.estado;
    if (this.esc.pista.flechas) this.esc.pista.flechas.offset.y -= dt * 2.2;
    if (E === 'salida') {
      const a = Math.ceil(this.cuenta); this.cuenta -= dt; const b = Math.ceil(this.cuenta); if (b !== a && b <= 3) { this.o.avisar('cuenta', b); son.cuenta(b <= 0); }
      if (inp.turbo && this.cuenta < .7 && !this.perf) this.perf = 1; if (inp.turbo && this.cuenta > 1) this.perf = 2;
      if (this.cuenta <= 0) { this.estado = 'corre'; if (this.perf === 1) { this.yo.boost = 1.1; this.o.avisar('msg', '¡Salida perfecta!'); son.turbo(); } }
    }
    const corre = this.estado !== 'salida'; if (corre) this.tc = (this.tc || 0) + dt;
    if (corre) { for (const c of this.cs) this.coche(c, dt, c.yo && !c.fin ? inp : this.ia(c, dt)); this.choques(dt); this.objetos(dt); }
    if (this.esc.bestia) {
      const B = this.esc.bestia; B.paso(dt, this.t); if (B.golpe) { const dist = abs(this.dif(this.yo.s, B.s)); if (dist < 90) { son.golpe(); this.sacude = max(this.sacude, 1 - dist / 90); } for (let i = 0; i < 16; i++) this.chis.echa(tv.copy(B.P).addScaledVector(B.R, B.d), tv2.set(Math.random() * 20 - 10, 6 + Math.random() * 8, Math.random() * 20 - 10), '#ffd28a', 1.3, .7); for (const c of this.cs) if (abs(this.dif(c.s, B.s)) < 5.5 && abs(c.d - B.d) < 3.4 && c.h < 3) this.trompo(c); }
    }
    this.mover(dt, inp); this.chis.paso(dt); this.camara(dt);
    const or = this.orden(); this.pos = or.indexOf(this.yo) + 1;
  }
  dif(a, b) { const L = this.tr.L; let d = (a - b) % L; if (d > L / 2) d -= L; if (d < -L / 2) d += L; return d; }

  coche(c, dt, inp) {
    const tr = this.tr, f = tr.at(c.s, this.f), st = c.st;
    c.boost = max(0, c.boost - dt); c.spin = max(0, c.spin - dt); c.inv = max(0, c.inv - dt); c.escudo = max(0, c.escudo - dt); c.lento = max(0, c.lento - dt);
    let vm = st.v * (c.mult || 1), ac = st.a;
    if (inp.turbo && c.medidor > 0 && !c.spin) { if (!c.usando) { c.usando = 1; if (c.yo) { son.turbo(); } } c.medidor = max(0, c.medidor - dt * 40); c.boost = max(c.boost, .12); } else c.usando = 0;
    if (c.boost > 0) { vm *= 1.2 + st.t * .14; ac = 3.2; } if (c.spin > 0) { vm *= .22; ac = 2.6; } if (inp.freno) { vm *= .45; ac = 1.8; } if (c.lento > 0) vm *= .7;
    if (c.fin) vm *= .72;
    if (!c.aire) { c.v += (vm - c.v) * (c.v < vm ? ac : max(.8, ac * .8)) * dt; c.v -= 9 * f.T.y * dt; }
    c.v = max(tr.at(c.s, f).U.y < .6 ? 22 : 0, c.v);
    // giro y derrape
    c.dir += (lim(inp.dir || 0, -1, 1) - c.dir) * min(1, dt * 11); const quiere = inp.deriva && abs(inp.dir) > .15 && c.v > 22 && !c.aire && !c.spin;
    if (inp.deriva && !c.pd && c.aire && !c.truco) { c.truco = .001; c.tr0 = abs(inp.dir) > .3 ? sign(inp.dir) * 2 : 1; if (c.yo) son.aire(.35, .3, 700, 2200); } c.pd = inp.deriva;
    if (quiere) { if (!c.drift) c.drift = sign(inp.dir); c.td += dt; c.medidor = min(100, c.medidor + dt * 30 * st.t); } else if (c.drift) { if (c.td > .55 && !c.spin) { c.boost = max(c.boost, min(1, c.td * .45)); if (c.yo) son.turbo(); } c.drift = 0; c.td = 0; }
    const ym = (c.drift ? .4 : .27) * st.m * (c.aire ? .5 : 1) * (c.spin ? 0 : 1); c.yaw += (c.dir * ym - c.yaw) * min(1, dt * 9);
    const fuera = -f.k * c.v * c.v * (c.drift ? .03 : .045) / st.m; c.d += (c.v * sin(c.yaw) + (c.aire ? 0 : fuera)) * dt;
    if (abs(c.d) > MAXD) { if (!c.roce && c.yo) { son.golpe(); this.sacude = max(this.sacude, .25); } c.d = MAXD * sign(c.d); c.v -= c.v * (c.roce ? .22 : .9) * dt; if (!c.roce) c.v *= .95; c.roce = .2; if (Math.random() < .5) { tv.copy(c.m.position).addScaledVector(f.R, sign(c.d) * 1.1).addScaledVector(f.U, .4); this.chis.echa(tv, tv2.copy(f.T).multiplyScalar(c.v * .5).addScaledVector(f.R, -sign(c.d) * 5).addScaledVector(f.U, 4), '#ffd34a', .35, .35); } } else c.roce = max(0, (c.roce || 0) - dt);
    // avance y vuelo
    const s0 = c.s, gap0 = f.gap, ty = c.ty ?? f.T.y; c.ty = f.T.y; c.s += c.v * cos(c.yaw) / max(.6, 1 - f.k * c.d) * dt; tr.at(c.s, f);
    if (!c.aire && !gap0 && f.gap) { const q = tr.at(c.s - 2.6, this.f2); c.aire = true; c.vy = c.v * q.T.y; c.y = q.P.y + .75; c.truco = 0; if (c.yo) { son.aire(.5, .25, 500, 1500); this.o.avisar('aire'); } }
    if (c.aire) {
      c.vy -= 32 * dt; c.y += c.vy * dt; c.h = c.y - f.P.y; if (c.truco) c.truco = min(1, c.truco + dt * 1.5);
      if (!f.gap && c.h <= 0) { if (c.h < -3.2) this.caer(c); else { c.aire = false; c.h = 0; c.golpeY = 1; if (c.truco > .55) { c.medidor = min(100, c.medidor + 30); c.boost = max(c.boost, .8); if (c.yo) { this.o.avisar('msg', '¡Pirueta!'); son.turbo(); } } else if (c.yo) son.golpe(); c.truco = 0; } } else if (c.h < -14) this.caer(c);
    }
    // turbos del suelo
    if (!c.aire) for (const p of tr.pads) { const q = ((c.s - p) % tr.L + tr.L) % tr.L; if (q < 9.6 && abs(c.d) < 3.4) { if (c.boost < .6 && c.yo) son.turbo(); c.boost = max(c.boost, .95); } }
    if (!c.fin && c.s - this.ini >= tr.L * this.o.vueltas) { c.fin = this.tc; if (c.yo) { this.estado = 'fin'; this.yo.puesto = this.orden().indexOf(c) + 1; this.o.avisar('fin'); } }
    if (c.yo && !c.fin) { const vu = max(0, Math.floor((c.s - this.ini) / tr.L)); if (vu !== this.vu) { if (this.vu !== undefined && vu > this.vu) { this.mon.forEach(m => m.v = 1); this.o.avisar('vuelta', vu + 1); } this.vu = vu; } }
  }
  caer(c) { let s = c.s; for (let i = 0; i < 80; i++) { if (!this.tr.at(s, this.f2).gap) break; s += 1; } c.s = s + 3; c.aire = false; c.h = 0; c.y = 0; c.v = 20; c.boost = .5; c.inv = 2; c.d *= .3; c.truco = 0; if (c.yo) { this.o.avisar('msg', '¡Al vacío! Salta con más velocidad'); son.malo(); } }
  trompo(c, t = 1.15) { if (c.inv || c.spin) return false; if (c.escudo) { c.escudo = 0; c.inv = .6; if (c.yo) { son.caja(); this.o.avisar('msg', '¡Escudo!'); } return false; } c.spin = t; c.inv = t + 1.2; c.drift = 0; if (c.yo) { son.malo(); this.sacude = .7; } return true; }
  ia(c, dt) {
    const tr = this.tr, L = tr.L, yo = this.yo, o = this.iaO ||= {}; c.tIA -= dt; if (c.tIA < 0) { c.tIA = 1.5 + Math.random() * 2.5; c.carril = (Math.random() * 2 - 1) * 3.4; }
    let obj = c.carril; const k = tr.at(c.s + 16, this.f2).k; if (abs(k) > .012) obj = lim(sign(k) * 2.6 + c.carril * .35, -3.8, 3.8);
    for (const p of this.peligros) { const q = this.dif(p.s, c.s); if (q > 0 && q < 26 && abs(p.d - obj) < 2) obj = p.d + (p.d > 0 ? -2.8 : 2.8); }
    const B = this.esc.bestia; if (B && B.fase === 'avisa') { const q = this.dif(B.s, c.s); if (q > 0 && q < 60 && abs(obj - B.d) < 3.6) obj = B.d > 0 ? -3.6 : 3.6; }
    const ve = c.carrilV ||= { x: 0 }; ve.x = -this.f2.k; const comp = lim(tr.at(c.s, this.f2).k * c.v * .045 / (.27 * c.st.m), -.9, .9);
    const dif = c.s - yo.s; c.mult = c.fin ? .9 : c.nivel * (this.o.dif || .95) * (dif > 0 ? 1 - min(.13, dif / 620) : 1 + min(.07, -dif / 900));
    const tur = !c.fin && c.medidor > 45 && abs(k) < .01 && (c.turb ||= Math.random() < dt * .35); if (c.medidor < 5) c.turb = false; c.medidor = min(100, c.medidor + dt * 5);
    if (c.obj && (c.usaIA -= dt) < 0) { this.usar(c); c.usaIA = (c.baron ? 1 : 3) + Math.random() * 4; } if (c.baron && !c.obj && !c.fin && Math.random() < dt * .12) c.obj = OBJ[1 + (Math.random() * 2 | 0)];
    return { dir: lim((obj - c.d) * .55 + comp - c.yaw * .6, -1, 1), turbo: tur && c.turb, deriva: c.aire && !c.truco && Math.random() < dt };
  }
  choques() {
    const cs = this.cs; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) {
      const a = cs[i], b = cs[j], ds = this.dif(a.s, b.s), dd = a.d - b.d; if (abs(ds) > 4.3 || abs(dd) > 2.25 || abs(a.h - b.h) > 1.6) continue;
      const px = 2.25 - abs(dd), pz = 4.3 - abs(ds); if (px < pz * .8) { const e = (dd >= 0 ? 1 : -1) * px * .5; a.d += e; b.d -= e; a.yaw += e * .1; b.yaw -= e * .1; } else {
        const [del, tra] = ds > 0 ? [a, b] : [b, a]; if (tra.boost > 0 && tra.v - del.v > 7 && !del.boost && del.inv === 0 && !del.fin && !tra.fin) { if (this.trompo(del, .9) && tra.yo) this.o.avisar('msg', '¡Embestida!'); }
        const m = (del.v + tra.v) / 2; if (tra.v > del.v) { tra.v = m - 1; del.v = m + 2; } tra.s -= pz * .5; del.s += pz * .5; }
      if ((a.yo || b.yo) && this.t - this.toma > .35) { this.toma = this.t; son.golpe(); this.sacude = max(this.sacude, .2); tv.copy(a.m.position).add(b.m.position).multiplyScalar(.5); tv.y += .6; for (let k = 0; k < 6; k++) this.chis.echa(tv, tv2.set(Math.random() * 12 - 6, 5, Math.random() * 12 - 6), '#fff0a0', .4, .35); }
    }
  }
  usar(c) {
    const o = c.obj; if (!o || c.spin) return; c.obj = null;
    if (o === 'escudo') { c.escudo = 7; if (c.yo) son.caja(); }
    if (o === 'aceite') { const m = new THREE.Mesh(new THREE.CircleGeometry(1.7, 20), new THREE.MeshStandardMaterial({ color: c.baron ? '#4a7a14' : '#1a1028', roughness: .08, metalness: .6, transparent: true, opacity: .93 })); const s = c.s - 4.5; this.tr.at(s, this.f2); if (this.f2.gap) return; m.position.copy(this.f2.P).addScaledVector(this.f2.R, c.d).addScaledVector(this.f2.U, .07); tm.makeBasis(tv.copy(this.f2.R).negate(), tv2.copy(this.f2.T).negate(), this.f2.U); m.quaternion.setFromRotationMatrix(tm); this.esc.add(m); this.peligros.push({ s, d: c.d, m, t: 14 }); if (c.yo) son.nota(200, .3, 'sine', .3, 80); }
    if (o === 'cohete') { const b = new Bolsa(); b.add(cil(1, 1, 12), 'brillo', c.baron ? '#7bd61c' : '#ff2f4a', { r: [PI / 2, 0, 0], s: [.32, 1.3, .32] }); b.add(cono(12), 'brillo', '#ffffff', { p: [0, 0, .95], r: [PI / 2, 0, 0], s: [.32, .6, .32] }); for (let i = 0; i < 3; i++) b.add(caja(), 'brillo', '#ffc400', { r: [0, 0, i * 1.047], p: [0, 0, -.5], s: [1.1, .07, .4] }); const m = b.malla(); this.esc.add(m); const or = this.orden(), i = or.indexOf(c); this.cohetes.push({ s: c.s + 3, d: c.d, v: c.v + 32, m, de: c, a: i > 0 ? or[i - 1] : null, t: 4 }); if (c.yo || or[i - 1]?.yo) son.turbo(); if (or[i - 1]?.yo) this.o.avisar('msg', '¡Cohete detrás!'); }
  }
  objetos(dt) {
    const yo = this.yo, tr = this.tr;
    this.mon.forEach(m => { if (m.v === 1 && abs(this.dif(m.s, yo.s)) < 2.6 && abs(m.d - yo.d) < 1.9 && yo.h < 2 && !yo.fin) { m.v = 0; this.tuercas++; yo.medidor = min(100, yo.medidor + 2.5); this.racha = this.t - (this.tR || 0) < 1 ? min(8, (this.racha || 0) + 1) : 0; this.tR = this.t; son.tuerca(this.racha); } });
    if (!this.volante && !yo.fin && abs(this.dif(this.vol.s, yo.s)) < 2.8 && abs(this.vol.d - yo.d) < 2.1) { this.volante = true; this.vol.m.visible = false; son.volante(); this.o.avisar('volante'); for (let i = 0; i < 20; i++) this.chis.echa(this.vol.P, tv2.set(Math.random() * 16 - 8, Math.random() * 12, Math.random() * 16 - 8), '#ffd93a', .6, .8); }
    for (const k of this.cajas) { k.v = max(0, k.v - dt); if (!k.v) for (const c of this.cs) if (abs(this.dif(k.s, c.s)) < 2.6 && abs(k.d - c.d) < 1.8 && c.h < 2) { k.v = 4; if (!c.obj) { c.obj = OBJ[Math.random() * 3 | 0]; if (c === this.orden()[0] && c.obj === 'cohete') c.obj = 'escudo'; c.usaIA = 1.5 + Math.random() * 4; } if (c.yo) son.caja(); break; } }
    this.peligros = this.peligros.filter(p => { p.t -= dt; let fuera = p.t < 0; for (const c of this.cs) if (!fuera && abs(this.dif(p.s, c.s)) < 2.4 && abs(p.d - c.d) < 1.9 && c.h < .5) { this.trompo(c); fuera = true; } if (fuera) tirar(p.m); return !fuera; });
    this.cohetes = this.cohetes.filter(q => {
      q.t -= dt; q.s += q.v * dt; const f = tr.at(q.s, this.f2); if (q.a) q.d += lim(q.a.d - q.d, -9 * dt, 9 * dt); q.m.position.copy(f.P).addScaledVector(f.R, q.d).addScaledVector(f.U, 1); tm.makeBasis(tv.copy(f.R).negate(), f.U, f.T); q.m.quaternion.setFromRotationMatrix(tm); this.chis.echa(q.m.position, tv2.set(0, 2, 0), '#ffb04a', .9, .35);
      let fuera = q.t < 0; for (const c of this.cs) if (c !== q.de && !fuera && abs(this.dif(q.s, c.s)) < 3 && abs(q.d - c.d) < 1.9) { const si = this.trompo(c); if (si && q.de.yo) this.o.avisar('msg', `¡Le has dado a ${c.n}!`); fuera = true; for (let i = 0; i < 12; i++) this.chis.echa(q.m.position, tv2.set(Math.random() * 16 - 8, 7, Math.random() * 16 - 8), i % 2 ? '#ff7a1a' : '#ffe14a', 1.1, .5); } if (fuera) tirar(q.m); return !fuera;
    });
  }
  mover(dt, inp) {
    const t = this.t, tr = this.tr;
    for (const c of this.cs) {
      const f = tr.at(c.s, this.f), m = c.m; c.fU ||= f.U.clone();
      let F = tv.copy(f.T), U = tv2.copy(f.U); if (c.aire) { U.set(0, 1, 0); F.y = lim(c.vy / max(20, c.v), -.5, .5); F.normalize(); U.addScaledVector(F, -U.dot(F)).normalize(); }
      c.fF ||= F.clone(); c.fF.lerp(F, min(1, dt * 14 + (dt ? 0 : 1))).normalize(); c.fU.lerp(U, min(1, dt * 14 + (dt ? 0 : 1))); c.fU.addScaledVector(c.fF, -c.fU.dot(c.fF)).normalize();
      const X = V().crossVectors(c.fU, c.fF); tm.makeBasis(X, c.fU, c.fF); m.quaternion.setFromRotationMatrix(tm);
      m.position.copy(f.P).addScaledVector(f.R, c.d); if (c.aire) m.position.y += c.h; else m.position.addScaledVector(c.fU, .02);
      const giro = c.spin ? (c.spin / 1.15) * PI * 4 : 0; m.quaternion.multiply(tq.setFromAxisAngle(Y, -c.yaw * 1.15 - (c.drift ? c.drift * .3 : 0) * min(1, c.td * 5) - giro));
      if (c.truco) m.quaternion.multiply(tq.setFromAxisAngle(c.tr0 === 1 ? Xv : Zv, (c.tr0 === 1 ? -1 : sign(c.tr0)) * c.truco * PI * 2));
      const ch = m.chasis; c.golpeY = max(0, (c.golpeY || 0) - dt * 4); ch.rotation.z = lim(c.dir * .09 * min(1, c.v / 20), -.12, .12) * (c.aire ? .3 : 1); ch.rotation.x = -lim(c.boost ? .05 : 0, 0, .05) + (c.yo && inp && inp.freno ? .04 : 0); ch.position.y = sin(t * 31 + c.carril) * .012 * min(1, c.v / 30) - sin(c.golpeY * PI) * .14;
      for (const w of m.ruedas) { w.gi.rotation.x += c.v * dt / w.r * (c.spin ? .3 : 1); if (w.del) w.e.rotation.y = -c.dir * .38; }
      const ll = m.llamas; ll.visible = c.boost > 0; if (ll.visible) ll.children.forEach((l, i) => l.scale.y = (i % 2 ? .75 : 1.4) * (.75 + Math.random() * .5)); c.es.visible = c.escudo > 0 && (c.escudo > 1.5 || sin(t * 20) > 0); m.visible = !(c.inv && !c.spin && sin(t * 30) > .4); if (m.cabeza) m.cabeza.rotation.set(0, -c.dir * .35, -c.dir * .12);
      c.so.visible = !f.gap && m.visible; if (c.so.visible) { const X2 = V().crossVectors(f.U, f.T); tm.makeBasis(X2, f.U, f.T); c.so.quaternion.setFromRotationMatrix(tm); c.so.position.copy(f.P).addScaledVector(f.R, c.d).addScaledVector(f.U, .045); }
      if (c.drift && dt) for (const s of [1, -1]) if (Math.random() < .7) this.chis.echa(V().copy(m.position).addScaledVector(X, s).addScaledVector(c.fF, -1.5).addScaledVector(c.fU, .2), V().copy(c.fU).multiplyScalar(2.5 + Math.random() * 3).addScaledVector(X, s * 2 + Math.random() * 2 - 1).addScaledVector(c.fF, c.v * .45), c.td > .55 ? '#ff7a1a' : '#4af0ff', .42, .32);
      if (c.spin && dt && Math.random() < .5) this.chis.echa(V().copy(m.position).addScaledVector(c.fU, .5), V().set(0, 3, 0), '#e8e8f0', 1.5, .5);
    }
    const cerca = o => o.P.distanceToSquared(this.yo.m.position) < 26000;
    this.mon.forEach((q, i) => { if (q.v && cerca(q)) { tm.lookAt(O, q.T, q.U); tq.setFromRotationMatrix(tm); tm.compose(q.P, tq.multiply(TQ.setFromAxisAngle(Y, t * 3 + q.s)), UNO); } else tm.makeScale(0, 0, 0); this.monI.forEach(im => im.setMatrixAt(i, tm)); }); this.monI.forEach(im => im.instanceMatrix.needsUpdate = true);
    for (const k of this.cajas) { k.m.visible = !k.v; k.m.position.copy(k.P).addScaledVector(k.U, sin(t * 2.5 + k.d) * .15); tm.lookAt(O, k.T, k.U); k.m.quaternion.setFromRotationMatrix(tm).multiply(TQ.setFromAxisAngle(Y, t * 1.6)); }
    const v = this.vol; v.m.position.copy(v.P).addScaledVector(v.U, .35 + sin(t * 2) * .2); tm.lookAt(O, tv.copy(v.T).negate(), v.U); v.m.quaternion.setFromRotationMatrix(tm).multiply(TQ.setFromAxisAngle(Y, sin(t * 1.5) * .7));
    const s = this.esc.sol, p = this.yo.m.position; s.target.position.copy(p); s.position.copy(p).addScaledVector(s.dir, 100); this.esc.cielo.position.copy(p);
  }
  camara(dt) {
    const c = this.yo, cam = this.cam, m = c.m, U = c.fU, F = tv.copy(c.fF); let P = V(), L = V();
    if (this.estado === 'fin') { const a = (this.t - (this.tf ??= this.t)) * .5 + 2.4; P.copy(m.position).addScaledVector(V().crossVectors(U, F), sin(a) * 7.5).addScaledVector(F, cos(a) * 7.5).addScaledVector(U, 2.8); L.copy(m.position).addScaledVector(U, .9); }
    else if (this.estado === 'salida' && this.cuenta > 2.6) { const k = (this.cuenta - 2.6), a = 2.6 + k * 1.2; P.copy(m.position).addScaledVector(V().crossVectors(U, F), sin(a) * (7 + k * 4)).addScaledVector(F, -cos(a) * -(7 + k * 5)).addScaledVector(U, 2.4 + k * 2); L.copy(m.position).addScaledVector(F, 2).addScaledVector(U, 1); }
    else { const vert = cam.aspect < 1 ? 1 : 0, d = 7.6 + vert * 1.6 + min(1.6, c.v * .02) + (c.boost ? .8 : 0); const q = this.tr.at(c.s, this.f2); P.copy(m.position).addScaledVector(F, -d).addScaledVector(U, 3.5 + vert * .5); P.addScaledVector(q.R, -c.d * .12); L.copy(m.position).addScaledVector(F, 9).addScaledVector(U, 1.1).addScaledVector(q.R, c.dir * .8); }
    const k = this.camIni ? 1 : 1 - exp(-dt * (this.estado === 'corre' ? 13 : 5)); this.camIni = 0; if (this.estado !== 'salida') this.camP.addScaledVector(F, c.v * dt * .92); this.camP.lerp(P, k); this.camL.copy(L); this.camU.lerp(U, 1 - exp(-dt * 9)).normalize();
    cam.position.copy(this.camP); this.sacude = max(0, this.sacude - dt * 1.8); if (this.sacude) { const e = this.sacude * .45; cam.position.x += (Math.random() - .5) * e; cam.position.y += (Math.random() - .5) * e; } cam.up.copy(this.camU); cam.lookAt(this.camL);
    const fv = (cam.aspect < 1 ? 74 : 60) + lim((c.v - 30) * .28, 0, 9) + (c.boost ? 7 : 0); cam.fov += (fv - cam.fov) * min(1, dt * 5); cam.updateProjectionMatrix();
  }
  tirar() { tirar(this.esc); }
}
const Y = new THREE.Vector3(0, 1, 0), Xv = new THREE.Vector3(1, 0, 0), Zv = new THREE.Vector3(0, 0, 1), O = new THREE.Vector3(), UNO = new THREE.Vector3(1, 1, 1), TQ = new THREE.Quaternion();
