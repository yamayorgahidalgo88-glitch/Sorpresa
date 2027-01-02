// Islas de expedición. Añadir una = añadir una entrada: relieve, vegetación, colores y quién vive en ella.
// trees: [modelo, cuántos]. Solo aparecen especies que el nivel del jugador ya permite.
export const ISLANDS = {
  juncalera: { name: 'Isla Juncalera', level: 2, r: 40, seed: 11, hills: .9, pond: .5, text: 'Marismas bajas donde cayeron las primeras jaulas.', land: ['#9dbb62', '#7f9f4e'], beach: '#e9d7a8', trees: [['roble', 70], ['palmera', 46], ['arbusto', 60]], tuft: ['#4b7530', '#a9c364'], species: ['capibara', 'flamenco', 'cebra', 'tortuga'] },
  tambor: { name: 'Llanos del Tambor', level: 4, r: 48, seed: 23, hills: 1.5, pond: .15, text: 'Hierba seca hasta donde alcanza la vista. Aquí te ven venir de lejos.', land: ['#d3b56e', '#bd9a58'], beach: '#ecd9a8', trees: [['acacia', 74], ['arbusto', 24]], tuft: ['#8a7032', '#e4cb80'], species: ['cebra', 'jirafa', 'elefante'] },
  ceniza: { name: 'Monte Ceniza', level: 5, r: 46, seed: 37, hills: 2.6, pond: .2, text: 'Bosque cerrado alrededor de un volcán dormido. Mucho árbol y poca vista.', land: ['#70884a', '#566f3c'], beach: '#b7a88c', trees: [['abeto', 150], ['roble', 40], ['arbusto', 40]], tuft: ['#3e5f2a', '#8ca555'], species: ['zorro', 'oso'] },
  banquisa: { name: 'Banquisa Clara', level: 6, r: 42, seed: 53, hills: 1.3, pond: .45, text: 'Hielo viejo y viento. El buggy resbala y la batería sufre.', land: ['#dfe9ee', '#c5d5dd'], beach: '#eef4f6', trees: [['hielo', 54], ['abeto', 16]], tuft: null, ice: true, species: ['pinguino', 'zorro'] },
};
export const BAITS = { brotes: { name: 'Brotes tiernos', cost: 15, icon: 'hoja' }, fruta: { name: 'Fruta madura', cost: 25, icon: 'fruta' }, pescado: { name: 'Pescado fresco', cost: 30, icon: 'pez' } };
// like = su comida preferida; shy = lo asustadizo que es; run = lo que corre huyendo
export const WILD = {
  capibara: { like: 'brotes', shy: .75, run: 3.2 }, flamenco: { like: 'pescado', shy: 1.1, run: 3 }, cebra: { like: 'brotes', shy: 1.25, run: 5.4 }, tortuga: { like: 'fruta', shy: .55, run: .7 },
  zorro: { like: 'fruta', shy: 1.35, run: 5 }, jirafa: { like: 'brotes', shy: 1, run: 4.6 }, pinguino: { like: 'pescado', shy: .9, run: 1.3 }, oso: { like: 'pescado', shy: .8, run: 4 }, elefante: { like: 'fruta', shy: .7, run: 2.6 },
};
export const TEAM = { nara: { skill: 'Rastreo', text: 'Ve las huellas desde más lejos' }, tomasin: { skill: 'Cuidado', text: 'Los animales se asustan menos y confían antes' }, bruna: { skill: 'Exploración', text: 'La batería dura más y encuentra mejores cajas' } };
