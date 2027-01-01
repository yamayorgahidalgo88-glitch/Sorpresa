// Datos del juego: coches, piezas de personalización, pilotos, mundos e historia
export const CARROS = [
  { id: 'colmillo', n: 'Colmillo', precio: 0, d: 'Músculo puro con dientes.', st: [3, 4, 3, 3] },
  { id: 'centella', n: 'Centella', precio: 0, d: 'Bajito, fino y nervioso.', st: [4, 3, 4, 2] },
  { id: 'saltamontes', n: 'Saltamontes', precio: 150, d: 'Bota más que corre.', st: [2, 5, 5, 3] },
  { id: 'mamut', n: 'Mamut', precio: 250, d: 'Ruedas enormes, cero miedo.', st: [3, 3, 2, 5] },
  { id: 'trueno', n: 'Abuelo Trueno', precio: 400, d: 'Clásico con motor al aire.', st: [4, 5, 2, 4] },
  { id: 'aleta', n: 'Aleta', precio: 600, d: 'Medio cohete, medio pez.', st: [5, 3, 4, 4] },
  { id: 'yunque', n: 'El Yunque', precio: -1, d: 'El coche del Barón. Derrótalo en la Fortaleza.', st: [5, 4, 3, 5] },
];
export const COLORES = ['#e8202a', '#ff6a13', '#ffc400', '#7bd61c', '#00a86b', '#14c8e0', '#1457ff', '#6a2be0', '#f02c9a', '#ffffff', '#8d97a6', '#15171c'];
export const ACABADOS = [['brillo', 'Brillante'], ['metal', 'Metalizado'], ['mate', 'Mate'], ['oro', 'Oro puro']];
export const DIBUJOS = [['nada', 'Liso', 0], ['franjas', 'Franjas', 0], ['llamas', 'Llamas', 0], ['rayo', 'Rayo', 60], ['cuadros', 'Cuadros', 60], ['garras', 'Garras', 90], ['manchas', 'Manchas', 90]];
export const RUEDAS = [['estrella', 'Estrella', 0], ['radios', 'Diez radios', 0], ['turbina', 'Turbina', 70], ['engranaje', 'Engranaje', 90], ['tacos', 'Tacos', 110], ['plasma', 'Plasma', 180]];
export const ALERONES = [['nada', 'Ninguno', 0], ['bajo', 'Bajo', 0], ['alto', 'Alto', 60], ['doble', 'Doble', 120], ['aletas', 'Aletas', 150]];
export const PELOS = [['corto', 'Corto'], ['punta', 'De punta'], ['cresta', 'Cresta'], ['rizos', 'Rizos'], ['afro', 'Afro'], ['coleta', 'Coleta'], ['largo', 'Largo'], ['monos', 'Moños'], ['rapado', 'Rapado']];
export const TRAJES = [['mono', 'Mono de carreras'], ['cazadora', 'Cazadora'], ['taller', 'Peto de taller'], ['neon', 'Traje neón']];
export const COMPLEMENTOS = [['nada', 'Nada'], ['gafas', 'Gafas de piloto'], ['gorra', 'Gorra'], ['cascos', 'Auriculares'], ['casco', 'Casco'], ['panuelo', 'Cinta']];
export const PIELES = ['#ffe0c7', '#f5c49c', '#dfa070', '#b87748', '#8a5230', '#5c3520'];
export const COLPELO = ['#1c1512', '#5a3217', '#b5651d', '#f4c542', '#d63a1e', '#f2f2f2', '#14b8d4', '#ff4fa8', '#7a3be0', '#6ccf2f'];

