// Conducta de cada animal dentro de su hábitat: pasea, come, duerme, se baña y juega con otros de su especie.
// Coordenadas locales: (0,0) es la esquina del hábitat. El estado no se guarda: se improvisa al abrir el juego.
export const TRAITS = {
  capibara: { speed: .42, r: .42, water: .35, sleep: .2, play: .15 }, flamenco: { speed: .38, r: .28, water: .5, sleep: .15, play: .12 },
  cebra: { speed: .85, r: .54, water: 0, sleep: .08, play: .22 }, tortuga: { speed: .12, r: .48, water: .1, sleep: .4, play: .05 },
  zorro: { speed: .8, r: .4, water: 0, sleep: .22, play: .3 }, jirafa: { speed: .55, r: .48, water: 0, sleep: .06, play: .1 },
  plumabara: { speed: .45, r: .42, water: .35, sleep: .15, play: .3 }, musgon: { speed: .5, r: .6, water: 0, sleep: .25, play: .25 }, cuellosol: { speed: .75, r: .5, water: 0, sleep: .06, play: .2 },
  pinguino: { speed: .28, r: .24, water: .35, sleep: .12, play: .3 }, oso: { speed: .45, r: .62, water: 0, sleep: .3, play: .15 }, elefante: { speed: .4, r: .86, water: 0, sleep: .08, play: .15 },
};
export const spots = (w, h) => ({ food: [w - 1.35, 1.25], pond: [w * .36, h * .62, Math.min(w, h) * .2] });

export class AnimalAI {
  constructor(rnd = Math.random) { this.rnd = rnd; this.b = new Map(); }
  get(a, w, h) {
    let b = this.b.get(a.id);
    if (!b || b.hab !== a.hab) { const r = this.rnd; b = { hab: a.hab, x: 1 + r() * (w - 2), z: 1 + r() * (h - 2), h: r() * 6.28, st: 'idle', t: r() * 3, gx: 0, gz: 0, v: 0, next: null, mate: null, phase: r() * 10 }; this.b.set(a.id, b); }
    return b;
  }
  pick(a, b, group, w, h, size, hungry) {
    const T = TRAITS[a.sp], r = this.rnd, s = spots(w, h); b.mate = null;
    const go = (x, z, next) => { b.st = 'walk'; b.gx = x; b.gz = z; b.next = next; b.t = 14; };
    if (r() < .18 + hungry * .3) { const an = 1.5 + (group.findIndex(o => o.a === a) + r() * .6) / Math.max(1, group.length) * 2.2; return go(s.food[0] + Math.cos(an) * (.45 + T.r * size), s.food[1] - Math.sin(an + 1.9) * (.45 + T.r * size) * -1, 'eat'); }
    if (r() < T.sleep) { b.st = 'sleep'; b.t = 8 + r() * 10; return; }
    if (r() < T.water) { const an = r() * 6.28, q = r() * s.pond[2] * .7; return go(s.pond[0] + Math.cos(an) * q, s.pond[1] + Math.sin(an) * q, 'swim'); }
    if (r() < T.play * 1.5) {
      const o = group.find(o => o.a.id !== a.id && o.a.sp === a.sp && (o.b.st === 'idle' || o.b.st === 'walk'));
      if (o) { b.mate = o.a.id; o.b.mate = a.id; go(o.b.x + Math.sign(b.x - o.b.x || 1) * (T.r * 2.4), o.b.z, 'play'); o.b.st = 'wait'; o.b.t = 12; return; }
    }
    if (r() < .3) { b.st = 'idle'; b.t = 2 + r() * 4; return; }
    const m = .55 + T.r * size; go(m + r() * (w - 2 * m), m + r() * (h - 2 * m), 'idle');
  }
  // group: [{a, size, hungry}] animales del mismo hábitat
  tick(dt, group, w, h) {
    for (const o of group) o.b = this.get(o.a, w, h);
    for (const o of group) {
      const { a, b, size } = o, T = TRAITS[a.sp], r = T.r * size; b.t -= dt; b.phase += dt;
      if (b.st === 'walk') {
        const dx = b.gx - b.x, dz = b.gz - b.z, d = Math.hypot(dx, dz);
        if (d < .08 || b.t <= 0) { b.v = 0; if (b.next === 'play') { const m = group.find(x => x.a.id === b.mate); if (m && m.b.st === 'wait') { b.st = m.b.st = 'play'; b.t = m.b.t = 4 + this.rnd() * 3; b.h = Math.atan2(m.b.x - b.x, m.b.z - b.z); m.b.h = b.h + Math.PI; } else { b.st = 'idle'; b.t = 1; } } else { b.st = b.next; b.t = b.next === 'eat' ? 4 + this.rnd() * 3 : b.next === 'swim' ? 5 + this.rnd() * 5 : 2 + this.rnd() * 3; if (b.st === 'eat') { const f = spots(w, h).food; b.h = Math.atan2(f[0] - b.x, f[1] - b.z); } } }
        else {
          const want = Math.atan2(dx, dz); let df = ((want - b.h + Math.PI * 3) % (Math.PI * 2)) - Math.PI; b.h += Math.max(-3 * dt, Math.min(3 * dt, df));
          b.v += (T.speed * (.6 + .4 * size) * Math.max(.15, Math.cos(df)) - b.v) * Math.min(1, dt * 4); const st = Math.min(d, b.v * dt); b.x += Math.sin(b.h) * st; b.z += Math.cos(b.h) * st;
          if (d < .5) { b.x += dx / d * st * .6; b.z += dz / d * st * .6; }                                // último tramo sin dar vueltas
        }
      } else { b.v = 0; if (b.t <= 0) this.pick(a, b, group, w, h, size, o.hungry); }
      for (const p of group) if (p !== o) { const q = (r + TRAITS[p.a.sp].r * p.size) * .95, dx = b.x - p.b.x, dz = b.z - p.b.z, d = Math.hypot(dx, dz) || .01; if (d < q) { const f = Math.min((q - d) * .5, dt * 2.2); b.x += dx / d * f; b.z += dz / d * f; } }
      const f = spots(w, h).food, fx = b.x - f[0], fz = b.z - f[1], fd = Math.hypot(fx, fz) || .01, fq = .35 + r * .7; if (fd < fq) { b.x += fx / fd * (fq - fd); b.z += fz / fd * (fq - fd); }
      const m = .32 + r; b.x = Math.max(m, Math.min(w - m, b.x)); b.z = Math.max(m, Math.min(h - m, b.z));
    }
  }
}
