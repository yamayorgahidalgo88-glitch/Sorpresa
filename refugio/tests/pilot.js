// Piloto automático: juega una expedición como una persona prudente (o como una bruta, con rude).
import { Expedition } from '../src/systems/expedition.js'; import { WILD } from '../src/data/islands.js';
export function ride(sim, key, rnd, { rude = false, max = 420 } = {}) {
  const e = new Expedition(sim, key, rnd), dt = .1; sim.out = true; const log = { trail: 0, flee: 0, bump: 0, crate: 0, won: 0 }; for (const k in log) e.on(k, () => log[k]++); let stuck = 0, side = 1;
  while (e.t < max && e.battery > 0 && e.won.length < 3 && e.alive().length) {
    if (e.pact) { const p = e.pact, like = WILD[p.a.sp].like, b = sim.s.exp.baits; if (rude) e.gesture('hablar'); else if (p.mood === 'nervioso' || p.fear > .7) e.gesture('esperar'); else if (p.mood === 'curioso' && b[like]) e.gesture('ofrecer', like); else e.gesture('hablar'); e.tick(dt); continue; }
    if (e.near) { e.approach(); continue; }
    const q = !rude && e.crates.find(k => !k.open && Math.hypot(k.x - e.car.x, k.z - e.car.z) < 34);
    const c = e.car, a = q ? { ...q, soft: true } : e.alive().sort((p, q) => Math.hypot(p.x - c.x, p.z - c.z) - Math.hypot(q.x - c.x, q.z - c.z))[0], d = Math.hypot(a.x - c.x, a.z - c.z); let m = rude || a.soft ? 1 : d < 14 ? (d < 4.6 ? 0 : .26) : 1, h = Math.atan2(a.x - c.x, a.z - c.z); if (stuck > 0) { h += side * 1.3; stuck -= dt; } const x = c.x, z = c.z;
    e.tick(dt, Math.sin(h) * m, Math.cos(h) * m); if (m && stuck <= 0 && Math.hypot(c.x - x, c.z - z) < dt * .3 && e.t > 1 && c.v > .2) { stuck = 1.4; side = -side; }
  }
  const r = e.finish(); sim.out = false; return { e, log, ...r };
}
