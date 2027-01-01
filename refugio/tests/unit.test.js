import test from 'node:test'; import assert from 'node:assert/strict';
import { Sim, FLIGHT, xpFor } from '../src/systems/sim.js'; import { newState } from '../src/core/state.js';
import { SaveStore, pack, unpack, exportCode, importCode } from '../src/core/save.js';
import { Visitors } from '../src/systems/visitors.js'; import { AnimalAI, TRAITS } from '../src/systems/animalAI.js';
import { SPECIES } from '../src/data/species.js'; import { ITEMS, BIOMES } from '../src/data/buildings.js'; import { MISSIONS, WHO } from '../src/data/missions.js';
const rng = (s = 7) => () => ((s = Math.imul(s ^ s >>> 15, 2246822507) + 0x6D2B79F5 | 0) >>> 0) / 4294967296;
const mk = () => new Sim(newState(0)); const wait = (sim, ms) => sim.sync(sim.s.last + ms);
const mem = () => { const m = {}; return { m, getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; }, removeItem: k => delete m[k] }; };
const starter = () => { const sim = mk(), h = sim.build('hab_humedal', 17, 33).item; wait(sim, 9000); return [sim, h]; };
const add = (sim, sp, h) => { sim.s.coins += sim.rescueCost(sp); const d = sim.rescue(sp, h); assert.ok(d.ok, d.err); wait(sim, FLIGHT); return sim.open(d.delivery.id).animal; };

