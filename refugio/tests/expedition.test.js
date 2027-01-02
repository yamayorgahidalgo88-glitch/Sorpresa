import test from 'node:test'; import assert from 'node:assert/strict';
import { Sim } from '../src/systems/sim.js'; import { newState, migrate } from '../src/core/state.js'; import { Expedition, height } from '../src/systems/expedition.js'; import { ISLANDS, WILD, BAITS, TEAM } from '../src/data/islands.js'; import { SPECIES } from '../src/data/species.js'; import { WHO } from '../src/data/missions.js'; import { ride } from './pilot.js';
const rng = (s = 7) => () => ((s = Math.imul(s ^ s >>> 15, 2246822507) + 0x6D2B79F5 | 0) >>> 0) / 4294967296; const mk = (l = 10) => { const s = new Sim(newState(0)); s.s.level = l; return s; };
test('islas coherentes: todo en tierra firme y lejos del muelle', () => {
  for (const k in WILD) { assert.ok(SPECIES[k]); assert.ok(BAITS[WILD[k].like]); } for (const k in TEAM) assert.ok(WHO[k]);
  for (const k in ISLANDS) for (let n = 1; n < 12; n++) { const e = new Expedition(mk(), k, rng(n)), d = ISLANDS[k]; assert.ok(d.species.some(s => SPECIES[s].level <= d.level), k); assert.ok(e.h(e.car.x, e.car.z) > .2); assert.equal(e.animals.length, 5); for (const a of [...e.animals, ...e.crates, e.solar]) { assert.ok(height(d, a.x, a.z) > .3, k); assert.ok(Math.hypot(a.x - e.car.x, a.z - e.car.z) > 8); } for (const a of e.animals) assert.ok(a.trail.length >= 3); }
});
test('conducir gasta batería, el agua el doble, y sin batería no anda', () => {
  const s = mk(), e = new Expedition(s, 'juncalera', rng(2)); e.things = []; e.animals = []; e.solar.used = true; for (const c of e.crates) c.open = true; for (let i = 0; i < 50; i++) e.tick(.1, 0, -1); const a = 100 - s.s.exp.battery; assert.ok(a > 3 && a < 14, a); for (let i = 0; i < 20; i++) e.tick(.1); const b = s.s.exp.battery; e.tick(.1); assert.equal(s.s.exp.battery, b);
  s.s.exp.battery = .01; let flat = 0; e.on('flat', () => flat++); for (let i = 0; i < 40; i++) e.tick(.1, 0, -1); assert.equal(s.s.exp.battery, 0); assert.equal(flat, 1); assert.ok(Math.abs(e.car.v) < .05);
});
test('correr asusta, acercarse despacio no', () => {
  const run = m => { const e = new Expedition(mk(), 'juncalera', rng(4)); e.things = []; const a = e.animals[0]; e.animals = [a]; e.car.x = a.x; e.car.z = a.z + 15; a.st = 'idle'; a.t = 99; let f = 0; e.on('flee', () => f++); for (let i = 0; i < 1200 && !f && !e.near; i++) { const d = Math.hypot(a.x - e.car.x, a.z - e.car.z); e.tick(.05, 0, d < 4.5 ? 0 : -m); } return [f, !!e.near]; }; const flees = run(1)[0]; assert.deepEqual(run(.27), [0, true]); assert.equal(flees, 1);
});
test('confianza: el gesto acertado suma, el equivocado asusta, y el cebo se gasta una vez', () => {
  const s = mk(), e = new Expedition(s, 'juncalera', rng(5)), a = e.animals[0]; a.sp = 'capibara'; e.near = { a, d: 3 }; assert.ok(e.approach().ok); assert.equal(e.approach().ok, false); const p = e.pact; p.mood = 'curioso'; p.left = 9; const t = p.trust, n = s.s.exp.baits.brotes; e.gesture('ofrecer', 'brotes'); assert.equal(s.s.exp.baits.brotes, n - 1); assert.ok(p.trust > t + .25); assert.equal(e.gesture('hablar').ok, false, 'sin pausa');
  p.wait = 0; p.mood = 'nervioso'; const f = p.fear; e.gesture('hablar'); assert.ok(p.fear > f); p.wait = 0; p.mood = 'nervioso'; p.left = 9; const g = p.fear = .6; e.gesture('esperar'); assert.ok(p.fear < g); p.wait = 0; p.fear = .99; p.mood = 'nervioso'; assert.ok(e.gesture('ofrecer', 'fruta').fled); assert.equal(e.pact, null); assert.equal(a.st, 'run'); s.s.exp.baits.pescado = 0; e.near = { a: e.animals[1], d: 3 }; e.approach(); assert.equal(e.gesture('ofrecer', 'pescado').ok, false);
});
test('el animal ganado va a su hábitat o espera sitio', () => {
  const s = mk(); assert.equal(s.takeIn('capibara'), false); assert.deepEqual(s.s.exp.guests, ['capibara']); assert.equal(s.settle(0).ok, false); const h = s.build('hab_humedal', 17, 33).item; s.sync(s.s.last + 9000); const c = s.s.coins; assert.ok(s.settle(0).ok); assert.equal(s.s.coins, c); assert.equal(s.s.exp.guests.length, 0); assert.equal(s.s.deliveries[0].hab, h.id); assert.equal(s.takeIn('flamenco'), true);
});
test('el buggy se recarga solo, pero no de viaje; las partidas viejas siguen valiendo', () => {
  const s = mk(1); assert.equal(s.canGo('juncalera').ok, false); s.s.level = 2; assert.ok(s.canGo('juncalera').ok); s.s.exp.battery = 0; assert.equal(s.canGo('juncalera').ok, false); s.out = true; s.sync(s.s.last + 300e3); assert.equal(s.s.exp.battery, 0); s.out = false; s.sync(s.s.last + 600e3); assert.ok(s.s.exp.battery > 45 && s.s.exp.battery < 55); const p = s.s.pearls; assert.ok(s.charge().ok); assert.equal(s.s.pearls, p - 2);
  const old = newState(0); delete old.exp; const m = migrate(old); assert.equal(m.exp.battery, 100); assert.ok(new Sim(m).skill('nara') === 1);
});
test('un piloto prudente trae animales en todas las islas; uno bruto, muchos menos', () => {
  const sum = { ok: 0, bad: 0 }, line = []; for (const k in ISLANDS) { let g = 0, b = 0, t = 0, bat = 0; for (let n = 1; n <= 6; n++) { const s = mk(), r = ride(s, k, rng(n * 7)); g += r.won.length; t += r.e.t; bat += 100 - s.s.exp.battery; const q = mk(); b += ride(q, k, rng(n * 7), { rude: true }).won.length; } assert.ok(g >= 8, k + ' ' + g); sum.ok += g; sum.bad += b; line.push(`${k}: ${(g / 6).toFixed(1)} frente a ${(b / 6).toFixed(1)}, ${Math.round(t / 6)} s, batería ${Math.round(bat / 6)}`); } console.log(line.join(' | ')); assert.ok(sum.bad < sum.ok * .5, JSON.stringify(sum));
});
