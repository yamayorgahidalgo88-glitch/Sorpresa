// Arranque: carga, une sistemas y lleva el bucle.
import { Sim } from './systems/sim.js'; import { Visitors } from './systems/visitors.js'; import { AnimalAI } from './systems/animalAI.js';
import { SaveStore, newState } from './core/save.js'; import { World, photographer } from './render/world.js'; import { makeAnimal, loadAnimals } from './render/animals.js'; import { makeItem, loadBuildings } from './render/props.js'; import { loadPeople, onePerson } from './render/people.js';
import { loadBuggy, makeBuggy, islandModel } from './render/wild.js'; import { ISLANDS } from './data/islands.js'; import { GUARDIANS } from './data/guardians.js';
import { Sound } from './audio/audio.js'; import { UI } from './ui/ui.js'; import { ITEMS } from './data/buildings.js'; import { SPECIES } from './data/species.js';
const load = document.getElementById('load'), msg = t => { document.getElementById('loadmsg').textContent = t; };
const rest = () => new Promise(r => setTimeout(r));
async function pictures() {
  await Promise.all([loadBuggy(), loadPeople(), loadBuildings(), loadAnimals([...Object.keys(SPECIES), ...Object.values(GUARDIANS).map(g => g.model)], k => msg(`Despertando a los animales… ${Math.round(k * 100)} %`))]);
  const P = {}, ph = photographer(); let n = 0; const all = Object.keys(SPECIES).length + Object.keys(ITEMS).length;
  for (const k in SPECIES) { const a = makeAnimal(k); P['sp_' + k] = ph.shoot(a.root, { yaw: .75, pitch: .22 }); if (++n % 3 === 0) await rest(); }
  for (const k in GUARDIANS) { P['gd_' + k] = ph.shoot(makeAnimal(GUARDIANS[k].model).root, { yaw: .75, pitch: .2, zoom: 1.1 }); await rest(); }
  for (const k in ITEMS) { P[k] = ph.shoot(makeItem(k, ITEMS[k]), { pitch: .55 }); if (++n % 4 === 0) { msg(`Ordenando el taller… ${Math.round(n / all * 100)} %`); await rest(); } }
  for (const k in ISLANDS) { P['isla_' + k] = ph.shoot(islandModel(k), { pitch: .62, zoom: 1.25 }); await rest(); } P.buggy = ph.shoot(makeBuggy().root, { yaw: .7, pitch: .3, zoom: 1.15 });
  for (const k of ['nara', 'tomasin', 'bruna', 'ortiga']) P['who_' + k] = ph.shoot(onePerson(k).root, { yaw: .32, pitch: .04, zoom: 3.1, y: .86 }); ph.done(); return P;
}
async function main() {
  let store; try { store = new SaveStore(window.localStorage); } catch { store = new SaveStore({ getItem() { return null; }, setItem() { throw 0; }, removeItem() {} }); }
  const sim = new Sim(store.load() || newState()), before = { coins: 0, feed: 0 }; const tally = o => { for (const i of Object.values(sim.s.items)) o[ITEMS[i.type].makes ? 'feed' : 'coins'] += i.acc; return o; }; tally(before); const gone = sim.sync(Date.now(), true), after = tally({ coins: 0, feed: 0 });
  const pics = await pictures(), visitors = new Visitors(sim), ai = new AnimalAI(), snd = new Sound(sim.s.settings), world = new World(document.getElementById('c'), sim, visitors, ai);
  let dead = false, timer = 0; const write = () => { clearTimeout(timer); timer = 0; if (!dead && !store.save(sim.s) && !store.told) { store.told = true; ui.toast('Este navegador no deja guardar. Usa el código de copia en Ajustes', true); } };
  const ui = new UI(sim, world, snd, pics, { save: () => { timer ||= setTimeout(write, 700); }, replace: s => { dead = true; store.wipe(); if (s) { store.save(s); } location.reload(); } });
  world.suggestNear = e => { for (let r = 1; r < 5; r++) for (const [a, b] of [[r, 0], [0, r], [-r, 0], [0, -r], [r, r], [-r, -r]]) if (sim.free(e.type, e.x + a, e.z + b, e.r)) return [e.x + a, e.z + b]; return [e.x, e.z]; };
  // Otra pestaña con la misma partida: esta se para para no pisar el guardado.
  addEventListener('storage', e => { if (e.key?.startsWith('brisalma.save') && e.newValue && !dead) { dead = true; ui.popup('<h2>Partida abierta en otra ventana</h2><p>Para no mezclar los guardados, sigue allí o recarga aquí.</p><button class="btn" data-ok>Recargar</button>').then(() => location.reload()); } });
  const wake = () => snd.unlock(); addEventListener('pointerdown', wake); addEventListener('keydown', wake);
  const hide = () => { if (document.hidden) { sim.sync(); write(); snd.pause(true); } else { world.synced = performance.now(); sim.sync(Date.now(), true); snd.pause(false); ui.refresh(); } }; document.addEventListener('visibilitychange', hide); addEventListener('pagehide', () => { sim.sync(); write(); });
  setInterval(write, 10000); world.synced = performance.now(); let last = performance.now(), acc = 0, slow = 0;
  const loop = now => {
    requestAnimationFrame(loop); if (dead) return; const dt = Math.min(.1, (now - last) / 1000); last = now; acc += dt;
    if (acc > .5) { acc = 0; sim.sync(); world.synced = performance.now(); if (++slow % 2 === 0) { sim.check(); ui.refresh(); } if (Math.random() < .03) { const a = Object.values(sim.s.animals); if (a.length && world.view.d < 20) snd.call(a[Math.floor(Math.random() * a.length)].sp); } }
    if (ui.tripping) ui.tripping.tick(dt); else visitors.tick(dt); world.frame(dt);
  }; requestAnimationFrame(loop); await rest(); load.classList.add('off'); window.brisalma = { sim, world, ui, visitors, ai, store, write };
  if (!sim.s.intro) {
    world.view = { x: 20, z: 15, d: 16, yaw: .9, pitch: .5 }; world.goal = { x: 20, z: 13, d: 24, yaw: .7, pitch: .5 };
    await ui.talk([
      ['nara', 'Así que tú eres quien responde a los anuncios de faros abandonados. Soy Nara. Yo cuido la luz; tú vas a cuidar de todo lo demás.'],
      ['nara', 'Anoche el carguero aéreo de la Naviera Cardo se partió en plena tormenta. Llevaba animales sacados de sus casas para una colección privada.', () => world.focus(8, 22, 34)],
      ['ortiga', 'MI colección privada, querida. Cada jaula que ha caído en estas islas tiene mi nombre grabado. No toquen nada.', () => world.focus(-3, 20, 20)],
      ['nara', 'Era Madame Ortiga por la radio. Ya la he apagado. Las jaulas se abrieron al caer y hay animales perdidos por todo el archipiélago.'],
      ['tomasin', '¡Y el globo correo está listo! Yo los curo, el globo los trae… solo nos falta un sitio donde vivan. Empezamos por un humedal, ¿vale?', () => { world.goal = { x: -3.5, z: 12, d: 23, yaw: .62, pitch: .86 }; }],
    ]); sim.s.intro = true; write();
  } else if (gone > 120e3) ui.push(() => ui.away(gone, { coins: Math.max(0, after.coins - before.coins), feed: Math.max(0, after.feed - before.feed) }));
}
main().catch(e => { console.error(e); load.classList.remove('off'); msg('No se ha podido abrir el juego. Hace falta un navegador con WebGL 2.'); });
