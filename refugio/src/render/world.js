// Escena 3D del refugio: isla, edificios, animales, visitantes, globo, burbujas, cámara y dedos.
import * as T from '../../vendor/three.module.min.js';
import { kit, MAT, clock, grainy } from './mesh.js'; import { turf, water, flow } from './textures.js';
import { makeAnimal, animateAnimal } from './animals.js';
import { makeItem, scaffold, crate, balloon, lighthouse, tree, shrub, tuft, envGeo, envMat, envMesh } from './props.js'; import { Crowd } from './people.js';
import { bubble } from '../ui/icons.js';
import { GRID, PARCEL, FLIGHT } from '../systems/sim.js';
import { ITEMS } from '../data/buildings.js';
const H = GRID / 2, PIER = 16 - H + .5, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const noise = (x, z) => Math.sin(x * 1.3 + Math.sin(z * .9)) * Math.cos(z * 1.1 + Math.sin(x * .7));

export class World {
  constructor(canvas, sim, visitors, ai) {
    Object.assign(this, { canvas, sim, visitors, ai, objs: new Map(), pets: new Map(), drops: new Map(), edit: null, t: 0, on: {} });
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.type = T.PCFShadowMap; r.outputColorSpace = T.SRGBColorSpace;
    const s = this.scene = new T.Scene(); s.background = new T.Color('#9fdcea'); s.fog = new T.Fog('#9fdcea', 50, 110);
    this.cam = new T.PerspectiveCamera(32, 1, 1, 200); this.view = { x: -3.5, z: 13, d: 24, yaw: .62, pitch: .86 }; this.goal = { ...this.view };
    s.add(new T.HemisphereLight('#eaf3ff', '#b39c6c', 2.25)); const sun = this.sun = new T.DirectionalLight('#ffe9c6', 2.95); sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; s.add(sun, sun.target);
    this.terrain(); this.items = new T.Group(); this.fauna = new T.Group(); this.marks = new T.Group(); s.add(this.items, this.fauna, this.marks);
    this.pathKit(); this.crowd(); this.fx(); this.bubbles(); this.input();
    const lh = lighthouse(); lh.position.set(24.5, .1, 15); lh.rotation.y = -.7; s.add(lh); this.quality(sim.s.settings.shadows);
    sim.on('item', e => { this.onItem(e); this.layTufts(); }); sim.on('paths', () => this.paths()); sim.on('land', k => this.paintLand(k)); sim.on('animal', () => this.syncPets()); this.offs = []; sim.on('freed', e => this.sendoff(e)); sim.on('fed', id => { const i = sim.s.items[id]; for (const a of sim.animalsIn(id)) { const b = this.ai.b.get(a.id); if (b && b.st !== 'eat') { b.st = 'idle'; b.t = 0; } } this.burst(...this.center(i), ['#ffc145', '#4f9e4a'], 16); });
    this.reload(); this.resize(); addEventListener('resize', () => this.resize());
  }
  reload() { this.items.clear(); this.objs.clear(); for (const p of this.pets.values()) this.fauna.remove(p.root); this.pets.clear(); for (const d of this.drops.values()) this.scene.remove(d.g); this.drops.clear(); for (const i of Object.values(this.sim.s.items)) this.onItem({ kind: 'load', item: i }); this.paths(); this.paintLand(); this.syncPets(); }
  quality(shadows) { this.r.shadowMap.enabled = shadows; this.sun.castShadow = shadows; this.ratio = Math.min(devicePixelRatio || 1, shadows ? 2 : 1.35); MAT.needsUpdate = true; this.scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); this.resize(); }
  resize() { const w = innerWidth, h = innerHeight; this.r.setPixelRatio(this.ratio); this.r.setSize(w, h); this.cam.aspect = w / h; this.cam.fov = w < h ? 42 : 32; this.cam.updateProjectionMatrix(); }

  /* ---------- isla ---------- */
  terrain() {
    const n = 150, size = 64, g = new T.PlaneGeometry(size, size, n, n); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.pow(x ** 4 + z ** 4, .25) * .62 + Math.max(Math.abs(x), Math.abs(z)) * .38 + noise(x * .4, z * .4) * .5; p.setY(i, d < 21.3 ? -.02 : -.02 - Math.pow((d - 21.3) * .36, 1.35)); }
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(p.count * 3), 3)); g.computeVertexNormals(); this.ground = new T.Mesh(g, grainy(new T.MeshLambertMaterial({ vertexColors: true, map: turf() }), false, .34)); this.ground.receiveShadow = true; this.scene.add(this.ground);
    this.sea = new T.Mesh(new T.PlaneGeometry(260, 260), water('#2c94a8', .84, 60)); this.sea.rotation.x = -Math.PI / 2; this.sea.position.y = -.62; this.scene.add(this.sea);
    const bed = new T.Mesh(new T.PlaneGeometry(260, 260), new T.MeshBasicMaterial({ color: '#63c4cf' })); bed.rotation.x = -Math.PI / 2; bed.position.y = -3.5; this.scene.add(bed);
    const pier = envMesh(['muelle']); pier.position.set(PIER, 0, H); this.scene.add(pier); this.boat = envMesh(['barca']); this.scene.add(this.boat);
    const kinds = ['roble', 'abeto', 'palmera'].map(t => tree(kit(8), 0, 0, 1.45, t).geo()); kinds.push(shrub(kit(8), 1.3).geo());
    this.wild = kinds.map(g => { const m = new T.InstancedMesh(g, MAT, 260); m.frustumCulled = false; this.scene.add(m); return m; });
    const m = new T.Object3D(); for (const [q0, name] of ['roca1', 'roca2'].entries()) { const rocks = new T.InstancedMesh(envGeo([[name]]), envMat(), 20); rocks.castShadow = rocks.receiveShadow = true; rocks.frustumCulled = false; for (let j = 0; j < 20; j++) { const i = j * 2 + q0, a = i * .157 + .2, q = 1 / Math.pow(Math.cos(a) ** 4 + Math.sin(a) ** 4, .25), d = 22.3 + (i * 7 % 5) * .5; m.position.set(Math.cos(a) * d * q * .93, -.42, Math.sin(a) * d * q * .93); if (Math.abs(m.position.x - PIER) < 4 && m.position.z > 0) m.position.y = -9; m.rotation.y = i * 2.3; m.scale.setScalar(.8 + (i % 5) * .2); m.updateMatrix(); rocks.setMatrixAt(j, m.matrix); } this.scene.add(rocks); }
    // matas de hierba sueltas: salen donde no hay nada construido
    const tg = tuft(kit(), 0, 0, .24).geo(); let sd = 77; const rr = () => (sd = sd * 16807 % 2147483647) / 2147483647; this.spots = Array.from({ length: 1500 }, () => [rr() * 42 - 21, rr() * 42 - 21, rr() * 6, .6 + rr() * .9]); this.tufts = new T.InstancedMesh(tg, MAT, 1500); this.tufts.frustumCulled = false; this.tufts.receiveShadow = true; this.scene.add(this.tufts);
    this.grid = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: '#fffaf0', transparent: true, opacity: .34 })); this.grid.position.y = .035; this.grid.visible = false; this.scene.add(this.grid);
  }
  layTufts() { const o = new T.Object3D(), s = this.sim.s, busy = new Set(Object.keys(s.paths)); for (const i of Object.values(s.items)) { const [w, h] = this.sim.size(i.type, i.r); for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) busy.add((i.x + a) + ',' + (i.z + b)); } let n = 0; for (const [x, z, r, k] of this.spots) { if (busy.has(Math.floor(x + H) + ',' + Math.floor(z + H)) || Math.abs(x - PIER) < 1.2 && z > H - 1) continue; o.position.set(x, 0, z); o.rotation.y = r; o.scale.setScalar(k); o.updateMatrix(); this.tufts.setMatrixAt(n++, o.matrix); } this.tufts.count = n; this.tufts.instanceMatrix.needsUpdate = true; }
  paintLand(fresh) {
    const g = this.ground.geometry, p = g.attributes.position, c = g.attributes.color, col = new T.Color(), b = new T.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = noise(x * 1.2, z * 1.2) * .5 + .5, inside = Math.abs(x) < H && Math.abs(z) < H;
      if (inside && this.sim.owned(Math.floor(x + H), Math.floor(z + H))) col.set('#9dbb62').lerp(b.set('#82a64c'), n); else if (y > -.03) col.set('#6b8a44').lerp(b.set('#56753a'), n); else if (y > -.1) col.set('#a3a968'); else { col.set('#ecd9ab').lerp(b.set('#cbb07b'), clamp(-y * 1.5, 0, 1)); if (y < -.5) col.lerp(b.set('#f4f7f0'), clamp(1 - Math.abs(y + .66) * 7, 0, .75)); }   // arena mojada y espuma en la orilla
      col.toArray(c.array, i * 3);
    } c.needsUpdate = true;
    const o = new T.Object3D(), cnt = [0, 0, 0, 0], line = []; this.marks.clear(); this.lots = [];
    for (let pz = 0; pz < 5; pz++) for (let px = 0; px < 5; px++) {
      const k = px + ',' + pz, own = this.sim.s.parcels.includes(k), x0 = px * PARCEL - H, z0 = pz * PARCEL - H;
      if (own) { for (let i = 0; i <= 8; i++) line.push(x0 + i, 0, z0, x0 + i, 0, z0 + 8, x0, 0, z0 + i, x0 + 8, 0, z0 + i); continue; }
      let s = (px * 7 + pz * 13 + 3) * 991; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
      for (let i = 0; i < 15; i++) { const t = r() < .4 ? 3 : (px + pz + i) % 3, n = cnt[t]++; o.position.set(x0 + .7 + r() * 6.6, 0, z0 + .7 + r() * 6.6); o.rotation.y = r() * 6; o.scale.setScalar(.8 + r() * .7); o.updateMatrix(); this.wild[t].setMatrixAt(n, o.matrix); }
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => this.sim.s.parcels.includes((px + a) + ',' + (pz + b)))) { const sg = kit().limb('#7a4c2e', [0, 0, 0], [0, .9, 0], .05).soft('#f0d9a4', 0, 1.05, .05, 1.1, .62, .08).ball('#ffc145', 0, 1.06, .1, .2, .2, .03).limb('#24466b', [0, .96, .13], [0, 1.16, .13], .025).limb('#24466b', [-.1, 1.06, .13], [.1, 1.06, .13], .025).mesh(); sg.scale.setScalar(1.5); sg.position.set(x0 + 4, 0, z0 + 4); sg.rotation.y = .6; this.marks.add(sg); }
    }
    this.layTufts(); this.wild.forEach((m, i) => { m.count = cnt[i]; m.instanceMatrix.needsUpdate = true; }); this.grid.geometry.setAttribute('position', new T.Float32BufferAttribute(line, 3));
    if (fresh) { const [x, z] = fresh.split(',').map(Number); this.burst(x * 8 + 4 - H, .6, z * 8 + 4 - H, ['#4f9e4a', '#a5cf68', '#ffc145'], 60, 3.5); this.focus(x * 8 + 4 - H, z * 8 + 4 - H); }
  }
  pathKit() { this.road = ['camino1', 'camino2'].map(k => { const m = new T.InstancedMesh(envGeo([[k]]), envMat(), GRID * GRID); m.receiveShadow = true; m.frustumCulled = false; this.scene.add(m); return m; }); }
  paths() { const o = new T.Object3D(); const n = [0, 0]; for (const k in this.sim.s.paths) { const [x, z] = k.split(',').map(Number), v = (x * 5 + z * 3 + (x * z >> 1)) % 2; o.position.set(x - H + .5, 0, z - H + .5); o.rotation.y = ((x * 7 + z * 3 + (x * z >> 2)) % 4) * Math.PI / 2; o.updateMatrix(); this.road[v].setMatrixAt(n[v]++, o.matrix); } this.road.forEach((m, v) => { m.count = n[v]; m.instanceMatrix.needsUpdate = true; }); this.layTufts(); }

  /* ---------- edificios ---------- */
  center(i) { const [w, h] = this.sim.size(i.type, i.r); return [i.x - H + w / 2, .8, i.z - H + h / 2]; }
  place(g, type, x, z, r) { const [w, h] = this.sim.size(type, r); g.position.set(x - H + w / 2, 0, z - H + h / 2); g.rotation.y = ITEMS[type].cat === 'habitat' ? 0 : -r * Math.PI / 2; }
  onItem({ kind, item: i }) {
    let o = this.objs.get(i.id);
    if (kind === 'remove') { if (o) { this.items.remove(o.g); this.burst(...this.center(i), ['#fffaf0', '#c9ab78'], 20); } this.objs.delete(i.id); return; }
    if (kind === 'move') { this.place(o.g, i.type, i.x, i.z, i.r); o.pop = 0; return; }
    if (o) this.items.remove(o.g); const d = ITEMS[i.type], g = new T.Group(), done = this.sim.isReady(i); g.add(done ? makeItem(i.type, d, i.lvl) : scaffold(d.w, d.h)); g.traverse(m => m.userData.item = i.id); this.place(g, i.type, i.x, i.z, i.r); this.items.add(g);
    this.objs.set(i.id, { g, pop: kind === 'load' ? 1 : 0, spin: g.children[0].userData.spinner }); if (kind === 'done' || kind === 'upgrade') this.burst(...this.center(i), ['#ffc145', '#f2695c', '#1f9c9a', '#fffaf0'], 40, 2); else if (kind === 'add') this.burst(...this.center(i), ['#e9d6ae', '#fffaf0'], 14);
  }

  /* ---------- animales y visitantes ---------- */
  syncPets() { const s = this.sim.s; for (const [id, p] of this.pets) if (!s.animals[id]) { this.fauna.remove(p.root); this.pets.delete(id); } for (const a of Object.values(s.animals)) if (!this.pets.has(a.id)) { const p = makeAnimal(a.sp); this.pets.set(a.id, p); this.fauna.add(p.root); } }
  tickPets(dt) {
    for (const i of Object.values(this.sim.s.items)) {
      const an = ITEMS[i.type].biome ? this.sim.animalsIn(i.id) : []; if (!an.length) continue; const d = ITEMS[i.type], grp = an.map(a => ({ a, size: .45 + .55 * this.sim.growth(a), hungry: a.hunger }));
      this.ai.tick(dt, grp, d.w, d.h); const og = this.objs.get(i.id).g; for (const { a, b, size } of grp) { const p = this.pets.get(a.id); if (!p) continue; p.root.visible = og.visible; p.root.position.set(og.position.x - d.w / 2 + b.x, .04, og.position.z - d.h / 2 + b.z); p.root.rotation.y = b.h; p.root.scale.setScalar(size * 1.12); p.head.scale.setScalar(1 + (1 - size) * .45); animateAnimal(p, b, dt, this.view.d > 23); }
    }
  }
  crowd() { this.folk = Array.from({ length: 8 }, (_, i) => { const c = new Crowd('v' + i, 30); this.scene.add(c.mesh); return c; }); this.keeper = new Crowd('nara'); this.scene.add(this.keeper.mesh); }   // Nara vigila el muelle
  tickFolk() {
    const away = this.view.d > 17; for (const c of this.folk) c.begin(away);
    for (const v of this.visitors.list) {
      const c = this.folk[v.look], step = v.px === undefined ? 0 : Math.hypot(v.x - v.px, v.z - v.pz); v.px = v.x; v.pz = v.z; v.step = (v.step ?? v.id * .37) + Math.min(.2, step) * c.pace; v.ry = v.ry === undefined ? v.h : v.ry + (((v.h - v.ry + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * .15;
      const glad = v.et > 0 && (v.emote === 'amor' || v.emote === 'feliz') && v.state === 'look', size = .95 + (v.id * 7 % 10) * .011; c.put(v.x - H, .05, v.z - H, v.ry, v.state !== 'look' ? 'walk' : glad ? 'cheer' : 'idle', v.state !== 'look' ? v.step : glad ? this.t * .85 : this.t / 6 + v.id * .31, size);
    }
    for (const c of this.folk) c.end(); this.keeper.begin(); this.keeper.put(PIER + .55, .15, H + .5, -.5, 'idle', this.t / 7, 1.04); this.keeper.end();
  }
  // despedida: la pareja sale en globo hacia su isla
  sendoff({ hab }) { const i = this.sim.s.items[hab]; if (!i) return; const [x, , z] = this.center(i), g = new T.Group(), box = crate(), ball = balloon(); ball.position.y = .7; g.add(box, ball); g.position.set(x, .05, z); this.scene.add(g); this.offs.push({ g, x, z, t: 0 }); this.burst(x, .7, z, ['#f2695c', '#ff8a9c', '#ffc145', '#fffaf0'], 60, 2.6); this.focus(x, z + 1, 15); }
  tickOffs(dt) { for (const o of this.offs) { o.t += dt; const u = Math.max(0, o.t - .8); o.g.position.set(o.x + u * u * .28, .05 + u * u * .34, o.z + u * u * .22); o.g.rotation.z = Math.sin(this.t * 1.5) * .05; if (o.t > 9) this.scene.remove(o.g); } this.offs = this.offs.filter(o => o.t <= 9); }
  tickDrops(dt) {
    const s = this.sim.s; for (const d of s.deliveries) {
      let o = this.drops.get(d.id); if (!o) { o = { g: new T.Group(), box: crate(), ball: balloon(), out: 0 }; o.g.add(o.box, o.ball); this.scene.add(o.g); this.drops.set(d.id, o); }
      const i = s.items[d.hab], [cx, , cz] = this.center(i), n = s.deliveries.filter(q => q.hab === d.hab).indexOf(d), x = cx + ((n % 3) - 1) * .95, z = cz + Math.floor(n / 3) * .95, k = clamp(1 - (d.at - s.clock - (performance.now() - this.synced)) / FLIGHT, 0, 1), e = 1 - (1 - k) ** 2;
      o.box.position.set(lerp(x + 16, x, e), lerp(9, .05, e ** 1.6), lerp(z + 14, z, e)); if (d.landed) { o.out += dt; o.box.position.set(x, .05 + Math.max(0, Math.sin(this.t * 5)) * .05, z); o.box.rotation.y = Math.sin(this.t * 14) * .05 * (Math.sin(this.t * 1.7) > .3 ? 1 : 0); } o.ball.position.copy(o.box.position); o.ball.position.y += .7; if (d.landed) { o.ball.position.y = .75 + o.out ** 2 * 1.1; o.ball.position.x -= o.out * .8; o.ball.visible = o.out < 4; } o.ball.rotation.z = Math.sin(this.t * 1.3) * .05;
    }
    for (const [id, o] of this.drops) if (!s.deliveries.some(d => d.id === id)) { this.burst(o.box.position.x, .5, o.box.position.z, ['#ffc145', '#f2695c', '#1f9c9a', '#fffaf0', '#c98f55'], 60, 2.6); this.scene.remove(o.g); this.drops.delete(id); }
  }

  /* ---------- efectos y burbujas ---------- */
  fx() { this.bits = []; this.conf = new T.InstancedMesh(new T.BoxGeometry(.1, .1, .03), new T.MeshBasicMaterial(), 220); this.conf.frustumCulled = false; this.conf.count = 0; this.conf.setColorAt(0, new T.Color()); this.scene.add(this.conf); }
  burst(x, y, z, cols, n = 20, v = 1.4) { for (let i = 0; i < n && this.bits.length < 220; i++) { const a = Math.random() * 6.28, q = Math.random() * v; this.bits.push({ x, y, z, vx: Math.cos(a) * q, vz: Math.sin(a) * q, vy: 1.5 + Math.random() * v * 1.3, t: .9 + Math.random() * .7, c: new T.Color(cols[i % cols.length]), r: Math.random() * 6 }); } }
  tickFx(dt) { const o = new T.Object3D(); let n = 0; this.bits = this.bits.filter(b => (b.t -= dt) > 0); for (const b of this.bits) { b.vy -= 5 * dt; b.x += b.vx * dt; b.y = Math.max(.05, b.y + b.vy * dt); b.z += b.vz * dt; b.r += dt * 7; o.position.set(b.x, b.y, b.z); o.rotation.set(b.r, b.r * .7, 0); o.scale.setScalar(Math.min(1, b.t * 2)); o.updateMatrix(); this.conf.setMatrixAt(n, o.matrix); this.conf.setColorAt(n++, b.c); } this.conf.count = n; this.conf.instanceMatrix.needsUpdate = true; this.conf.instanceColor.needsUpdate = true; }
  bubbles() { this.tex = {}; for (const n of ['moneda', 'forraje', 'aviso', 'hambre', 'sed', 'feliz', 'pena', 'corazon', 'reloj', 'caja', 'globo', 'nido']) { const t = new T.CanvasTexture(bubble(n, n === 'aviso' ? '#ffe3dc' : '#fffaf0')); t.colorSpace = T.SRGBColorSpace; this.tex[n] = new T.SpriteMaterial({ map: t, depthTest: false, transparent: true }); } this.sprites = []; this.shown = []; }
  tickBubbles() {
    const list = [], s = this.sim.s; if (!this.edit) {
      for (const i of Object.values(s.items)) { const d = ITEMS[i.type]; if (d.cat === 'decoracion') { if (!this.sim.isReady(i)) list.push(['reloj', i, .9]); continue; } const c = this.center(i), full = i.acc >= Math.max(d.makes ? 5 : 10, this.sim.cap(i) * .12); const k = !this.sim.isReady(i) ? 'reloj' : d.nest && s.nests.some(n => this.sim.nestReady(n)) ? 'nido' : full ? (d.makes ? 'forraje' : 'moneda') : !this.sim.connected(i) && !d.makes ? 'aviso' : d.biome && this.sim.animalsIn(i.id).some(a => a.hunger > .7) ? 'hambre' : null; if (k) list.push([k, i, 1, c]); }
      for (const d of s.deliveries) if (d.landed) { const o = this.drops.get(d.id); if (o) list.push(['caja', d, 1.15, [o.box.position.x, .75, o.box.position.z]]); }
      const E = { feliz: 'feliz', pena: 'pena', sed: 'sed', hambre: 'hambre', amor: 'corazon', compra: 'moneda', deseo: 'pena' }; if (this.view.d < 34) for (const v of this.visitors.list) if (v.et > 0) list.push([E[v.emote], null, .5, [v.x - H, .55, v.z - H]]);
    }
    this.shown = []; list.forEach(([k, ref, sc, c], n) => { let p = this.sprites[n]; if (!p) { p = new T.Sprite(); p.renderOrder = 9; p.center.set(.5, 0); this.sprites.push(p); this.scene.add(p); } c ||= this.center(ref); p.visible = true; p.material = this.tex[k]; p.position.set(c[0], c[1] + .75 + (ref ? Math.sin(this.t * 2.6 + n) * .07 : .15), c[2]); p.scale.setScalar(sc * clamp(this.view.d * .052, .8, 1.9)); if (ref) this.shown.push({ k, ref, p }); });
    for (let n = list.length; n < this.sprites.length; n++) this.sprites[n].visible = false;
  }
  screen(x, y, z) { const v = new T.Vector3(x, y, z).project(this.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }

  /* ---------- cámara y dedos ---------- */
  focus(x, z, d) { this.goal.x = x; this.goal.z = z; if (d) this.goal.d = d; }
  groundAt(px, py) { const ray = this.ray ||= new T.Raycaster(); ray.setFromCamera(new T.Vector2(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2), this.cam); const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -.02) return null; const t = -o.y / d.y; return [o.x + d.x * t + H, o.z + d.z * t + H]; }
  input() {
    const P = new Map(), c = this.canvas; let start = null, moved = false, grab = null, pinch = null, multi = false; c.style.touchAction = 'none';
    const paint = e => { const g = this.groundAt(e.clientX, e.clientY); if (g) this.on.paint?.(Math.floor(g[0]), Math.floor(g[1])); };
    c.addEventListener('pointerdown', e => { try { c.setPointerCapture(e.pointerId); } catch { /* puntero ya suelto */ } P.set(e.pointerId, e); if (P.size === 1) { start = [e.clientX, e.clientY]; moved = multi = false; const g = this.groundAt(...start), E = this.edit; grab = null; if (E?.paint && e.button === 0) grab = { paint: true }; else if (E && g) { const [w, h] = this.sim.size(E.type, E.r); if (g[0] > E.x - 1 && g[0] < E.x + w + 1 && g[1] > E.z - 1 && g[1] < E.z + h + 1) grab = { dx: g[0] - E.x, dz: g[1] - E.z }; } } else { multi = true; grab = null; pinch = null; } });
    c.addEventListener('pointermove', e => {
      const q = P.get(e.pointerId); if (!q) return; const ox = q.clientX, oy = q.clientY; P.set(e.pointerId, e);
      if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), an = Math.atan2(a.clientY - b.clientY, a.clientX - b.clientX), mx = (a.clientX + b.clientX) / 2, my = (a.clientY + b.clientY) / 2; if (pinch) { this.goal.d = clamp(this.goal.d * pinch.d / Math.max(20, d), 7, 46); let da = an - pinch.an; if (Math.abs(da) < 1) this.goal.yaw += da; this.pan(mx - pinch.mx, my - pinch.my); } pinch = { d, an, mx, my }; return; }
      if (!moved && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 8) return;
      if (!moved && grab?.paint) this.on.paint?.(...this.groundAt(...start).map(Math.floor)); moved = true;
      if (e.buttons & 2) { this.goal.yaw -= (e.clientX - ox) * .006; return; } if (grab?.paint) return paint(e);
      if (grab) { const g = this.groundAt(e.clientX, e.clientY); if (g) this.ghostTo(Math.round(g[0] - grab.dx), Math.round(g[1] - grab.dz)); return; } this.pan(e.clientX - ox, e.clientY - oy);
    });
    const up = e => { if (!P.delete(e.pointerId)) return; pinch = null; if (P.size) return; if (!moved && !multi && e.type === 'pointerup') { if (grab?.paint) paint(e); else this.tap(e.clientX, e.clientY); } this.on.strokeEnd?.(); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', e => { e.preventDefault(); this.goal.d = clamp(this.goal.d * Math.exp(e.deltaY * .0012), 7, 46); }, { passive: false }); c.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('keydown', e => { if (this.trip || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (k) this.pan(k[0] * 60, k[1] * 60); });
  }
  pan(dx, dy) { const g = this.goal, k = g.d * 2 * Math.tan(this.cam.fov * Math.PI / 360) / innerHeight, a = -dx * k, b = -dy * k / Math.sin(g.pitch); g.x = clamp(g.x + Math.cos(g.yaw) * a + Math.sin(g.yaw) * b, -21, 23); g.z = clamp(g.z - Math.sin(g.yaw) * a + Math.cos(g.yaw) * b, -21, 24); }
  tap(x, y) {
    const g = this.groundAt(x, y); if (this.edit) { if (g) { const [w, h] = this.sim.size(this.edit.type, this.edit.r); this.ghostTo(Math.round(g[0] - w / 2), Math.round(g[1] - h / 2)); } return; }
    let best = null; for (const b of this.shown) { const q = b.p.position, [sx, sy] = this.screen(q.x, q.y + b.p.scale.x * .55, q.z), d = Math.hypot(sx - x, sy - y); if (d < 34 && (!best || d < best.d)) best = { d, ...b }; } if (best) return this.on.bubble?.(best.k, best.ref);
    for (const v of this.visitors.list) { const [sx, sy] = this.screen(v.x - H, .45, v.z - H); if (Math.hypot(sx - x, sy - y) < 20) return this.on.visitor?.(v); }
    this.groundAt(x, y); const hit = this.ray.intersectObjects(this.items.children, true)[0]; if (hit) return this.on.item?.(hit.object.userData.item); if (!g) return; const tx = Math.floor(g[0]), tz = Math.floor(g[1]); if (tx >= 0 && tz >= 0 && tx < GRID && tz < GRID && !this.sim.owned(tx, tz)) this.on.land?.(Math.floor(tx / 8) + ',' + Math.floor(tz / 8)); else this.on.empty?.();
  }

  /* ---------- modo edición ---------- */
  startEdit(e) { this.stopEdit(); this.edit = e; this.grid.visible = true; if (e.paint) return; const d = ITEMS[e.type]; if (e.id) { this.objs.get(e.id).g.visible = false; } const g = this.ghost = new T.Group(); g.add(makeItem(e.type, d, e.lvl || 1)); const [w, h] = [d.w, d.h]; this.pad = new T.Mesh(new T.PlaneGeometry(w + .3, h + .3), new T.MeshBasicMaterial({ color: '#53c26b', transparent: true, opacity: .55, depthWrite: false })); this.pad.rotation.x = -Math.PI / 2; this.pad.position.y = .07; this.pad.renderOrder = 2; g.add(this.pad); this.scene.add(g); this.ghostTo(e.x, e.z); }
  ghostTo(x, z) { const E = this.edit; if (!E || E.paint) return; const [w, h] = this.sim.size(E.type, E.r); E.x = clamp(x, 0, GRID - w); E.z = clamp(z, 0, GRID - h); this.place(this.ghost, E.type, E.x, E.z, E.r); if (ITEMS[E.type].cat === 'habitat') this.pad.rotation.z = 0; E.ok = this.sim.free(E.type, E.x, E.z, E.r, E.id); this.pad.material.color.set(E.ok ? '#53c26b' : '#f2453a'); this.on.ghost?.(E); }
  turn() { const E = this.edit; E.r = (E.r + 1) % 4; this.ghostTo(E.x, E.z); }
  stopEdit() { if (!this.edit) return; if (this.edit.id) { const o = this.objs.get(this.edit.id); if (o) o.g.visible = true; } if (this.ghost) this.scene.remove(this.ghost); this.ghost = null; this.edit = null; this.grid.visible = false; }
  // Sitio libre más cercano a donde mira la cámara
  suggest(type) { const [w, h] = this.sim.size(type), cx = this.goal.x + H - w / 2, cz = this.goal.z + H - h / 2; let b = null; for (let z = 0; z <= GRID - h; z++) for (let x = 0; x <= GRID - w; x++) { const d = (x - cx) ** 2 + (z - cz) ** 2; if ((!b || d < b[2]) && this.sim.free(type, x, z, 0)) b = [x, z, d]; } return b || [Math.round(clamp(cx, 0, 34)), Math.round(clamp(cz, 0, 34))]; }

  frame(dt) {
    if (this.trip) return this.trip.frame(dt);
    this.t += dt; clock.value = this.t; flow(this.t); const v = this.view, g = this.goal, f = 1 - Math.exp(-dt * 9); for (const k in v) v[k] += (g[k] - v[k]) * f; const c = this.cam; c.position.set(v.x + Math.sin(v.yaw) * Math.cos(v.pitch) * v.d, Math.sin(v.pitch) * v.d, v.z + Math.cos(v.yaw) * Math.cos(v.pitch) * v.d); c.lookAt(v.x, .4, v.z); c.updateMatrixWorld();
    const q = clamp(v.d * .75, 9, 27); this.sun.position.set(v.x - 14, 24, v.z + 6); this.sun.target.position.set(v.x, 0, v.z); const sc = this.sun.shadow.camera; if (Math.abs((sc.right || 0) - q) > .5) { sc.left = sc.bottom = -q; sc.right = sc.top = q; sc.near = 2; sc.far = 62; sc.updateProjectionMatrix(); }
    for (const o of this.objs.values()) { if (o.pop < 1) { o.pop = Math.min(1, o.pop + dt * 2.6); const s = o.pop, e = 1 + 2.2 * (s - 1) ** 3 + 1.2 * (s - 1) ** 2; o.g.scale.set(e, e, e); } if (o.spin) { const [ax, sp] = o.spin.userData.spin; o.spin.rotation[ax] += dt * sp; } }
    this.sea.position.y = -.62 + Math.sin(this.t * .8) * .05; const B = this.boat; B.position.set(PIER + 2.05, this.sea.position.y + .03 + Math.sin(this.t * 1.1) * .03, H + 4.7); B.rotation.set(Math.sin(this.t * .9) * .025, .06, Math.sin(this.t * .7 + 1) * .035); this.tickPets(dt); this.tickFolk(); this.tickDrops(dt); this.tickOffs(dt); this.tickFx(dt); this.tickBubbles(); this.r.render(this.scene, c);
  }
}
// Fotos 3D para menús: se hacen al arrancar en un lienzo aparte que luego se libera.
export function photographer(size = 176) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(size, size); const s = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 100); s.add(new T.HemisphereLight('#fff', '#d8c3a0', 2.3)); const l = new T.DirectionalLight('#fff2d8', 2.2); l.position.set(-3, 5, 4); s.add(l);
  return { shoot(obj, { yaw = .6, pitch = .4, zoom = 1, y } = {}) { s.add(obj); const b = new T.Box3().setFromObject(obj), c = b.getCenter(new T.Vector3()), q = b.getBoundingSphere(new T.Sphere()).radius; if (y !== undefined) c.y = y; const d = q / Math.sin(.21) / zoom * .88; cam.position.set(c.x + Math.sin(yaw) * Math.cos(pitch) * d, c.y + Math.sin(pitch) * d, c.z + Math.cos(yaw) * Math.cos(pitch) * d); cam.lookAt(c); r.render(s, cam); s.remove(obj); return r.domElement.toDataURL('image/png'); }, done() { r.dispose(); r.forceContextLoss(); } };
}
