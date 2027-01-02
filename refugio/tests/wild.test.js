import test from 'node:test'; import assert from 'node:assert/strict';
import { Sim } from '../src/systems/sim.js'; import { newState, migrate } from '../src/core/state.js'; import { ISLANDS } from '../src/data/islands.js'; import { GUARDIANS, GOAL, FULL, GIFT_EVERY } from '../src/data/guardians.js'; import { SPECIES } from '../src/data/species.js'; import { Expedition } from '../src/systems/expedition.js';
const H = 3600e3, seeded = (s = 5) => () => (s = s * 16807 % 2147483647) / 2147483647;
const mk = () => { const s = new Sim(newState(0), seeded()); s.s.level = 10; s.s.coins = 1e5; s.s.feed = 1e4; s.s.exp.isles = { juncalera: 1, tambor: 1, ceniza: 1, banquisa: 1 }; const i = s.build('hab_bosque', 17, 33).item; i.ready = 0; i.lvl = 3; return [s, i]; };
const add = (s, i, sp, sex, o = {}) => { const a = { id: 'a' + s.s.nextId++, sp, sex, hab: i.id, grown: 1e9, hunger: 0, gen: {}, ...o }; s.s.animals[a.id] = a; return a; };
test('soltar exige isla explorada, especie nativa y pareja adulta, contenta y junta', () => {
  const [s, i] = mk(); add(s, i, 'oso', 'h'); const f = add(s, i, 'zorro', 'h'); assert.equal(s.release('ceniza', 'zorro').ok, false); const m = add(s, i, 'zorro', 'm', { grown: 0 }); assert.equal(s.release('ceniza', 'zorro').ok, false); m.grown = 1e9; m.hunger = f.hunger = 1; assert.equal(s.release('ceniza', 'zorro').ok, false); m.hunger = f.hunger = 0;
  assert.equal(s.release('juncalera', 'zorro').err, 'No es su isla'); delete s.s.exp.isles.ceniza; assert.equal(s.release('ceniza', 'zorro').ok, false); s.s.exp.isles.ceniza = 1; m.hab = 'otro'; assert.equal(s.release('ceniza', 'zorro').ok, false); m.hab = i.id;
  s.s.nests.push({ a: m.id, b: 'x', at: 1e12 }); assert.equal(s.release('ceniza', 'zorro').ok, false); s.s.nests = []; assert.ok(s.release('ceniza', 'zorro').ok); assert.equal(s.pop('ceniza', 'zorro'), 2); assert.ok(!s.s.animals[f.id] && !s.s.animals[m.id]); assert.equal(s.s.stats.freed, 2);
});
test('el refugio nunca se queda vacío', () => { const [s, i] = mk(); add(s, i, 'zorro', 'h'); add(s, i, 'zorro', 'm'); assert.match(s.release('ceniza', 'zorro').err, /vacío/); });
test('con 2 no crían; con 4 crecen hasta llenar la isla y nunca más', () => {
  const [s] = mk(); s.s.free.ceniza = { pop: { zorro: 2, oso: 4 }, vig: 0, awake: false, gift: 0 }; s.advance(2 * H); assert.equal(s.pop('ceniza', 'zorro'), 2); assert.ok(s.pop('ceniza', 'oso') >= GOAL, '' + s.pop('ceniza', 'oso')); s.advance(40 * H); assert.equal(s.pop('ceniza', 'oso'), FULL);
});
test('crece igual de un tirón que a trocitos, y más con buenos dones', () => {
  const go = (n, vig = 0) => { const [s] = mk(); s.s.free.ceniza = { pop: { oso: 4 }, vig, awake: false, gift: 0 }; for (let k = 0; k < n; k++) s.advance(H / n); return s.s.free.ceniza.pop.oso; }; assert.ok(Math.abs(go(1) - go(720)) < .01); assert.ok(go(1, 5) > go(1) + .5);
});
test('el guardián despierta con la isla completa, bendice, sube de nivel y regala cada 8 horas', () => {
  const [s, i] = mk(); s.s.free.ceniza = { pop: { zorro: GOAL, oso: GOAL - 1 }, vig: 0, awake: false, gift: 0 }; assert.equal(s.wake('ceniza').ok, false); assert.equal(s.blessing('ceniza'), 0); const a = add(s, i, 'oso', 'h'), b = add(s, i, 'oso', 'm'), t0 = s.pair(a.id, b.id).ms;
  s.s.free.ceniza.pop.oso = GOAL; const p = s.s.pearls; assert.ok(s.wake('ceniza').ok); assert.ok(s.s.pearls >= p + 10); assert.equal(s.wake('ceniza').ok, false); assert.ok(Math.abs(s.pair(a.id, b.id).ms / t0 - .8) < .01); assert.ok(s.gift('ceniza').ok); assert.equal(s.gift('ceniza').ok, false); s.s.clock += GIFT_EVERY; assert.ok(s.gift('ceniza').ok);
  s.s.free.ceniza.pop = { zorro: 30, oso: 30 }; assert.equal(s.guardLvl('ceniza'), 3);
});
test('las cuatro bendiciones se notan', () => {
  const [s] = mk(), on = k => { s.s.free[k] = { pop: Object.fromEntries(ISLANDS[k].species.map(x => [x, GOAL])), vig: 0, awake: true, gift: 0 }; }; const al = s.build('almacen', 13, 34).item; al.ready = 0; const r0 = s.rate(al); on('tambor'); assert.ok(Math.abs(s.rate(al) / r0 - 1.2) < 1e-9); s.s.exp.battery = 0; const c0 = s.chargeLeft(); on('banquisa'); assert.ok(s.chargeLeft() < c0); s.advance(60e3); assert.ok(Math.abs(s.s.exp.battery - 6) < .01);
  const h = s.build('hab_humedal', 17, 28).item; h.ready = 0; for (let z = 28; z < 34; z++) s.path(16, z); s.relink(); add(s, h, 'capibara', 'h'); const g0 = s.rate(h); assert.ok(g0 > 0); on('juncalera'); assert.ok(Math.abs(s.rate(h) / g0 - 1.2) < .001);
});
test('cada isla tiene guardián con modelo, y una partida antigua carga sin perder nada', () => {
  for (const k in ISLANDS) assert.ok(GUARDIANS[k]?.model && GUARDIANS[k].does); for (const k in ISLANDS) for (const sp of ISLANDS[k].species) assert.ok(SPECIES[sp] && !SPECIES[sp].legend); const o = newState(0); delete o.free; delete o.stats.freed; o.coins = 77; const m = migrate(JSON.parse(JSON.stringify(o))); assert.deepEqual(m.free, {}); assert.equal(m.stats.freed, 0); assert.equal(m.coins, 77);
});
test('en la isla repoblada se ven los libres y el guardián, que entrega su regalo una vez', () => {
  const [s] = mk(); s.s.free.ceniza = { pop: { zorro: 20, oso: 20 }, vig: 0, awake: true, gift: 0 }; const e = new Expedition(s, 'ceniza', seeded(9)); assert.equal(e.free.length, 4); assert.ok(e.guard && e.animals.length === 6); let n = 0, got = 0; e.on('guardian', r => { n++; if (r.got) got++; }); const a = { x: e.guard.x, z: e.guard.z }; for (let i = 0; i < 1200; i++) e.tick(.05); assert.ok(Math.hypot(e.guard.x - a.x, e.guard.z - a.z) > .5, 'el guardián no pasea'); assert.ok(e.h(e.guard.x, e.guard.z) > 0);
  e.car.x = e.guard.x + 3; e.car.z = e.guard.z; for (let i = 0; i < 40; i++) e.tick(.05); assert.equal(n, 1); assert.equal(got, 1); assert.ok(Math.hypot(e.car.x - e.guard.x, e.car.z - e.guard.z) > 2.2);
});
