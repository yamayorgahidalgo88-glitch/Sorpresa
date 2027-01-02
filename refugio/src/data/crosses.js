// Cría en el Nido del faro. Cada cruce da una criatura de leyenda con modelo propio.
// chance = probabilidad del primer intento; cada intento fallido suma PITY hasta conseguirla. min = minutos de nido.
export const CROSSES = {
  plumabara: { pair: ['capibara', 'flamenco'], chance: .45, min: 20, cost: 450 },
  cuellosol: { pair: ['cebra', 'jirafa'], chance: .4, min: 45, cost: 1300 },
  musgon: { pair: ['zorro', 'oso'], chance: .35, min: 60, cost: 1700 },
};
export const PITY = .2, MIN_MOOD = .55, REST = 10 * 60e3, MAX_GENE = 3, MUTATE = .2;
// Dones que se heredan, de 0 a 3. Cada punto mejora una cosa distinta.
export const GENES = {
  brillo: { name: 'Brillo', text: 'gana un 8 % más de monedas', by: .08 },
  calma: { name: 'Calma', text: 'tarda un 12 % más en tener hambre', by: .12 },
  encanto: { name: 'Encanto', text: 'atrae un 10 % más a las visitas', by: .1 },
};
export const crossOf = (a, b) => Object.keys(CROSSES).find(k => CROSSES[k].pair.includes(a) && CROSSES[k].pair.includes(b) && a !== b);
