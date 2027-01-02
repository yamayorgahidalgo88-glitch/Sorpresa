// Repoblación: cada isla tiene un guardián que duerme hasta que su fauna vuelve. Añadir uno = añadir una entrada.
// gift: bendición permanente; su fuerza crece con la población (GIFTS) y se aplica en sim.blessing(isla).
export const ROOT = 4, GOAL = 12, FULL = 30, DOUBLE = 35 * 60e3, GIFT_EVERY = 8 * 3600e3;   // arraigan a partir de 4; con 12 de cada una despierta el guardián; caben 30
export const GIFTS = [.2, .3, .4], STEPS = [GOAL, 20, 28];
export const GUARDIANS = {
  juncalera: { model: 'hipomora', name: 'Hipomora', call: [90, 62, .5, 'sawtooth'], info: 'Lleva una charca entera a cuestas. Donde pisa, brota agua, y donde duerme crecen los nenúfares.', does: 'Los hábitats de humedal ganan' },
  tambor: { model: 'rinobab', name: 'Rinobab', call: [110, 74, .45, 'sawtooth'], info: 'El baobab de su lomo ya daba sombra antes de que hubiera mapas. Cuando anda, el llano suena como un tambor.', does: 'El almacén produce' },
  ceniza: { model: 'ciervobrasa', name: 'Ciervobrasa', call: [330, 220, .5, 'triangle'], info: 'Sus astas guardan el último calor del volcán. No quema: solo enciende lo que estaba a punto de apagarse.', does: 'Las crías del nido llegan' },
  banquisa: { model: 'mamutclara', name: 'Mamutclara', call: [140, 96, .6, 'sawtooth'], info: 'Recuerda todos los caminos del hielo. Los pingüinos andan detrás de ella porque nunca se pierde.', does: 'El buggy se carga' },
};
export const HOW = { juncalera: '% más', tambor: '% más', ceniza: '% antes', banquisa: '% más deprisa' };
