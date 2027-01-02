import test from 'node:test'; import assert from 'node:assert/strict';
import { Sim } from '../src/systems/sim.js'; import { newState, migrate } from '../src/core/state.js'; import { CROSSES, GENES, MAX_GENE, REST, crossOf } from '../src/data/crosses.js'; import { SPECIES } from '../src/data/species.js'; import { Visitors } from '../src/systems/visitors.js';
const wait = (s, ms) => s.sync(s.s.last + ms);
const mk = (rnd = () => .99, lvl = 1) => { const s = new Sim(newState(0), rnd); s.s.level = 10; s.s.coins = 1e5; s.s.feed = 1e4; s.s.pearls = 500; const a = s.build('hab_humedal', 17, 33).item, n = s.build('nido', 13, 34).item; assert.ok(n); wait(s, 200e3); n.lvl = lvl; s.hab = a; s.nest = n; return s; };
const put = (s, sp, sex, gen = {}) => { const id = 'p' + s.s.nextId++; s.s.animals[id] = { id, sp, sex, hab: s.hab.id, grown: 1e9, hunger: 0, gen }; return id; };
test('cruces coherentes: padres y cría comparten hábitat y nivel', () => {
  for (const [k, c] of Object.entries(CROSSES)) { const d = SPECIES[k]; assert.ok(d.legend); for (const p of c.pair) { assert.equal(SPECIES[p].biome, d.biome); assert.ok(SPECIES[p].level <= Math.max(d.level, 7)); } assert.equal(crossOf(...c.pair), k); assert.equal(crossOf(c.pair[1], c.pair[0]), k); }
  for (const k in SPECIES) if (SPECIES[k].legend) assert.ok(CROSSES[k], k + ' no se puede conseguir');
});
test('requisitos de la pareja', () => {
  const s = mk(), a = put(s, 'capibara', 'h'), b = put(s, 'capibara', 'm'), c = put(s, 'capibara', 'h'), t = put(s, 'tortuga', 'm'); assert.ok(!s.pair(a, c).ok); assert.ok(!s.pair(a, t).ok); assert.ok(!s.pair(a, a).ok); assert.ok(s.pair(a, b).ok);
  s.s.animals[b].grown = 0; assert.ok(!s.pair(a, b).ok); s.s.animals[b].grown = 1e9; s.s.animals[b].hunger = 1; s.s.animals[a].hunger = 1; assert.ok(!s.pair(a, b).ok); assert.ok(!s.breed(a, 'nada').ok);
});
test('cría: cobra una vez, tarda lo dicho, hereda y los padres descansan', () => {
  const s = mk(), a = put(s, 'flamenco', 'h', { brillo: 2 }), b = put(s, 'flamenco', 'm', { calma: 1 }), p = s.pair(a, b), c0 = s.s.coins, r = s.breed(a, b); assert.ok(r.ok); assert.equal(s.s.coins, c0 - p.cost); assert.ok(!s.breed(a, b).ok); assert.ok(!s.hatch(r.n.id).ok); assert.ok(!s.rehome(a).ok); assert.ok(!s.sell(s.nest.id).ok); assert.ok(!s.store(s.nest.id).ok);
  let done = 0; s.on('nest', e => { if (e.kind === 'done') done++; }); wait(s, p.ms - 1); assert.equal(done, 0); wait(s, 2); assert.equal(done, 1); const h = s.hatch(r.n.id); assert.ok(h.ok); assert.equal(h.animal.sp, 'flamenco'); assert.equal(h.animal.grown, 0); assert.ok(!s.hatch(r.n.id).ok); assert.equal(s.s.stats.born, 1); assert.ok(!s.canBreed(s.s.animals[a]).ok); s.s.animals[a].hunger = s.s.animals[b].hunger = 0; wait(s, REST + 1); assert.ok(s.canBreed(s.s.animals[a]).ok);
});
test('herencia: dones entre 0 y 3, y mejoran con las generaciones', () => {
  let n = 3; const s = mk(() => (n = (n * 16807) % 2147483647) / 2147483647); let top = 0, a = {}, b = {}; for (let i = 0; i < 40; i++) { const x = put(s, 'flamenco', 'h', a), y = put(s, 'flamenco', 'm', b), r = s.breed(x, y); assert.ok(r.ok, r.err); for (const k in GENES) { assert.ok(r.n.gen[k] >= 0 && r.n.gen[k] <= MAX_GENE); top = Math.max(top, r.n.gen[k]); } [a, b] = [b, r.n.gen]; s.s.nests = []; s.s.animals = {}; } assert.equal(top, MAX_GENE);
  const q = s.s.animals[put(s, 'flamenco', 'h', { brillo: 3 })], w = s.rate(s.hab); q.gen = {}; assert.ok(w > s.rate(s.hab) * 1.2);
});
test('cruce: cada fallo sube la probabilidad y nunca se queda sin salir', () => {
  const s = mk(() => .99); let i = 0, sp; do { const r = s.breed(put(s, 'capibara', 'h'), put(s, 'flamenco', 'm')); assert.ok(r.ok, r.err); sp = r.n.sp; if (sp !== 'plumabara') { assert.ok(CROSSES.plumabara.pair.includes(sp)); assert.equal(s.s.tries.plumabara, i + 1); } s.s.nests = []; s.s.animals = {}; i++; } while (sp !== 'plumabara' && i < 9); assert.equal(sp, 'plumabara'); assert.equal(i, 4); assert.equal(s.s.tries.plumabara, 0); assert.ok(!s.rescue('plumabara').ok);
});
test('varios nidos a la vez, sin sitio espera, y con perlas se acelera', () => {
  const s = mk(() => .99, 2), P = () => [put(s, 'capibara', 'h'), put(s, 'capibara', 'm')]; const [a, b] = P(), [c, d] = P(), [e, f] = P(), r = s.breed(a, b); assert.ok(r.ok); assert.ok(s.breed(c, d).ok); assert.ok(!s.breed(e, f).ok); const q = s.s.pearls; assert.ok(s.hurry(r.n.id).ok); assert.ok(s.s.pearls < q); assert.ok(!s.hatch(r.n.id).ok); assert.equal(s.s.nests.length, 2); delete s.s.animals[e]; assert.ok(s.hatch(r.n.id).ok);
});
test('el nido sigue fuera de la partida, y una partida vieja lo estrena vacío', () => {
  const s = mk(), r = s.breed(put(s, 'capibara', 'h'), put(s, 'capibara', 'm')); s.sync(s.s.last + 3 * 3600e3, true); assert.ok(s.nestReady(r.n)); const o = JSON.parse(JSON.stringify(newState(0))); delete o.nests; delete o.tries; delete o.stats.born; const m = migrate(o); assert.deepEqual(m.nests, []); assert.equal(m.stats.born, 0);
  const v = new Visitors(s, () => .4); for (let i = 0; i < 30; i++) { const w = v.spawn().wish; assert.ok(!w || !SPECIES[w].legend); }
});