const P = (id, n, d, o) => ({ id, n, d, ...o });
export const PILOTOS = [
  P('leo', 'Leo', 'Nunca frena. Ni para merendar.', { piel: 1, pelo: 'punta', cpelo: '#b5651d', traje: 'mono', c1: '#e8202a', c2: '#ffffff', comp: 'gafas' }),
  P('kira', 'Kira', 'Derrapa con los ojos cerrados.', { piel: 3, pelo: 'coleta', cpelo: '#1c1512', traje: 'cazadora', c1: '#6a2be0', c2: '#ffc400', comp: 'nada' }),
  P('bruno', 'Bruno', 'Lo arregla todo con cinta.', { piel: 4, pelo: 'afro', cpelo: '#1c1512', traje: 'taller', c1: '#1457ff', c2: '#ff6a13', comp: 'nada' }),
  P('nube', 'Nube', 'Calcula cada salto al milímetro.', { piel: 0, pelo: 'monos', cpelo: '#14b8d4', traje: 'neon', c1: '#15171c', c2: '#14c8e0', comp: 'cascos' }),
  P('rita', 'Rita', 'Grita más que su motor.', { piel: 2, pelo: 'cresta', cpelo: '#ff4fa8', traje: 'cazadora', c1: '#15171c', c2: '#f02c9a', comp: 'nada' }),
  P('teo', 'Teo', 'Tranquilo hasta el semáforo verde.', { piel: 5, pelo: 'rizos', cpelo: '#5a3217', traje: 'mono', c1: '#00a86b', c2: '#ffc400', comp: 'panuelo' }),
];
export const BUJIA = { id: 'bujia', n: 'Jefa Bujía', piel: 2, pelo: 'monos', cpelo: '#f2f2f2', traje: 'taller', c1: '#ff6a13', c2: '#1457ff', comp: 'gafas' };
export const BARON = { id: 'baron', n: 'Barón Óxido', villano: 1, piel: 0, pelo: 'rapado', cpelo: '#3a2418', traje: 'baron', c1: '#5b2a78', c2: '#c8622a', comp: 'nada' };

export const coche = (id, o = {}) => ({ id, c1: '#e8202a', c2: '#ffc400', acabado: 'brillo', dibujo: 'llamas', rueda: 'estrella', crueda: '#ffc400', aleron: 'bajo', llama: '#14c8e0', ...o });
export const COCHE_BARON = coche('yunque', { c1: '#7a3a1c', c2: '#2a1a14', dibujo: 'manchas', acabado: 'mate', rueda: 'engranaje', crueda: '#c8622a', aleron: 'nada', llama: '#7bd61c' });
export const RIVALES = [
  coche('centella', { c1: '#1457ff', c2: '#ffffff', dibujo: 'rayo', crueda: '#ffffff', aleron: 'alto' }),
  coche('colmillo', { c1: '#6a2be0', c2: '#ffc400', dibujo: 'franjas', crueda: '#ffc400' }),
  coche('mamut', { c1: '#00a86b', c2: '#ffc400', dibujo: 'llamas', rueda: 'tacos', crueda: '#ffc400' }),
  coche('saltamontes', { c1: '#14c8e0', c2: '#15171c', dibujo: 'nada', rueda: 'tacos', crueda: '#f02c9a' }),
  coche('trueno', { c1: '#f02c9a', c2: '#15171c', dibujo: 'llamas', rueda: 'radios', crueda: '#ffffff' }),
  coche('aleta', { c1: '#ffc400', c2: '#e8202a', dibujo: 'garras', rueda: 'turbina', crueda: '#e8202a' }),
];

