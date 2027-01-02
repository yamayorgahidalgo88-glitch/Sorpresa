// Una salida en el buggy: conducir, seguir rastros, no asustar y ganarse la confianza. Sin 3D: se prueba con Node.
import { Bus } from '../core/events.js';
import { ISLANDS, WILD } from '../data/islands.js';
import { GUARDIANS } from '../data/guardians.js'; import { SPECIES } from '../data/species.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turn = (a, b) => ((b - a + Math.PI * 3) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
export const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647;
export const VMAX = 6.2, CAGES = 3, HEAR = 13;
export const RARE = { comun: 1, rara: .78, excepcional: .6 };
// Relieve: el mismo cálculo para las reglas y para el 3D. Agua en y = 0.
export function height(d, x, z) {
  const s = d.seed, a = Math.atan2(z, x), q = Math.hypot(x, z) / (d.r * (1 + .09 * Math.sin(a * 3 + s) + .05 * Math.sin(a * 7 + s * 2))), n = Math.sin(x * .13 + s) * Math.cos(z * .11 + s * .7) + .5 * Math.sin(x * .27 - z * .21 + s);
  const shore = 1 - q; let h = shore > 0 ? Math.min(1, shore * 7) * .55 + Math.max(0, n) * d.hills * Math.min(1, shore * 3) : shore * 9;
  const px = x - Math.cos(s) * d.r * .3, pz = z + d.r * .12 - Math.sin(s) * d.r * .2, pond = 1 - Math.hypot(px, pz) / (d.r * .34 * (.5 + d.pond)); if (pond > 0) h -= Math.min(1, pond * 2.5) * (.6 + Math.max(0, h));
  return Math.max(-3, h);
}
// Cada gesto según el ánimo: [confianza, miedo]
export const GEST = {
  esperar: { tranquilo: [.05, -.08], curioso: [.07, -.05], nervioso: [.07, -.26] },
  hablar: { tranquilo: [.17, .03], curioso: [.09, .03], nervioso: [.03, .14] },
  ofrecer: { tranquilo: [.13, .06], curioso: [.27, .0], nervioso: [.02, .24] },
};
export class Expedition extends Bus {
  constructor(sim, key, rnd = Math.random) {
    super(); const d = this.d = ISLANDS[key]; Object.assign(this, { sim, key, rnd, t: 0, won: [], loot: { coins: 0, pearls: 0, baits: {} }, over: false, pact: null, near: null, moved: 0 });
    const r = seeded(d.seed * 97 + 5); this.lv = { nara: sim.skill('nara'), tomasin: sim.skill('tomasin'), bruna: sim.skill('bruna') };
    this.start = this.land(0, 1); this.car = { x: this.start[0], z: this.start[1], h: Math.PI, v: 0 }; this.things = [];
    for (const [kind, n] of d.trees) for (let i = 0; i < n; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * d.r * .93, x = Math.cos(a) * q, z = Math.sin(a) * q; if (height(d, x, z) > .3 && Math.hypot(x - this.car.x, z - this.car.z) > 5) this.things.push({ kind, x, z, s: .9 + r() * .8, a: r() * 6, r: kind === 'arbusto' ? 0 : kind === 'hielo' ? .55 : .28 }); }
    for (let i = 0; i < 22; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * d.r * .95, x = Math.cos(a) * q, z = Math.sin(a) * q; if (height(d, x, z) > .1 && Math.hypot(x - this.car.x, z - this.car.z) > 5) this.things.push({ kind: 'roca', x, z, s: .7 + r() * 1.1, a: r() * 6, r: .55 }); }
    const pool = d.species.filter(k => SPECIES[k].level <= sim.s.level), weight = k => RARE[SPECIES[k].rarity] ** 2; this.animals = [];
    for (let i = 0, n = 5 + Math.min(2, Math.floor(sim.freeTotal() / 30)); i < n; i++) { let w = rnd() * pool.reduce((n, k) => n + weight(k), 0), sp = pool.find(k => (w -= weight(k)) <= 0) || pool[0]; const [x, z] = this.spot(15, this.animals.concat([this.car]), 11); const a = { id: i, sp, x, z, h: rnd() * 6.28, v: 0, st: 'idle', phase: rnd() * 9, t: rnd() * 4, fear: 0, flees: 0, trail: [], seen: false, gone: false, size: .85 + rnd() * .25 }; this.animals.push(a); this.lay(a, this.between(this.car, a, .35 + rnd() * .2)); }
    // los que ya viven libres no huyen del buggy; el guardián pasea si está despierto
    this.free = d.species.filter(k => sim.pop(key, k) >= 2).slice(0, 3).flatMap(sp => { const [x, z] = this.spot(8, [], 0); return [0, 1].map(i => ({ sp, x: x + i * .9, z: z + i * .7, h: rnd() * 6.28, v: 0, st: 'idle', phase: rnd() * 9, t: rnd() * 4, size: .9 + rnd() * .15, free: true, met: false })); });
    const g = sim.awake(key) && this.spot(13, [], 0); this.guard = g ? { sp: GUARDIANS[key].model, x: g[0], z: g[1], h: rnd() * 6.28, v: 0, st: 'idle', phase: 0, t: 2, size: .77, pace: .55, met: false } : null;
    this.crates = [0, 1, 2].map(i => { const [x, z] = this.spot(10, [], 0); return { id: i, x, z, open: false }; }); const [sx, sz] = this.spot(18, [], 0); this.solar = { x: sx, z: sz, used: false };
  }
  get battery() { return this.sim.s.exp.battery; }
  h(x, z) { return height(this.d, x, z); }
  land(dx, dz) { let q = this.d.r * 1.2; while (q > 2 && this.h(dx * q, dz * q) < .35) q -= .5; return [dx * (q - 1), dz * (q - 1)]; }
  between(a, b, k) { for (let i = 0; i < 12; i++) { const q = k + i * .05, x = a.x + (b.x - a.x) * q + (this.rnd() - .5) * 6, z = a.z + (b.z - a.z) * q + (this.rnd() - .5) * 6; if (this.h(x, z) > .25) return [x, z]; } return [b.x - 2, b.z]; }
  spot(far, others, gap) { let x = 0, z = 0; for (let i = 0; i < 80; i++) { const a = this.rnd() * 6.283, q = Math.sqrt(this.rnd()) * this.d.r * .85; x = Math.cos(a) * q; z = Math.sin(a) * q; if (this.h(x, z) > .35 && Math.hypot(x - this.car.x, z - this.car.z) > far && others.every(o => Math.hypot(o.x - x, o.z - z) > gap) && !this.things.some(t => t.r && Math.hypot(t.x - x, t.z - z) < t.r + .9)) break; } return [x, z]; }
  lay(a, from) { const [x, z] = from, n = Math.max(3, Math.round(Math.hypot(a.x - x, a.z - z) / 1.15)), w = (this.rnd() - .5) * 5, ux = -(a.z - z), uz = a.x - x, l = Math.hypot(ux, uz) || 1; a.trail = []; a.seen = false; for (let i = 0; i < n; i++) { const q = i / n, b = Math.sin(q * Math.PI) * w; const px = x + (a.x - x) * q + ux / l * b, pz = z + (a.z - z) * q + uz / l * b; a.trail.push({ x: px, z: pz, on: false }); } for (let i = 0; i < n; i++) { const p = a.trail[i], o = a.trail[i + 1] || a; p.h = Math.atan2(o.x - p.x, o.z - p.z); } }
  sight() { return 7 + this.lv.nara * 1.1; }
  alive() { return this.animals.filter(a => !a.gone); }
  // hacia dónde apunta la brújula: la siguiente huella sin ver del rastro más cercano
  lead() { let b = null; for (const a of this.alive()) { const p = a.trail.find(q => !q.on) || a, d = Math.hypot(p.x - this.car.x, p.z - this.car.z); if (!b || d < b.d) b = { d, x: p.x, z: p.z, a, seen: a.seen }; } return b; }
  // jx, jz: dirección del mando en el mundo (-1..1)
  tick(dt, jx = 0, jz = 0) {
    if (this.over) return; this.t += dt; const c = this.car, s = this.sim.s, m = Math.min(1, Math.hypot(jx, jz)), drive = m > .12 && !this.pact && s.exp.battery > 0, wet = this.h(c.x, c.z) < .02, top = VMAX * (wet ? .5 : 1) * m;
    if (drive) { c.h += clamp(turn(c.h, Math.atan2(jx, jz)), -2.9 * dt, 2.9 * dt); c.v += (top * Math.max(.25, Math.cos(turn(c.h, Math.atan2(jx, jz)))) - c.v) * Math.min(1, dt * (this.d.ice ? 1.1 : 2.4)); } else c.v += -c.v * Math.min(1, dt * (this.d.ice ? 1.6 : 4.5));
    const st = c.v * dt; c.x += Math.sin(c.h) * st; c.z += Math.cos(c.h) * st; this.moved += Math.abs(st); this.wet = wet;
    if (drive) { s.exp.battery = Math.max(0, s.exp.battery - Math.abs(st) * .26 * (wet ? 2 : 1) * (this.d.ice ? 1.2 : 1) / (1 + .09 * (this.lv.bruna - 1))); if (!s.exp.battery && !this.flat) { this.flat = true; this.emit('flat'); } }
    for (const o of this.things) if (o.r) { const dx = c.x - o.x, dz = c.z - o.z, q = Math.hypot(dx, dz) || .01, k = o.r * o.s + .62; if (q < k) { c.x += dx / q * (k - q); c.z += dz / q * (k - q); if (c.v > 2.5) this.emit('bump'); c.v *= .9; } }
    const G = this.guard; if (G) { const dx = c.x - G.x, dz = c.z - G.z, q = Math.hypot(dx, dz) || .01; if (q < 2.3) { c.x += dx / q * (2.3 - q); c.z += dz / q * (2.3 - q); c.v *= .8; } if (q < 6) { G.v = 0; G.st = 'idle'; G.t = 1; G.h += clamp(turn(G.h, Math.atan2(dx, dz)), -1.2 * dt, 1.2 * dt); } else this.roam(G, dt); G.phase += dt; if (q < 5 && !G.met) { G.met = true; const r = this.sim.gift(this.key); this.emit('guardian', { a: G, got: r.ok ? r.got : null }); } }
    for (const a of this.free) { a.phase += dt; a.t -= dt; this.roam(a, dt); if (!a.met && Math.hypot(a.x - c.x, a.z - c.z) < 4.5) { a.met = true; this.emit('hello', a); } }
    const far = Math.hypot(c.x, c.z), lim = this.d.r + 7; if (far > lim) { c.x *= lim / far; c.z *= lim / far; c.v *= .8; }
    for (const q of this.crates) if (!q.open && Math.hypot(q.x - c.x, q.z - c.z) < 1.7) this.openCrate(q);
    if (!this.solar.used && Math.hypot(this.solar.x - c.x, this.solar.z - c.z) < 2.2) { this.solar.used = true; s.exp.battery = Math.min(100, s.exp.battery + 35); this.flat = false; this.emit('solar'); }
    this.near = null; for (const a of this.alive()) this.wild(a, dt); if (this.pact) this.feel(dt);
  }
  wild(a, dt) {
    const c = this.car, d = Math.hypot(a.x - c.x, a.z - c.z), W = WILD[a.sp]; a.phase += dt; a.t -= dt; let fresh = 0;
    for (const p of a.trail) if (!p.on && Math.hypot(p.x - c.x, p.z - c.z) < this.sight()) { p.on = true; fresh++; } if (fresh && !a.seen) { a.seen = true; this.sim.learn('nara', 1); this.emit('trail', a); }
    if (a.st === 'run') { const g = a.goal, dx = g[0] - a.x, dz = g[1] - a.z, q = Math.hypot(dx, dz); a.h += clamp(turn(a.h, Math.atan2(dx, dz)), -5 * dt, 5 * dt); a.v += (W.run - a.v) * Math.min(1, dt * 4); const st = Math.min(q, a.v * dt); a.x += dx / (q || 1) * st; a.z += dz / (q || 1) * st; if (q < .4) { a.st = 'idle'; a.v = 0; a.t = 3; a.fear = .25; } return; }
    if (this.pact?.a === a) { a.v = 0; a.h += clamp(turn(a.h, Math.atan2(c.x - a.x, c.z - a.z)), -2 * dt, 2 * dt); return; }
    const noise = Math.min(1, Math.abs(c.v) / VMAX), hear = HEAR - this.lv.tomasin * .5;
    if (d < hear && noise > .28) { const was = a.fear; a.fear += dt * W.shy * (noise - .2) ** 1.3 * (1.25 - d / hear) * 1.9; if (a.fear > .45 && was <= .45) { a.st = 'alerta'; a.t = 2.5; this.emit('alert', a); } if (a.fear >= 1) return this.flee(a); } else a.fear = Math.max(0, a.fear - dt * .1);
    if (a.st === 'alerta') { a.h += clamp(turn(a.h, Math.atan2(c.x - a.x, c.z - a.z)), -3 * dt, 3 * dt); if (a.fear < .2) a.st = 'idle'; }
    else this.roam(a, dt);
    if (d < 5 && Math.abs(c.v) < 1 && (!this.near || d < this.near.d)) this.near = { a, d };
  }
  // ir de un lado a otro, pastar y mirar
  roam(a, dt) {
    if (a === this.guard) a.t -= dt;
    if (a.st === 'walk') { const dx = a.goal[0] - a.x, dz = a.goal[1] - a.z, q = Math.hypot(dx, dz); a.h += clamp(turn(a.h, Math.atan2(dx, dz)), -2.4 * dt, 2.4 * dt); a.v = a.pace || Math.min(.45, WILD[a.sp].run * .3); const st = Math.min(q, a.v * dt); a.x += dx / (q || 1) * st; a.z += dz / (q || 1) * st; if (q < .1 || a.t <= 0) { a.st = this.rnd() < .6 ? 'eat' : 'idle'; a.t = 3 + this.rnd() * 5; a.v = 0; } }
    else if (a.t <= 0) { const an = this.rnd() * 6.28, far = a.pace ? 5 : 1.6, x = a.x + Math.cos(an) * far, z = a.z + Math.sin(an) * far; if (this.rnd() < .5 && this.h(x, z) > .3 && !this.things.some(t => t.r && Math.hypot(t.x - x, t.z - z) < 1.3)) { a.goal = [x, z]; a.st = 'walk'; a.t = a.pace ? 14 : 6; } else { a.st = this.rnd() < .5 ? 'eat' : 'idle'; a.t = 3 + this.rnd() * 4; } }
  }
  flee(a) {
    a.flees++; if (this.pact?.a === a) this.pact = null; if (a.flees > 3) { a.gone = true; this.emit('lost', a); return; }
    const c = this.car; let b = null; for (let i = 0; i < 24; i++) { const [x, z] = this.spot(0, [], 0), d = Math.hypot(x - a.x, z - a.z), e = Math.hypot(x - c.x, z - c.z); if (e > 14 && d < 30 && (!b || d < b[2])) b = [x, z, d]; } b ||= [...this.spot(12, [], 0), 0];
    const ox = a.x, oz = a.z; a.goal = b; a.st = 'run'; a.fear = .6; const A = { x: b[0], z: b[1] }; const q = { ...a, ...A }; this.lay(q, [ox, oz]); a.trail = q.trail; a.seen = true; this.emit('flee', a);
  }
  openCrate(q) {
    q.open = true; const k = this.lv.bruna, r = this.rnd(), L = this.loot, s = this.sim; let got; s.s.exp.crates++;
    if (r < .5) got = { coins: Math.round((50 + this.rnd() * 60) * (1 + .15 * k) * (1 + s.s.level * .12) / 5) * 5 }; else if (r < .9) { const b = ['brotes', 'fruta', 'pescado'][Math.floor(this.rnd() * 3)]; got = { bait: b, n: 2 + (k > 3 ? 1 : 0) }; } else got = { pearls: 1 };
    if (got.bait) { s.s.exp.baits[got.bait] += got.n; L.baits[got.bait] = (L.baits[got.bait] || 0) + got.n; } else { s.gain(got); for (const x in got) L[x] += got[x]; } s.learn('bruna', 2); this.emit('crate', { crate: q, got }); s.check();
  }
  /* ---------- confianza ---------- */
  approach() {
    if (!this.near || this.pact) return { ok: false, err: 'No hay ningún animal tan cerca' }; if (this.won.length >= CAGES) return { ok: false, err: 'El globo ya no puede con más. Toca volver' };
    const { a, d } = this.near; a.st = 'wait'; a.v = 0; this.car.v = 0; this.pact = { a, trust: clamp(.08 + this.lv.tomasin * .03 + (1 - a.fear) * .1 + (5 - d) * .012, .05, .45), fear: clamp(a.fear * .7, .05, .6), mood: 'tranquilo', left: 3, turns: 0 }; this.emit('pact', this.pact); return { ok: true };
  }
  swing() { const p = this.pact, r = this.rnd(), n = .2 + p.fear * .45; p.mood = r < n ? 'nervioso' : r < n + .38 ? 'curioso' : 'tranquilo'; p.left = 3.2 + this.rnd() * 2.6; this.emit('mood', p); }
  feel(dt) { const p = this.pact; p.left -= dt; p.wait = Math.max(0, (p.wait || 0) - dt); if (p.left <= 0) this.swing(); }
  // g: esperar, hablar u ofrecer (con cebo)
  gesture(g, bait) {
    const p = this.pact; if (!p) return { ok: false, err: '' }; if (p.wait > 0) return { ok: false, err: '' }; const s = this.sim.s.exp, W = WILD[p.a.sp]; let [t, f] = GEST[g][p.mood];
    if (g === 'ofrecer') { if (!s.baits[bait]) return { ok: false, err: 'No te queda de esa comida' }; s.baits[bait]--; t *= bait === W.like ? 1.45 : .7; }
    t *= RARE[SPECIES[p.a.sp].rarity] * (1 + .06 * (this.lv.tomasin - 1)) * (.85 + this.rnd() * .3); f = f > 0 ? f * W.shy * (.85 + this.rnd() * .3) : f; p.trust = clamp(p.trust + t, 0, 1); p.fear = clamp(p.fear + f, 0, 1); p.turns++; p.wait = .7; const good = t >= .07 || f < -.2, a = p.a; this.emit('gesture', { g, good, p, t, f });
    if (p.fear >= 1) { this.flee(a); return { ok: true, fled: true }; }
    if (p.trust >= 1) { this.pact = null; a.gone = true; a.won = true; this.won.push(a.sp); const home = this.sim.takeIn(a.sp); this.sim.learn('tomasin', 3); this.emit('won', { a, home }); return { ok: true, won: true }; }
    if (p.left < 1 || this.rnd() < .5) this.swing(); return { ok: true, good };
  }
  leave() { if (this.pact) { this.pact.a.st = 'idle'; this.pact.a.t = 2; this.pact.a.fear = this.pact.fear * .6; this.pact = null; } }
  finish() { if (this.over) return; this.leave(); this.over = true; const s = this.sim, e = s.s.exp; e.trips++; e.isles[this.key] = (e.isles[this.key] || 0) + 1; s.learn('bruna', Math.min(4, Math.floor(this.moved / 60))); s.gain({ xp: 10 + this.won.length * 8 }); s.check(); this.emit('end'); return { won: this.won, loot: this.loot, moved: this.moved }; }
}
