// Reglas del juego, sin 3D ni pantalla. Cada acción devuelve {ok} o {ok:false, err} y solo cobra si se cumple todo.
import { ITEMS, PATH } from '../data/buildings.js';
import { SPECIES } from '../data/species.js';
import { MISSIONS } from '../data/missions.js';
import { ISLANDS, BAITS } from '../data/islands.js';
import { CROSSES, PITY, MIN_MOOD, REST, GENES, MAX_GENE, MUTATE, crossOf } from '../data/crosses.js';
import { Bus } from '../core/events.js';
import { newState } from '../core/state.js';

export const GRID = 40, PARCEL = 8, ENTRANCE = '16,39';
export const MAX_LEVEL = 3, MAX_OFFLINE = 3 * 24 * 3600e3, HUNGER_H = 8, FLIGHT = 7000, CHARGE = 20 * 60e3, MIN_BATTERY = 35;
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const no = err => ({ ok: false, err });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const xpFor = l => Math.round(70 * Math.pow(l, 1.75));

export class Sim extends Bus {
  constructor(state = newState(), rnd = Math.random) { super(); this.s = state; this.rnd = rnd; this.rebuild(); }

  /* ---------- consultas ---------- */
  def(i) { return ITEMS[i.type]; }
  size(type, r = 0) { const d = ITEMS[type]; return r % 2 ? [d.h, d.w] : [d.w, d.h]; }
  isReady(i) { return this.s.clock >= i.ready; }
  connected(i) { return this.links.has(i.id); }
  animalsIn(id) { return Object.values(this.s.animals).filter(a => a.hab === id); }
  capacity(i) { return 4 + i.lvl * 2; }
  used(i) {
    let n = 0;
    for (const a of this.animalsIn(i.id)) n += SPECIES[a.sp].space;
    for (const d of this.s.deliveries) if (d.hab === i.id) n += SPECIES[d.sp].space;
    return n;
  }
  hasClinic() { return Object.values(this.s.items).some(i => i.type === 'clinica' && this.isReady(i) && this.connected(i)); }
  gene(a, k) { return 1 + (a.gen?.[k] || 0) * GENES[k].by; }
  growth(a) { return clamp(a.grown / (SPECIES[a.sp].grow * 60e3), 0, 1); }
  hunger(a) { return clamp(a.hunger, 0, 1); }                     // 0 = lleno, 1 = muerto de hambre (nunca muere)
  charm(i) {                                                     // encanto de los adornos a 3 casillas o menos
    const [w, h] = this.size(i.type, i.r); let c = 0;
    for (const o of Object.values(this.s.items)) {
      const d = this.def(o); if (!d.charm) continue;
      const [ow, oh] = this.size(o.type, o.r);
      const dx = Math.max(0, i.x - (o.x + ow - 1), o.x - (i.x + w - 1)), dz = Math.max(0, i.z - (o.z + oh - 1), o.z - (i.z + h - 1));
      if (Math.max(dx, dz) <= 3) c += d.charm;
    }
    return c;
  }
  mood(a) {                                                      // 0..1
    const hab = this.s.items[a.hab]; if (!hab) return 0;
    const mates = this.animalsIn(a.hab).filter(o => o.sp === a.sp).length;
    return clamp(.35 + .35 * (1 - this.hunger(a)) + (mates > 1 ? .12 : 0) + Math.min(.13, this.charm(hab) * .008) + (this.hasClinic() ? .1 : 0), 0, 1);
  }
  isFamily(hab, sp) { const g = this.animalsIn(hab).filter(a => a.sp === sp && this.growth(a) >= 1); return g.some(a => a.sex === 'h') && g.some(a => a.sex === 'm'); }
  rate(i) {                                                      // monedas (o forraje) por minuto
    if (!this.isReady(i)) return 0;
    const d = this.def(i);
    if (d.makes) return d.rate * (1 + .5 * (i.lvl - 1));
    if (d.cat !== 'habitat' || !this.connected(i)) return 0;
    let r = 0;
    for (const a of this.animalsIn(i.id)) r += SPECIES[a.sp].income * (.35 + .65 * this.growth(a)) * this.mood(a) * (this.isFamily(i.id, a.sp) ? 1.25 : 1) * this.gene(a, 'brillo');
    return r * (1 + .15 * (i.lvl - 1));
  }
  cap(i) { const d = this.def(i); if (d.makes) return 60 * i.lvl; if (d.need) return d.price * 25 * i.lvl; return Math.max(60, this.rate(i) * 90 * (1 + .5 * (i.lvl - 1))); }
  popularity() {
    let p = 0; const kinds = new Set();
    for (const a of Object.values(this.s.animals)) { p += SPECIES[a.sp].appeal * (.5 + .5 * this.mood(a)) * this.gene(a, 'encanto'); kinds.add(a.sp); }
    let c = 0; for (const i of Object.values(this.s.items)) { c += this.def(i).charm || 0; if (this.def(i).need && this.connected(i) && this.isReady(i)) p += 5; }
    return Math.round((p + kinds.size * 6 + Math.min(c * .5, 20 + p * .6)) * (.5 + this.s.rating / 100));
  }
  targetVisitors() { return this.links.size && Object.values(this.s.items).some(i => this.def(i).cat === 'habitat' && this.connected(i) && this.animalsIn(i.id).length) ? clamp(Math.round(2 + Math.sqrt(this.popularity()) * 1.25), 2, 26) : 0; }
  biggestGroup() { const c = {}; let m = 0; for (const a of Object.values(this.s.animals)) m = Math.max(m, c[a.sp] = (c[a.sp] || 0) + 1); return m; }
  parcelCost() { const n = this.s.parcels.length - 4; return Math.round(600 * Math.pow(1.45, n) / 50) * 50; }
  parcelLevel() { return 2 + Math.floor((this.s.parcels.length - 4) * .8); }
  upgradeCost(i) { return Math.round(this.def(i).cost * (i.lvl === 1 ? 2 : 6) / 10) * 10; }
  sellPrice(i) { return Math.floor(this.def(i).cost * .5); }
  rushCost(ms) { return Math.max(1, Math.ceil(ms / 60e3)); }

