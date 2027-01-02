// cat: habitat | servicio | decoracion | camino. build = segundos de obra. w/h en casillas.
export const BIOMES = { humedal: 'Humedal', sabana: 'Sabana', bosque: 'Bosque', hielo: 'Costa helada' };
export const ITEMS = {
  hab_humedal: { name: 'Hábitat de humedal', cat: 'habitat', biome: 'humedal', w: 5, h: 5, cost: 300, level: 1, build: 8, xp: 15, desc: 'Charca y juncos.' },
  hab_sabana: { name: 'Hábitat de sabana', cat: 'habitat', biome: 'sabana', w: 6, h: 6, cost: 500, level: 2, build: 20, xp: 25, desc: 'Hierba seca y acacias.' },
  hab_bosque: { name: 'Hábitat de bosque', cat: 'habitat', biome: 'bosque', w: 5, h: 5, cost: 850, level: 3, build: 60, xp: 35, desc: 'Abetos y troncos.' },
  hab_hielo: { name: 'Hábitat helado', cat: 'habitat', biome: 'hielo', w: 5, h: 5, cost: 2200, level: 6, build: 180, xp: 70, desc: 'Placas de hielo y agua fría.' },

  limonada: { name: 'Puesto de limonada', cat: 'servicio', need: 'sed', price: 9, w: 2, h: 2, cost: 250, level: 1, build: 6, xp: 12, desc: 'Quita la sed a los visitantes.' },
  empanadas: { name: 'Horno de empanadas', cat: 'servicio', need: 'hambre', price: 14, w: 2, h: 2, cost: 420, level: 2, build: 15, xp: 18, desc: 'Quita el hambre a los visitantes.' },
  almacen: { name: 'Granero', cat: 'servicio', makes: 'feed', rate: 1.2, w: 3, h: 3, cost: 600, level: 2, build: 30, xp: 22, desc: 'Produce forraje sin parar.' },
  recuerdos: { name: 'Tienda de recuerdos', cat: 'servicio', need: 'capricho', price: 24, w: 3, h: 2, cost: 900, level: 4, build: 60, xp: 35, desc: 'Los visitantes contentos se llevan algo.' },
  clinica: { name: 'Clínica veterinaria', cat: 'servicio', clinic: true, w: 3, h: 3, cost: 1400, level: 4, build: 120, xp: 50, max: 1, desc: 'Todas las crías crecen más rápido y los animales están más a gusto.' },
  nido: { name: 'Nido del faro', cat: 'servicio', nest: true, w: 3, h: 3, cost: 1200, level: 4, build: 90, xp: 50, max: 1, desc: 'Las parejas tienen crías que heredan sus dones. Cada nivel permite un nido más a la vez.' },
  tiovivo: { name: 'Tiovivo de caracolas', cat: 'servicio', need: 'capricho', price: 34, w: 4, h: 4, cost: 2400, level: 6, build: 240, xp: 80, desc: 'Atracción que gira de verdad.' },
  comedor: { name: 'Comedor del muelle', cat: 'servicio', need: 'hambre', price: 38, w: 4, h: 3, cost: 3000, level: 8, build: 300, xp: 95, desc: 'Comida completa para toda la familia.' },

  flores: { name: 'Parterre', cat: 'decoracion', charm: 2, w: 1, h: 1, cost: 30, level: 1, build: 0, xp: 1, desc: '' },
  arbusto: { name: 'Seto redondo', cat: 'decoracion', charm: 2, w: 1, h: 1, cost: 35, level: 1, build: 0, xp: 1, desc: '' },
  roble: { name: 'Roble', cat: 'decoracion', charm: 3, w: 1, h: 1, cost: 60, level: 1, build: 0, xp: 2, desc: '' },
  palmera: { name: 'Palmera', cat: 'decoracion', charm: 3, w: 1, h: 1, cost: 75, level: 2, build: 0, xp: 2, desc: '' },
  banco: { name: 'Banco', cat: 'decoracion', charm: 3, w: 1, h: 1, cost: 80, level: 2, build: 0, xp: 2, desc: '' },
  farola: { name: 'Farola de concha', cat: 'decoracion', charm: 4, w: 1, h: 1, cost: 110, level: 3, build: 0, xp: 3, desc: '' },
  abeto: { name: 'Abeto', cat: 'decoracion', charm: 4, w: 1, h: 1, cost: 120, level: 3, build: 0, xp: 3, desc: '' },
  fuente: { name: 'Fuente del pulpo', cat: 'decoracion', charm: 12, w: 2, h: 2, cost: 650, level: 4, build: 10, xp: 15, desc: '' },
  veleta: { name: 'Molino de viento', cat: 'decoracion', charm: 18, w: 2, h: 2, cost: 1300, level: 7, build: 20, xp: 30, desc: '' },
};
export const PATH = { name: 'Camino', cost: 5, level: 1 };