// Cada carrera: nombre, código de pista, vueltas
export const MUNDOS = [
  {
    id: 'ciudad', n: 'Ciudad Canica', bestia: 'pulpo', nb: 'Megapulpo', pide: 0, c: ['#2f7bff', '#9fe0ff'],
    pistas: [['Calle Rebote', 'tdrcdt', 4], ['El Gran Rizo', 'tokrsdb', 3], ['Duelo en el Puerto', 'rtdgrdcrt', 3]],
    intro: [['bujia', '¡Por fin llegas! El Barón Óxido ha robado los Volantes Dorados del Gran Garaje.'], ['baron', '¡Muajajá! Sin volantes dorados no hay carreras. ¡Solo óxido, óxido y más óxido!'], ['yo', 'Pues los voy a recuperar. Uno por uno.'], ['bujia', 'En cada carrera hay tres: uno por subir al podio, otro por ganar y otro flotando en la pista. ¡Arranca!']],
    jefe: [['baron', 'Así que tú eres quien va por ahí quitándome volantes...'], ['baron', '¡Saluda a mi Megapulpo! Le encanta aplastar juguetes.'], ['yo', 'Cuando veas el círculo rojo, apártate. Entendido.']],
    fin: [['baron', '¡Bah! Esos volantes eran los feos. ¡Me voy al desierto!'], ['bujia', '¡A por él!']],
  },
  {
    id: 'desierto', n: 'Cañón Cactus', bestia: 'cobra', nb: 'Cobra Muelle', pide: 4, c: ['#ff8a1f', '#ffe3a1'],
    pistas: [['Salto del Coyote', 'rgdrjctk', 3], ['Tirabuzón Seco', 'txdrsrdob', 3], ['La Cobra Muelle', 'tgdsrdbrot', 3]],
    intro: [['bujia', 'El Cañón Cactus está lleno de saltos. Si vas lento, no llegas al otro lado.'], ['yo', 'En el aire puedo hacer piruetas para llenar el turbo, ¿no?'], ['bujia', 'Exacto: el botón de derrape, en el aire, hace el truco.']],
    jefe: [['baron', '¿Calor? Espera a conocer a mi Cobra Muelle.'], ['yo', '¿La has hecho con muelles de colchón?'], ['baron', '¡Duermo fatal desde entonces!']],
    fin: [['baron', '¡Mi cobra! ¡Mi colchón! ¡Me las pagarás en el volcán!']],
  },
  {
    id: 'volcan', n: 'Volcán Chispa', bestia: 'dragon', nb: 'Dragón Caldera', pide: 10, c: ['#b5179e', '#ff7a3d'],
    pistas: [['Río de Lava', 'tdgrdsec', 3], ['Caracol de Fuego', 'tqkrbobrt', 3], ['El Dragón Caldera', 'toxdrsgdrb', 3]],
    intro: [['bujia', 'Aquí el suelo quema. No te salgas... ah, no, si la pista tiene bordes. ¡Dale!'], ['baron', 'Este volcán calienta mi fábrica de óxido. ¡Largo!']],
    jefe: [['baron', 'El Dragón Caldera lleva tres días sin cenar coches.'], ['yo', 'Pues hoy tampoco cena.']],
    fin: [['baron', '¡Imposible! Nadie me gana tres veces... ¡Te espero en mi Fortaleza!'], ['bujia', 'Es la última parada. El Gran Garaje entero va contigo.']],
  },
  {
    id: 'fortaleza', n: 'Fortaleza Óxido', bestia: 'garra', nb: 'Garra Titán', pide: 17, c: ['#3d2c8d', '#36e27b'],
    pistas: [['Chatarrería Nocturna', 'txdeosdbn', 3], ['Doble Infinito', 'toordtgdrc', 3], ['El Gran Óxido', 'tgodxsrdqrbt', 3]],
    intro: [['baron', 'Bienvenido a mi casa. Límpiate las ruedas antes de perder.'], ['yo', 'Vengo a por todos los volantes que faltan.']],
    jefe: [['baron', '¡Se acabaron los juegos! ¡Garra Titán, hazlo chatarra!'], ['bujia', 'Usa el escudo cuando pases por debajo. ¡Confiamos en ti!']],
    fin: [['baron', 'He perdido... Y lo peor es que... me lo he pasado bien.'], ['bujia', '¡Los Volantes Dorados vuelven al Gran Garaje! Y mira: ha dejado las llaves del Yunque.'], ['yo', '¿Otra carrera, Barón?']],
  },
];
