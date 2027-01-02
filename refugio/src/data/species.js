// Cada especie tiene su propio modelo y andares en render/animals.js. space = plazas que ocupa en el hábitat.
// legend = solo nace en el nido, no se rescata. income = monedas por minuto de un adulto contento; grow = minutos hasta ser adulto.
export const RARITY = { comun: 'Común', rara: 'Rara', excepcional: 'Excepcional', leyenda: 'De leyenda' };
export const SPECIES = {
  capibara: { name: 'Capibara', biome: 'humedal', level: 1, cost: 120, space: 1, income: 5, appeal: 5, grow: 4, rarity: 'comun', call: [180, 260, .18, 'sine'],
    info: 'El roedor más grande del mundo. Nada de maravilla, vive en grupo y comparte la charca con casi cualquiera.' },
  flamenco: { name: 'Flamenco', biome: 'humedal', level: 1, cost: 160, space: 1, income: 6.5, appeal: 6, grow: 5, rarity: 'comun', call: [520, 380, .16, 'sawtooth'],
    info: 'Nace gris. El rosa le llega con los años, por los crustáceos y las algas que come filtrando el agua.' },
  cebra: { name: 'Cebra', biome: 'sabana', level: 2, cost: 300, space: 1, income: 7.5, appeal: 8, grow: 8, rarity: 'comun', call: [420, 620, .22, 'square'],
    info: 'No hay dos cebras con las mismas rayas. Entre ellas se reconocen por el dibujo, la voz y el olor.' },
  tortuga: { name: 'Tortuga gigante', biome: 'humedal', level: 3, cost: 420, space: 1, income: 8.5, appeal: 9, grow: 15, rarity: 'rara', call: [110, 90, .35, 'sine'],
    info: 'Puede pasar del siglo de vida. Camina despacio, duerme mucho y es capaz de aguantar meses con muy poca comida.' },
  zorro: { name: 'Zorro rojo', biome: 'bosque', level: 3, cost: 500, space: 1, income: 9, appeal: 10, grow: 10, rarity: 'comun', call: [700, 460, .14, 'triangle'],
    info: 'Oye a un ratón moverse bajo la nieve. Usa la cola de timón cuando salta y de manta cuando duerme.' },
  jirafa: { name: 'Jirafa', biome: 'sabana', level: 5, cost: 1100, space: 2, income: 17, appeal: 18, grow: 20, rarity: 'rara', call: [140, 170, .4, 'sine'],
    info: 'Tiene siete vértebras en el cuello, las mismas que tú. Duerme a ratitos y casi siempre de pie.' },
  pinguino: { name: 'Pingüino', biome: 'hielo', level: 6, cost: 900, space: 1, income: 12, appeal: 15, grow: 12, rarity: 'rara', call: [330, 300, .25, 'sawtooth'],
    info: 'En tierra va a pasitos; bajo el agua vuela. Las parejas se turnan para cuidar del huevo.' },
  oso: { name: 'Oso pardo', biome: 'bosque', level: 7, cost: 1700, space: 2, income: 22, appeal: 24, grow: 30, rarity: 'rara', call: [95, 70, .5, 'sawtooth'],
    info: 'En otoño come casi sin parar para dormir todo el invierno. Su olfato es mucho mejor que el de un perro.' },
  elefante: { name: 'Elefante', biome: 'sabana', level: 9, cost: 3200, space: 3, income: 36, appeal: 40, grow: 45, rarity: 'excepcional', call: [300, 560, .6, 'sawtooth'],
    info: 'La trompa le sirve de nariz, mano, ducha y altavoz. La manada la dirige la hembra de más edad.' },
  plumabara: { name: 'Plumabara', legend: true, biome: 'humedal', level: 4, cost: 900, space: 1, income: 16, appeal: 22, grow: 15, rarity: 'leyenda', call: [240, 520, .3, 'triangle'],
    info: 'Abre el abanico cuando está contenta y cuando no. Los fareros decían que su cresta cambia de color antes de un temporal.' },
  cuellosol: { name: 'Cuellosol', legend: true, biome: 'sabana', level: 5, cost: 2400, space: 2, income: 32, appeal: 42, grow: 30, rarity: 'leyenda', call: [360, 720, .45, 'sawtooth'],
    info: 'Su crin se enciende con la última luz de la tarde. Las caravanas antiguas la seguían para no perderse de noche.' },
  musgon: { name: 'Musgón', legend: true, biome: 'bosque', level: 7, cost: 3000, space: 2, income: 38, appeal: 50, grow: 40, rarity: 'leyenda', call: [130, 210, .5, 'triangle'],
    info: 'Lleva el bosque a cuestas. En primavera le brotan las astas y allí donde se sacude la cola crece algo.' },
};
