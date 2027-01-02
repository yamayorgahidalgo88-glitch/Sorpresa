// Forma del guardado. Todo lo que dura más que la sesión vive aquí y es JSON puro.
export const VERSION = 1;
export function newState(now = Date.now()) {
  const s = {
    v: VERSION, rev: 0, name: 'Refugio Brisalma',
    last: now, clock: 0,               // clock = reloj del juego (ms): nunca retrocede aunque cambie la hora del móvil
    coins: 1500, pearls: 20, feed: 40, xp: 0, level: 1, nextId: 1,
    parcels: ['1,3', '2,3', '1,4', '2,4'],
    items: {}, paths: {}, storage: [], animals: {}, deliveries: [],
    nests: [], tries: {},              // crías en camino e intentos de cada cruce
    free: {},                          // fauna suelta en cada isla: { isla: { pop: {especie: n}, vig, awake, gift } }
    seen: {}, demand: {}, rating: 60,
    missions: { done: [], ready: [] },
    stats: { collected: 0, visitors: 0, fed: 0, built: 0, rescued: 0, paths: 0, upgrades: 0, moved: 0, wishes: 0, land: 0, born: 0, crossed: 0, freed: 0, families: 0 },
    exp: { battery: 100, baits: { brotes: 4, fruta: 2, pescado: 2 }, team: { nara: 0, tomasin: 0, bruna: 0 }, trips: 0, won: 0, crates: 0, isles: {}, guests: [] },   // expediciones
    settings: { music: true, sfx: true, shadows: true }, intro: false,
  };
  for (let z = 34; z < 40; z++) s.paths['16,' + z] = 1;
  return s;
}
export function migrate(s) {
  const base = newState(s.last);
  for (const k in base) if (!(k in s)) s[k] = base[k];
  for (const k of ['stats', 'settings', 'missions', 'exp']) s[k] = { ...base[k], ...s[k] };
  s.v = VERSION;
  return s;
}