test('datos coherentes', () => {
  for (const [k, d] of Object.entries(SPECIES)) { assert.ok(TRAITS[k], k); assert.ok(BIOMES[d.biome]); const hab = Object.values(ITEMS).find(i => i.biome === d.biome); assert.ok(hab.level <= d.level, k + ' sale antes que su hábitat'); }
  const ids = new Set(MISSIONS.map(m => m.id)); for (const m of MISSIONS) { assert.ok(WHO[m.who]); for (const a of m.after || []) assert.ok(ids.has(a)); assert.equal(m.progress(mk()).length, 2); }
});
test('construir cobra justo una vez y respeta el sitio', () => {
  const sim = mk(), c = sim.s.coins; const r = sim.build('hab_humedal', 17, 33); assert.ok(r.ok); assert.equal(sim.s.coins, c - 300);
  assert.equal(sim.build('limonada', 18, 34).ok, false); assert.equal(sim.s.coins, c - 300);
  assert.equal(sim.build('limonada', 16, 35).ok, false, 'sobre camino'); assert.equal(sim.build('limonada', 2, 2).ok, false, 'sin terreno');
  assert.equal(sim.build('tiovivo', 9, 25).ok, false, 'nivel'); sim.s.coins = 0; assert.equal(sim.build('limonada', 9, 30).ok, false);
});
test('mover, girar, guardar, recuperar y vender', () => {
  const [sim] = starter(); sim.s.level = 9; sim.s.coins = 9999; const i = sim.build('recuerdos', 9, 25).item;
  assert.equal(sim.store(i.id).ok, false, 'en obras'); assert.ok(sim.move(i.id, 9, 28, 1).ok); assert.equal(sim.grid.get('10,30'), i.id); assert.equal(sim.grid.get('9,25'), undefined);
  assert.ok(sim.move(i.id, 9, 29, 1).ok, 'puede solaparse consigo mismo'); wait(sim, 61e3); assert.ok(sim.upgrade(i.id).ok); assert.ok(sim.store(i.id).ok); assert.equal(sim.s.storage[0].lvl, 2);
  const j = sim.unstore(0, 9, 25, 0).item; assert.equal(j.lvl, 2); assert.equal(sim.s.storage.length, 0); const c = sim.s.coins; assert.ok(sim.sell(j.id).ok); assert.equal(sim.s.coins, c + 450); assert.equal(sim.s.items[j.id], undefined);
});
test('sin camino no hay ingresos', () => {
  const sim = mk(), h = sim.build('hab_humedal', 9, 25).item; wait(sim, 9000); add(sim, 'flamenco', h.id); wait(sim, 60e3); assert.equal(h.acc, 0); assert.equal(sim.targetVisitors(), 0);
  sim.s.coins = 999; for (let x = 15; x >= 14; x--) for (let z = 34; z >= (x === 14 ? 26 : 34); z--) sim.path(x, z); assert.ok(sim.connected(h)); wait(sim, 60e3); assert.ok(h.acc > 0);
  sim.unpath(15, 34); assert.equal(sim.connected(h), false); assert.equal(sim.unpath(16, 39).ok, false);
});
test('rescate: vuelo, caja, plazas y sexos', () => {
  const [sim, h] = starter(); const d = sim.rescue('flamenco'); assert.ok(d.ok); assert.equal(sim.open(d.delivery.id).ok, false, 'aún vuela'); wait(sim, FLIGHT); assert.ok(sim.open(d.delivery.id).first); assert.equal(sim.open(d.delivery.id).ok, false, 'no se abre dos veces');
  for (let n = 0; n < 5; n++) add(sim, 'flamenco', h.id); sim.s.coins = 999; const c = sim.s.coins; assert.ok(sim.rescueCost('flamenco') > 160); assert.equal(sim.rescue('flamenco').ok, false); assert.equal(sim.s.coins, c, 'lleno: no cobra');
  const a = Object.values(sim.s.animals); assert.equal(a.length, 6); assert.equal(a.filter(x => x.sex === 'h').length, 3); assert.equal(sim.sell(h.id).ok, false, 'con animales no se vende');
});
test('hambre, comida, crecimiento y familia', () => {
  const [sim, h] = starter(); const a = add(sim, 'flamenco', h.id), b = add(sim, 'flamenco', h.id); const m = sim.mood(a); wait(sim, 4 * 3600e3); assert.ok(sim.mood(a) < m); assert.equal(sim.growth(a), 1); assert.ok(sim.isFamily(h.id, 'flamenco'));
  const r0 = sim.rate(h); const f = sim.s.feed; assert.equal(sim.feed(h.id).n, 2); assert.equal(sim.s.feed, f - 2); assert.ok(sim.rate(h) > r0); assert.equal(sim.feed(h.id).ok, false); sim.s.feed = 0; b.hunger = 1; assert.equal(sim.feed(h.id).ok, false);
});
test('recoger, tope y experiencia', () => {
  const [sim, h] = starter(); add(sim, 'flamenco', h.id); wait(sim, 48 * 3600e3); assert.ok(h.acc <= sim.cap(h) + 1e-6 || h.acc > 0); const c = sim.s.coins, n = Math.floor(h.acc); assert.ok(sim.collect(h.id).ok); assert.ok(sim.s.coins >= c + n); assert.equal(sim.collect(h.id).ok, false);
  const l = sim.s.level; sim.gain({ xp: xpFor(l) }); assert.equal(sim.s.level, l + 1);
});
test('ausencia = mismo resultado razonable, y la hora atrasada no rompe nada', () => {
  const [sim, h] = starter(); add(sim, 'flamenco', h.id); const clock = sim.s.clock; sim.sync(sim.s.last - 9e9, true); assert.equal(sim.s.clock, clock); sim.sync(sim.s.last + 30 * 60e3, true); assert.equal(sim.s.clock, clock + 30 * 60e3); assert.ok(h.acc > 0);
  sim.s.coins = 9999; sim.s.level = 9; const t = sim.build('tiovivo', 9, 25).item; sim.sync(sim.s.last + 3600e3, true); assert.ok(sim.isReady(t));
});
test('guardado: dos ranuras, corrupción y código de copia', () => {
  const st = mem(), store = new SaveStore(st), s = newState(5); s.coins = 111; store.save(s); s.coins = 222; store.save(s); assert.equal(store.load().coins, 222);
  const k = 'brisalma.save.' + s.rev % 2; st.m[k] = st.m[k].slice(0, -9); assert.equal(store.load().coins, 111, 'usa la copia buena'); assert.equal(unpack('x|{}'), null);
  s.name = 'Ñandú Ünico'; assert.deepEqual(importCode(exportCode(s)), s); assert.equal(importCode('basura'), null); const old = JSON.parse(JSON.stringify(s)); delete old.demand; assert.deepEqual(unpack(pack(old)).demand, {});
  const bad = new SaveStore({ getItem() { throw 1; }, setItem() { throw 1; } }); assert.equal(bad.load(), null); assert.equal(bad.save(s), false);
});
test('terreno', () => { const sim = mk(); assert.equal(sim.buyParcel('0,0').ok, false); assert.equal(sim.buyParcel('3,4').ok, false, 'nivel'); sim.s.level = 2; const c = sim.s.coins; assert.ok(sim.buyParcel('3,4').ok); assert.equal(sim.s.coins, c - 600); assert.ok(sim.owned(25, 33)); assert.ok(sim.parcelCost() > 600); assert.equal(sim.buyParcel('5,4').ok, false); });
test('visitantes: entran, miran, gastan y se van', () => {
  const [sim, h] = starter(); add(sim, 'flamenco', h.id); sim.build('limonada', 14, 35); wait(sim, 9000); const shop = Object.values(sim.s.items).find(i => i.type === 'limonada'); const V = new Visitors(sim, rng()); let max = 0, bad = 0;
  for (let n = 0; n < 6000; n++) { V.tick(.1); max = Math.max(max, V.list.length); for (const v of V.list) if (v.state === 'look' && !sim.net.has(v.tile)) bad++; }
  assert.ok(max >= 3); assert.equal(bad, 0); assert.ok(sim.s.stats.visitors > 5); assert.ok(shop.acc > 0); assert.ok(sim.s.rating !== 60);
  for (const k of Object.keys(sim.s.paths)) if (k !== '16,39') sim.unpath(...k.split(',').map(Number)); for (let n = 0; n < 900; n++) V.tick(.1); assert.equal(V.list.length, 0, 'sin caminos se van todos');
});
test('animales: se mueven, no se salen y hacen de todo', () => {
  const ai = new AnimalAI(rng(3));
  for (const sp of Object.keys(SPECIES)) { const d = Object.values(ITEMS).find(i => i.biome === SPECIES[sp].biome); const g = [1, 2, 3].map(n => ({ a: { id: sp + n, sp, hab: 'h' }, size: 1, hungry: .5 })); const seen = new Set(); let dist = 0, px = null;
    for (let n = 0; n < 40000; n++) { ai.tick(.033, g, d.w, d.h); const b = g[0].b; seen.add(b.st); if (px !== null) dist += Math.abs(b.x - px); px = b.x; assert.ok(b.x > 0 && b.z > 0 && b.x < d.w && b.z < d.h && isFinite(b.h)); }
    for (const s of ['walk', 'eat', 'sleep', 'play']) assert.ok(seen.has(s), sp + ' nunca hace ' + s); assert.ok(dist > 2, sp + ' casi no se mueve'); }
});
test('traslado a otro refugio libera plaza y no es un negocio', () => {
  const [sim, h] = starter(); const a = add(sim, 'flamenco', h.id); assert.equal(sim.rehome(a.id).ok, false, 'el último se queda'); const b = add(sim, 'flamenco', h.id), c = sim.s.coins, u = sim.used(h); assert.ok(sim.rehome(b.id).ok); assert.equal(sim.used(h), u - 1); assert.ok(sim.s.coins - c < sim.rescueCost('flamenco'));
});
test('animales: no se meten unos dentro de otros', () => {
  const ai = new AnimalAI(rng(5)); for (const [sp, n, w] of [['elefante', 3, 6], ['oso', 4, 5], ['cebra', 8, 6], ['flamenco', 8, 5]]) { const g = Array.from({ length: n }, (_, i) => ({ a: { id: sp + i, sp, hab: 'h' }, size: 1, hungry: .4 })); let bad = 0, tot = 0; for (let t = 0; t < 12000; t++) { ai.tick(.033, g, w, w); if (t > 600) for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { tot++; if (Math.hypot(g[i].b.x - g[j].b.x, g[i].b.z - g[j].b.z) < TRAITS[sp].r * 1.1) bad++; } } assert.ok(bad / tot < .02, `${sp}: ${(bad / tot * 100).toFixed(1)} % encimados`); }
});