  /* ---------- mapa ---------- */
  rebuild() {
    this.grid = new Map();
    for (const i of Object.values(this.s.items)) for (const t of this.tiles(i.type, i.x, i.z, i.r)) this.grid.set(t, i.id);
    this.relink();
  }
  tiles(type, x, z, r) { const [w, h] = this.size(type, r), o = []; for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) o.push((x + a) + ',' + (z + b)); return o; }
  relink() {
    // Red de caminos que llega al muelle, y qué edificios toca y por qué casilla.
    this.net = new Set(); const q = this.s.paths[ENTRANCE] ? [ENTRANCE] : []; q.forEach(t => this.net.add(t));
    while (q.length) { const [x, z] = q.pop().split(',').map(Number); for (const [a, b] of DIRS) { const k = (x + a) + ',' + (z + b); if (this.s.paths[k] && !this.net.has(k)) { this.net.add(k); q.push(k); } } }
    this.links = new Map();
    for (const t of this.net) { const [x, z] = t.split(',').map(Number); for (const [a, b] of DIRS) { const id = this.grid.get((x + a) + ',' + (z + b)); if (id) { if (!this.links.has(id)) this.links.set(id, []); this.links.get(id).push(t); } } }
  }
  owned(x, z) { return x >= 0 && z >= 0 && x < GRID && z < GRID && this.s.parcels.includes(Math.floor(x / PARCEL) + ',' + Math.floor(z / PARCEL)); }
  free(type, x, z, r, ignore) {
    return this.tiles(type, x, z, r).every(t => { const [a, b] = t.split(',').map(Number), o = this.grid.get(t); return this.owned(a, b) && !this.s.paths[t] && (!o || o === ignore); });
  }

  /* ---------- dinero y experiencia ---------- */
  gain(r, from) {
    for (const k of ['coins', 'pearls', 'feed']) if (r[k]) this.s[k] += r[k];
    if (r.xp) { this.s.xp += r.xp; while (this.s.xp >= xpFor(this.s.level)) { this.s.xp -= xpFor(this.s.level); this.s.level++; this.s.pearls += 2; this.s.coins += 50 * this.s.level; this.emit('level', this.s.level); } }
    this.emit('wallet', { ...r, from });
  }
  pay(c) { if (this.s.coins < c) return false; this.s.coins -= c; this.emit('wallet', { coins: -c }); return true; }
  payPearls(c) { if (this.s.pearls < c) return false; this.s.pearls -= c; this.emit('wallet', { pearls: -c }); return true; }

  /* ---------- construcción ---------- */
  // Cada hábitat repetido cuesta un 40 % más que el anterior.
  price(type) { const d = ITEMS[type]; if (d.cat !== 'habitat') return d.cost; const n = Object.values(this.s.items).concat(this.s.storage).filter(i => i.type === type).length; return Math.round(d.cost * Math.pow(1.4, n) / 10) * 10; }
  canBuy(type) {
    const d = ITEMS[type];
    if (this.s.level < d.level) return no('Se desbloquea en el nivel ' + d.level);
    if (d.max && Object.values(this.s.items).concat(this.s.storage).filter(i => i.type === type).length >= d.max) return no('Solo puede haber ' + d.max);
    if (this.s.coins < this.price(type)) return no('Te faltan ' + (this.price(type) - this.s.coins) + ' monedas');
    return { ok: true };
  }
  build(type, x, z, r = 0) {
    const c = this.canBuy(type); if (!c.ok) return c;
    if (!this.free(type, x, z, r)) return no('Aquí no cabe');
    const d = ITEMS[type]; this.pay(this.price(type));
    const i = { id: 'i' + this.s.nextId++, type, x, z, r, lvl: 1, acc: 0, ready: this.s.clock + d.build * 1000 };
    this.s.items[i.id] = i; this.s.stats.built++; this.rebuild();
    this.emit('item', { kind: 'add', item: i }); this.gain({ xp: d.xp }, i.id); this.check();
    return { ok: true, item: i };
  }
  move(id, x, z, r) {
    const i = this.s.items[id]; if (!this.free(i.type, x, z, r, id)) return no('Aquí no cabe');
    Object.assign(i, { x, z, r }); this.s.stats.moved++; this.rebuild(); this.emit('item', { kind: 'move', item: i }); this.check(); return { ok: true };
  }
  canRemove(id) {
    const i = this.s.items[id];
    if (this.used(i)) return no('Primero hay que trasladar a los animales');
    if (!this.isReady(i)) return no('Todavía está en obras');
    if (this.def(i).nest && this.s.nests.length) return no('Hay crías en camino');
    return { ok: true };
  }
  store(id) {
    const c = this.canRemove(id); if (!c.ok) return c; this.collect(id);
    const i = this.s.items[id]; delete this.s.items[id]; this.s.storage.push({ type: i.type, lvl: i.lvl }); this.rebuild(); this.emit('item', { kind: 'remove', item: i }); return { ok: true };
  }
  unstore(n, x, z, r) {
    const o = this.s.storage[n]; if (!o || !this.free(o.type, x, z, r)) return no('Aquí no cabe');
    this.s.storage.splice(n, 1); const i = { id: 'i' + this.s.nextId++, type: o.type, x, z, r, lvl: o.lvl, acc: 0, ready: this.s.clock };
    this.s.items[i.id] = i; this.rebuild(); this.emit('item', { kind: 'add', item: i }); this.check(); return { ok: true, item: i };
  }
  sell(id) {
    const c = this.canRemove(id); if (!c.ok) return c; this.collect(id);
    const i = this.s.items[id]; delete this.s.items[id]; this.rebuild(); this.emit('item', { kind: 'remove', item: i }); this.gain({ coins: this.sellPrice(i) }, id); return { ok: true };
  }
  upgrade(id) {
    const i = this.s.items[id], d = this.def(i);
    if (d.cat === 'decoracion' || d.clinic) return no('No se puede mejorar');
    if (!this.isReady(i)) return no('Todavía está en obras');
    if (i.lvl >= MAX_LEVEL) return no('Ya está al máximo');
    if (!this.pay(this.upgradeCost(i))) return no('Te faltan ' + (this.upgradeCost(i) - this.s.coins) + ' monedas');
    i.lvl++; this.s.stats.upgrades++; this.emit('item', { kind: 'upgrade', item: i }); this.gain({ xp: d.xp }, id); this.check(); return { ok: true };
  }
  rush(id) {
    const i = this.s.items[id]; if (this.isReady(i)) return no('Ya está terminado');
    const c = this.rushCost(i.ready - this.s.clock); if (!this.payPearls(c)) return no('Necesitas ' + c + ' perlas');
    i.ready = this.s.clock; this.emit('item', { kind: 'done', item: i }); this.check(); return { ok: true };
  }
  path(x, z) {
    const k = x + ',' + z; if (this.s.paths[k]) return no(''); if (!this.owned(x, z) || this.grid.has(k)) return no('Aquí no cabe');
    if (!this.pay(PATH.cost)) return no('No te quedan monedas');
    this.s.paths[k] = 1; this.s.stats.paths++; this.relink(); this.emit('paths'); this.check(); return { ok: true };
  }
  unpath(x, z) {
    const k = x + ',' + z; if (!this.s.paths[k]) return no(''); if (k === ENTRANCE) return no('La entrada del muelle no se puede quitar');
    delete this.s.paths[k]; this.s.coins += Math.floor(PATH.cost / 2); this.relink(); this.emit('paths'); this.emit('wallet', {}); return { ok: true };
  }
  buyParcel(k) {
    if (this.s.parcels.includes(k)) return no('Ya es tuya');
    const [x, z] = k.split(',').map(Number);
    if (x < 0 || z < 0 || x > 4 || z > 4) return no('Eso ya es mar');
    if (!DIRS.some(([a, b]) => this.s.parcels.includes((x + a) + ',' + (z + b)))) return no('Primero limpia una zona que esté al lado');
    if (this.s.level < this.parcelLevel()) return no('Necesitas el nivel ' + this.parcelLevel());
    if (!this.pay(this.parcelCost())) return no('Te faltan ' + (this.parcelCost() - this.s.coins) + ' monedas');
    this.s.parcels.push(k); this.s.stats.land++; this.emit('land', k); this.gain({ xp: 40 }); this.check(); return { ok: true };
  }

  /* ---------- animales ---------- */
  // Cada ejemplar más de una misma especie cuesta un 15 % más: compensa la variedad.
  rescueCost(sp) { const n = Object.values(this.s.animals).concat(this.s.deliveries).filter(a => a.sp === sp).length; return Math.round(SPECIES[sp].cost * Math.pow(1.15, n) / 5) * 5; }
  habitatFor(sp) { return Object.values(this.s.items).find(i => this.def(i).biome === SPECIES[sp].biome && this.isReady(i) && this.used(i) + SPECIES[sp].space <= this.capacity(i)); }
  rescue(sp, hab) {
    const d = SPECIES[sp]; if (d.legend) return no('Solo nace en el Nido del faro');
    if (this.s.level < d.level) return no('Se desbloquea en el nivel ' + d.level);
    const i = hab ? this.s.items[hab] : this.habitatFor(sp);
    if (!i) return no('No hay sitio: hace falta un hábitat de ' + d.biome + ' con plazas libres');
    if (this.def(i).biome !== d.biome) return no('Ese hábitat no es para esta especie');
    if (!this.isReady(i)) return no('El hábitat está en obras');
    if (this.used(i) + d.space > this.capacity(i)) return no('No quedan plazas en ese hábitat');
    const cost = this.rescueCost(sp);
    if (!this.pay(cost)) return no('Te faltan ' + (cost - this.s.coins) + ' monedas');
    const v = { id: 'd' + this.s.nextId++, sp, hab: i.id, at: this.s.clock + FLIGHT, landed: false };
    this.s.deliveries.push(v); this.emit('delivery', v); return { ok: true, delivery: v };
  }
  open(id) {
    const n = this.s.deliveries.findIndex(d => d.id === id), v = this.s.deliveries[n]; if (!v || !v.landed) return no('La caja aún viene volando');
    this.s.deliveries.splice(n, 1);
    const gen = {}; for (const k in GENES) if (this.rnd() < .25) gen[k] = 1;
    this.s.stats.rescued++; return this.admit(v.sp, v.hab, gen);
  }
  admit(sp, hab, gen) {
    const g = Object.values(this.s.animals).filter(a => a.sp === sp), f = g.filter(a => a.sex === 'h').length;
    const a = { id: 'a' + this.s.nextId++, sp, sex: f * 2 <= g.length ? 'h' : 'm', hab, grown: 0, hunger: .45, gen };   // alterna sexos: nadie se queda sin pareja por mala suerte
    this.s.animals[a.id] = a; const first = !this.s.seen[sp]; this.s.seen[sp] = 1;
    this.emit('animal', { kind: 'add', animal: a, first }); this.gain({ xp: Math.round(8 + SPECIES[sp].cost / 25), pearls: first ? SPECIES[sp].legend ? 5 : 1 : 0 }, hab); this.check();
    return { ok: true, animal: a, first };
  }

  /* ---------- cría ---------- */
  nestItem() { return Object.values(this.s.items).find(i => this.def(i).nest && this.isReady(i)); }
  nesting(a) { return this.s.nests.some(n => n.a === a.id || n.b === a.id); }
  canBreed(a) {
    if (this.growth(a) < 1) return no('Aún es una cría');
    if (this.nesting(a)) return no('Ya está esperando una cría');
    if ((a.rest || 0) > this.s.clock) return no('Está descansando');
    if (this.mood(a) < MIN_MOOD) return no('Necesita estar más a gusto: dale de comer'); return { ok: true };
  }
  chance(k) { return Math.min(1, CROSSES[k].chance + PITY * (this.s.tries[k] || 0)); }
  // Qué saldría de esta pareja, cuánto cuesta y cuánto tarda. No cambia nada.
  pair(ia, ib) {
    const a = this.s.animals[ia], b = this.s.animals[ib]; if (!a || !b || a === b) return no('Faltan los dos');
    if (a.sex === b.sex) return no('Hacen falta una hembra y un macho');
    for (const o of [a, b]) { const c = this.canBreed(o); if (!c.ok) return c; }
    const cross = a.sp === b.sp ? null : crossOf(a.sp, b.sp); if (a.sp !== b.sp && !cross) return no('Estas dos especies no se entienden');
    const d = SPECIES[a.sp], fast = (this.hasClinic() ? .85 : 1) * (1 - .04 * (this.skill('tomasin') - 1));
    return { ok: true, cross, chance: cross ? this.chance(cross) : 1, cost: cross ? CROSSES[cross].cost : Math.round(d.cost * .4 / 5) * 5, ms: Math.round((cross ? CROSSES[cross].min : 3 + d.grow) * 60e3 * fast) };
  }
  breed(ia, ib) {
    const i = this.nestItem(); if (!i) return no('Primero construye el Nido del faro');
    if (!this.connected(i)) return no('El nido necesita un camino hasta el muelle');
    if (this.s.nests.length >= i.lvl) return no(i.lvl < MAX_LEVEL ? 'No queda sitio. Mejora el nido para tener otro más' : 'No queda sitio en el nido');
    const p = this.pair(ia, ib); if (!p.ok) return p; if (!this.pay(p.cost)) return no('Te faltan ' + (p.cost - this.s.coins) + ' monedas');
    const a = this.s.animals[ia], b = this.s.animals[ib], gen = {}; let sp = a.sp;
    if (p.cross) { const hit = this.rnd() < p.chance; sp = hit ? p.cross : this.rnd() < .5 ? a.sp : b.sp; this.s.tries[p.cross] = hit ? 0 : (this.s.tries[p.cross] || 0) + 1; }
    for (const k in GENES) { const [x, y] = [a.gen?.[k] || 0, b.gen?.[k] || 0], v = this.rnd() < .6 ? Math.max(x, y) : Math.min(x, y); gen[k] = Math.min(MAX_GENE, v + (this.rnd() < MUTATE ? 1 : 0)); }
    const n = { id: 'n' + this.s.nextId++, a: ia, b: ib, pa: a.sp, pb: b.sp, sp, gen, from: this.s.clock, at: this.s.clock + p.ms, cross: p.cross };
    this.s.nests.push(n); this.emit('nest', { kind: 'start', n }); return { ok: true, n };
  }
  nestReady(n) { return this.s.clock >= n.at; }
  hurry(id) {
    const n = this.s.nests.find(n => n.id === id); if (!n || this.nestReady(n)) return no(''); const c = this.rushCost((n.at - this.s.clock) / 3);
    if (!this.payPearls(c)) return no('Necesitas ' + c + ' perlas'); n.at = this.s.clock; this.emit('nest', { kind: 'done', n }); return { ok: true };
  }
  hatch(id) {
    const n = this.s.nests.find(n => n.id === id); if (!n || !this.nestReady(n)) return no('Todavía no'); const i = this.habitatFor(n.sp);
    if (!i) return no('La cría necesita ' + SPECIES[n.sp].space + (SPECIES[n.sp].space > 1 ? ' plazas libres' : ' plaza libre') + ' en un hábitat de ' + SPECIES[n.sp].biome);
    this.s.nests.splice(this.s.nests.indexOf(n), 1); for (const k of [n.a, n.b]) if (this.s.animals[k]) this.s.animals[k].rest = this.s.clock + REST;
    this.s.stats.born++; if (SPECIES[n.sp].legend) this.s.stats.crossed++; this.learn('tomasin', 1);
    const r = this.admit(n.sp, i.id, n.gen); this.emit('nest', { kind: 'born', n }); return { ...r, n };
  }
  feedCost(hab) { return this.animalsIn(hab).filter(a => a.hunger > .15).reduce((n, a) => n + SPECIES[a.sp].space, 0); }
  feed(hab) {
    const c = this.feedCost(hab); if (!c) return no('Ya están todos llenos');
    if (this.s.feed < c) return no('Te falta forraje');
    this.s.feed -= c; let n = 0; for (const a of this.animalsIn(hab)) if (a.hunger > .15) { a.hunger = 0; n++; }
    this.s.stats.fed += n; this.emit('fed', hab); this.gain({ xp: n * 2 }, hab); this.check(); return { ok: true, n };
  }
  buyFeed() { if (!this.pay(60)) return no('No te quedan monedas'); this.gain({ feed: 20 }); return { ok: true }; }
  // Otro refugio lo acoge y paga parte del viaje. Libera plazas; nunca deja el zoo sin su último animal.
  rehomePay(a) { return Math.floor(SPECIES[a.sp].cost * .3); }
  rehome(id) {
    const a = this.s.animals[id]; if (!a) return no(''); if (Object.keys(this.s.animals).length < 2) return no('Es el único que tienes'); if (this.nesting(a)) return no('Está esperando una cría');
    const pay = this.rehomePay(a); delete this.s.animals[id]; this.emit('animal', { kind: 'remove', animal: a }); this.gain({ coins: pay }, a.hab); return { ok: true, pay };
  }
  transfer(id, hab) {
    const a = this.s.animals[id], i = this.s.items[hab]; if (!a || !i || a.hab === hab) return no('');
    if (this.def(i).biome !== SPECIES[a.sp].biome) return no('Ese hábitat no es para esta especie');
    if (!this.isReady(i) || this.used(i) + SPECIES[a.sp].space > this.capacity(i)) return no('No quedan plazas');
    a.hab = hab; this.emit('animal', { kind: 'move', animal: a }); return { ok: true };
  }

  /* ---------- expediciones ---------- */
  skill(who) { let l = 1, x = this.s.exp.team[who]; while (l < 8 && x >= 5 * l) { x -= 5 * l; l++; } return l; }            // cada nivel pide 5 más que el anterior
  skillPart(who) { let l = 1, x = this.s.exp.team[who]; while (l < 8 && x >= 5 * l) { x -= 5 * l; l++; } return l >= 8 ? 1 : x / (5 * l); }
  learn(who, n) { const a = this.skill(who); this.s.exp.team[who] += n; if (this.skill(who) > a) this.emit('skill', { who, lvl: a + 1 }); }
  canGo(key) {
    const d = ISLANDS[key]; if (this.s.level < d.level) return no('Se abre en el nivel ' + d.level);
    if (this.s.exp.battery < MIN_BATTERY) return no('El buggy se está cargando'); return { ok: true };
  }
  chargeLeft() { return Math.max(0, (MIN_BATTERY - this.s.exp.battery) / 100 * CHARGE); }
  chargeCost() { return Math.max(1, Math.ceil((100 - this.s.exp.battery) / 34)); }
  charge() { if (this.s.exp.battery >= 99) return no('Ya está cargado'); if (!this.payPearls(this.chargeCost())) return no('Te faltan perlas'); this.s.exp.battery = 100; return { ok: true }; }
  buyBait(k) { if (!this.pay(BAITS[k].cost)) return no('No te quedan monedas'); this.s.exp.baits[k]++; return { ok: true }; }
  // Animal que ha confiado en el equipo: va a su hábitat o espera en el muelle hasta que haya sitio.
  takeIn(sp) { this.s.exp.won++; const i = this.habitatFor(sp); if (i) this.ship(sp, i); else this.s.exp.guests.push(sp); this.check(); return !!i; }
  ship(sp, i) { const v = { id: 'd' + this.s.nextId++, sp, hab: i.id, at: this.s.clock + FLIGHT, landed: false }; this.s.deliveries.push(v); this.emit('delivery', v); return v; }
  settle(n) { const sp = this.s.exp.guests[n]; if (!sp) return no(''); const i = this.habitatFor(sp); if (!i) return no('Aún no hay sitio: hace falta un hábitat con plazas libres'); this.s.exp.guests.splice(n, 1); return { ok: true, delivery: this.ship(sp, i) }; }

  /* ---------- recolección, visitas y misiones ---------- */
  collect(id) {
    const i = this.s.items[id], n = Math.floor(i.acc); if (n < 1) return no('');
    i.acc -= n; const feed = this.def(i).makes === 'feed';
    if (!feed) this.s.stats.collected += n;
    this.gain(feed ? { feed: n } : { coins: n, xp: Math.min(12, Math.ceil(n / 25)) }, id); this.check(); return { ok: true, n, feed };
  }
  earn(id, n) { const i = this.s.items[id]; if (i) i.acc = Math.min(Math.max(i.acc, this.cap(i)), i.acc + n); }
  visitorLeft({ happy, wish, granted }) {
    const s = this.s; s.stats.visitors++; s.rating = clamp(s.rating * .96 + happy * 100 * .04, 5, 100);
    if (wish) { if (granted) { s.stats.wishes++; if (s.stats.wishes % 15 === 0) { this.gain({ pearls: 1 }); this.emit('gift'); } } else s.demand[wish] = (s.demand[wish] || 0) + 1; }
    this.gain({ xp: 1 }); this.check();
  }
  missions() { const { done } = this.s.missions; return MISSIONS.filter(m => !done.includes(m.id) && (m.after || []).every(a => done.includes(a))); }
  check() { for (const m of this.missions()) if (!this.s.missions.ready.includes(m.id)) { const [a, b] = m.progress(this); if (a >= b) { this.s.missions.ready.push(m.id); this.emit('mission', m); } } }
  claim(id) {
    const r = this.s.missions.ready; if (!r.includes(id)) return no('Aún no está cumplida');
    r.splice(r.indexOf(id), 1); this.s.missions.done.push(id); const m = MISSIONS.find(m => m.id === id);
    this.gain(m.reward); this.check(); this.emit('claimed', m); return { ok: true, m };
  }

  /* ---------- tiempo ---------- */
  // now = hora real. Devuelve los ms que han contado. Una hora atrasada cuenta como 0.
  sync(now = Date.now(), offline = false) {
    const real = clamp(now - this.s.last, 0, MAX_OFFLINE); this.s.last = now;
    if (offline && real > 60e3) { for (let left = real; left > 0;) { const d = Math.min(left, 5 * 60e3); this.advance(d, true); left -= d; } this.check(); }
    else this.advance(real, false);
    return real;
  }
  advance(ms, offline) {
    const s = this.s, prev = s.clock; s.clock += ms; const min = ms / 60e3;
    s.exp.battery = Math.min(100, s.exp.battery + (this.out ? 0 : ms / CHARGE * 100));          // out = buggy de viaje
    for (const d of s.deliveries) if (!d.landed && s.clock >= d.at) { d.landed = true; this.emit('landed', d); }
    for (const n of s.nests) if (n.at > prev && n.at <= s.clock) this.emit('nest', { kind: 'done', n });
    for (const i of Object.values(s.items)) {
      if (i.ready > prev && i.ready <= s.clock) { this.emit('item', { kind: 'done', item: i }); this.check(); }
      const r = this.rate(i); if (r) this.earn(i.id, r * min);
      if (offline && this.def(i).need && this.isReady(i) && this.connected(i)) this.earn(i.id, this.def(i).price * .12 * this.targetVisitors() / 4 * min);
    }
    const boost = this.hasClinic() ? 1.25 : 1;
    for (const a of Object.values(s.animals)) {
      a.hunger = Math.min(1, a.hunger + ms / (HUNGER_H * 3600e3) / this.gene(a, 'calma'));
      const full = SPECIES[a.sp].grow * 60e3;
      if (a.grown < full) { a.grown = Math.min(full, a.grown + ms * boost * (a.hunger > .9 ? .5 : 1)); if (a.grown >= full) { this.emit('animal', { kind: 'adult', animal: a }); this.check(); } }
    }
  }
}
