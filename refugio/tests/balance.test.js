import test from 'node:test'; import assert from 'node:assert/strict';
import { Sim, FLIGHT, xpFor } from '../src/systems/sim.js'; import { newState } from '../src/core/state.js';
import { SaveStore, pack, unpack, exportCode, importCode } from '../src/core/save.js';
import { Visitors } from '../src/systems/visitors.js'; import { AnimalAI, TRAITS } from '../src/systems/animalAI.js';
import { SPECIES } from '../src/data/species.js'; import { ITEMS, BIOMES } from '../src/data/buildings.js'; import { MISSIONS, WHO } from '../src/data/missions.js';
import { CROSSES } from '../src/data/crosses.js'; import { ride } from './pilot.js'; import { ISLANDS } from '../src/data/islands.js';
const rng = (s = 7) => () => ((s = Math.imul(s ^ s >>> 15, 2246822507) + 0x6D2B79F5 | 0) >>> 0) / 4294967296;
const mk = () => new Sim(newState(0), rng(5)); const wait = (sim, ms) => sim.sync(sim.s.last + ms);
const mem = () => { const m = {}; return { m, getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; }, removeItem: k => delete m[k] }; };
test('equilibrio: un jugador corriente termina las misiones sin gastar perlas', () => {
  const sim = mk(), from = {}; sim.on('wallet', r => { if (r.coins > 0) { const k = sim.s.items[r.from]?.type || 'otros'; from[k] = (from[k] || 0) + r.coins; } }); const V = new Visitors(sim, rng(9)), log = []; let lastLv = 1; const full = {}; const spot = t => { const sig = sim.grid.size + '/' + sim.s.parcels.length + '/' + sim.s.stats.paths; if (full[t] === sig) return; const r = look(t); if (!r) full[t] = sig; return r; }; const look = t => { const [w, h] = sim.size(t); for (let z = 38; z >= 0; z--) for (let x = 0; x < 40; x++) { if (!sim.free(t, x, z, 0)) continue; if (ITEMS[t].cat === 'decoracion') { if (x % 9 === 0 || x % 9 === 8) return [x, z]; continue; } const ok = []; for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) ok.push([x + a, z + b]); if (ok.some(([a, b]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([p, q]) => sim.net.has((a + p) + ',' + (b + q))))) return [x, z]; } };
  const road = () => { for (let z = 39; z >= 0; z--) for (const x of [16]) sim.path(x, z); for (const z of [32, 24, 16]) for (let x = 0; x < 40; x++) if (sim.owned(x, z)) sim.path(x, z); };
  const has = t => Object.values(sim.s.items).filter(i => i.type === t).length; let t = 0, play = 0;
  for (; t < 3600 * 30 && sim.s.missions.done.length < MISSIONS.length; t += 2) {
    const online = (t % 14400) < 2400; if (!online) { if (t % 300 === 0) sim.sync(sim.s.last + 300e3, true); continue; } play += 2; sim.sync(sim.s.last + 2000); V.tick(1); V.tick(1);
    for (const d of [...sim.s.deliveries]) if (d.landed) sim.open(d.id);
    if (t % 30 === 0) {
      for (const i of Object.values(sim.s.items)) { sim.collect(i.id); if (sim.def(i).biome && sim.animalsIn(i.id).some(a => a.hunger > .4)) { if (sim.s.feed < sim.feedCost(i.id)) sim.buyFeed(); sim.feed(i.id); } }
      for (const m of [...sim.s.missions.ready]) sim.claim(m);
      if (sim.s.stats.paths < 24 && sim.s.coins > 400) road();
      if (sim.s.missions.done.includes('m7') && t % 600 === 0 && sim.s.exp.battery >= 90) { const ks = Object.keys(ISLANDS).filter(k => sim.canGo(k).ok), k = ks.find(k => !sim.s.exp.isles[k]) || ks[0]; if (k) { const r = ride(sim, k, rng(t + 3)); play += r.e.t; } for (let i = sim.s.exp.guests.length; i--;) sim.settle(i); }
      const b = ty => { if (sim.canBuy(ty).ok) { const p = spot(ty); if (p) return sim.build(ty, ...p); } }; const sps = Object.keys(SPECIES).filter(k => !SPECIES[k].legend && SPECIES[k].level <= sim.s.level);
      for (const h of Object.keys(ITEMS).filter(k => ITEMS[k].cat === 'habitat')) if (!has(h)) b(h);
      for (const k of ['limonada', 'empanadas', 'almacen', 'recuerdos', 'clinica', 'nido', 'tiovivo']) if (!has(k)) b(k);
      for (const n of [...sim.s.nests]) if (sim.nestReady(n) && !sim.hatch(n.id).ok) { const bio = SPECIES[n.sp].biome, h = 'hab_' + bio; if (has(h) < 3) b(h); const ps = Object.values(sim.s.animals).filter(a => SPECIES[a.sp].biome === bio && !SPECIES[a.sp].legend && !sim.nesting(a)); if (ps.length > 4) sim.rehome(ps[ps.length - 1].id); }
      if (sim.nestItem() && !sim.s.nests.length) { const an = Object.values(sim.s.animals); out: for (const k in CROSSES) { if (sim.s.seen[k]) continue; const [x, y] = CROSSES[k].pair; for (const p of an) if (p.sp === x) for (const q of an) if (q.sp === y && sim.pair(p.id, q.id).ok && sim.breed(p.id, q.id).ok) break out; } }
      if (sim.s.stats.born && sim.s.coins > 1500) for (const k of ['ceniza', 'banquisa', 'juncalera']) { if (!sim.s.exp.isles[k] || sim.awake(k)) continue; if (sim.wake(k).ok) break; for (const sp of ISLANDS[k].species) if (sim.pop(k, sp) < 4 && !sim.release(k, sp).ok && sim.s.level >= SPECIES[sp].level && Object.values(sim.s.animals).filter(a => a.sp === sp).length < 3) sim.rescue(sp); break; }
      if (Object.values(sim.s.items).filter(i => sim.def(i).charm).length < 8) b('flores');
      const fresh = sps.filter(k => !Object.values(sim.s.animals).some(a => a.sp === k)); const pick = fresh[0] || sps[Math.floor(t / 30) % sps.length]; if (!sim.rescue(pick).ok && !sim.habitatFor(pick)) { const h = 'hab_' + SPECIES[pick].biome; if (has(h) < 3) b(h); if (fresh[0]) { const c = Object.values(sim.s.animals).filter(a => SPECIES[a.sp].biome === SPECIES[pick].biome); if (c.length && !sim.habitatFor(pick) && sim.s.coins > sim.rescueCost(pick)) sim.rehome(c[c.length - 1].id); } }
      if (sim.s.coins > sim.parcelCost() * 1.3) { for (const p of ['1,2', '2,2', '3,4', '3,3', '0,4', '0,3', '3,2']) if (sim.buyParcel(p).ok) { road(); break; } }
      const up = Object.values(sim.s.items).find(i => sim.def(i).biome && i.lvl < 3 && sim.used(i) >= sim.capacity(i) - 1); if (up && sim.s.coins > sim.upgradeCost(up) * 1.2) sim.upgrade(up.id);
    }
    if (sim.s.level !== lastLv) { lastLv = sim.s.level; log.push(`niv ${lastLv}: ${(play / 60).toFixed(0)} min jugados`); } assert.ok(sim.s.coins >= 0 && sim.s.feed >= 0);
  }
  console.log(JSON.stringify(from), JSON.stringify(Object.values(sim.s.items).reduce((o, i) => (o[i.type + i.lvl] = (o[i.type + i.lvl] || 0) + 1, o), {})), sim.s.parcels.length, 'animales', Object.keys(sim.s.animals).length, 'pop', sim.popularity(), 'vis', sim.targetVisitors());
  console.log(log.join(' | '), '\nmisiones', sim.s.missions.done.length + '/' + MISSIONS.length, 'jugado', (play / 3600).toFixed(1) + 'h', 'total', (t / 3600).toFixed(1) + 'h', 'monedas', sim.s.coins, sim.missions().map(m => m.id).join());
  assert.equal(sim.s.missions.done.length, MISSIONS.length);
});
