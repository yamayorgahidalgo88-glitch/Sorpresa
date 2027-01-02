// Visitantes: cada uno llega por el muelle con necesidades, un animal favorito y dinero, y decide adónde ir andando por los caminos.
import { ENTRANCE } from './sim.js';
import { SPECIES } from '../data/species.js';
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]], P = k => k.split(',').map(Number);

export class Visitors {
  constructor(sim, rnd = Math.random) { this.sim = sim; this.rnd = rnd; this.list = []; this.n = 0; this.wait = 1; }
  route(from, goals) {
    const net = this.sim.net, g = new Set(goals); if (!net.has(from)) return null; if (g.has(from)) return [];
    const prev = new Map([[from, null]]), q = [from];
    for (let n = 0; n < q.length; n++) { const [x, z] = P(q[n]); for (const [a, b] of DIRS) { const k = (x + a) + ',' + (z + b); if (!net.has(k) || prev.has(k)) continue; prev.set(k, q[n]); if (g.has(k)) { const o = []; for (let c = k; c !== from; c = prev.get(c)) o.unshift(c); return o; } q.push(k); } }
    return null;
  }
  spawn() {
    const sim = this.sim, open = Object.entries(SPECIES).filter(([k, d]) => d.legend ? sim.s.seen[k] : d.level <= sim.s.level + 1), [x, z] = P(ENTRANCE), r = this.rnd;
    const v = { id: ++this.n, look: Math.floor(r() * 8), x: x + .5 + (r() - .5) * .4, z: z + 3.5, off: (r() - .5) * .5, tile: ENTRANCE, route: [ENTRANCE], hunger: r() * .5, thirst: r() * .6, fun: .25 + r() * .3, seen: new Set(), sat: .55, wish: r() < .5 ? open[Math.floor(r() * open.length)][0] : null, granted: false, state: 'walk', t: 0, target: null, speed: .85 + r() * .4, life: 0, h: Math.PI, emote: null, et: 0 };
    this.list.push(v); return v;
  }
  say(v, e) { v.emote = e; v.et = 2.6; this.sim.emit('emote', v); }
  choose(v) {
    const sim = this.sim, items = Object.values(sim.s.items).filter(i => sim.connected(i) && sim.isReady(i)); let best = null;
    const consider = (i, score) => { const r = this.route(v.tile, sim.links.get(i.id)); if (!r) return; score -= r.length * .012; if (!best || score > best.score) best = { i, r, score }; };
    for (const i of items) {
      const d = sim.def(i);
      if (d.cat === 'habitat') { const an = sim.animalsIn(i.id); if (an.length && !v.seen.has(i.id)) consider(i, .7 + (an.some(a => a.sp === v.wish) ? .8 : 0) + this.rnd() * .3); }
      else if (d.need === 'sed' && v.thirst > .5) consider(i, v.thirst * 1.5);
      else if (d.need === 'hambre' && v.hunger > .5) consider(i, v.hunger * 1.5);
      else if (d.need === 'capricho' && v.fun > .5 && !v.seen.has(i.id)) consider(i, v.fun + this.rnd() * .4);
    }
    const tired = v.life > 130 || v.hunger > .97 || v.thirst > .97;
    if (!best || tired) { v.state = 'leave'; v.target = null; v.route = this.route(v.tile, [ENTRANCE]) || []; if (v.thirst > .8) this.say(v, 'sed'); else if (v.hunger > .8) this.say(v, 'hambre'); else if (v.wish && !v.granted) this.say(v, 'deseo'); }
    else { v.state = 'walk'; v.target = best.i.id; v.route = best.r; }
  }
  arrive(v) {
    const sim = this.sim, i = sim.s.items[v.target]; if (!i || !sim.connected(i)) return this.choose(v);
    v.state = 'look'; v.t = 3.5 + this.rnd() * 2.5; v.seen.add(i.id);
    const [w, h] = sim.size(i.type, i.r); v.h = Math.atan2(i.x + w / 2 - v.x, i.z + h / 2 - v.z);
    const d = sim.def(i);
    if (d.cat === 'habitat') {
      const an = sim.animalsIn(i.id), mood = an.reduce((n, a) => n + sim.mood(a), 0) / (an.length || 1), best = Math.max(0, ...an.map(a => SPECIES[a.sp].appeal));
      v.sat += (mood - .5) * .35 + Math.min(.15, best * .005); let tip = 1 + best * .15 * mood;
      if (v.wish && !v.granted && an.some(a => a.sp === v.wish)) { v.granted = true; v.sat += .25; tip *= 3; this.say(v, 'amor'); } else this.say(v, mood > .6 ? 'feliz' : 'pena');
      sim.earn(i.id, tip);
    } else {
      sim.earn(i.id, d.price * (1 + .25 * (i.lvl - 1))); v.sat += .08; this.say(v, 'compra');
      if (d.need === 'sed') v.thirst = 0; else if (d.need === 'hambre') v.hunger = 0; else v.fun = 0;
    }
  }
  tick(dt) {
    const sim = this.sim, want = sim.targetVisitors(); this.wait -= dt;
    if (this.list.length < want && this.wait <= 0 && sim.net.size) { this.spawn(); this.wait = 1.2 + this.rnd() * 3; }
    for (const v of [...this.list]) {
      v.life += dt; v.hunger = Math.min(1, v.hunger + dt / 200); v.thirst = Math.min(1, v.thirst + dt / 150); v.fun = Math.min(1, v.fun + dt / 120); if (v.et > 0) v.et -= dt;
      if (v.state === 'look') { v.t -= dt; if (v.t <= 0) this.choose(v); continue; }
      if (!v.route.length) {
        if (v.state === 'leave' || v.state === 'out') {
          v.state = 'out'; v.h = 0; v.z += v.speed * dt;
          if (v.z > 43.5 || v.tile !== ENTRANCE) { this.list.splice(this.list.indexOf(v), 1); const sat = Math.max(0, Math.min(1, v.sat - (v.thirst > .8 ? .15 : 0) - (v.hunger > .8 ? .15 : 0))); sim.visitorLeft({ happy: sat, wish: v.wish, granted: v.granted }); }
        } else if (v.target) this.arrive(v); else this.choose(v);
        continue;
      }
      if (v.tile !== ENTRANCE && !sim.net.has(v.tile)) { v.route = []; v.state = 'leave'; continue; }   // le han quitado el suelo: se va
      const nx = v.route[0]; if (!sim.net.has(nx)) { v.route = []; v.target = null; v.state = 'walk'; continue; }
      const [tx, tz] = P(nx), gx = tx + .5 + v.off * .7, gz = tz + .5 + v.off * .7, dx = gx - v.x, dz = gz - v.z, d = Math.hypot(dx, dz), st = v.speed * dt;
      if (d <= st) { v.x = gx; v.z = gz; v.tile = nx; v.route.shift(); } else { v.x += dx / d * st; v.z += dz / d * st; v.h = Math.atan2(dx, dz); }
    }
  }
}
