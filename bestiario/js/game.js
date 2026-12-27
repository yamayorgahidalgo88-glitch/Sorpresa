import { createCharacter, createProp, createFx, createOrb, createBat, createPortal, setupScene, mountCoin, mountBlister, mountLab, suelta3D, podaModelos, THREE } from './models.js?v=20261230l';
import { DIA } from './diamante.js?v=20261230l';
import { FICHA, areaSvg, FICON, FLEGEND } from './fichas.js?v=20261230l';
import { SH_FRAMES, SH_DRAWS, SH_COLORS, cleanSh, shieldSvg } from './escudos.js?v=20261230l';
import { abrirSobre, cerrarSobre, precargarSobre } from './sobre.js?v=20261230l';

/* =========================================================
   DATOS
   ========================================================= */
// Estadísticas y habilidades PROVISIONALES: las definirá el diseñador.
const CHARS = {
  bushi: { name: 'Bushi', cost: 3, role: 'Luchador', color: '#2fbf86', hp: 700, atk: 75, range: 1, as: 1.0, ms: 0.6, abil: 'super', charge: 5,
    atkName: 'Tajo', atkDesc: 'golpea con su espada al enemigo de la casilla de al lado. Daño medio.',
    abilName: 'Giro de jade', desc: 'Súper (se carga con 5 básicos): gira con su espada y golpea a todos los rivales en un círculo de 1 casilla de radio. Daño medio-alto.',
    lv: ['Desbloquea el súper: Giro de jade.', 'El Giro de jade también cura un 15% de la vida a los aliados que estén en su radio.', 'Al empezar cada ronda lanza un corte de 3 casillas de ancho que avanza 2 casillas. Hace 60 de daño.'],
    all: ['pose', 'front', 'q', 'bq', 'back', 'top', 'bottom'] },
  bolab: { name: 'Bolab', cost: 2, role: 'Tanque', color: '#f08a2c', hp: 850, atk: 40, range: 1, as: 1.1, ms: 0.92, abil: 'clash', melee: true,
    atkName: 'Cabezazo', atkDesc: 'golpea con la cabeza al enemigo de la casilla de al lado. Daño bajo-medio.',
    abilName: 'Placaje', desc: 'No tiene súper. Al empezar cada ronda embiste 3 casillas hacia delante y vuelve, arrastrando a los rivales que golpea hasta el final del placaje.',
    lv: ['Placaje: al empezar la ronda embiste 3 casillas en vertical, ida y vuelta. Empuja a los rivales golpeados hasta el final. Daño bajo.', 'El básico pasa a ser un lengüetazo: 2 casillas de alcance y daño medio.', 'Empieza cada ronda con un escudo del 10% de su vida.'],
    all: ['pose', 'front', 'q', 'side', 'back', 'top', 'fronttop', 'bottom'] },
  ogul: { name: 'Ogul', cost: 4, role: 'Mago', color: '#8b4fd8', hp: 550, atk: 55, range: 4, as: 0.8, ms: 0.8, abil: 'super', charge: 5,
    atkName: 'Rayo ocular', atkDesc: 'dispara un rayo láser con el ojo a 4 casillas. Daño medio.',
    abilName: 'Bola láser', desc: 'Súper (se carga con 5 básicos que impacten): dispara una bola láser que explota en un radio de 2 casillas. Daño medio.',
    lv: ['Desbloquea el súper: bola láser que explota en un radio de 2 casillas.', 'El rayo básico atraviesa a los rivales y puede golpear a varios a la vez.', 'La explosión deja 3 segundos una superficie de fuego que hace 20 de daño cada segundo a los rivales que estén encima.'],
    all: ['pose', 'front', 'q', 'side', 'back', 'top', 'top2', 'frontbottom'] },
  rogue: { name: 'Rogue', cost: 3, role: 'Defensor', color: '#3a5fa8', hp: 650, atk: 55, range: 1, as: 0.75, ms: 0.7, abil: 'super', charge: 6, charge3: 4,
    atkName: 'Puñetazo', atkDesc: 'golpea al enemigo de la casilla de al lado. Daño medio.',
    abilName: 'Ráfaga de puños', desc: 'Súper (se carga con 6 golpes): lanza puñetazos a bocajarro sobre las 3 casillas en horizontal que tiene delante. Daño medio-alto.',
    lv: ['Desbloquea el súper: ráfaga de puñetazos sobre las 3 casillas de delante.', 'Al empezar cada ronda gana un escudo del 10% de su vida.', 'Cada súper le da un escudo del 25% de su vida actual, y se carga con 4 golpes.'],
    all: ['pose', 'front', 'side', 'bq', 'back', 'top', 'bottom'] },
  osko: { name: 'Wyrex', cost: 3, role: 'Invocador', color: '#2fc592', hp: 700, atk: 50, range: 2, ortho: true, as: 0.8, ms: 0.7, abil: 'super', charge: 5, charge2: 4, charge3: 4, sheet: true,
    atkName: 'Bumerán óseo', atkDesc: 'lanza un hueso en línea recta (nunca en diagonal) que atraviesa a los rivales, llega a 2 casillas y vuelve; al que está en la casilla del final lo golpea dos veces (ida y vuelta). Daño bajo. No vuelve a lanzar hasta que el hueso regresa.',
    abilName: 'Reno fantasma', desc: 'Súper (se carga con 5 impactos del hueso): invoca un reno fantasma que pelea a cabezazos. El reno tiene 250 de vida y hace 30 de daño cada 0,4 segundos.',
    lv: ['Desbloquea el súper: invoca un reno fantasma. Se carga con 5 impactos.', 'El súper se carga con 4 impactos.', 'Invoca 2 renos.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  gloop: { name: 'Aly', cost: 4, role: 'Asesino', color: '#7fbf1f', hp: 800, atk: 75, range: 1, as: 1.0, ms: 0.65, abil: 'super', charge: 5, sheet: true,
    atkName: 'Puñetazo radiactivo', atkDesc: 'golpea con el puño al enemigo de la casilla de al lado (arriba, abajo, izquierda o derecha), alternando los dos puños. Daño medio-alto.',
    abilName: 'Abducción', desc: 'Súper (se carga con 5 básicos): se hunde en un portal y sale por otro junto al rival con menos vida (en una casilla libre de alrededor; si no hay ninguna, empuja a quien la ocupe). Allí se marca un halo de luz verde de 1 casilla de radio que, en 0,5 segundos, hace daño medio a todos los rivales dentro.',
    lv: ['Desbloquea el súper: Abducción, con halo de luz verde que hace daño en 1 casilla de radio.', 'Cada quinto puñetazo se carga (el puño se pone verde) y hace daño alto.', 'El súper además quema al rival con menos vida durante 4 segundos.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  tanko: { name: 'Mory', cost: 4, role: 'Artillero', color: '#7d86c8', hp: 930, atk: 85, range: 4, fwd: true, as: 1.4, ms: 0.9, abil: 'clash', sheet: true,
    atkName: 'Cañonazo', atkDesc: 'dispara una bala de cañón hacia delante en línea recta (nunca en diagonal), hasta 4 casillas. Daño alto. No atraviesa.',
    abilName: 'Cubo de hielo', desc: 'No tiene súper. Al empezar cada ronda lanza un cubo de hielo hacia delante que avanza hasta dar a alguien o salir del tablero, y ralentiza 2 segundos al enemigo golpeado. Daño muy bajo.',
    lv: ['Cubo de hielo al empezar la ronda: ralentiza 2 segundos al enemigo que golpee.', 'El cubo congela 1 segundo y después ralentiza 2 segundos.', 'El hielo también ralentiza 2 segundos a los enemigos cercanos (sin daño).'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  denton: { name: 'Lodon', cost: 3, role: 'Tanque', color: '#4a62c0', hp: 850, atk: 60, range: 1, as: 0.9, ms: 0.75, abil: 'clash', sheet: true,
    atkName: 'Mordisco', atkDesc: 'muerde al enemigo de la casilla de al lado. Daño medio-bajo.',
    abilName: 'Tiburón de cuerda', desc: 'No tiene súper. Al empezar cada ronda lanza un tiburón de cuerda 2 casillas en línea recta: al que golpea lo hace retroceder 2 casillas (1 si hay alguien detrás, ninguna si tampoco puede).',
    lv: ['Tiburón de cuerda al empezar la ronda: empuja 2 casillas al rival golpeado y le hace 50 de daño.', 'El tiburón hace 80 de daño.', 'El tiburón hace 120 de daño y paraliza 1 segundo.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  pomona: { name: 'Pomona', cost: 3, role: 'Protectora', color: '#e0a83a', hp: 560, atk: 49, range: 2, as: 0.7, ms: 0.8, abil: 'super', charge: 6, charge3: 5, sheet: true,
    atkName: 'Manzana pétrea', atkDesc: 'lanza una manzana de piedra a 2 casillas. Daño medio-bajo. No atraviesa.',
    abilName: 'Escudo del Jardín', desc: 'Súper (se carga con 6 golpes): se vuelve invencible 1 segundo, pero no puede moverse mientras dura.',
    lv: ['Desbloquea el súper: invencible 1 segundo, sin poder moverse.', 'El súper también protege a los aliados de alrededor.', 'El súper protege a TODOS los aliados y se carga con 5 golpes.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  jess: { name: 'Jess', cost: 3, role: 'Pistolera', color: '#3fc7c9', hp: 560, atk: 15, range: 1, cone: true, as: 1.8, ms: 0.7, abil: 'clash', sheet: true,
    atkName: 'Disparo de perdigones', atkDesc: 'dispara con su trabuco 3 tandas seguidas de 9 perdigones hacia la fila de delante: 3 a la izquierda, 3 al centro y 3 a la derecha. Cada perdigón que toca a un rival le hace 15 de daño, así que hace más daño cuantos más le acierten.',
    abilName: 'Furia fantasma', desc: 'No tiene súper. Cada vez que cae un aliado, entra en furia y el daño de su básico sube un 10%. La furia se reinicia en cada ronda.',
    lv: ['Furia fantasma: +10% de daño del básico por cada aliado derrotado en la ronda.', 'El disparo llega a 2 casillas de fondo.', 'La furia sube un 15% por cada aliado derrotado.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  ayew: { name: 'Ayew', cost: 4, role: 'Rematador', color: '#ff9a3c', hp: 650, atk: 130, range: 4, ortho: true, as: 1.25, ms: 0.7, abil: 'clash',
    atkName: 'Toque y remate', atkDesc: 'alterna dos golpes: primero un toque de dedos que le cura un 5% de vida, y después un remate con el balón a 4 casillas en línea recta (nunca en diagonal). Daño muy alto.',
    abilName: 'Saque bombeado', desc: 'No tiene súper. Al empezar cada ronda lanza un balón bombeado al rival más alejado: tarda 0,5 segundos en caer y siempre acierta. Hace 150 de daño.',
    lv: ['Saque bombeado al rival más alejado al empezar la ronda.', 'El remate rebota contra los que estén detrás del objetivo en la misma línea, y el toque de dedos cura un 10%.', 'El saque lanza 3 balones a los 3 rivales más alejados, de 150 de daño cada uno.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  paira: { name: 'Paira', cost: 5, role: 'Luchador', color: '#e8282e', hp: 800, atk: 52, range: 1, front3: true, as: 1.0, ms: 0.65, abil: 'clash',
    atkName: 'Batazo', atkDesc: 'golpea con su bate la casilla de enfrente y una de las esquinas de delante, alternando izquierda y derecha. Daño medio-bajo. Empieza con 1 s de recarga y cada batazo es un poco más rápido, hasta 0,25 s.',
    abilName: 'Deslizada', desc: 'No tiene súper. Al empezar cada ronda se desliza de rodillas, como al llegar a una base, hasta el rival más lejano, y manda por los aires a todos los que se cruzan (sin daño).',
    lv: ['Deslizada hacia el rival más lejano al empezar la ronda.', 'Los que se cruza quedan aturdidos 1 segundo.', 'Los batazos van siempre a la máxima velocidad, pero con daño bajo.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  jaspe: { name: 'Jaspe', cost: 3, role: 'Tanque', color: '#9b5cf0', hp: 900, atk: 40, range: 1, as: 1.0, ms: 0.85, abil: 'super', charge: 5,
    atkName: 'Terremoto', atkDesc: 'levanta los dos puños y golpea el suelo: el terremoto alcanza todas las casillas de alrededor. Daño bajo-medio en las de los lados, arriba y abajo, y daño medio en las diagonales.',
    abilName: 'Gran terremoto', desc: 'Súper (se carga con 5 básicos): un golpe al suelo con salto que hace daño medio-alto a todos los rivales de alrededor y los deja aturdidos 1,5 segundos (sin moverse ni atacar).',
    lv: ['Desbloquea el súper: Gran terremoto, con aturdimiento de 1,5 segundos.', 'Furia de amatista: si su vida baja del 40%, golpea cada 0,7 segundos y sus ojos se vuelven morados.', 'El súper hace daño alto.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  peipo: { name: 'Peipo', cost: 3, role: 'Luchador', color: '#e8452e', hp: 650, atk: 30, range: 1, as: 0.5, ms: 0.7, abil: 'super', charge: 10,
    atkName: 'Cuchilladas cruzadas', atkDesc: 'golpea muy rápido con su cuchillo de carnicero en golpes cruzados al enemigo de al lado. Daño bajo-medio.',
    abilName: 'Postre estrella', desc: 'Súper (se carga con 10 básicos): lanza el postre explosivo de su otra mano. Explota en cruz (la casilla donde cae y las 4 de alrededor) con daño medio y deja un charco pringoso 1,5 segundos: los enemigos atrapados no pueden moverse ni atacar.',
    lv: ['Desbloquea el súper: Postre estrella, explosión en cruz y charco pringoso.', 'El básico se recarga en 0,4 segundos.', 'El charco pringoso hace daño bajo cada 0,75 segundos a quien esté dentro.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  orion: { name: 'Orión', cost: 2, role: 'Lanzador', color: '#a46bff', hp: 500, atk: 5, range: 3, ortho: true, as: 0.6, ms: 0.7, abil: 'super', charge: 100,
    atkName: 'Ráfaga de rocas', atkDesc: 'lanza hacia delante una ráfaga de 5 de las rocas que flotan a su alrededor, hasta 3 casillas en línea recta (nunca en diagonal). Daño bajo por roca. Se recarga en 0,6 segundos.',
    abilName: 'Dardo paralizante', desc: 'Súper (se carga con 100 impactos de roca): lanza un dardo que atraviesa a todos los rivales en línea recta hasta 5 casillas. Daño bajo, pero los deja paralizados 1,5 segundos.',
    lv: ['Desbloquea el súper: Dardo paralizante, que perfora y paraliza 1,5 segundos.', 'La ráfaga lanza 8 rocas.', 'El básico se recarga en 0,4 segundos.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  sevora: { name: 'Sevora', cost: 5, role: 'Imitadora', color: '#8fd23a', hp: 700, atk: 90, range: 2, as: 1.2, ms: 0.75, abil: 'super', charge: 6, sheet: true,
    atkName: 'Mordida de raíz', atkDesc: 'la planta carnívora de su brazo se estira con su raíz y muerde a 2 casillas. Daño medio.',
    abilName: 'Mordida radiante', desc: 'Súper (se carga con 8 básicos): sus raíces brillan en verde hasta su siguiente mordisco. Al rival que muerda le copia el súper, un 15% más fuerte, y lo lanza al instante.',
    lv: ['Desbloquea el súper: copia el súper del rival que muerda, un 15% más fuerte.', 'El básico y el súper llegan a 4 casillas.', 'El súper copiado es un 25% más fuerte.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  rix: { name: 'Rix', cost: 4, role: 'Jinete', color: '#8a6db0', hp: 750, atk: 50, range: 1, as: 0.8, ms: 0.6, abil: 'super', charge: 8,
    atkName: 'Hueso y placaje', atkDesc: 'lanza su hueso al rival más cercano (25). El hueso se queda clavado y a los 0,5 s Rexy corre hacia él y hace un placaje (70) que aparta al rival una casilla. Si tiene a alguien al lado, Rexy le muerde (50) cada 0,8 s.',
    abilName: 'Rugido de Rexy', desc: 'Súper (se carga con 8 básicos: hueso, placaje o mordisco): Rexy ruge y, durante 3 s, los rivales a 1 casilla de Rix tardan 1 s más en recargar sus básicos.',
    lv: ['Desbloquea el súper: Rugido de Rexy (+1 s de recarga a los rivales cercanos durante 3 s).', 'El placaje aturde 2 segundos.', 'El rugido llega a 2 casillas.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  kairo: { name: 'Kairo', cost: 4, role: 'Monje', color: '#ff9a2a', hp: 750, atk: 58, range: 2, ortho: true, as: 0.8, ms: 0.7, abil: 'super', charge: 6,
    atkName: 'Disco sagrado', atkDesc: 'lanza un disco tribal sagrado a 2 casillas en línea recta (nunca en diagonal). Daño medio.',
    abilName: 'Puño del templo', desc: 'Súper (se carga con 6 básicos): abre los ojos y le rodea un aura amarilla. Bajo el rival más cercano, esté donde esté, aparece un círculo sagrado de 2×2 casillas y a los 0,3 segundos sale de él un puño que golpea hacia arriba a todos los rivales que sigan dentro. Daño alto (150).',
    lv: ['Desbloquea el súper: Puño del templo, 150 de daño en un área de 2×2.', 'El puño también aturde 1,5 segundos a los que golpea.', 'Tres discos sagrados giran rápido a su alrededor y golpean a los rivales pegados a él: 15 de daño cada disco.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  clomny: { name: 'Clomny', cost: 5, role: 'Malabarista', color: '#ff4a3c', hp: 790, atk: 37, range: 2, as: 0.4, ms: 0.75, abil: 'super', charge: 6, charge2: 10, passiveSuper: true,
    atkName: 'Malabares de martillos', atkDesc: 'hace malabares con 3 martillos y los lanza uno a uno a 2 casillas (37 de daño cada uno, 0,4 s entre martillos). Cuando se queda sin martillos tarda 1,1 s en recuperarlos todos y, al recuperarlos, cura un 5% de su vida a un aliado al azar (nunca a sí misma).',
    abilName: 'Tanda dorada', desc: 'Súper (se carga con 6 golpes de martillo): la siguiente tanda son martillos dorados que, además del daño, aturden al rival 0,4 segundos.',
    lv: ['Desbloquea el súper: Tanda dorada (los martillos aturden 0,4 s).', 'Hace malabares con 5 martillos y los lanza cada 0,25 s. La tanda dorada son los 5 siguientes, pero se carga con 10 golpes.', 'La tanda dorada lleva un martillo de diamante (120 de daño, no aturde). Al recuperar los martillos cura un 10%.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  fix: { name: 'Fix', cost: 2, role: 'Pirotécnico', color: '#ff7a2e', hp: 450, atk: 55, range: 3, as: 1, ms: 0.75, abil: 'super', charge: 7,
    atkName: 'Fuegos artificiales', atkDesc: 'su básico cambia con el nivel. Nivel 1: cohete azul a 3 casillas (33 de daño, cada 1 s) que quema al rival 2,5 s (15 cada 0,5 s, no se acumula).',
    abilName: 'Traca final', desc: 'Súper (se carga con 7 básicos). Nivel 1: un cohete azul cuya quemadura acaba en una explosión de 20 al rival y a los de su izquierda y derecha.',
    lv: ['Cohete azul: alcance 3, 33 de daño cada 1 s y quema 2,5 s (15 cada 0,5 s, no se acumula). Súper: un cohete azul cuya quemadura acaba en una explosión de 20 al rival y a los de su izquierda y derecha.', 'Cohete rojo: alcance 5, 60 de daño cada 1 s, al rival más lejano a tiro. Súper: 3 cohetes rojos a la vez a rivales distintos.', 'Fuego artificial morado: alcance 3, 55 de daño cada 1,2 s, por arriba al rival más cercano; rebota en la cabeza a un rival a 1 casilla (hasta 3 rivales en total). Súper: el siguiente aturde 2 s a todos los que golpee.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  istian: { name: 'Intian', cost: 4, role: 'Base', color: '#ff5a1f', hp: 720, atk: 76, range: 9, as: 0.75, ms: 0.75, abil: 'super', charge: 4, charge2: 6,
    atkName: 'Tiro de baloncesto', atkDesc: 'lanza el balón al rival más alejado, esté donde esté (alcance infinito). El balón tarda 1,5 s en llegar y hace 76 de daño. Sigue tirando al mismo rival hasta que muere, muere él o le aturden. Recarga 0,75 s.',
    abilName: 'Triple de fuego', desc: 'Súper (se carga con 4 balones que impactan): aparece una canasta encima del rival más alejado que le sigue a donde vaya, e Intian lanza un balón de fuego que pasa por la canasta y hace el triple de daño (228).',
    lv: ['Desbloquea el súper: Triple de fuego (canasta sobre el rival más alejado, balón de fuego x3: 228).', 'Recarga 0,5 s (hasta 3 balones en el aire), pero cada balón hace 44. El súper se carga con 6 balones (triple: 132).', 'El balón de fuego del súper hace x4 el daño del básico de nivel 1 (304).'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  umbra: { name: 'Umbra', cost: 3, role: 'Sombra', color: '#5b4f8a', hp: 800, atk: 80, range: 1, as: 1.2, ms: 0.7, abil: 'umbra',
    atkName: 'Zarpazo / Disparo de sombra', atkDesc: 'tiene dos modos. Cuerpo a cuerpo (el de inicio): vida 800, zarpazo de 80 a 1 casilla cada 1,2 s. Francotirador ⌖: vida 570, disparo de sombra de 70 a 4 casillas en línea recta (nunca en diagonal) cada 1,4 s. El modo se cambia en su ficha, solo mientras colocas.',
    abilName: 'Sombras', desc: 'No tiene súper. Por cada ronda que ya ha luchado acumula una sombra (la ronda en que lo colocas no cuenta: si está desde la ronda 1, en la 2 sale 1 sombra y en la 4 salen 3). Al empezar la ronda salen todas sus sombras, grises y de tipo al azar: cuerpo a cuerpo (vida 150, daño 50, 1 casilla, cada 1,2 s) en las 2 filas de delante de tu campo, o francotirador (vida 100, daño 30, 4 casillas, cada 1,2 s) en las 2 de atrás. Las sombras mejoran con el nivel de carta de Umbra (no con sus estrellas).',
    lv: ['Con al menos una sombra en el campo, Umbra se mueve el doble de rápido.', 'Velocidad según sombras vivas: 1 = x2, 2 = x3, 3 = x4, 4 = x5 (baja si mueren).', 'Cada vez que muere una de sus sombras, su siguiente ataque hace +30 de daño.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  barny: { name: 'Barny', cost: 4, role: 'Explorador', color: '#7a3fb8', hp: 650, atk: 45, range: 1, aura: true, as: 1, ms: 0.75, abil: 'barny',
    atkName: 'Ondas de eco', atkDesc: 'lanza ondas con sus orejas a una casilla a su alrededor (también en diagonal): 45 de daño a cada rival y cura 25 a cada aliado. Recarga 1 s.',
    abilName: 'Murciélagos', desc: 'No tiene súper. Al empezar cada ronda sale un murciélago en cada casilla de la última fila de tu lado y avanzan siempre hacia delante. Si tocan a un aliado le bajan la recarga y le curan; si tocan a un rival le hacen daño. Desaparecen al tocar a alguien o al llegar al final. Chocan al llegar a la mitad de la casilla del personaje. Su daño no sube con las estrellas, pero sí un 10 % por cada nivel de carta.',
    lv: ['Murciélagos (1 casilla por segundo): a un aliado le bajan la recarga 0,25 s durante 3 s y le curan un 15 % de su vida; a un rival le hacen 60 de daño.',
         'Los murciélagos van a 1,5 casillas por segundo. A los 5 s sale una tanda de murciélagos rojos (0,75 casillas por segundo): 80 de daño a los rivales y a los aliados les bajan la recarga 0,5 s durante 3 s, sin curar.',
         'A los 5 s de la tanda roja sale una tanda de murciélagos morados (0,5 casillas por segundo): 100 de daño y a los aliados les bajan la recarga 0,75 s durante 3 s, sin curar.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  cromwan: { name: 'Crowan', cost: 3, role: 'Rey de piedra', color: '#c9a227', hp: 780, atk: 70, range: 1, as: 1, ms: 0.65, abil: 'super', charge: 5, charge3: 6,
    atkName: 'Espadazo', atkDesc: 'golpea con su espada al rival de al lado: 70 de daño. Recarga 1 s.',
    abilName: 'Rey del jardín', desc: 'Súper (se carga con 5 golpes): durante 3 segundos sube 5 niveles de carta (vida y daño; puede pasar del nivel 10, hasta 15) y se hace más grande. Mientras dura, no carga el súper.',
    lv: ['Desbloquea el súper: +5 niveles durante 3 s.', 'Sube 7 niveles y los aliados de alrededor 1 nivel (3 s). Además gana un escudo del 10 % de su vida actual y los aliados del 5 %.', 'Sube 10 niveles durante 4,5 s, pero mientras su básico recarga cada 1,5 s. El súper se carga con 6 golpes.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  barwinn: { name: 'Barwinn', cost: 2, role: 'Domador', color: '#c8102e', hp: 666, atk: 42, range: 1, as: 0.6, ms: 0.7, abil: 'super', charge: 6, charge3: 6,
    atkName: 'Latigazo', atkDesc: 'restalla el látigo sobre las 3 casillas de delante (la de enfrente y sus dos lados): 42 de daño a cada rival. Recarga 0,6 s.',
    abilName: '¡Salta, tigre!', desc: 'Súper (se carga con 8 impactos del látigo): Barwinn retrocede una casilla y donde estaba aparece su tigre saltando a través de un aro. El tigre paraliza al rival de enfrente 1,2 s y le hace 120 de daño repartido. Si Barwinn no puede retroceder, el tigre aparece detrás del rival. Mientras está el tigre, Barwinn no ataca ni se mueve y recibe un 10 % menos de daño. Los rivales no pueden atacar al tigre ni pasar por su casilla. Si el rival muere, el tigre se va antes.',
    lv: ['Desbloquea el súper: ¡Salta, tigre! (parálisis 1,2 s y 120 de daño).', 'El tigre paraliza 1,6 s y hace 160 de daño.', 'Mientras está el tigre, Barwinn recibe un 50 % menos de daño, y el súper se carga con 6 impactos.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  dirk: { name: 'Dirk', cost: 4, role: 'Lanzacuchillos', color: '#d4202c', hp: 720, atk: 25, range: 2, as: 1.3, ms: 0.7, abil: 'dirk',
    atkName: 'Ráfaga de dagas', atkDesc: 'lanza una ráfaga de 3 dagas al rival a 2 casillas (25 de daño cada una), moviendo el brazo izquierdo hacia delante. Recarga 1,3 s.',
    abilName: 'Daga de la suerte', desc: 'No tiene súper. La tercera daga de cada ráfaga puede hacer algo especial: quemar (20 por segundo durante 2 s), desangrar (hace el doble de daño), paralizar 1,5 s o explotar (20 de daño a los rivales pegados al objetivo).',
    lv: ['Tercera daga: 20 % quemar, 20 % desangre, 20 % parálisis, 20 % explosión y 20 % nada.', 'Siempre hace algo especial: 25 % cada una.', 'Al empezar la ronda, y después cada 8 s, aparece un globo flotando en una casilla al azar. Solo tus personajes van a por él (1 de vida). Al explotarlo, durante 3 s cada daga de Dirk hace una especial al azar.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  kogi: { name: 'Kogi', cost: 3, role: 'Ingeniera', color: '#3ab8e8', hp: 620, atk: 68, range: 2, tri: true, as: 1.25, ms: 0.7, abil: 'kogi',
    atkName: 'Rayos triples', atkDesc: 'dispara 3 rayos azules a la vez, uno por cada pinza y otro por el monóculo: a la casilla de delante en diagonal a su izquierda, a la de delante en diagonal a su derecha y en línea recta hacia delante hasta 2 casillas. Cada rayo hace 68 de daño y no atraviesa: golpea solo al primer rival. Recarga 1,25 s.',
    abilName: 'Casillas doradas', desc: 'No tiene súper. Cada cierto tiempo una casilla al azar del campo se vuelve dorada. Los rivales que estén encima sufren daño cada segundo y tus personajes se curan. Nadie la busca ni la esquiva.',
    lv: ['Cada 3,8 s se vuelve dorada 1 casilla al azar: 30 de daño por segundo a los rivales encima y 20 de curación por segundo a tus personajes.', 'Cada 3,5 s se vuelven doradas 2 casillas en vez de 1.', 'La casilla cura 30 por segundo, hace 40 de daño por segundo y tus personajes encima cargan el súper el doble de rápido.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  nelu: { name: 'Nelu', cost: 5, role: 'Dragón del loto', color: '#ff5fa8', hp: 760, atk: 75, range: 3, as: 1.3, ms: 0.7, abil: 'super', charge: 7,
    atkName: 'Flor de loto', atkDesc: 'lanza la flor de loto que lleva en la mano, que va flotando hasta el rival (alcance 3): 75 de daño. Al golpear salen 4 pétalos desde la casilla del rival hacia sus 4 diagonales (1 casilla): cada pétalo hace 30 de daño a un rival o cura 30 a un aliado. Recarga 1,3 s.',
    abilName: 'Jardín de loto', desc: 'Súper (se carga con 7 básicos): aparecen 2 flores de loto gigantes, cada una ocupando un cuadrado de 2×2 casillas: la primera, donde haya más rivales juntos; las demás, al azar. A los 0,2 s explotan: 100 de daño a los rivales que haya dentro y 80 de curación a tus personajes.',
    lv: ['Desbloquea el súper: Jardín de loto (2 flores gigantes).', 'El súper hace salir 3 flores en vez de 2.', 'Cuando un pétalo choca con alguien, de esa casilla salen otros 4 pétalos en vertical y horizontal (1 casilla), que también hacen daño y curan.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  feiron: { name: 'Feirón', cost: 4, role: 'Pulpo a la gallega', color: '#d8263a', hp: 680, atk: 80, range: 3, as: 1.2, ms: 0.7, abil: 'super', charge: 6,
    atkName: 'Chorro de tinta', atkDesc: 'escupe un chorro de tinta a un rival hasta a 3 casillas: 80 de daño y lo frena un 30 % al moverse durante 2 s. Recarga 1,2 s.',
    abilName: 'A la olla', desc: 'Súper (se carga con 6 básicos): se esconde en su olla y la cierra durante 2 s (no se mueve ni ataca y recibe un 50 % menos de daño). Si sigue vivo, se cura 100, sale de golpe y salpica agua hirviendo hasta a 2 casillas a su alrededor: los rivales se queman 3 s (30 de daño por segundo).',
    lv: ['Desbloquea el súper: A la olla.', 'El súper le cura 150.', 'Al empezar la ronda y luego cada 7 s aparece un ingrediente en una casilla al azar de tu lado del campo (sal, patata o pimentón). Solo tus personajes lo recogen al pasar por encima (van a por él si no tienen un rival más cerca). Sal: +10 % de daño de sus básicos durante 3 s. Patata: su siguiente básico paraliza 2 s. Pimentón: su siguiente básico hace estornudar al rival, cuya siguiente recarga tarda 0,5 s más.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  batisko: { name: 'Batisko', cost: 4, role: 'Científico de cuevas', color: '#2a9fd6', hp: 820, atk: 55, range: 2, as: 1.1, ms: 0.85, abil: 'super', charge: 6,
    atkName: 'Torpedo de burbuja', atkDesc: 'dispara un torpedo dentro de una burbuja a un rival hasta a 2 casillas: 55 de daño y 1 punto de presión. Con 3 puntos (2 a ★2) el rival implosiona: 60 de daño extra y se mueve un 40 % más lento durante 1 s. Recarga 1,1 s.',
    abilName: 'Inundación', desc: 'Súper (se carga con 6 básicos): inunda las 3×3 casillas donde haya más rivales y las convierte en un lago subterráneo durante 4 s. Los rivales dentro se mueven un 40 % más lentos y ganan 1 punto de presión por segundo. Si Batisko entra en su lago, se sumerge 1,5 s y no le pueden atacar. Habilidad «Muestra recogida»: cada rival que elimina le da +5 % de daño (máximo 3, toda la partida).',
    lv: ['Desbloquea el súper: Inundación.', 'El lago pasa a ser de 4×4 y la implosión salta con 2 puntos de presión.', 'Al implosionar, el rival suelta esquirlas de cristal a los rivales pegados a él (30 de daño cada una).'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  sise: { name: 'Sise', cost: 4, role: 'Mitad serpiente, mitad sinsajo', color: '#a43cff', hp: 750, atk: 40, range: 3, ortho: true, as: 1.5, ms: 0.7, abil: 'super', charge: 5,
    atkName: 'Veneno y plumas', atkDesc: 'lanza su serpiente en línea recta hasta 3 casillas (40 de daño al primero que toca) y dos plumas en zigzag desde las esquinas delanteras, que se cruzan cada 2 casillas hasta 4 casillas: la blanca hace 35 de daño o cura un 10 % de la vida a un aliado; la negra hace 52. No perforan. Recarga 1,5 s.',
    abilName: 'Vuelo del sinsajo', desc: 'Súper (se carga con 5 básicos): serpiente y plumas salen en la misma línea hasta 3 casillas, con la serpiente 1 casilla por delante. La serpiente aturde 2 s al primero que toca; las plumas atraviesan a todos: blanca 50 de daño (cura a los aliados), negra 75. Habilidad «Muda de piel»: una vez por ronda, al bajar del 30 % de vida deja la piel como señuelo 1,5 s; en ese tiempo no la pueden atacar ni ataca y se cura un 10 % de su vida máxima.',
    lv: ['Desbloquea el súper: Vuelo del sinsajo.', 'La muda de piel la deja como mínimo al 50 % de su vida máxima.', 'El súper lanza además una pluma blanca y una negra por sus dos diagonales delanteras.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  eiv: { name: 'E.I.V.', cost: 5, role: 'Comandante alienígena', color: '#e0242c', hp: 800, atk: 74, range: 3, ortho: true, as: 1.2, ms: 0.6, abil: 'super', charge: 5,
    atkName: 'Rayo tractor', atkDesc: 'dispara un rayo rojo desde la torreta de su ovni a un rival hasta 3 casillas en vertical u horizontal: 74 de daño. Cada golpe seguido al mismo rival hace un 10 % más (hasta +30 %). Recarga 1,2 s.',
    abilName: 'Formación de ataque', desc: 'Súper (se carga con 5 básicos): salta una alerta roja sobre el rival con más vida, bajan 2 ovnis a sus lados y disparan a la vez con E.I.V.: daño triple. A ★2 los ovnis pegan un 20 % más (×3,4). A ★3 baja un tercer ovni detrás del rival (×4,6).',
    lv: ['Desbloquea el súper: Formación de ataque (daño triple).', 'Los ovnis pegan un 20 % más (daño ×3,4).', 'Baja un tercer ovni detrás del rival (daño ×4,6).'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  caros: { name: 'Caros', cost: 4, role: 'Barquero de almas', color: '#5ec8ff', hp: 1000, atk: 66, range: 1, ortho: true, as: 1.0, ms: 0.7, abil: 'super', charge: 9,
    atkName: 'Guadaña del barquero', atkDesc: 'pasa la guadaña en barrido por las 3 casillas que tiene delante: 66 de daño a cada rival que haya en ellas. Recarga 1 s.',
    abilName: 'Fuego del Estigia', desc: 'Súper (se carga con 9 impactos de guadaña): lanza una bola de fuego azul celeste al rival que tiene delante: 50 de daño, +50 por cada personaje (de cualquier equipo) que haya caído en esta ronda. A ★2 suma +10 por cada rival que haya eliminado la víctima en toda la partida. A ★3 suma +10 por cada rival que haya eliminado Caros en toda la partida.',
    lv: ['Desbloquea el súper: Fuego del Estigia (50 + 50 por cada caído en la ronda).', 'El súper suma +10 por cada rival que haya eliminado la víctima en la partida.', 'El súper suma +10 por cada rival que haya eliminado Caros en la partida.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  baltor: { name: 'Báltor', cost: 5, role: 'Rey del inframundo', color: '#d8262e', hp: 900, atk: 44, range: 2, ortho: true, as: 1.3, ms: 0.5, abil: 'super', charge: 6,
    atkName: 'Cetro de brasas', atkDesc: 'apunta con su cetro y lanza una calavera de fuego a un rival hasta 2 casillas en vertical u horizontal: 44 de daño. Deja una brasa en esa casilla que quema 10 por segundo durante 2 s a los rivales que la pisen. Recarga 1,3 s.',
    abilName: 'Puerta del infierno', desc: 'Súper (se carga con 6 básicos): golpea el suelo con el cetro y abre una grieta de fuego de 3×3 casillas donde haya más rivales: 80 de daño y luego quema 15 por segundo durante 3 s; los rivales dentro van más lentos. Habilidad «Los porteadores» (★2): al bajar del 40 % de vida, los 4 esqueletos que llevan su trono lo sueltan y salen a luchar desde su esquina (120 de vida y 16 de daño cada uno) hasta que acaba la ronda; Báltor se queda quieto en el trono pero sigue atacando. Habilidad «Rey de los condenados» (★3): cada aliado que cae en la ronda le da +10 % de daño y un escudo del 10 % de su vida (máximo 3).',
    lv: ['Desbloquea el súper: Puerta del infierno.', 'Los porteadores: al bajar del 40 % de vida, los 4 esqueletos sueltan el trono y luchan (120 de vida, 16 de daño).', 'Rey de los condenados: cada aliado caído le da +10 % de daño y un escudo del 10 % (máx. 3).'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  cerbi: { name: 'Cerbi', cost: 2, role: 'Cachorro infernal', color: '#e0301e', hp: 590, atk: 36, range: 1, as: 0.8, ms: 0.9, abil: 'super', charge: 6, charge2: 5,
    atkName: 'Triple mordisco', atkDesc: 'cada ataque lo da una de sus 3 cabezas, por turnos (centro, izquierda, derecha): muerde al rival de enfrente (36 de daño). Las cabezas de los lados prefieren morder al rival que tengan en la diagonal de delante. Recarga 0,8 s. A ★2 cada ataque son 2 mordiscos, de 2 cabezas distintas (el segundo, de 18).',
    abilName: '¡Cerbero, al pie!', desc: 'Súper (se carga con 6 mordiscos; 5 a ★2): salta hasta el rival con más vida (hasta 3 casillas). Al aterrizar suelta un aullido triple que hace 60 de daño a todos los de alrededor (1 casilla) y sus 3 cabezas escupen una bola de fuego cada una a un rival distinto (el más cercano): 30 de daño y quema 10 por segundo durante 2 s. Habilidad «Hocico del infierno» (★3): los rivales quemados por Cerbi reciben un 15 % más de daño de tus personajes y, si mueren quemados, el fuego salta a un rival pegado.',
    lv: ['Desbloquea el súper: ¡Cerbero, al pie! (salto, aullido de 60 y 3 bolas de fuego de 30 + quemadura).', 'Cada ataque son 2 mordiscos (el segundo de 18) y el súper se carga con 5 mordiscos.', 'Hocico del infierno: los rivales quemados reciben un 15 % más de daño de tus personajes y el fuego salta al morir.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  yuki: { name: 'Yuki', cost: 3, role: 'Ninja de la nieve', color: '#7fd8ff', hp: 580, atk: 26, range: 3, ortho: true, as: 1.0, ms: 0.7, abil: 'super', charge: 6,
    atkName: 'Shurikens de hielo', atkDesc: 'lanza 2 shurikens de hielo seguidos hasta 3 casillas en vertical u horizontal: 26 de daño cada uno. El segundo rebota a un rival pegado al objetivo si lo hay. Recarga 1 s.',
    abilName: 'Ventisca de cuchillas', desc: 'Súper (se carga con 6 ataques): gira sobre sí misma y lanza un anillo de shurikens que daña a todos los rivales a 2 casillas o menos (daño ×1,5) y los ralentiza 2 s. A ★2 el daño es ×2. A ★3 llega a 3 casillas y además los congela 0,7 s.',
    lv: ['Desbloquea el súper: Ventisca de cuchillas (daño ×1,5 a 2 casillas y ralentiza 2 s).', 'La ventisca pega ×2.', 'La ventisca llega a 3 casillas y congela 0,7 s.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  cryo: { name: 'Cryo', cost: 4, role: 'Soldado de la nieve', color: '#5ab8ff', hp: 780, atk: 16, range: 3, ortho: true, as: 1.1, ms: 0.75, abil: 'super', charge: 6,
    atkName: 'Ráfaga helada', atkDesc: 'dispara una ráfaga de 3 balas heladas con sus dos metralletas hasta 3 casillas en vertical u horizontal: 16 de daño cada una y ralentizan al rival 1 s. Recarga 1,1 s.',
    abilName: 'Tormenta de hielo', desc: 'Súper (se carga con 6 ataques): vacía los depósitos de las dos metralletas en una tormenta de hielo por toda la fila o columna hacia el rival (hasta 5 casillas): daño ×3 a todos los rivales en línea y los ralentiza 2 s. A ★2 el daño es ×3,75. A ★3 además los congela 0,7 s.',
    lv: ['Desbloquea el súper: Tormenta de hielo (daño ×3 en línea y ralentiza 2 s).', 'La tormenta pega ×3,75.', 'La tormenta congela 0,7 s.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  gabriel: { name: 'Gabriel', cost: 3, role: 'Peluche remendado', color: '#a5563a', hp: 880, atk: 60, range: 1, ortho: true, as: 1.25, ms: 0.65, abil: 'super', charge: 5,
    atkName: 'Abrazo de oso', atkDesc: 'abre los brazos y da un abrazo en tres tiempos: primero las casillas de sus lados (30 de daño), luego las dos esquinas de delante (30) y al cerrarlo la de delante (60). Si pilla a un aliado, le cura 20 de vida. Recarga 1,25 s.',
    abilName: 'Flechazo', desc: 'Súper (se carga con 5 abrazos): se arranca la flecha de la cabeza y la lanza en línea recta hasta el final del campo. Atraviesa a todos los rivales que pilla: les hace 120 de daño y los atrae hacia él. A ★2 además los aturde 1 s. A ★3 lanza 3 flechas: por su línea y por las dos de al lado. Habilidad «Remiendos»: una vez por ronda, al bajar de la mitad de vida, se cose y recupera un 20 % de su vida.',
    lv: ['Desbloquea el súper: Flechazo (120 de daño y atrae a los rivales).', 'El Flechazo aturde 1 s.', 'Lanza 3 flechas: su línea y las dos de al lado.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  joki: { name: 'Joki', cost: 4, role: 'Caja sorpresa', color: '#c23a3a', hp: 860, atk: 68, range: 3, ortho: true, as: 1.2, ms: 0.75, abil: 'super', charge: 4,
    atkName: 'Bola loca', atkDesc: 'su caja se da cuerda, tiembla y escupe por la boca una bola de juguete que bota hasta el rival y le hace 68 de daño. Recarga 1,2 s.',
    abilName: 'Mini Jokis', desc: 'Súper (se carga con 4 ataques): salen 3 mini Jokis saltando hacia delante, uno por su columna y otro por cada lado, hasta el final del campo. El del centro cae en la primera casilla, deja una libre, cae en la siguiente, y así; los de los lados van al revés. Al caer aplastan: 136 de daño al rival de esa casilla. A ★2 además lo aturden 1,5 s. A ★3 salen 5, uno por cada columna del campo.',
    lv: ['Desbloquea el súper: Mini Jokis (3 mini Jokis, 136 de daño).', 'Los mini Jokis aturden 1,5 s.', 'Salen 5 mini Jokis, uno por columna.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  treason: { name: 'Treason', cost: 4, role: 'Mago tramposo', color: '#c9a227', hp: 680, atk: 46, range: 3, ortho: true, as: 1.1, ms: 0.75, abil: 'super', charge: 6, charge2: 5,
    atkName: 'Baraja', atkDesc: 'lanza 3 cartas en abanico (al frente y a los dos lados), alternando rojas y negras. Las negras hacen 55 de daño. Las rojas hacen 37 y, si dan, curan 25 de vida al aliado con menos vida. Recarga 1,1 s.',
    abilName: 'Mano ganadora', desc: 'Súper (se carga con 6 ataques): lanza cartas doradas en las 8 direcciones (arriba, abajo, a los lados y en las 4 diagonales), con alcance infinito. Cada carta se para en el primero que toca: a un rival le hace el doble de daño (110) y a un aliado le cura el doble (50). A ★2 se carga con 5 ataques. A ★3 lanza una segunda mano de 8 cartas.',
    lv: ['Desbloquea el súper: Mano ganadora (8 cartas doradas con alcance infinito).', 'Mano ganadora se carga con 5 ataques.', 'Lanza una segunda mano de 8 cartas doradas.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  carl: { name: 'Carl', cost: 4, role: 'Guardia de seguridad', color: '#e88fb4', hp: 800, atk: 40, range: 3, as: 1, ms: 0.7, abil: 'super', charge: 5,
    atkName: 'Tirada de dados', atkDesc: 'lanza un dado al rival que tenga en línea recta, hasta a 3 casillas: delante, detrás o a los lados. El dado se para en el primer rival que pilla y le hace 40 de daño. Desde ★2 lanza además otros 2 dados, en las dos diagonales de esa dirección. Recarga 1 s.',
    abilName: 'La suerte está echada', desc: 'Súper (se carga con 5 ataques): tira un dado gigante y encima de él sale un número del 1 al 6. Lanza ese número de dados, cada uno a un rival distinto, estén donde estén (si sobran dados, se repiten rivales, y a partir del segundo dado al mismo rival hace la mitad). Cada dado hace 60 de daño y tiene un 50 % de probabilidad de quemar (8 de daño durante 1 s) o aturdir (0,2 s). A ★2 ya no puede salir el 1, y a ★3 solo pueden salir el 4, el 5 y el 6.',
    lv: ['Desbloquea el súper: La suerte está echada (de 1 a 6 dados de 60 de daño).', 'Su básico lanza 2 dados más, en las dos diagonales de la dirección en la que ataca, y en el súper ya no puede salir el 1.', 'En el súper solo pueden salir el 4, el 5 y el 6.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  syle: { name: 'Syle', cost: 3, role: 'Maestro de ajedrez', color: '#a78bfa', hp: 620, atk: 46, range: 3, ortho: true, as: 1.1, ms: 0.7, abil: 'super', charge: 6,
    atkName: 'Jugada', atkDesc: 'mueve una ficha distinta en cada ataque, siempre en este orden. Peón: 46 de daño al rival. Alfil: 37 al rival y a los que estén en sus diagonales. Torre: 41 a todos los de la línea recta. Caballo: 46 al rival y salta en L a otro. Recarga 1,1 s.',
    abilName: 'Jaque mate', desc: 'Súper (se carga con 6 jugadas): marca con una corona al rival con más vida. A los 2 s le cae encima un rey gigante: 184 de daño y aturde 1 s a los que tenga al lado. Si lo elimina, Syle recupera media carga del súper. A ★2, Enroque: una vez por ronda, si baja del 30 % de vida, se cambia de sitio con el aliado que más vida tenga y gana un escudo del 25 % de su vida. A ★3 el rey hace 230 de daño, 69 a los de al lado, y los aturde 1,5 s.',
    lv: ['Desbloquea el súper: Jaque mate (184 de daño y aturde a los de al lado).', 'Enroque: por debajo del 30 % de vida se cambia de sitio con el aliado con más vida y gana un escudo.', 'El rey hace 230 de daño, 69 a los de al lado, y los aturde 1,5 s.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  egis: { name: 'Egis', cost: 4, role: 'Guardián celestial', color: '#ffc93c', hp: 1050, atk: 62, range: 1, ortho: true, as: 1.0, ms: 0.65, abil: 'super', charge: 5,
    atkName: 'Puño de luz', atkDesc: 'puñetazo al rival que tiene pegado (en vertical u horizontal): 62 de daño. El golpe suelta un estallido de luz en la casilla de detrás del rival: si hay otro rival le hace 28 de daño y si hay un aliado le cura 25 de vida. Recarga 1 s.',
    abilName: 'Muralla sagrada', desc: 'Súper (se carga con 5 puñetazos): levanta 3 escudos de luz delante de él y de las casillas de su izquierda y su derecha durante 2,5 s. Mientras duran, los ataques básicos de los rivales (a distancia y cuerpo a cuerpo) no pueden atravesarlos; los súpers y lo que cae del cielo, sí. A ★2, al acabar, los escudos estallan en luz: 60 de daño a los rivales de delante y 60 de cura a los aliados protegidos. A ★3 los escudos rodean a Egis en un cuadrado de 1 casilla alrededor y duran 3,5 s.',
    lv: ['Desbloquea el súper: Muralla sagrada (3 escudos delante durante 2,5 s).', 'Al acabar, los escudos estallan: 60 de daño a los rivales y 60 de cura a los aliados protegidos.', 'Los escudos rodean a Egis (1 casilla alrededor) y duran 3,5 s.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  serafo: { name: 'Serafo', cost: 4, role: 'Músico celestial', color: '#ffd24a', hp: 880, atk: 40, range: 2, ortho: true, as: 0.9, ms: 0.7, abil: 'serafo',
    atkName: 'Nota celestial', atkDesc: 'toca su lira y lanza una nota musical en línea recta que atraviesa a todos los rivales hasta 2 casillas: 40 de daño a cada uno. Al tocar, los aliados que tenga alrededor ganan 1 impacto de carga de su súper; los que no tienen súper se curan 30 de vida. Recarga 0,9 s.',
    abilName: 'Obertura celestial', desc: 'Habilidad: al empezar la ronda provoca una explosión musical y todos sus aliados con súper empiezan con 2 impactos de carga. A ★2 su música también cura 15 a los aliados que tienen súper, y cura 40 a los que no tienen. A ★3 la explosión musical da además a todos sus aliados un escudo del 10 % de su vida.',
    lv: ['Al empezar la ronda, todos sus aliados con súper ganan 2 impactos de carga.', 'Su música cura 40 a los aliados sin súper; a los que tienen súper les carga 1 impacto y les cura 15.', 'Al empezar la ronda da a todos sus aliados un escudo del 10 % de su vida.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  nimbo: { name: 'Nimbo', cost: 2, role: 'Dragón de nube', color: '#ffb52e', hp: 690, atk: 34, range: 2, ortho: true, as: 0.9, ms: 0.75, abil: 'super', charge: 5,
    atkName: 'Nubarrada', atkDesc: 'sopla una nubecita al rival que tenga a 2 casillas o menos en vertical u horizontal: 34 de daño. Cada tercera nube es de tormenta: suelta además un rayo de 17 de daño a los rivales pegados al que golpea. Recarga 0,9 s.',
    abilName: 'Panzazo celestial', desc: 'Súper (se carga con 5 nubes): vuela hasta el aliado con menos vida, esté donde esté, y cae de panza a su lado: 60 de daño a los rivales de alrededor. Deja una nube de 3×3 casillas durante 3 s que cura 20 de vida por segundo a tus personajes. A ★2 la nube dura 4 s y cura 30 por segundo. Habilidad «Cabeza en las nubes» (★3): como va volando, no le afecta nada de lo que haya en el suelo (hielo, brasas, lagos, charcos), y su primer panzazo de cada ronda cura 100 de golpe a ese aliado.',
    lv: ['Desbloquea el súper: Panzazo celestial (60 de daño y nube que cura 20 por segundo durante 3 s).', 'La nube dura 4 s y cura 30 por segundo.', 'Cabeza en las nubes: no le afecta nada del suelo y su primer panzazo de la ronda cura 100 al aliado.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  glacius: { name: 'Glacius', cost: 5, role: 'Rey de las nieves', color: '#3f6fd8', hp: 950, atk: 72, range: 4, ortho: true, as: 1.65, ms: 0.75, abil: 'super', charge: 4,
    atkName: 'Obús real', atkDesc: 'dispara un obús al rival más lejano que tenga a tiro (hasta 4 casillas en vertical u horizontal): 72 de daño y la mitad a las casillas de al lado. Recarga 1,65 s. Pasiva «Golpe de gracia»: hace +30 % de daño a los rivales ralentizados o congelados.',
    abilName: 'Decreto helado', desc: 'Súper (se carga con 4 ataques): cae un iceberg en la zona de 2×2 con más rivales: daño ×2,5 y los ralentiza 2 s. A ★2 el daño es ×3,25. A ★3 además los congela 1 s y deja el suelo helado 3 s, que ralentiza a quien lo pise.',
    lv: ['Desbloquea el súper: Decreto helado (iceberg 2×2, daño ×2,5 y ralentiza 2 s).', 'El iceberg pega ×3,25.', 'El iceberg congela 1 s y deja el suelo helado 3 s.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  willson: { name: 'Willson', cost: 2, role: 'Camarero', color: '#d07a32', hp: 620, atk: 45, range: 2, ortho: true, as: 1.0, ms: 0.75, abil: 'super', charge: 5,
    atkName: 'Plato volador', atkDesc: 'lanza un plato de su bandeja como un disco contra un rival hasta 2 casillas en vertical u horizontal: 45 de daño. Recarga 1 s.',
    abilName: '¡Marchando un café!', desc: 'Súper (se carga con 5 básicos): sirve un café al aliado con menos vida (en porcentaje), esté donde esté del campo: le cura un 25 % de su vida y le da +25 % de velocidad de ataque durante 3 s. A ★3 sirve a 2 aliados. Habilidad «Galleta rota» (desde ★2): al caer se desmigaja y deja 3 migas en casillas libres de alrededor; el aliado que pise una se cura un 10 %.',
    lv: ['Desbloquea el súper: ¡Marchando un café!', '«Galleta rota»: al caer deja 3 migas que curan un 10 % al aliado que las pise.', 'El café se sirve a los 2 aliados con menos vida.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  dollix: { name: 'Dollix', cost: 2, role: 'Muñeca robot', color: '#ff3fa4', hp: 620, atk: 48, range: 2, ortho: true, as: 1.0, ms: 0.7, abil: 'super', charge: 5,
    atkName: 'Puño de muelle', atkDesc: 'su brazo sale disparado con un muelle contra un rival hasta 2 casillas en vertical u horizontal: 48 de daño. Recarga 1 s.',
    abilName: 'Hilos de marioneta', desc: 'Súper (se carga con 5 básicos): lanza sus hilos al rival al que está atacando; al darle se sueltan y lo controla 3 s: durante ese tiempo lucha para tu equipo, va hacia sus propios aliados y les pega en cuanto los tiene a tiro. Al jefe solo lo controla la mitad de tiempo. Habilidad «Juguete roto» (desde ★2): al caer, su cabeza estalla en chispas y aturde 1 s a los rivales pegados a ella.',
    lv: ['Desbloquea el súper: Hilos de marioneta.', '«Juguete roto»: al caer aturde 1 s a los rivales pegados.', 'Los golpes del rival controlado a sus aliados hacen un 25 % más.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  maxer: { name: 'Maxer 2.0', cost: 3, role: 'Piloto robot', color: '#22b8d8', hp: 620, atk: 55, range: 3, as: 1.0, ms: 0.6, abil: 'super', charge: 5,
    atkName: 'Disco de rueda', atkDesc: 'lanza uno de los discos de sus brazos con un barrido horizontal al rival a tiro más cercano (hasta 3 casillas, en vertical u horizontal): 55 de daño. Recarga 1 s.',
    abilName: 'Salida lanzada', desc: 'Súper (se carga con 5 básicos): se transforma en coche y arranca a toda velocidad en línea recta por su columna si tiene a alguien en ella; si no, por su fila (vertical siempre antes que horizontal), hasta el rival más lejano de esa línea, atropellando a todos los del camino (130 de daño a cada uno), y termina detrás del último (si no cabe, a un lado). Si al cargarlo no tiene ningún rival en su columna ni en su fila, corre mucho más rápido a ponerse en línea con el rival más cercano.',
    lv: ['Desbloquea el súper: Salida lanzada.', 'Cuanto más lejos, más duele el disco: 100 % a 1 casilla, 120 % a 2 y 145 % a 3.', 'Cada rival atropellado en el súper le da +12 % de daño y de velocidad de ataque durante 4 s (hasta +48 %).'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  duno: { name: 'Duno', cost: 3, role: 'Electricista', color: '#e0302a', hp: 650, atk: 65, range: 3, ortho: true, as: 1, ms: 0.7, abil: 'duno',
    atkName: 'Lanzar a Zip', atkDesc: 'lanza a Zip, la chispa roja que flota sobre su mano izquierda, contra un rival a 3 casillas en vertical u horizontal (nunca en diagonal): 65 de daño. Recarga 1 s.',
    abilName: 'Reacción en cadena', desc: 'No tiene súper. Cada 5 golpes de Zip al mismo rival, lo paraliza 0,8 segundos. Si hay rivales pegados a él (a una casilla en vertical u horizontal), un rayo rojo los encadena y también los paraliza, y así sigue de uno a otro mientras haya rivales pegados. Todos los encadenados se paralizan a la vez.',
    lv: ['Cada 5 golpes al mismo rival: reacción en cadena que paraliza 0,8 segundos.', 'La parálisis dura 2 segundos.', 'Los encadenados además se queman mientras están paralizados: 30 de daño por segundo (60 en total).'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  glop: { name: 'Blob', cost: 3, role: 'Glotón maldito', color: '#5b3f8c', hp: 950, atk: 40, range: 2, ortho: true, as: 0.6, ms: 0.7, abil: 'glop',
    atkName: 'Tenedor y cuchillo', atkDesc: 'con un rival pegado le pincha con el tenedor (40 de daño, recarga 0,6 s). Si no hay nadie a 1 casilla, lanza el cuchillo a 2 casillas (53 de daño); el cuchillo se queda clavado en el rival, Blob va a por él, lo recupera y sigue con el tenedor.',
    abilName: 'Maldición', desc: 'No tiene súper. Cada pinchazo de tenedor maldice al rival. Si un rival maldito muere, en su casilla aparece una sombra gris de él que lucha para ti (con su súper y sus habilidades) hasta que acaba la ronda.',
    lv: ['Las sombras tienen el 15 % de la vida y del daño del rival, sin estrellas.', 'Las sombras tienen el 25 % de la vida y del daño.', 'Las sombras tienen las estrellas del rival.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  mauna: { name: 'Mauna', cost: 4, role: 'Gigante volcánico', color: '#e2452c', hp: 730, atk: 60, range: 2, as: 1.4, ms: 0.75, abil: 'super', charge: 7,
    atkName: 'Roca de lava', atkDesc: 'lanza una roca de su volcán a un rival hasta a 2 casillas (60 de daño, recarga 1,4 s) que rebota en la cabeza a un rival pegado en vertical u horizontal (no en diagonal), hasta 3 rivales en total. Si la roca golpea a 3 rivales, los 3 se queman 3 segundos (20 de daño por segundo).',
    abilName: 'Lluvia de meteoritos', desc: 'Súper (se carga con 7 básicos): sobre un rival empiezan a caer meteoritos. El fuego quema primero 1 casilla (120 de daño), al segundo se agranda a 2×2 (80) y al otro segundo a 3×3 (60). Cada rival solo recibe daño una vez.',
    lv: ['Desbloquea el súper: Lluvia de meteoritos.', 'La primera roca de cada ronda rebota sí o sí en 3 rivales (los más cercanos, estén donde estén).', 'La roca siempre quema: 10 por segundo si golpea a 1 rival, 20 si golpea a 2 y 30 si golpea a 3 (3 segundos).'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
  artur: { name: 'Artur', cost: 2, role: 'Caballero fantasma', color: '#4aa8ff', hp: 720, atk: 65, range: 3, as: 1.3, ms: 0.7, abil: 'super', charge: 4,
    atkName: 'Hacha errante', atkDesc: 'lanza su hacha a un rival hasta a 3 casillas (65 de daño, recarga 1,3 s). Cada 5 hachas, la quinta se queda clavada y marca al rival 3 segundos: mientras dura, recibe un 10 % más de daño de Artur y de sus aliados.',
    abilName: 'Torbellino de espadas', desc: 'Súper (se carga con 4 básicos): lanza un torbellino de espadas hacia el rival; en un área de 2×2 casillas hace 52 de daño y manda a los rivales que pilla al fondo de su campo.',
    lv: ['Desbloquea el súper: Torbellino de espadas (52 de daño en 2×2 y los manda al fondo de su campo).', 'El rival marcado recibe un 15 % más de daño.', 'El rival marcado recibe un 20 % más de daño.'],
    all: ['pose', 'front', 'back', 'left', 'right', 'iso', 'top', 'bottom'] },
};
const SUMMONS = {
  maton: { name: 'Chico del barrio', cost: 0, role: 'Rival', color: '#8a8fb0', hp: 300, fixedHp: true, atk: 100, range: 1, as: 1.2, ms: 0.75, abil: 'none' },
  matonJefe: { name: 'El matón', cost: 0, role: 'Rival', color: '#d8485a', hp: 500, fixedHp: true, atk: 120, range: 1, as: 1.2, ms: 0.75, abil: 'none' },
  sombra: { name: 'Sombra', cost: 0, role: 'Invocación', color: '#9a9aa8', hp: 150, atk: 50, range: 1, as: 1.2, ms: 0.7, abil: 'none' },
  sombraT: { name: 'Sombra francotiradora', cost: 0, role: 'Invocación', color: '#9a9aa8', hp: 100, atk: 30, range: 4, ortho: true, as: 1.2, ms: 0.7, abil: 'none', proj: '#b9b9c8' },
  murci: { name: 'Murciélago salvaje', info: 'Muy poca vida, pero muerde rapidísimo', cost: 0, role: 'Rival', color: '#d8485a', hp: 70, fixedHp: true, atk: 70, range: 1, as: 0.3, ms: 0.6, abil: 'none' },   // historia de Barny (vida, daño y recarga pedidos por el usuario)
  buscador: { name: 'Buscador de amatistas', cost: 0, role: 'Rival', color: '#ffc22e', hp: 120, fixedHp: true, atk: 16, range: 1, as: 0.8, ms: 0.75, abil: 'none' },   // historia de las Profundidades, nivel 10 (como los esqueletos)
  // historia de las Nieves: soldados pingüinos (nivel 1), ninjas (4), armas de la fortaleza (7) y mercenarios (10)
  pingu: { name: 'Soldado pingüino', cost: 0, role: 'Rival', color: '#4a6fd8', hp: 300, fixedHp: true, atk: 100, range: 1, as: 1.2, ms: 0.75, abil: 'none' },
  pinguJefe: { name: 'Jefe de la manada', cost: 0, role: 'Rival', color: '#d8485a', hp: 500, fixedHp: true, atk: 120, range: 1, as: 1.2, ms: 0.75, abil: 'none' },
  ninja: { name: 'Ninja bandido', info: 'Rápido: corre hacia ti y no para de pegar', cost: 0, role: 'Rival', color: '#d8343f', hp: 260, fixedHp: true, atk: 60, range: 1, as: 0.7, ms: 0.5, abil: 'none' },
  ninjaK: { name: 'Ninja lanzakunáis', info: 'Lanza kunáis desde 3 casillas', cost: 0, role: 'Rival', color: '#f0a83a', hp: 180, fixedHp: true, atk: 45, range: 3, as: 1.2, ms: 0.65, abil: 'none', proj: '#dfe8f6' },
// historia de Los Reyes del Casino: fichas de ajedrez (nivel 1), colados (4) y ladrones (10)
  apeon: { name: 'Bufón peón', cost: 0, role: 'Rival', color: '#a78bfa', hp: 260, fixedHp: true, atk: 90, range: 1, as: 1.2, ms: 0.75, abil: 'none' },
  acaballo: { name: 'Vaquero caballo', info: 'Rápido: llega el primero y no para de pegar', cost: 0, role: 'Rival', color: '#a78bfa', hp: 280, fixedHp: true, atk: 70, range: 1, as: 0.7, ms: 0.45, abil: 'none' },
  aalfil: { name: 'Mago alfil', info: 'Lanza bolas de magia desde 3 casillas', cost: 0, role: 'Rival', color: '#a78bfa', hp: 180, fixedHp: true, atk: 60, range: 3, as: 1.2, ms: 0.7, abil: 'none', proj: '#d8c8ff' },
  atorre: { name: 'Samurái torre', info: 'Lento, pero con mucha vida y mucha fuerza', cost: 0, role: 'Rival', color: '#7a5ae0', hp: 560, fixedHp: true, atk: 140, range: 1, as: 1.5, ms: 1, abil: 'none' },
  colado: { name: 'Vampiro de mentira', cost: 0, role: 'Rival', color: '#c89a4a', hp: 280, fixedHp: true, atk: 90, range: 1, as: 1.2, ms: 0.75, abil: 'none' },
  ganzua: { name: 'Forzudo de la banda', info: 'Aguanta mucho y pega muy fuerte', cost: 0, role: 'Rival', color: '#d8485a', hp: 480, fixedHp: true, atk: 130, range: 1, as: 1.4, ms: 0.85, abil: 'none' },
  ladron: { name: 'Ladrón', cost: 0, role: 'Rival', color: '#5a6ab8', hp: 165, fixedHp: true, atk: 26, range: 1, as: 0.8, ms: 0.75, abil: 'none' },
  tomate: { name: 'Camarera rival', info: 'Pega rápido con su bandeja', cost: 0, role: 'Rival', color: '#e8372c', hp: 230, fixedHp: true, atk: 60, range: 1, as: 0.8, ms: 0.7, abil: 'none' },
  zanahoria: { name: 'Chef rival', info: 'Ataca a dos casillas', cost: 0, role: 'Rival', color: '#ff8a1f', hp: 330, fixedHp: true, atk: 95, range: 2, as: 1.3, ms: 0.8, abil: 'none' },
  cucaracha: { name: 'Gorrón', info: 'Cena siempre y no paga nunca', cost: 0, role: 'Rival', color: '#8a4a22', hp: 260, fixedHp: true, atk: 75, range: 1, as: 1, ms: 0.6, abil: 'none' },
  factura: { name: 'Agente de embargos', cost: 0, role: 'Rival', color: '#c8b88a', hp: 115, fixedHp: true, atk: 17, range: 1, as: 0.8, ms: 0.75, abil: 'none' },
  // historia de Los Sin Descanso: furtivos (nivel 2), piratas rivales (5), guardias del castillo (7) y fugados de la muerte (10)
  furtivo: { name: 'Cazador furtivo', info: 'Dispara desde 3 casillas', cost: 0, role: 'Rival', color: '#4a8a3a', hp: 190, fixedHp: true, atk: 48, range: 3, as: 1.2, ms: 0.65, abil: 'none', proj: '#f4e2b0' },
  furtivoG: { name: 'Jefe de los furtivos', info: 'Aguanta mucho y pega muy fuerte', cost: 0, role: 'Rival', color: '#6a8a2e', hp: 420, fixedHp: true, atk: 115, range: 1, as: 1.3, ms: 0.8, abil: 'none' },
  filib: { name: 'Pirata rival', info: 'Rápido: corre hacia ti y no para de pegar', cost: 0, role: 'Rival', color: '#d8283a', hp: 260, fixedHp: true, atk: 62, range: 1, as: 0.75, ms: 0.55, abil: 'none' },
  filibG: { name: 'Contramaestre', info: 'Lento, pero pega muy fuerte', cost: 0, role: 'Rival', color: '#8a94a8', hp: 500, fixedHp: true, atk: 140, range: 1, as: 1.5, ms: 0.95, abil: 'none' },
  guardia: { name: 'Guardia del castillo', info: 'Ataca a dos casillas', cost: 0, role: 'Rival', color: '#b82a3a', hp: 470, fixedHp: true, atk: 120, range: 2, as: 1.25, ms: 0.8, abil: 'none' },
  fugado: { name: 'Fugado de la muerte', cost: 0, role: 'Rival', color: '#7ae0d0', hp: 115, fixedHp: true, atk: 17, range: 1, as: 0.8, ms: 0.75, abil: 'none' },
  magoJ: { name: 'Ogul', cost: 0, role: 'Rival', color: '#7a4ae0', hp: 700, fixedHp: true, atk: 60, range: 1, as: 1.1, ms: 0.85, abil: 'none' },
  // historia de El Gran Circo: perrera (nivel 2), aspirantes (5), rivales del bar (7) y los payasos de Don Fabuloso (10)
  perrero: { name: 'Operario de la perrera', info: 'Trabaja rápido y no se cansa', cost: 0, role: 'Rival', color: '#ff9a2a', hp: 250, fixedHp: true, atk: 60, range: 1, as: 0.8, ms: 0.6, abil: 'none' },
  perreraG: { name: 'Sheriff de la perrera', info: 'Dispara desde 3 casillas y aguanta bastante', cost: 0, role: 'Rival', color: '#a8683a', hp: 380, fixedHp: true, atk: 95, range: 3, as: 1.3, ms: 0.8, abil: 'none', proj: '#ffe08a' },
  bala: { name: 'Hombre bala', info: 'Lento, pero con mucha vida y mucha fuerza', cost: 0, role: 'Rival', color: '#c8d0f0', hp: 520, fixedHp: true, atk: 135, range: 1, as: 1.5, ms: 0.95, abil: 'none' },
  trape: { name: 'Princesa del trapecio', info: 'Rapidísima, pero aguanta poco', cost: 0, role: 'Rival', color: '#2f6ae0', hp: 220, fixedHp: true, atk: 58, range: 1, as: 0.65, ms: 0.45, abil: 'none' },
  fuego: { name: 'Doctor Chispazo', info: 'Lanza frascos desde 3 casillas', cost: 0, role: 'Rival', color: '#7ad84a', hp: 260, fixedHp: true, atk: 75, range: 3, as: 1.4, ms: 0.75, abil: 'none', proj: '#8aff5a' },
  dardos: { name: 'Mal perdedor', info: 'Lanza cuchillos desde 2 casillas', cost: 0, role: 'Rival', color: '#7a3ad0', hp: 240, fixedHp: true, atk: 55, range: 2, as: 0.95, ms: 0.65, abil: 'none', proj: '#c89aff' },
  dardosG: { name: 'Campeona del bar', info: 'Aguanta mucho y pega muy fuerte', cost: 0, role: 'Rival', color: '#e83aa8', hp: 460, fixedHp: true, atk: 125, range: 1, as: 1.35, ms: 0.8, abil: 'none' },
  payaso: { name: 'Payaso de Don Fabuloso', cost: 0, role: 'Rival', color: '#d8283a', hp: 115, fixedHp: true, atk: 17, range: 1, as: 0.8, ms: 0.75, abil: 'none' },
  fabulosoJ: { name: 'Don Fabuloso', cost: 0, role: 'Rival', color: '#2faa6a', hp: 700, fixedHp: true, atk: 60, range: 1, as: 1.1, ms: 0.85, abil: 'none' },
  // historia de Los celestiales: rebeldes del inframundo (nivel 2), gente de la ciudad (3), cazadores de dragones (7) y toda la ciudad (10)
  infra: { name: 'Esqueleto del inframundo', info: 'Rápido: corre hacia ti y no para de pegar', cost: 0, role: 'Rival', color: '#d8283a', hp: 250, fixedHp: true, atk: 60, range: 1, as: 0.75, ms: 0.55, abil: 'none' },
  infraB: { name: 'Fantasma del inframundo', info: 'Lanza fuego fatuo desde 3 casillas', cost: 0, role: 'Rival', color: '#ff4a5a', hp: 210, fixedHp: true, atk: 55, range: 3, as: 1.25, ms: 0.7, abil: 'none', proj: '#ff6a2a' },
  infraG: { name: 'Rey de los fantasmas', info: 'Lento, pero con mucha vida y mucha fuerza', cost: 0, role: 'Rival', color: '#b83a2a', hp: 500, fixedHp: true, atk: 130, range: 1, as: 1.5, ms: 0.95, abil: 'none' },
  vecinoC: { name: 'Vecino asustado', info: 'Rápido, pero aguanta poco', cost: 0, role: 'Rival', color: '#8a9a5a', hp: 240, fixedHp: true, atk: 45, range: 1, as: 0.8, ms: 0.6, abil: 'none' },
  damaC: { name: 'Dama celestial', info: 'Lanza estrellas desde 3 casillas', cost: 0, role: 'Rival', color: '#ffc83a', hp: 220, fixedHp: true, atk: 50, range: 3, as: 1.3, ms: 0.7, abil: 'none', proj: '#ffe08a' },
  guardiaC: { name: 'Capitán de la guardia', info: 'Aguanta mucho y pega fuerte', cost: 0, role: 'Rival', color: '#e8a02a', hp: 480, fixedHp: true, atk: 95, range: 1, as: 1.3, ms: 0.8, abil: 'none' },
  anciano: { name: 'Sabio de la ciudad', info: 'Lanza hechizos desde 2 casillas', cost: 0, role: 'Rival', color: '#4a7ad8', hp: 300, fixedHp: true, atk: 60, range: 2, as: 1.1, ms: 0.8, abil: 'none', proj: '#8ac8ff' },
  cazaD: { name: 'Cazadora de dragones', info: 'Dispara desde 3 casillas', cost: 0, role: 'Rival', color: '#8a4ad0', hp: 190, fixedHp: true, atk: 48, range: 3, as: 1.2, ms: 0.65, abil: 'none', proj: '#c89aff' },
  cazaG: { name: 'Jefe de los cazadores', info: 'Aguanta mucho y pega muy fuerte', cost: 0, role: 'Rival', color: '#6a3a98', hp: 420, fixedHp: true, atk: 110, range: 1, as: 1.3, ms: 0.8, abil: 'none' },
  turbaD: { name: 'Dama de la ciudad', info: 'Lanza estrellas desde 3 casillas', cost: 0, role: 'Rival', color: '#ffc83a', hp: 145, fixedHp: true, atk: 36, range: 3, as: 1.3, ms: 0.75, abil: 'none', proj: '#ffe08a' },
  turbaC: { name: 'Vecino de la ciudad', cost: 0, role: 'Rival', color: '#8a9a5a', hp: 185, fixedHp: true, atk: 41, range: 1, as: 0.8, ms: 0.75, abil: 'none' },
  turbaG: { name: 'Guardia de la ciudad', cost: 0, role: 'Rival', color: '#e8a02a', hp: 290, fixedHp: true, atk: 49, range: 1, as: 0.8, ms: 0.75, abil: 'none' },
  cobrador: { name: 'El Cobrador', cost: 0, role: 'Rival', color: '#2f7a5a', hp: 700, fixedHp: true, atk: 60, range: 1, as: 1.1, ms: 0.85, abil: 'none' },
  donRuleta: { name: 'Don Ruleta', cost: 0, role: 'Rival', color: '#d8283a', hp: 700, fixedHp: true, atk: 60, range: 1, as: 1.1, ms: 0.85, abil: 'none' },
    lanzabolas: { name: 'Lanzabolas de nieve', info: 'No se mueve. Su bola también hace la mitad de daño alrededor', cost: 0, role: 'Arma', color: '#8fd4f4', hp: 170, fixedHp: true, atk: 80, range: 5, as: 2, ms: 1, abil: 'none', fixed: true },
  ballesta: { name: 'Ballesta de carámbanos', info: 'No se mueve. Llega a casi todo el campo y pega muy fuerte', cost: 0, role: 'Arma', color: '#9af0ff', hp: 120, fixedHp: true, atk: 140, range: 8, as: 2.6, ms: 1, abil: 'none', fixed: true },
  muneco: { name: 'Muñeco de nieve guardián', info: 'Aguanta muchísimo, pero anda despacio', cost: 0, role: 'Arma', color: '#f4f9ff', hp: 340, fixedHp: true, atk: 95, range: 1, as: 1.4, ms: 1.1, abil: 'none' },
  cristal: { name: 'Cristal helador', info: 'No se mueve. Te ralentiza durante 1,5 s', cost: 0, role: 'Arma', color: '#5ac8ff', hp: 190, fixedHp: true, atk: 40, range: 3, as: 2.4, ms: 1, abil: 'none', fixed: true },
  totem: { name: 'Robot reparador', info: 'No ataca: cada 3 s cura a los suyos', cost: 0, role: 'Arma', color: '#7dffb0', hp: 150, fixedHp: true, atk: 0, range: 1, as: 3, ms: 1, abil: 'none', fixed: true, heal: 60 },
  merc: { name: 'Mercenario', cost: 0, role: 'Rival', color: '#7a8a5a', hp: 108, fixedHp: true, atk: 14, range: 1, as: 0.8, ms: 0.75, abil: 'none' },
  mercJefe: { name: 'Jefe de los mercenarios', cost: 0, role: 'Rival', color: '#d8485a', hp: 216, fixedHp: true, atk: 22, range: 1, as: 0.8, ms: 0.75, abil: 'none' },
  // piezas que protegen a los jefes de la historia (MEC): mientras quede una en pie, el jefe casi no recibe daño (tools/blender/jefes_piezas.py)
  lanzabalones: { name: 'Máquina de saques', info: 'Cada pocos segundos marca a uno de los tuyos y le cae un balonazo. Si se aparta a tiempo, falla', cost: 0, role: 'Protege al jefe', color: '#ff8a2a', hp: 400, fixedHp: true, atk: 0, range: 1, as: 9, ms: 1, abil: 'none', fixed: true, pza: true },
  trofeo: { name: 'Trofeo de oro', info: 'Le da rabia: por cada trofeo en pie, el jefe pega un 30 % más', cost: 0, role: 'Protege al jefe', color: '#ffc23a', hp: 400, fixedHp: true, atk: 0, range: 1, as: 9, ms: 1, abil: 'none', fixed: true, pza: true },
  aro: { name: 'Canasta', info: 'Cada vez que encesta, el jefe gana un escudo', cost: 0, role: 'Protege al jefe', color: '#ff6a1f', hp: 400, fixedHp: true, atk: 0, range: 1, as: 9, ms: 1, abil: 'none', fixed: true, pza: true },
  valvula: { name: 'Tubería rota', info: 'Inunda la zona donde haya más de los tuyos: daño y van más lentos', cost: 0, role: 'Protege al jefe', color: '#4fd0ff', hp: 400, fixedHp: true, atk: 0, range: 1, as: 9, ms: 1, abil: 'none', fixed: true, pza: true },
  geoda: { name: 'Geoda de amatista', info: 'Cura al jefe todo el rato', cost: 0, role: 'Protege al jefe', color: '#b060ff', hp: 400, fixedHp: true, atk: 0, range: 1, as: 9, ms: 1, abil: 'none', fixed: true, pza: true },
  nido: { name: 'Nido de murciélagos', info: 'De él van saliendo murciélagos salvajes', cost: 0, role: 'Protege al jefe', color: '#7a5a9a', hp: 400, fixedHp: true, atk: 0, range: 1, as: 9, ms: 1, abil: 'none', fixed: true, pza: true },
  obelisco: { name: 'Obelisco real', info: 'Congela al que tenga más cerca', cost: 0, role: 'Protege al jefe', color: '#66ccff', hp: 400, fixedHp: true, atk: 0, range: 1, as: 9, ms: 1, abil: 'none', fixed: true, pza: true },
  tronco: { name: 'Tronco ninja', info: 'El jefe se cambia de sitio con él sin avisar', cost: 0, role: 'Protege al jefe', color: '#c98a4a', hp: 400, fixedHp: true, atk: 0, range: 1, as: 9, ms: 1, abil: 'none', fixed: true, pza: true },
  deposito: { name: 'Depósito helado', info: 'Al romperse explota: le quita vida al jefe, pero también a los tuyos que estén pegados', cost: 0, role: 'Protege al jefe', color: '#3a6fc0', hp: 400, fixedHp: true, atk: 0, range: 1, as: 9, ms: 1, abil: 'none', fixed: true, pza: true },
  peon: { name: 'Peón protector', info: 'Solo recibe daño la ficha que brilla, y va cambiando', cost: 0, role: 'Protege al jefe', color: '#a78bfa', hp: 400, fixedHp: true, atk: 0, range: 1, as: 9, ms: 1, abil: 'none', fixed: true, pza: true },
  alfil: { name: 'Alfil protector', info: 'Solo recibe daño la ficha que brilla, y va cambiando', cost: 0, role: 'Protege al jefe', color: '#a78bfa', hp: 400, fixedHp: true, atk: 0, range: 1, as: 9, ms: 1, abil: 'none', fixed: true, pza: true },
  torre: { name: 'Torre protectora', info: 'Solo recibe daño la ficha que brilla, y va cambiando', cost: 0, role: 'Protege al jefe', color: '#a78bfa', hp: 400, fixedHp: true, atk: 0, range: 1, as: 9, ms: 1, abil: 'none', fixed: true, pza: true },
  dadog: { name: 'Dado gigante', info: 'Saca un número del 1 al 6 y deja caer esos dados sobre los tuyos. Mira las casillas marcadas', cost: 0, role: 'Protege al jefe', color: '#e0343f', hp: 400, fixedHp: true, atk: 0, range: 1, as: 9, ms: 1, abil: 'none', fixed: true, pza: true },
  arofuego: { name: 'Aro de fuego', info: 'Quema una fila entera de tu campo. Mira las casillas marcadas', cost: 0, role: 'Protege al jefe', color: '#ff7a1a', hp: 400, fixedHp: true, atk: 0, range: 1, as: 9, ms: 1, abil: 'none', fixed: true, pza: true },
  horno: { name: 'Horno de galletas', info: 'No para de sacar galletas que curan al jefe', cost: 0, role: 'Protege al jefe', color: '#c8643a', hp: 400, fixedHp: true, atk: 0, range: 1, as: 9, ms: 1, abil: 'none', fixed: true, pza: true },
  barrilb: { name: 'Barril de bombas', info: 'Lanza una bomba que también salpica a los lados', cost: 0, role: 'Protege al jefe', color: '#8a5a34', hp: 400, fixedHp: true, atk: 0, range: 1, as: 9, ms: 1, abil: 'none', fixed: true, pza: true },
  canonj: { name: 'Cañón pirata', info: 'Dispara a una columna entera. Mira las casillas marcadas', cost: 0, role: 'Protege al jefe', color: '#5a6888', hp: 400, fixedHp: true, atk: 0, range: 1, as: 9, ms: 1, abil: 'none', fixed: true, pza: true },
  estand: { name: 'Estandarte del reino', info: 'Le da ánimos: cada pocos segundos el jefe gana un escudo', cost: 0, role: 'Protege al jefe', color: '#2f6fe0', hp: 400, fixedHp: true, atk: 0, range: 1, as: 9, ms: 1, abil: 'none', fixed: true, pza: true },
  esqueleto: { name: 'Esqueleto porteador', cost: 0, role: 'Invocación', color: '#e8dcc8', hp: 120, fixedHp: true, atk: 16, range: 1, as: 0.8, ms: 0.75, abil: 'none' },
  reno: { name: 'Reno fantasma', cost: 0, role: 'Invocación', color: '#5dffb8', hp: 250, fixedHp: true, atk: 30, range: 1, as: 0.4, ms: 0.42, abil: 'none' },
};
const PROJ = {
  osko: { kind: 'bone', color: '#5dffb8', size: .1, arc: .25, speed: 6, back: true },
  tanko: { kind: 'ball', color: '#ffb347', size: .09, arc: .5, speed: 7 },
  denton: { kind: 'shark', color: '#6fe8ff', size: .12, arc: .02, speed: 4.5 },
  pomona: { kind: 'apple', color: '#ffc54a', size: .1, arc: .45, speed: 6.5 },
  kairo: { kind: 'disc', color: '#ffb43a', size: .1, arc: .05, speed: 6, low: true },   // sale del suelo, bajo él
  sombraT: { color: '#c4c4d2', size: .08, arc: .08, speed: 8 },
};
const HIT_COLOR = { bolab: '#ff8a2a', rogue: '#45f5cf', gloop: '#b6ff2e', bushi: '#5dffb0' };
const VIEW_NAMES = { pose: 'Pose', left: 'Lateral izquierda', right: 'Lateral derecha', iso: 'Isométrica', front: 'Frente', q: '3/4', bq: '3/4 espalda', side: 'Perfil', back: 'Espalda', top: 'Arriba', top2: 'Arriba 2', bottom: 'Abajo', fronttop: 'Abajo frente', frontbottom: 'Abajo frente' };
const VIEW_ANGLES = { pose: [-25, 12], left: [-90, 6], right: [90, 6], iso: [-35, 30], front: [0, 6], q: [-45, 6], bq: [-135, 6], side: [-90, 6], back: [180, 6], top: [0, 70], top2: [180, 70], bottom: [0, -35], fronttop: [0, -30], frontbottom: [0, -30] };
const TYPES = Object.keys(CHARS).filter(k => !CHARS[k].wip);   // wip: personaje en preparación (aún sin modelo/imágenes): no sale en el juego, solo en el torneo
// TRÍOS: los personajes del mismo trío llevan la franja del nombre (abajo de la carta) del mismo color
const TRIOS = [
  ['La Manada Salvaje', '#d07a2a', ['tanko', 'denton', 'rix']], ['Los Sin Descanso', '#4fae9b', ['osko', 'jess', 'artur']], ['Clan del Loto', '#e0507a', ['kairo', 'bushi', 'nelu']],
  ['Los del Último Minuto', '#2f7de1', ['paira', 'ayew', 'istian']], ['Guardianes de Piedra', '#8a8f99', ['rogue', 'pomona', 'cromwan']], ['Los Visitantes', '#7fd13b', ['gloop', 'sise', 'eiv']],
  ['Hijos de la Selva', '#2e8b3e', ['sevora', 'bolab', 'mauna']], ['El Gran Circo', '#e8402e', ['clomny', 'barwinn', 'dirk']], ['Los de las Profundidades', '#8e5cd9', ['jaspe', 'barny', 'batisko']],
  ['Los Ecos', '#3b3f6e', ['orion', 'umbra', 'glop']], ['La Brigada del Fogón', '#f0a020', ['peipo', 'feiron', 'willson']], ['Los Engranajes', '#b5651d', ['fix', 'duno', 'kogi']], ['Circuito Prime', '#22b8d8', ['ogul', 'maxer', 'dollix']],
  ['Los Condenados', '#b8323a', ['caros', 'baltor', 'cerbi']],
  ['Soldados de las Nieves', '#7fd8ff', ['yuki', 'cryo', 'glacius']],
  ['Los celestiales', '#ffd86b', ['egis', 'serafo', 'nimbo']],
  ['Los Reyes del Casino', '#a78bfa', ['syle', 'treason', ...(CHARS.carl.wip ? [] : ['carl'])]],
  ['Juguetes rotos', '#c23a3a', ['joki', 'gabriel']],
];
for (const [n, c, l] of TRIOS) for (const t of l) if (CHARS[t]) { CHARS[t].trio = n; CHARS[t].trioColor = c; }
// fondo del visor 3D del bestiario según el trío
const TRIO_BG = { 'El Gran Circo': 'circo', 'Los del Último Minuto': 'estadio', 'Guardianes de Piedra': 'piedra', 'La Brigada del Fogón': 'fogon', 'Los Ecos': 'ecos', 'Los Engranajes': 'engranajes',
  'Los Sin Descanso': 'sindescanso', 'Hijos de la Selva': 'selva', 'Clan del Loto': 'loto', 'La Manada Salvaje': 'manada', 'Los de las Profundidades': 'profundidades', 'Los Visitantes': 'visitantes', 'Circuito Prime': 'circuito',
  'Los celestiales': 'celestiales', 'Los Condenados': 'condenados', 'Juguetes rotos': 'juguetes', 'Los Reyes del Casino': 'juegos' };
// dónde está el suelo en cada foto (f: 0 arriba, 1 abajo) y cuánto se amplía (z): así el personaje parece estar de pie en él
const BG_POS = { circo: [.9, 1.35], estadio: [.88, 1.35], piedra: [.9, 1.3], fogon: [.92, 1.3], ecos: [.78, 1.3], engranajes: [.9, 1.3], sindescanso: [.86, 1.25], selva: [.86, 1.3], loto: [.88, 1.3], manada: [.8, 1.35], profundidades: [.88, 1.3], visitantes: [.86, 1.3], circuito: [.86, 1.25], celestiales: [.9, 1.3], condenados: [.88, 1.3], juguetes: [.78, 1.3], juegos: [.8, 1.3] };
function placeBg(bg) {   // coloca la foto para que el suelo quede justo donde pisa el personaje (82 % del alto del visor)
  const v = $('#viewer'); if (!bg) { v.style.backgroundImage = v.style.backgroundColor = ''; return; }
  const h = v.clientHeight; if (!h) return requestAnimationFrame(() => placeBg(bg));
  const [f, z0] = BG_POS[bg] || [.85, 1.25], z = bg === 'juguetes' || bg === 'juegos' ? Math.max(z0, v.clientWidth / h * 1.01) : z0, col = BG_COL[bg], u = new URL('assets/fondos/' + bg + '.webp', location.href).href;
  v.style.backgroundColor = col; v.style.backgroundImage = `linear-gradient(to bottom, transparent 75%, ${col}), url(${u})`;
  v.style.backgroundSize = `100% 100%, auto ${Math.round(z * h)}px`; v.style.backgroundRepeat = 'no-repeat';
  v.style.backgroundPosition = `0 0, center ${Math.round(.82 * h - f * z * h)}px`;
}
const BG_COL = {"celestiales": "#8f7fd8", "condenados": "#a03048", "juguetes": "#a05c40", "juegos": "#5f4a78", "circuito": "#3d379b", "circo": "#9c5640", "ecos": "#4b2f6a", "engranajes": "#785343", "estadio": "#73a028", "fogon": "#94654d", "loto": "#a0466e", "manada": "#786a39", "piedra": "#605052", "profundidades": "#5b3a57", "selva": "#7b891f", "sindescanso": "#432f7a", "visitantes": "#6a6ac4"};   // color del borde de abajo de cada fondo: sigue por debajo del visor
const TRIO_LADDER = () => [
  { lv: 3, items: [['foto', 'Foto especial del trío']] },
  { lv: 5, items: [['marco', 'Marco del trío']] },
  { lv: 8, items: [['historia', 'Modo historia del trío']] },
  { lv: 10, items: [['maestria', '']] },
];
const TRIO_MASTERY = {
  0: { key: 'manada', name: 'Rey de la Manada', plate: 'MANADA', bg: 'salvaje', lv: TRIO_LADDER() },
  1: { key: 'sindescanso', name: 'Por encima de mi cadáver', plate: 'SIN DESCANSO', bg: 't_sindescanso', lv: TRIO_LADDER() },
  3: { key: 'minuto', name: 'MVP', plate: 'ÚLTIMO MINUTO', bg: 'estadio', lv: TRIO_LADDER() },
  4: { key: 'piedra', name: 'Me has dejado de piedra', plate: 'PIEDRA', bg: 't_piedra', lv: TRIO_LADDER() },
  6: { key: 'selva', name: 'La ley de la jungla', plate: 'SELVA', bg: 't_selva', lv: TRIO_LADDER() },
  7: { key: 'circo', name: 'Que empiece el show', plate: 'CIRCO', bg: 't_circo', lv: TRIO_LADDER() },
  9: { key: 'ecos', name: 'Tu peor pesadilla', plate: 'ECOS', bg: 't_ecos', lv: TRIO_LADDER() },
  11: { key: 'engranajes', name: 'Todo encaja', plate: 'ENGRANAJES', bg: 't_engranajes', lv: TRIO_LADDER() },
  2: { key: 'loto', name: 'Flor de un día', plate: 'LOTO', bg: 't_loto', lv: TRIO_LADDER() },
  8: { key: 'profundidades', name: 'Nadie sale de la cueva', plate: 'PROFUNDIDADES', bg: 't_profundidades', lv: TRIO_LADDER() },
  10: { key: 'fogon', name: 'Menú del día: tú', plate: 'FOGÓN', bg: 't_fogon', lv: TRIO_LADDER() },
  5: { key: 'visitantes', name: 'No venimos en son de paz', plate: 'VISITANTES', bg: 't_visitantes', lv: TRIO_LADDER() },
  14: { key: 'nieves', name: 'Se avecina tormenta', plate: 'NIEVES', bg: 't_nieves', lv: TRIO_LADDER() },
  13: { key: 'condenados', name: 'Viaja al más allá', plate: 'CONDENADOS', bg: 't_condenados', lv: TRIO_LADDER() },
  15: { key: 'celestiales', name: 'Que baje Dios y lo vea', plate: 'CELESTIALES', bg: 't_celestiales', lv: TRIO_LADDER() },
  16: { key: 'juegos', name: 'Todo al rojo', plate: 'CASINO', bg: 't_juegos', lv: TRIO_LADDER() },
  12: { key: 'circuito', name: 'Error 404: piedad no encontrada', plate: 'CIRCUITO', bg: 't_circuito', lv: TRIO_LADDER() },
};
if (CHARS.carl.wip) delete TRIO_MASTERY[16];
// MAESTRÍA DE TRÍO: ids «trio:manada» / «trio:minuto» sirven de foto, marco y maestría; el lobby es su BACKS (salvaje / estadio)
const TRIO_KEYS = Object.fromEntries(Object.entries(TRIO_MASTERY).map(([i, M]) => [M.key, +i]));
const trioOf = id => { const [a, k] = String(id || '').split(':'); return a === 'trio' && k in TRIO_KEYS ? TRIO_KEYS[k] : null; };
const trioMinLv = i => Math.min(...TRIOS[i][2].map(t => owns(t) ? cardLv(t) : 0));
const trioHas = (i, lv) => i != null && !!TRIO_MASTERY[i] && (PROG.allPass || (isDevAcc() && !PROG.devNormal) || trioMinLv(i) >= lv);
const trioOfChar = t => TRIOS.findIndex(x => x[2].includes(t));
const trioPhoto = (M, c = TRIOS[TRIO_KEYS[M.key]][1]) => `<div class="ava" style="--fam:${c}"><img src="assets/ava/trio_${M.key}.webp?v=3" alt=""></div>`;
const trioLobby = M => `<div class="ava"><img src="assets/lobby_${M.key === 'manada' ? 'salvaje' : M.key === 'piedra' ? 't_piedra_3' : M.key === 'circo' ? 't_circo_3' : M.key === 'ecos' ? 't_ecos_2' : M.key === 'sindescanso' ? 't_sindescanso' : M.key === 'selva' ? 't_selva_3' : M.key === 'engranajes' ? 't_engranajes_2' : M.key === 'loto' ? 't_loto' : M.key === 'fogon' ? 't_fogon_2' : 'estadio'}.webp" alt="" style="object-fit:cover;object-position:50% 20%"></div>`;
const trioFrame = (M, c = TRIOS[TRIO_KEYS[M.key]][1]) => `<div class="afr afr-t${M.key}">${trioPhoto(M, c)}<i class="afr-im"></i><b class="afr-eng">${M.plate}</b></div>`;
const trioC = t => (CHARS[t] && (CHARS[t].trioColor || CHARS[t].color)) || '#888';
const COLS = 5, ROWS = 8, MAX_UNITS = 6, WIN_ROUNDS = 3, ROUND_CAP = 60, ELIXIR_CAP = 20;
// ritmo de combate: todas las recargas x1,5 y los pasos x1,35 (mismas proporciones entre personajes)
const PACE = 1, MOVE_PACE = 1.35;   // PACE: las recargas son exactamente las del diseño
const LVL_MULT = [0, 1, 1.3, 1.6], LVL_SCALE = [0, 0.66, 0.71, 0.77];
const FRONT_ROLES = ['Tanque', 'Luchador', 'Defensor', 'Asesino', 'Pistolera'];
const PAIRA_MIN = .25;
const rangeOf = (type, L) => G.rule === 'cuerpo' && CHARS[type] ? 1 : G.rule === 'tirador' && CHARS[type] ? rangeBase(type, L) + 2 : rangeBase(type, L);
const rangeBase = (type, L) => { const d = CHARS[type] || SUMMONS[type]; if (type === 'fix') return [3, 5, 3][clamp(L || 1, 1, 3) - 1]; return d.range + (L >= 2 && (type === 'bolab' || type === 'jess') ? 1 : 0) + (L >= 2 && type === 'sevora' ? 2 : 0); };
const rangeTxt = (d, r) => d.cone ? `3×${r}` : r === 1 ? 'Melé' : r;
const rangeTag = (d, r) => d.cone ? 'Corta distancia' : r === 1 ? 'Cuerpo a cuerpo' : 'A distancia';
const paceTxt = d => +(d.as * PACE).toFixed(2) + 's';
// Tablero: imagen, esquinas de la rejilla 5x8 y cámara 3D ajustada a su perspectiva
const BOARD = { src: 'assets/tablero.webp', w: 962, h: 1024, corners: [[280, 267], [694, 266], [742, 780], [225, 781]],
  cam: { pos: [0.2313, 17.934, 18.81], rot: [-0.768588, 0.014848, -0.012653], fov: 24.1817 } };
// versión de las imágenes de un personaje que ha cambiado de modelo (el navegador guardaba la vieja en caché)
const IMGV = { gloop: 5, bushi: 3, bolab: 3, ogul: 3, rogue: 3, osko: 3, tanko: 3, denton: 3, pomona: 3, jess: 3, sevora: 3, cromwan: 3}, vq = t => IMGV[t] ? '?v=' + IMGV[t] : '';
const src = (t, v) => `assets/${t}_${v}.webp${vq(t)}`;

/* =========================================================
   UTILIDADES
   ========================================================= */
const $ = s => document.querySelector(s);
// AZAR DEL COMBATE: solo lo gasta el juego, mientras simula (withSimRng pone SIM). NUNCA se cambia Math.random: la librería 3D lo usa
// al crear objetos (y cuántos crea depende de si el modelo ya estaba cargado), y eso desincronizaba las partidas y las repeticiones.
let SIM = null;
const RND = () => SIM ? SIM() : Math.random();
const vrand = (a, b) => a + Math.random() * (b - a);   // azar SOLO visual o de sonido: no toca el del combate
const rand = (a, b) => a + RND() * (b - a);
const pick = a => a[Math.floor(RND() * a.length)];
const key = (c, r) => c + ',' + r;
const cheb = (a, b) => Math.max(Math.abs(a.c - b.c), Math.abs(a.r - b.r));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(RND() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const angDiff = (a, b) => { let d = (a - b) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };

function solveHomography(dst) {
  const sp = [[0, 0], [1, 0], [1, 1], [0, 1]], A = [], b = [];
  for (let i = 0; i < 4; i++) { const [x, y] = sp[i], [u, v] = dst[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); }
  for (let i = 0; i < 8; i++) {
    let p = i; for (let j = i + 1; j < 8; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
    [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let j = i + 1; j < 8; j++) { const f = A[j][i] / A[i][i]; for (let k = i; k < 8; k++) A[j][k] -= f * A[i][k]; b[j] -= f * b[i]; }
  }
  const h = new Array(8);
  for (let i = 7; i >= 0; i--) { let s = b[i]; for (let k = i + 1; k < 8; k++) s -= A[i][k] * h[k]; h[i] = s / A[i][i]; }
  return [...h, 1];
}
function invert3(m) {
  const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C;
  return [A / det, -(b * i - c * h) / det, (b * f - c * e) / det, B / det, (a * i - c * g) / det, -(a * f - c * d) / det, C / det, -(a * h - b * g) / det, (a * e - b * d) / det];
}
const Hm = solveHomography(BOARD.corners), Hinv = invert3(Hm);
const apply = (m, x, y) => { const w = m[6] * x + m[7] * y + m[8]; return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w]; };
const IMG = {};
// iconos dibujados (en vez de emojis): ic('candado'), ic('medalla', '#cd7f32')…
const ICOS = {
  candado: '<path d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="#1c1740" stroke-width="5.5"/><path d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="#dfe4f5" stroke-width="2.6"/><rect x="4" y="10" width="16" height="11.5" rx="3" C="#ffc93d"/><path d="M12 14v3.5" stroke="#1c1740" stroke-width="2.6"/>',
  medalla: '<path d="M6 2h4.500l3 8h-5zM18 2h-4.500l-3 8h5z" C="#4a8dff"/><circle cx="12" cy="15" r="7" C="#ffc93d"/><path d="m12 11 1.2 2.6 2.8.3-2.1 1.9.6 2.800L12 17.200l-2.5 1.4.6-2.800L8 13.900l2.8-.3z" fill="#fff"/>',
  gema: '<path d="M7 4h10l5 6-10 11L2 10z" C="#4fd8ff"/><path d="M2.5 10h19M9 10l3 10 3-10-3-5.500z" fill="none" stroke="#1c1740" stroke-width="1.2"/>',
  corona: '<path d="M3 19 2 7l5.5 4L12 4l4.5 7L22 7l-1 12z" C="#ffc93d"/>',
  estrella: '<path d="m12 2 3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.100l1.4-7L2 9.300l7-.8z" C="#ffc93d"/>',
  foto: '<rect x="2.5" y="4" width="19" height="16" rx="3" C="#7fd0ff"/><path d="m4 18 5-7 4 5 2.5-3 4.5 5z" fill="#2fae5c"/><circle cx="16.5" cy="8.5" r="2" fill="#ffd84a"/>',
  dado: '<rect x="3" y="3" width="18" height="18" rx="4.5" C="#fff"/><g fill="#1c1740"><circle cx="8" cy="8" r="1.7"/><circle cx="16" cy="8" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="8" cy="16" r="1.7"/><circle cx="16" cy="16" r="1.7"/></g>',
  frase: '<path d="M4 3h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5.5 5V16H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" C="#fff"/><path d="M6.5 7.500h11M6.5 11.500h7" stroke="#6a4bd8" stroke-width="2"/>',
  volumen: '<path d="M2.5 9H7l6-5.500v17L7 15H2.500z" C="#fff"/><path d="M16 8.500c2 2 2 5 0 7M18.8 5.500c3.6 3.7 3.6 9.3 0 13" fill="none" stroke="#ffc93d" stroke-width="2.2"/>',
  musica: '<path d="M9 5.5 20 3v13.500a3.3 3.3 0 1 1-2.6-3.200V7.700L11.6 9v9.500A3.3 3.3 0 1 1 9 15.300z" C="#ff9ad8"/>',
  espada: '<path d="M21.5 2.5 20 8l-9.5 9.5-4-4L16 4z" C="#e8eefc"/><path d="m4.5 12.5 7 7M7 17l-4 4" stroke="#1c1740" stroke-width="5"/><path d="m4.5 12.5 7 7M7 17l-4 4" stroke="#ffc93d" stroke-width="2.6"/>',
  huella: '<g C="#ffb36b"><ellipse cx="5" cy="11" rx="2.4" ry="3"/><ellipse cx="9.5" cy="6" rx="2.4" ry="3.2"/><ellipse cx="14.5" cy="6" rx="2.4" ry="3.2"/><ellipse cx="19" cy="11" rx="2.4" ry="3"/><path d="M12 11c3.5 0 6 4 6 6.5 0 4-3.5 3-6 3s-6 1-6-3C6 15 8.5 11 12 11z"/></g>',
  boton: '<rect x="2" y="5" width="20" height="13" rx="4" C="#4fd06a"/><path d="m12 9.5 8 7-3.7.4 1.9 3.6-2.4 1.1-1.7-3.700L12 20z" C="#fff"/>',
  reloj: '<circle cx="12" cy="12" r="9.5" C="#fff"/><path d="M12 6.500V12l4 2.5" fill="none" stroke="#6a4bd8" stroke-width="2.4"/>',
  calendario: '<rect x="2.5" y="4" width="19" height="17.5" rx="3" C="#fff"/><path d="M2.5 7a3 3 0 0 1 3-3h13a3 3 0 0 1 3 3v3h-19z" C="#ff5a5a"/><path d="M7 2v4M17 2v4" stroke="#1c1740" stroke-width="2.4"/><path d="M6.5 13.500h3M14.5 13.500h3M6.5 17.500h3M14.5 17.500h3" stroke="#6a4bd8" stroke-width="2.4"/>',
  lista: '<rect x="4" y="2.5" width="16" height="19" rx="2.5" C="#ffe9b8"/><path d="M8 8h8M8 12h8M8 16h5" stroke="#8a5a2c" stroke-width="2"/>',
  ver: '<circle cx="12" cy="12" r="10" C="#fff"/><path d="M9.5 7v10l8-5z" fill="#2fae5c"/>',
  enviar: '<path d="M2.5 11.5 21.5 3l-5 18-5-6.500z" C="#fff"/><path d="m11.5 14.5 10-11.5" stroke="#1c1740" stroke-width="1.4"/>',
  cartas: '<rect x="3" y="5" width="11" height="15.5" rx="2.2" transform="rotate(-10 8 13)" C="#ff7a7a"/><rect x="10" y="4" width="11" height="15.5" rx="2.2" transform="rotate(8 15 12)" C="#fff"/>',
  cambio: '<path d="M19.5 8A8.5 8.5 0 0 0 4 9.500M4.5 16A8.5 8.5 0 0 0 20 14.5" fill="none" stroke="#fff" stroke-width="2.8"/><path d="M20.5 3v6h-6zM3.5 21v-6h6z" fill="#fff"/>',
  papelera: '<path d="M5 8h14l-1.2 13.500H6.200z" C="#ff7a7a"/><path d="M3 6.500h18M9 6V3h6v3" fill="none" stroke="#fff" stroke-width="2.2"/>',
  escudo: '<path d="M12 2 21 5v7c0 5-4 8.5-9 10-5-1.5-9-5-9-10V5z" C="#4a8dff"/>',
  diana: '<circle cx="12" cy="12" r="10" C="#ff4a4a"/><circle cx="12" cy="12" r="6.5" fill="#fff"/><circle cx="12" cy="12" r="3" fill="#ff4a4a"/>',
  calavera: '<path d="M12 2c5.5 0 9 3.8 9 8.5 0 3-1.5 5-3.5 6.200V21h-11v-4.300C4.5 15.5 3 13.5 3 10.5 3 5.8 6.5 2 12 2z" C="#fff"/><g fill="#1c1740"><circle cx="8.3" cy="11" r="2.3"/><circle cx="15.7" cy="11" r="2.3"/><path d="m12 13.5 1.3 2.500h-2.600z"/></g>',
  llave: '<circle cx="7.5" cy="8" r="5.5" C="#ffc93d"/><circle cx="7.5" cy="8" r="2" fill="#1c1740"/><path d="m11 11.5 10 9.500M16.5 16.500l3-3" stroke="#1c1740" stroke-width="5"/><path d="m11 11.5 10 9.500M16.5 16.500l3-3" stroke="#ffc93d" stroke-width="2.6"/>',
};
const ic = (k, c = '') => `<svg class="ici" viewBox="0 0 24 24" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${(ICOS[k] || '').replace(/ C="([^"]+)"/g, (m, d) => ` fill="${c && k === 'medalla' && d === '#ffc93d' ? c : d}" stroke="#1c1740" stroke-width="1.8"`)}</svg>`; window.__ic = ic;
const load = url => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(url); i.src = url; });

/* =========================================================
   SONIDO
   ========================================================= */
let ac = null;
// AJUSTES DE SONIDO (se guardan en el móvil). Volúmenes de 0 a 100.
const SET_KEY = 'bdb_ajustes_v1';
const SET = Object.assign({ dmgNums: true, mute: false, master: 100, music: 100, battle: 100, chars: 100, ui: 100 },
  (() => { try { return JSON.parse(localStorage.getItem(SET_KEY)) || {}; } catch (e) { return {}; } })());
const pxRatio = () => SET.low ? 1 : Math.min(devicePixelRatio || 1, 2);
window.__lowGfx = !!SET.low;   // gráficos bajos: sin sombras y a menos resolución (models.js lo lee)
const applyCb = () => document.body.classList.toggle('cb', !!SET.cb);   // modo daltónico: paleta azul/naranja (rival con rayas), curación en celeste, derrota en violeta y más saturación
applyCb();
const saveSet = () => { try { localStorage.setItem(SET_KEY, JSON.stringify(SET)); } catch (e) { } };
let sfxCat = 'ui';
function tone(f, d = 0.08, type = 'square', v = 0.04, slide = 1, delay = 0) {
  if (G.ff) return;   // avance rápido de la repetición: sin sonido
  v *= SET.mute ? 0 : (SET.master / 100) * ((SET[sfxCat] ?? 100) / 100);
  if (!ac || v < 0.0002) return;
  const t0 = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0);
  if (slide !== 1) o.frequency.exponentialRampToValueAtTime(f * slide, t0 + d);
  g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + d + 0.02);
}
const sfx = {
  place: () => { tone(520, .08, 'triangle', .07, 1.5); tone(780, .08, 'triangle', .05, 1.3, .06); },
  merge: () => [660, 880, 1100, 1320].forEach((f, i) => tone(f, .1, 'triangle', .06, 1, i * .06)),
  no: () => tone(180, .15, 'sawtooth', .04, .7),
  click: () => tone(700, .04, 'square', .03),
  hit: () => tone(vrand(150, 220), .06, 'square', .025, .5),
  slash: () => tone(vrand(1400, 1700), .09, 'sawtooth', .018, .35),
  shoot: () => tone(vrand(900, 1100), .07, 'triangle', .02, .5),
  super: () => { tone(300, .25, 'sawtooth', .05, 3); tone(600, .25, 'triangle', .04, 2, .05); },
  boom: () => tone(120, .3, 'sawtooth', .06, .3),
  die: () => tone(400, .2, 'triangle', .05, .3),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .18, 'triangle', .07, 1, i * .11)),
  lose: () => [440, 392, 330, 262].forEach((f, i) => tone(f, .2, 'triangle', .06, 1, i * .13)),
  round: () => { tone(392, .12, 'square', .04); tone(523, .16, 'square', .04, 1, .12); },
};
// cada sonido pertenece a una categoría de los ajustes
const SFX_CAT = { click: 'ui', place: 'ui', merge: 'ui', no: 'ui', hit: 'battle', boom: 'battle', die: 'battle', win: 'battle', lose: 'battle', round: 'battle', slash: 'chars', shoot: 'chars', super: 'chars' };
for (const k in sfx) { const f = sfx[k]; sfx[k] = (...a) => { sfxCat = SFX_CAT[k] || 'ui'; f(...a); }; }
function initAudio() { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } if (ac && ac.state === 'suspended') ac.resume(); if (ac && MUS.want && !MUS.timer) musicPlay(MUS.want); }
/* ---------- MÚSICA: hecha por el propio juego (sin archivos), una por escenario. Volumen en Ajustes → Música de fondo ----------
   Cada tema: tempo, escala (notas MIDI de la tónica), progresión de acordes (grados), timbres y si lleva percusión. */
const THEMES = {
  lobby:  { bpm: 92,  root: 60, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 5, 3, 4], lead: 'triangle', bass: 'sine', drums: 0, mel: [4, 2, 0, 2, 4, 4, 4, -1, 2, 2, 2, -1, 4, 7, 7, -1] },
  board:  { bpm: 108, root: 57, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 2, 6], lead: 'triangle', bass: 'triangle', drums: 1, mel: [0, 2, 4, 2, 7, -1, 4, 2, 0, 2, 4, 4, 2, -1, 0, -1] },          // bosque
  board2: { bpm: 116, root: 62, scale: [0, 2, 3, 5, 7, 9, 10], prog: [0, 6, 3, 4], lead: 'square', bass: 'triangle', drums: 2, mel: [0, -1, 3, 4, 7, -1, 4, 3, 0, -1, 3, 4, 3, 1, 0, -1] },            // templo de la jungla
  board3: { bpm: 124, root: 52, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 3, 5, 4], lead: 'sawtooth', bass: 'square', drums: 3, mel: [7, 7, 4, -1, 7, 9, 7, 4, 2, 2, 0, -1, 2, 4, 2, -1] },        // ciudad
  board4: { bpm: 104, root: 65, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 3, 4, 3], lead: 'triangle', bass: 'sine', drums: 1, mel: [4, -1, 4, 5, 7, -1, 5, 4, 2, -1, 2, 4, 2, 0, 0, -1] },             // playa
  // ESTADIOS: una para cada uno. mel = 4 compases de corcheas (grados de la escala, «-» = se mantiene); bat = batería en semicorcheas (b bombo, c caja, h charles, p palmada)
  est_nieve:    { bpm: 100, root: 62, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 4, 5, 3], voz: 'campana', bajo: 'largo', colchon: .022, arp: 'campanitas', bat: { b: 'x.......x.......', h: 'x.x.x.x.x.x.x.x.' }, hv: .035, mel: '4 - 2 4 7 - 4 - | 6 - 4 6 8 - 6 - | 7 - 5 7 9 - 7 5 | 5 4 3 4 5 - - -' },
  est_casino:   { bpm: 138, root: 57, scale: [0, 2, 3, 5, 7, 9, 10], prog: [0, 3, 0, 4], swing: .33, voz: 'triangle', bajo: 'paseo', arp: 'acordes', bat: { b: 'x.......x.......', c: '....x.......x...', h: 'x...x.x.x...x.x.' }, mel: '4 - 6 4 - 2 0 - | 5 - 7 5 - 4 3 - | 4 2 4 6 7 - 6 4 | 6 - 4 3 2 1 0 -' },
  est_cuevas:   { bpm: 84, root: 52, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 3, 4], voz: 'sine', eco: 3, bajo: 'largo', colchon: .03, arp: 'gotas', bat: { b: 'x.........x.....' }, mel: '0 - - 4 - - 2 - | 5 - - 7 - - - 4 | 3 - - 5 - - 7 - | 4 - - 6 - - 1 -' },
  est_minuto:   { bpm: 126, root: 60, scale: [0, 2, 4, 5, 7, 9, 10], prog: [0, 3, 6, 0], voz: 'sawtooth', bajo: 'marcha', arp: '', bat: { b: 'x...x.......x...', p: '........x.......', h: '..x...x...x...x.' }, mel: '0 0 2 4 - 4 2 4 | 5 5 4 3 - 5 7 - | 6 6 5 6 8 - 6 5 | 7 - 4 2 0 - - -' },
  est_desierto: { bpm: 112, root: 57, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 6, 5, 4], voz: 'silbido', bajo: 'galope', arp: 'guitarra', bat: { b: 'x.......x.......', h: 'x.xxx.xxx.xxx.xx' }, hv: .03, mel: '0 4 4 - 3 4 - - | 6 8 8 - 6 5 - - | 5 7 7 - 8 7 5 - | 4 - 5 4 3 2 1 -' },
  est_infierno: { bpm: 146, root: 50, scale: [0, 1, 3, 5, 7, 8, 10], prog: [0, 1, 0, 6], voz: 'square', bajo: 'metal', bv: .2, arp: '', bat: { b: 'x.xxx.x.x.xxx.x.', c: '....x.......x...', h: 'x...x...x...x...' }, mel: '0 - 2 0 4 - 3 2 | 1 - 3 1 5 - 4 3 | 7 - 4 2 3 - 2 1 | 6 - 5 4 3 2 1 -' },
  est_cielo:    { bpm: 78, root: 65, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 2, 3, 4], voz: 'campana', bajo: 'largo', colchon: .035, arp: 'arpa', bat: {}, mel: '4 - - - 7 - - - | 6 - - - 4 - 2 - | 5 - - - 7 - 9 - | 8 - - - - - 4 -' },
  est_circo:    { bpm: 132, root: 60, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 4, 4, 0], voz: 'square', bajo: 'marcha', arp: 'organillo', bat: { b: 'x.......x.......', p: '....x.......x...', h: '..x...x...x...x.' }, hv: .03, mel: '7 6 7 6 5 - 4 - | 4 3 4 3 2 - 1 - | 1 2 3 4 5 6 8 - | 7 - 4 - 7 - - -' },
  est_cementerio: { bpm: 96, root: 55, scale: [0, 2, 3, 5, 7, 8, 11], prog: [0, 3, 5, 4], voz: 'theremin', bajo: 'paseo', colchon: .02, arp: 'huesos', bat: { b: 'x.........x.....', h: '....x.......x...' }, hv: .025, mel: '0 - - 2 4 - 3 2 | 3 - - 5 7 - - - | 5 - 4 5 7 - 5 - | 4 - 6 - 8 - 7 -' },
  est_loto:     { bpm: 92, root: 62, scale: [0, 2, 4, 7, 9, 12, 14], prog: [0, 4, 1, 3], voz: 'koto', bajo: 'largo', colchon: .018, arp: 'koto', bat: { b: 'x.....x...x.....', p: '............x...' }, bv: .24, mel: '4 - 3 4 5 - - - | 4 3 2 - 1 - 2 - | 3 - 4 - 5 - 4 3 | 2 - 1 - 0 - - -' },
  est_espacio:  { bpm: 118, root: 53, scale: [0, 2, 4, 6, 7, 9, 11], prog: [0, 1, 5, 4], voz: 'triangle', eco: 2, bajo: 'galope', colchon: .022, arp: 'laser', bat: { b: 'x...x...x...x...', c: '....x.......x...', h: '..x...x...x...x.' }, hv: .035, mel: '0 - 4 - 3 - 7 - | 6 - 5 3 4 - - - | 2 - 5 - 7 - 9 - | 8 - 7 6 4 - 2 -' },
  est_ecos:     { bpm: 88, root: 49, scale: [0, 2, 3, 5, 7, 8, 11], prog: [0, 5, 0, 4], voz: 'theremin', eco: 2, bajo: 'largo', colchon: .03, arp: 'gotas', bat: { b: 'x.....x.........', h: '............x...' }, hv: .025, mel: '4 - - 3 2 - - - | 5 - - 4 3 - 1 - | 2 - 3 - 4 - 7 - | 6 - - - 4 - - -' },
  est_juguetes: { bpm: 120, root: 67, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 3, 1, 4], voz: 'campana', bajo: 'marcha', arp: 'campanitas', bat: { b: 'x.......x.......', p: '....x.......x...' }, bv: .2, mel: '4 2 4 2 0 - 2 - | 5 3 5 3 1 - 3 - | 3 4 5 3 1 2 3 - | 4 - 6 - 7 - - -' },
  est_navidad:  { bpm: 112, root: 65, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 3, 4, 0], voz: 'campana', bajo: 'marcha', colchon: .018, arp: 'campanitas', bat: { b: 'x.......x.......', h: 'x.x.x.x.x.x.x.x.' }, hv: .045, mel: '4 - 5 4 2 - 0 - | 3 - 5 7 5 - 3 - | 4 - 6 8 6 - 4 - | 7 - 4 2 0 - - -' },
  est_olimpo:   { bpm: 90, root: 62, scale: [0, 2, 4, 5, 7, 9, 10], prog: [0, 6, 3, 0], voz: 'sawtooth', bajo: 'marcha', colchon: .024, arp: 'arpa', bat: { b: 'x.....x.x.......', p: '............x...' }, mel: '0 - 4 - 7 - 6 5 | 6 - 8 - 6 - 4 - | 5 - 7 - 5 4 3 - | 4 - - 2 0 - - -' },
  est_cueva:    { bpm: 104, root: 50, scale: [0, 3, 5, 7, 10, 12, 15], prog: [0, 0, 2, 3], voz: 'silbido', bajo: 'galope', arp: 'huesos', bat: { b: 'x..x..x.x..x..x.', p: '....x.......x...' }, bv: .4, mel: '0 - 2 3 4 - - - | 3 - 2 0 - - 1 - | 4 - 5 4 3 - 2 - | 3 - 1 - 0 - - -' },
  est_heroes:   { bpm: 134, root: 60, scale: [0, 2, 4, 5, 7, 9, 10], prog: [0, 3, 6, 4], voz: 'sawtooth', bajo: 'galope', arp: 'acordes', bat: { b: 'x...x...x...x...', c: '....x.......x...', h: '..x...x...x...x.' }, mel: '0 - 0 4 - - 7 - | 5 - 5 7 - - 9 - | 8 - 6 - 8 - 9 8 | 7 - - - 4 - - -' },
  est_lava:     { bpm: 140, root: 48, scale: [0, 2, 3, 5, 7, 8, 11], prog: [0, 5, 3, 4], voz: 'square', bajo: 'metal', bv: .3, arp: '', bat: { b: 'x..x..x.x..x..x.', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, hv: .03, mel: '7 - 7 6 7 - 4 - | 5 - 5 4 5 - 2 - | 3 4 5 7 5 - 3 - | 4 - 6 - 8 - 6 -' },
  est_musica:   { bpm: 126, root: 57, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 2, 6], voz: 'sawtooth', eco: 1, bajo: 'galope', colchon: .02, arp: 'laser', bat: { b: 'x...x...x...x...', p: '....x.......x...', h: '..x...x...x...x.' }, hv: .05, mel: '7 - 7 4 - 4 7 - | 9 - 7 5 - 5 7 - | 6 - 4 2 - 4 6 - | 8 - 6 4 - 6 8 -' },
  est_dulce:    { bpm: 128, root: 67, scale: [0, 2, 4, 7, 9, 12, 14], prog: [0, 3, 1, 4], voz: 'square', bajo: 'marcha', arp: 'organillo', bat: { b: 'x.......x.......', p: '....x..x....x...', h: '..x...x...x...x.' }, hv: .03, mel: '2 3 4 - 2 - 0 - | 3 4 5 - 3 - 1 - | 4 - 3 2 3 - 1 - | 2 - 0 - 0 - - -' },
  est_historia: { bpm: 98, root: 59, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 4, 5, 3], voz: 'triangle', eco: 1, bajo: 'paseo', colchon: .026, arp: 'arpa', bat: { b: 'x.......x.x.....', h: '....x.......x...' }, hv: .03, mel: '0 - 2 4 7 - - 6 | 4 - 6 8 - - 7 - | 5 - 7 9 - 8 7 5 | 7 - 5 4 3 - 4 -' },
  est_zombi:    { bpm: 100, root: 45, scale: [0, 2, 3, 5, 7, 8, 11], prog: [0, 4, 3, 5], voz: 'sine', eco: 2, bajo: 'marcha', colchon: .03, arp: 'gotas', bat: { b: 'x.....x.x.......', c: '........x.......' }, bv: .35, mel: '0 - - 1 - - 0 - | 2 - 1 - 0 - - 6 | 4 - - 3 - - 2 - | 1 - - 0 - - - -' },
  boss:   { bpm: 136, root: 48, scale: [0, 2, 3, 5, 7, 8, 11], prog: [0, 5, 6, 4], lead: 'sawtooth', bass: 'sawtooth', drums: 3, mel: [0, 3, 7, 3, 8, 7, 3, 0, 6, 4, 2, 4, 7, -1, 7, -1] },
};
const MUS = { want: null, cur: null, timer: null, gain: null, step: 0, next: 0 };
const musVol = () => SET.mute ? 0 : (SET.master / 100) * (SET.music / 100) * .55;
function musicSetVol() { if (MUS.gain && ac) MUS.gain.gain.setTargetAtTime(musVol(), ac.currentTime, .1); }
function musNote(f, t, d, type, v, dest) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(dest); o.start(t); o.stop(t + d + .05); }
function musNoise(t, d, v, hp, dest) { const n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'highpass'; f.frequency.value = hp; g.gain.value = v; s.connect(f).connect(g).connect(dest); s.start(t); }
const midi = m => 440 * Math.pow(2, (m - 69) / 12);
// un paso (semicorchea) de la música de un estadio
function musEstadio(T, st, t, s16, out) {
  const M = T._m || (T._m = T.mel.split('|').flatMap(b => b.trim().split(/ +/)).map(x => x === '-' ? null : +x)), pos = st % 16, bar = Math.floor(st / 16) % 4, deg = T.prog[bar], sc = T.scale, hz = (d, o = 0) => midi(T.root + sc[((d % 7) + 7) % 7] + 12 * (Math.floor(d / 7) + o)), vuelta = Math.floor(st / 64) % 4;
  if (T.swing && pos % 4 === 2) t += s16 * 4 * (T.swing / 2);   // corcheas con balanceo (jazz)
  const n = (f, d, tipo, v, k = 0) => musNote(f, t + k, d, tipo, v, out), camp = (f, d, v) => { n(f, d, 'sine', v); n(f * 2.01, d * .5, 'sine', v * .35); n(f * 5.4, d * .12, 'sine', v * .15); };
  // bajo
  if (T.bajo === 'largo') { if (pos % 8 === 0) n(hz(deg, -1), s16 * 8, 'sine', .17); }
  else if (T.bajo === 'paseo') { if (pos % 4 === 0) n(hz(deg + [0, 2, 4, 5][pos / 4], -1), s16 * 3.6, 'triangle', .17); }
  else if (T.bajo === 'marcha') { if (pos % 4 === 0) n(hz(deg + (pos % 8 ? 4 : 0), -1), s16 * 2.6, 'triangle', .17); }
  else if (T.bajo === 'galope') { if ('x.xxx.xx'[pos % 8] === 'x') n(hz(deg + (pos === 12 ? 4 : 0), -1), s16 * 1.4, 'triangle', .13); }
  else if (T.bajo === 'metal' && 'x.xxx.x.'[pos % 8] === 'x') { n(hz(deg, -1), s16 * 1.3, 'sawtooth', .042); n(hz(deg + 4, -1), s16 * 1.3, 'sawtooth', .024); }
  // acorde de fondo y acompañamiento
  if (T.colchon && pos === 0) for (const d of [0, 2, 4]) { n(hz(deg + d), s16 * 17, 'triangle', T.colchon); n(hz(deg + d) * 1.004, s16 * 17, 'sine', T.colchon); }
  if (T.arp === 'campanitas') { if (pos % 4 === 2) camp(hz(deg + [0, 2, 4, 2][(pos - 2) / 4], 2), s16 * 4, .014); }
  else if (T.arp === 'acordes') { if (pos === 6 || pos === 12) for (const d of [2, 4, 6]) n(hz(deg + d), s16 * 1.6, 'triangle', .03); }
  else if (T.arp === 'gotas') { if ([3, 7, 10, 14].includes(pos)) { const f = hz(deg + [4, 2, 7, 9][(pos + bar) % 4], 2); n(f, s16 * 1.2, 'sine', .022); n(f, s16 * 1.2, 'sine', .009, s16 * 3); } }
  else if (T.arp === 'guitarra') { if (pos % 2 === 0) n(hz(deg + [0, 4, 7, 4, 9, 7, 4, 2][pos / 2]), s16 * 1.7, 'triangle', .04); }
  else if (T.arp === 'arpa') n(hz(deg + [0, 2, 4, 7, 9, 11, 14, 11, 9, 7, 4, 2, 4, 7, 4, 2][pos]), s16 * 4, 'triangle', .026);
  else if (T.arp === 'organillo') { if (pos % 4 === 2) for (const d of [2, 4, 7]) n(hz(deg + d), s16 * 1.3, 'square', .009); }   // circo: el «chin» del pasacalles
  else if (T.arp === 'huesos') { if ('..x..xx...x..x.x'[pos] === 'x') n(hz(deg + [4, 7, 2, 9][(pos + bar) % 4], 1), .09, 'triangle', .06); }   // cementerio: xilófono de huesos
  else if (T.arp === 'koto') { if ([0, 3, 6, 8, 11].includes(pos)) n(hz(deg + [0, 2, 4, 6, 3][[0, 3, 6, 8, 11].indexOf(pos)]), s16 * 5, 'triangle', .03); }
  else if (T.arp === 'laser') n(hz(deg + [0, 4, 7, 4, 9, 7, 11, 7][pos % 8], 1), s16 * 1.1, 'square', .008);
  // melodía: descansa en una de cada cuatro vueltas para que no canse
  if (pos % 2 === 0 && vuelta !== 3) {
    const i = bar * 8 + pos / 2, m = M[i];
    if (m !== null) {
      let l = 1; while (i + l < 32 && M[i + l] === null && l < 8) l++; const f = hz(m, 1), d = s16 * 2 * l;
      if (T.voz === 'campana') camp(f, Math.max(d, s16 * 5), .055);
      else if (T.voz === 'theremin') { n(f, d * 1.15, 'sine', .055); n(f * 1.012, d * 1.15, 'sine', .035); n(f * .5, d, 'triangle', .02); }
      else if (T.voz === 'koto') { n(f, Math.max(d, s16 * 6), 'triangle', .06); n(f * 2, s16 * 2, 'triangle', .022); n(f * 3, s16, 'sine', .012); }
      else if (T.voz === 'silbido') { n(f, d * 1.1, 'sine', .06); n(f * 1.006, d * 1.1, 'sine', .03); }
      else if (T.voz === 'sawtooth') { n(f, d * .95, 'sawtooth', .022); n(f / 2, d * .95, 'sawtooth', .02); n(hz(m + 2, 1), d * .95, 'triangle', .03); }
      else n(f, d * .95, T.voz, T.voz === 'square' ? .024 : .06);
      for (let e = 1; e <= (T.eco || 0); e++) n(f, d * .9, T.voz, .06 * Math.pow(.45, e), s16 * 3 * e);
    }
  }
  // batería
  const B = T.bat, da = k => B[k] && B[k][pos] === 'x';
  if (da('b')) { n(58, .18, 'sine', T.bv || .32); n(110, .05, 'sine', .15); }
  if (da('c')) musNoise(t, .12, .11, 1500, out);
  if (da('p')) for (const k of [0, .012, .026]) musNoise(t + k, .1, .09, 1100, out);
  if (da('h')) musNoise(t, .04, T.hv || .05, 7000, out);
}
function musicTick() {
  const T = THEMES[MUS.cur]; if (!T || !ac) return;
  const s16 = 60 / T.bpm / 4;
  while (MUS.next < ac.currentTime + .25) {
    if (T.voz) { musEstadio(T, MUS.step++, MUS.next, s16, MUS.gain); MUS.next += s16; continue; }
    const st = MUS.step, t = MUS.next, bar = Math.floor(st / 16) % T.prog.length, deg = T.prog[bar], pos = st % 16, sc = T.scale, nt = d => T.root + sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
    if (pos % 8 === 0) musNote(midi(nt(deg) - 12), t, s16 * 7.5, T.bass, .16, MUS.gain);                                     // bajo
    if (pos % 2 === 0) musNote(midi(nt(deg + [0, 2, 4, 2][(pos / 2) % 4])), t, s16 * 1.8, 'triangle', .045, MUS.gain);        // arpegio
    const m = T.mel[pos]; if (m >= 0 && (bar % 2 === 1 || pos < 8)) musNote(midi(nt(deg + m) + 12), t, s16 * 1.9, T.lead, T.lead === 'sawtooth' ? .03 : .05, MUS.gain);   // melodía
    if (T.drums) {
      if (pos % 4 === 0 && (T.drums > 1 || pos % 8 === 0)) musNote(T.drums === 3 ? 55 : 70, t, .18, 'sine', .35, MUS.gain);    // bombo
      if (pos % 8 === 4) musNoise(t, .12, .12, 1500, MUS.gain);                                                                  // caja
      if (pos % 2 === 1 && T.drums >= 2) musNoise(t, .04, .05, 7000, MUS.gain);                                                  // charles
    }
    MUS.step++; MUS.next += s16;
  }
}
function musicPlay(key) {
  MUS.want = key; if (!ac || !THEMES[key]) return;
  if (MUS.cur === key && MUS.timer) return;
  if (MUS.gain) { const g = MUS.gain; g.gain.setTargetAtTime(0, ac.currentTime, .15); setTimeout(() => g.disconnect(), 900); }
  MUS.gain = ac.createGain(); MUS.gain.gain.value = 0; MUS.gain.connect(ac.destination); MUS.gain.gain.setTargetAtTime(musVol(), ac.currentTime + .2, .4);
  MUS.cur = key; MUS.step = 0; MUS.next = ac.currentTime + .25;
  clearInterval(MUS.timer); MUS.timer = setInterval(musicTick, 60);
}
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume(); });

/* =========================================================
   LIENZOS Y PROYECCIÓN DEL TABLERO
   ========================================================= */
const canvas = $('#c'), ctx = canvas.getContext('2d'), fxc = $('#fx'), fx = fxc.getContext('2d');
let W = 0, Hs = 0, dpr = 1, S = 1, OX = 0, OY = 0;
// MIRROR: en el amistoso, el invitado ve el combate (que se simula siempre desde el lado del anfitrión) girado 180°
let MIRROR = false;
const gridToScreen = (gx, gy) => { if (MIRROR) { gx = COLS - gx; gy = ROWS - gy; } const [x, y] = apply(Hm, gx / COLS, 1 - gy / ROWS); return [OX + x * S, OY + y * S]; };
const screenToGrid = (sx, sy) => { const [u, v] = apply(Hinv, (sx - OX) / S, (sy - OY) / S); return MIRROR ? [COLS - u * COLS, ROWS - (1 - v) * ROWS] : [u * COLS, (1 - v) * ROWS]; };
function setMirror(on) { MIRROR = on; if (B3.scene) B3.scene.rotation.y = on ? Math.PI : 0; for (const u of units) if (u.lbl) u.lbl.el.className = 'lbl ' + (mine(u) ? 'p' : 'e'); }
const mine = u => (u.team === 'p') !== MIRROR;
/* TABLERO GIRADO (el invitado online): la escena entera está rotada 180°, pero los efectos calculan todo en casillas (W3). Lo que three.js mide «en el mundo» hay que pasarlo por aquí
   o sale apuntando al revés (le pasaba a la escarcha de Cryo, 27-12). Solo dibujo: no toca la partida */
const alTablero = v => MIRROR ? v.set(-v.x, v.y, -v.z) : v;   // del mundo a la escena girada (medio giro: vale también al revés)
const GIRO = new THREE.Quaternion(0, 1, 0, 0), deCara = m => { if (MIRROR) m.quaternion.premultiply(GIRO); return m; };   // para lo que va inclinado hacia la cámara con una rotación fija
{ const mira = THREE.Object3D.prototype.lookAt; THREE.Object3D.prototype.lookAt = function (x, y, z) {
  if (!MIRROR || this.isCamera) return mira.call(this, x, y, z);
  let o = this; while (o.parent) o = o.parent; if (o !== B3.scene) return mira.call(this, x, y, z);
  return x.isVector3 ? mira.call(this, -x.x, x.y, -x.z) : mira.call(this, -x, y, -z); }; }
const tileW = gy => { const a = gridToScreen(0, gy), b = gridToScreen(COLS, gy); return Math.hypot(b[0] - a[0], b[1] - a[1]) / COLS; };

// escena 3D de la batalla, superpuesta a la imagen del tablero con su misma perspectiva
const B3 = {};
function initBattle3D() {
  const renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, alpha: true });
  renderer.setPixelRatio(pxRatio());
  const scene = new THREE.Scene(); setupScene(renderer, scene);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(9, 12), new THREE.ShadowMaterial({ opacity: 0.34 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const camera = new THREE.PerspectiveCamera(BOARD.cam.fov, BOARD.w / BOARD.h, 1, 100);
  camera.position.set(...BOARD.cam.pos); camera.rotation.set(...BOARD.cam.rot, 'YXZ');
  Object.assign(B3, { renderer, scene, camera });
}
let BG = null;
function layout() {
  W = innerWidth; Hs = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
  for (const c of [canvas, fxc]) { c.width = Math.round(W * dpr); c.height = Math.round(Hs * dpr); }
  const topH = $('#top').offsetHeight || 60, botH = $('#bottom').offsetHeight || 230, availH = Hs - topH - botH;
  const [x0, x1] = [225, 742], [y0, y1] = [267 - 95, 781];
  S = Math.min(W * 0.94 / (x1 - x0), availH * 0.98 / (y1 - y0));
  if (IMG.arenaKey && IMG.arenaKey !== 'board' && W / Hs <= 0.75) S *= 0.86;   // móvil: los escenarios nuevos un poco más alejados para que se vean enteros
  OX = W / 2 - (x0 + x1) / 2 * S; OY = topH + availH / 2 - (y0 + y1) / 2 * S;
  // pantallas anchas (PC): fondo con el propio tablero difuminado en lugar de franjas lisas a los lados
  BG = null; MIXC = null;
  const AR = IMG.arena || IMG.board;
  if (W / Hs > 0.75 && AR === IMG.board && (!IMG.arenaKey || IMG.arenaKey === 'board')) {   // los escenarios nuevos se ven solo con su imagen (sin relleno a los lados)
    BG = document.createElement('canvas'); BG.width = Math.round(W * dpr / 2); BG.height = Math.round(Hs * dpr / 2);
    const b = BG.getContext('2d'), k = Math.max(BG.width / BOARD.w, BG.height / BOARD.h);
    b.filter = 'blur(10px) brightness(.5) saturate(1.2)';
    b.drawImage(AR, (BG.width - BOARD.w * k) / 2, (BG.height - BOARD.h * k) / 2, BOARD.w * k, BOARD.h * k);
    b.filter = 'none'; b.fillStyle = 'rgba(10,8,40,.35)'; b.fillRect(0, 0, BG.width, BG.height);
  }
  B3.renderer.setSize(W, Hs, false);
  B3.camera.setViewOffset(BOARD.w * S, BOARD.h * S, -OX, -OY, W, Hs);
}

/* =========================================================
   EFECTOS 2D (partículas, anillos, textos)
   ========================================================= */
let parts = [], fxs = [], shake = 0;
function burstAt(gx, gy, h, color, n = 10, o = {}) {
  const [x, y] = gridToScreen(gx, gy), tw = tileW(gy), base = y - h * tw * 0.72;
  for (let i = 0; i < n; i++) {
    const sp = (o.spd ?? 2) * tw, life = (o.life ?? .6) * vrand(.7, 1.2);
    parts.push({ x: x + vrand(-.15, .15) * tw, y: base, vx: vrand(-1, 1) * sp, vy: -vrand(0.3, 1) * (o.up ?? 2) * tw, life, max: life, color, size: (o.size ?? .07) * tw * vrand(.7, 1.3), g: (o.g ?? 6) * tw, glow: o.glow });
  }
}
function updateParts(dt) {
  for (const p of parts) { p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  parts = parts.filter(p => p.life > 0);
  for (const f of fxs) f.t += dt;
  fxs = fxs.filter(f => f.t < f.dur);
}
function drawParts() {
  for (const p of parts) {
    const k = p.life / p.max;
    fx.globalAlpha = Math.min(1, k * 1.6); fx.globalCompositeOperation = p.glow ? 'lighter' : 'source-over';
    fx.fillStyle = p.color; fx.beginPath(); fx.arc(p.x, p.y, Math.max(.5, p.size * (.4 + .6 * k)), 0, Math.PI * 2); fx.fill();
  }
  fx.globalAlpha = 1; fx.globalCompositeOperation = 'lighter';
  for (const f of fxs) {
    const k = f.t / f.dur, [x, y] = gridToScreen(f.gx, f.gy), tw = tileW(f.gy);
    if (f.img && f.up && fxReady(f.img)) {   // destello de pie (cohetes de Fix): sale de golpe y se apaga
      const e = 1 - Math.pow(1 - k, 2.5), d = tw * f.r * 2 * (.45 + .65 * e), im = FXIMG[f.img];
      fx.save(); fx.translate(x, y - (f.h || 0) * tw * .72); fx.rotate((f.rot || 0) * e); fx.globalAlpha = Math.min(1, k * 12) * Math.pow(1 - k, 1.2);
      fx.drawImage(im, -d / 2, -d / 2, d, d); fx.restore(); continue;
    }
    if (f.img && fxReady(f.img)) {   // anillo de explosión (imagen): sale rápido, se frena y se desvanece; algo inclinado como el suelo
      const e = 1 - Math.pow(1 - k, 3), sc = .3 + .78 * e, d = tw * f.r * 2 * sc, im = FXIMG[f.img];
      fx.save(); fx.translate(x, y); fx.scale(1, .72); fx.rotate((f.rot || 0) * e); fx.globalAlpha = Math.min(1, k * 14) * Math.pow(1 - k, 1.4) * .9;
      fx.drawImage(im, -d / 2, -d / 2, d, d); fx.restore(); continue;
    }
    fx.globalAlpha = 1 - k; fx.strokeStyle = f.color; fx.lineWidth = tw * .13 * (1 - k) + 1;
    fx.beginPath(); fx.ellipse(x, y, tw * f.r * (0.3 + k), tw * f.r * (0.3 + k) * .68, 0, 0, Math.PI * 2); fx.stroke();
  }
  fx.globalAlpha = 1; fx.globalCompositeOperation = 'source-over';
}
const labelsEl = $('#labels');
function floatText(u, text, cls = '') {
  if (cls === 'heal' && u && u.id && /^\+\d/.test(text)) statOf(u).heal += parseInt(text.slice(1)) || 0;
  if (G.ff) return;   // avance rápido: no se pinta
  const jx = vrand(-12, 12);
  const d = document.createElement('div'); d.className = 'ft ' + cls; d.textContent = text;
  d.style.left = (u.sx + jx) + 'px'; d.style.top = (u.top + 6) + 'px';
  labelsEl.appendChild(d); setTimeout(() => d.remove(), 820);
}
function banner(text, cls = '') { if (G.ff) return; const b = $('#banner'); b.className = 'o ' + cls; b.textContent = text; void b.offsetWidth; b.classList.add('show'); }

/* =========================================================
   ESTADO
   ========================================================= */
const G = window.__G = { screen: 'load', state: 'idle', round: 0, score: { p: 0, e: 0 }, elixir: { p: 0, e: 0 }, lastLoser: null, shop: [], freeRoll: 1, speed: 1 };
let units = [], uid = 0, seqN = 0;
const team = t => units.filter(u => u.team === t);
const unitAtHome = (c, r) => units.find(u => u.hc === c && u.hr === r);
const isZone = (tm, r) => tm === 'p' ? r <= 3 : r >= 4;

function makeLabel(u) {
  const d = document.createElement('div'); d.className = 'lbl ' + ((u.team === 'p') !== MIRROR ? 'p' : 'e');
  d.innerHTML = '<div class="row"><div class="st"></div><div class="hp"><b></b><i></i></div></div><div class="en"><i></i></div><div class="zp"><i></i></div>';
  labelsEl.appendChild(d);
  const en = d.querySelector('.en'); if (u.def.abil !== 'super') en.style.visibility = 'hidden';
  return { el: d, st: d.querySelector('.st'), hp: d.querySelector('.hp i'), sh: d.querySelector('.hp b'), en: en.firstChild, zp: d.querySelector('.zp'), zpi: d.querySelector('.zp i') };
}
function createUnit(type, tm, c, r, level = 1, o = {}) {
  const u = { id: ++uid, seq: ++seqN, type, def: CHARS[type] || SUMMONS[type], team: tm, level, hc: c, hr: r, c, r, gx: c + .5, gy: r + .5, alive: true, hp: 1, maxHp: 1, atk: 1,
    energy: 0, shield: 0, domeT: 0, domeAmt: 0, stun: 0, cd: 0, move: null, lunge: 0, flash: 0, dying: 0, pop: 0.0001, face: 0, faceT: null, occKey: null, sx: 0, sy: 0, top: 0, dw: 40, lx: 0, ly: 0 };
  let tex = null;
  if (o.tex !== undefined) tex = o.tex;
  else if (CHARS[type]) {
    if (tm === 'p') tex = activeSkinTex(type);
    else { G.aiSkin = G.aiSkin || {}; if (!(type in G.aiSkin)) { const o = [null, ...(SKINS[type] || []).filter(skinVis).map(k => k.tex)]; G.aiSkin[type] = o[Math.floor(Math.random() * o.length)]; } tex = G.aiSkin[type]; }
  }
  if (o.cardLv) u.cardLv = o.cardLv; if (o.opp) u.opp = true; u.tex = tex; if (o.um) u.um = o.um; if (o.uc) u.uc = o.uc; if (o.mk) u.mKills = o.mk; if (o.sm) u.samples = o.sm;   // Umbra: modo (1 = francotirador) y sombras acumuladas
  u.rig = createCharacter(type, tex); u.rig.inGame = true; B3.scene.add(u.rig.root); heroLoad(u);
  if (type === 'umbra' || type === 'sombraT') createOrb(1);
  { const k = unitSkin(u); if (k && (k.cristal || k.choco || k.guitarra || k.musica)) for (const n of k.cristal ? ['fx_cristal_morado'] : k.choco ? ['fx_choco_charco', 'fx_choco_gota'] : ['fx_nota']) createFx(n); if (k && k.choco) createProp('choco_onza', 1); if (k && k.guitarra) createProp('mauna_guitarra', 1); if (k && k.musica) createProp('kairo_altavoz', 1); }
  if (esCueva(u)) for (const n of type === 'tanko' ? ['cav_roca', 'cav_hielo'] : type === 'duno' ? ['sk_duno_bola', 'cav_llama', 'cav_hoguera'] : type === 'sise' ? ['cav_serpiente', 'cav_pluma_blanca', 'cav_pluma_negra'] : ['cav_plato', 'cav_cafe', 'cav_carne']) createProp(n, 1);
  if (esZombi(u)) for (const n of ['', '_oro', '_diamante']) createProp('zombi_brazo' + n, 1);
  if (type === 'rix') { createProp('rix_colmillo', 1); if (String(tex).includes('faraon')) { createProp('rix_piramide', 1); createProp('rix_ankh', 1); } }   // precarga los colmillos de su súper
  if (type === 'barny') createBat(1);   // precarga sus murciélagos
  u.lbl = makeLabel(u); units.push(u); stats(u);
  burstAt(u.gx, u.gy, .2, '#ffffff', 10, { spd: 1.5, up: 1.6, size: .06 });
  return u;
}
function removeUnit(u) {
  u.lbl.el.remove(); B3.scene.remove(u.rig.root);
  for (const m of Object.values(u.rig.mats)) m.dispose();
  units = units.filter(v => v !== u);
}
function stats(u) {
  const m = LVL_MULT[u.level];
  if (G.story && u.cardLv == null && !NET.on) { const L = u.team === 'p' ? G.story.myLv : G.story.botLv; if (L) u.cardLv = L; }   // modo historia: nivel de carta fijo
  if (G.draft && u.cardLv == null && !NET.on) u.cardLv = u.team === 'p' ? DRAFT_MY_LV : DRAFT_LV[G.draft - 1];   // draft: tus cartas a nivel 5, el rival sube con cada partida
  if (u.team === 'e' && G.tor && u.cardLv == null && !NET.on) u.cardLv = G.torD && G.torD.lv[u.type] || randInt(...TOR_LV[G.tor - 1]);   // torneo: cada carta del bot con su nivel del mazo del día
  const cm = CHARS[u.type] ? cardMult(u.cardLv ?? (u.team === 'p' ? (COLLECTION[u.type] || {}).level : G.aiCardLv)) : 1;   // nivel de carta (bestiario); el rival usa el nivel medio de tu mazo
  u.maxHp = u.def.fixedHp ? u.def.hp : Math.round(u.def.hp * m * cm); u.atk = Math.round(u.def.atk * m * cm);
  if (u.xs) { const x = Math.pow(1.2, u.xs); u.maxHp = Math.round(u.maxHp * x); u.atk = Math.round(u.atk * x); }   // estrellas extra (historia, un solo personaje)
  if (u.waveK != null) { const f = [3, 5, 6.5][Math.min(2, u.waveK)] * (G.story && G.story.wk || 1); u.maxHp = Math.round(u.def.hp * f); u.atk = Math.round(u.def.atk * f); }   // modo historia (oleadas): cada ronda el esqueleto sube de ★ (vida y daño)   // los renos de Wyrex: vida fija (150)
  if (u.type === 'istian') u.atk = Math.round([76, 44, 44][clamp(u.level || 1, 1, 3) - 1] * cm);   // Intian: 70 a ★1, 40 a ★2 y ★3 (pero tira más rápido)
  if (u.type === 'orion') u.atk = Math.round([5, 5.5, 6][clamp(u.level || 1, 1, 3) - 1] * cm * 10) / 10;   // Orión: las estrellas casi no le suben el daño por roca (5 / 5,5 / 6)
  if (G.rule === 'gigantes') u.maxHp = Math.round(u.maxHp * 2);
  if (u.boss) u.maxHp = Math.round(u.maxHp * BOSS_HP_X);   // el jefe: nivel de carta 100 y el triple de vida
  if (u.team === 'e' && G.tut && !NET.on) { const k = tutWeak(); u.maxHp = Math.round(u.maxHp * k); u.atk = Math.max(1, Math.round(u.atk * k)); }
  if (u.team === 'e' && u.type === 'istian' && G.story && G.story.botGray && !NET.on) u.gray = true;   // robots de la fábrica: Intian gris, alcance 2 y la mitad de daño
  if (u.gray) u.atk = Math.round(u.atk / 2);
  u.range = rangeOf(u.type, u.level); u.as = (u.type === 'peipo' && u.level >= 2 ? .4 : u.type === 'orion' && u.level >= 3 ? .4 : u.type === 'istian' && u.level >= 2 ? .5 : u.type === 'fix' ? [1, 1, 1.2][clamp(u.level || 1, 1, 3) - 1] : u.def.as) * PACE; u.baseAs = u.as; u.ms = u.def.ms * MOVE_PACE;
  if (u.type === 'umbra' && u.um) { u.maxHp = Math.round(u.maxHp * 570 / 800); u.atk = Math.round(u.atk * 70 / 80); u.range = G.rule === 'cuerpo' ? 1 : 4 + (G.rule === 'tirador' ? 2 : 0); u.as = u.baseAs = 1.4 * PACE; }   // Umbra francotirador
  if (u.gray) u.range = 2;
  if (G.state !== 'fight') u.hp = u.maxHp;
}

/* =========================================================
   ESCENARIO 3D DEL MENÚ Y DEL BESTIARIO
   ========================================================= */
const ST = {};
let VW = null;
function initStage() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(pxRatio()); renderer.domElement.className = 'stage3d';
  const scene = new THREE.Scene(); setupScene(renderer, scene);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.ShadowMaterial({ opacity: 0.32 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50), rigs = {};
  Object.assign(ST, { renderer, scene, camera, rigs, w: 0, h: 0, mode: null });
}
const HOME_POS = { tanko: [-2.0, -1.2, 0.35], ogul: [-1.2, -1.2, 0.2], jess: [-0.4, -1.2, 0.07], denton: [0.4, -1.2, -0.07], sevora: [1.2, -1.2, -0.2], osko: [2.0, -1.2, -0.35], bolab: [-1.75, 0.35, 0.35], bushi: [-0.95, 0.5, 0.15], pomona: [0, 0.75, 0], rogue: [0.95, 0.5, -0.15], gloop: [1.75, 0.35, -0.35] };
function stageMount(mode) {
  const box = mode === 'home' ? $('#homeStage') : mode === 'profile' ? $('#pf3d') : mode === 'fav' ? $('#cu3d') : mode === 'stage' ? $('#stgView') : $('#viewer');
  if (ST.renderer.domElement.parentNode !== box) box.insertBefore(ST.renderer.domElement, box.querySelector('.tip'));
  ST.mode = mode; ST.w = 0;
  // solo se carga el modelo de la criatura que se está viendo (ahorra memoria en el móvil)
  for (const t of Object.keys(ST.rigs)) if (!VW || t !== VW.t) { ST.scene.remove(ST.rigs[t].pv); for (const m of Object.values(ST.rigs[t].rig.mats)) m.dispose && m.dispose(); delete ST.rigs[t]; }
  if (VW && !ST.rigs[VW.t]) { const pv = new THREE.Group(), adj = new THREE.Group(), rig = createCharacter(VW.t, VW.skin !== undefined ? (skinOf(VW.t, VW.skin) || {}).tex || null : activeSkinTex(VW.t)); adj.add(rig.root); pv.add(adj); ST.scene.add(pv); ST.rigs[VW.t] = { rig, pv, adj, next: 2, fr: 0, tex: VW.skin !== undefined ? (skinOf(VW.t, VW.skin) || {}).tex || null : activeSkinTex(VW.t) }; }
  if (VW) { const { pv, rig } = ST.rigs[VW.t]; rig.atkT = rig.supT = -1; pv.visible = true; pv.position.set(0, 0, 0); }
}
// Encuadre automático en las fichas: se mide la caja real del modelo animado y se centra (para que gire sobre su centro) y, si es muy grande, se reduce.
const FIT = {};
function fitStage(r, type) {
  const key = type + '|' + (r.tex || '');   // cada skin se mide por su cuenta
  if (FIT[key]) { r.adj.position.set(...FIT[key].p); r.adj.scale.setScalar(FIT[key].s); return true; }
  if (!r.rig.mainSc && !r.fr) { let has = false; r.rig.root.traverse(o => { if (o.isMesh) has = true; }); if (!has) return false; }
  r.fr++; if (r.fr < 6) return false;
  r.adj.position.set(0, 0, 0); r.adj.scale.setScalar(1); r.pv.rotation.set(0, 0, 0);
  // updateMatrixWorld (no updateWorldMatrix) y esqueleto al día: si no, un modelo recién cargado se mide al doble y sale enano
  r.pv.updateMatrixWorld(true); r.rig.root.traverse(o => { if (o.isSkinnedMesh) o.skeleton.update(); });
  // «cuerpo» = todo menos manos, brazos y lo que llevan en ellas: así un bate o una espada en alto no hacen que el personaje salga pequeño
  const b = new THREE.Box3(), bd = new THREE.Box3(), v = new THREE.Vector3();   // solo lo que se ve: la raíz escondida de Sevora mide 20 y la dejaba enana
  r.rig.root.traverseVisible(o => { if (!o.isMesh || !o.geometry.attributes.position) return; const A = o.geometry.attributes, si = A.skinIndex, sw = A.skinWeight, fuera = o.isSkinnedMesh && si ? o.skeleton.bones.map(q => /hand|arm|fore|claw|mech|club|shard|spark|^pet|flecha/i.test(q.name)) : null;
    for (let i = 0, n = A.position.count; i < n; i++) { b.expandByPoint(o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld)); if (fuera) { let q = 0; for (let j = 0; j < 4; j++) if (fuera[si.getComponent(i, j)]) q += sw.getComponent(i, j); if (q < .5) bd.expandByPoint(v); } } });
  if (!isFinite(b.min.x) || b.isEmpty()) { r.fr = 0; return false; }
  const sz = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), alto = bd.isEmpty() ? sz.y : bd.max.y - bd.min.y, s = Math.min(1.32 / alto, 1.68 / (b.max.y - Math.min(0, b.min.y)), 2 / Math.max(sz.x, sz.z)); if (window.__fit) window.__fit[key] = [alto, sz.x, sz.y, sz.z, s].map(q => +q.toFixed(2));
  FIT[key] = { p: [-c.x * s, -Math.min(0, b.min.y) * s, -c.z * s], s };
  return false;
}
function stageRender(dt) {
  // en Personalizar → Favorito el 3D pasa a esa ventana y al salir vuelve al perfil (antes de medir: el hueco viejo puede haberse quitado ya)
  if (VW && (ST.mode === 'profile' || ST.mode === 'fav')) { const cu = $('#cu3d'), m = cu ? 'fav' : 'profile', to = cu || $('#pf3d'); if (to && G.screen === 'user' && (ST.mode !== m || !to.contains(ST.renderer.domElement))) stageMount(m); }
  const { renderer, scene, camera, rigs } = ST, box = renderer.domElement.parentNode; if (!box) return;
  const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
  if (w !== ST.w || h !== ST.h) { ST.w = w; ST.h = h; renderer.setSize(w, h, false); camera.aspect = w / h; }
  if (ST.mode === 'home') {
    const d = Math.max(5.6, 4.9 / (0.4618 * camera.aspect));
    camera.position.set(0, 3.9, d * 0.92); camera.lookAt(0, 0.55, -0.35);
    for (const t of Object.keys(rigs)) {
      const r = rigs[t]; r.next -= dt;
      // en el lobby no repiten ataques ni súper (deformaban el cuerpo): respiran y de vez en cuando dan unos saltitos de alegría
      if (r.next <= 0) { r.hop = 1.1; r.next = rand(4, 8); }
      if (r.hop > 0) r.hop -= dt;
      r.rig.update(dt, { cheer: r.hop > 0 });
    }
  } else if (VW) {
    if (ST.mode === 'profile' && G.screen === 'user' && $('#pf3d') && !$('#pf3d').contains(renderer.domElement)) stageMount('profile');   // por si el lienzo se ha perdido
    const r = rigs[VW.t]; if (!r) return; r.pv.visible = fitStage(r, VW.t);   /* oculto hasta medir el modelo: así no se ve un instante en grande */ const p = VW.pitch * Math.PI / 180, dist = ST.mode === 'profile' || ST.mode === 'fav' ? Math.max(4.2, 0.6 / (0.2309 * camera.aspect)) : 4.7;
    camera.position.set(0, 0.68 + Math.sin(p) * dist, Math.cos(p) * dist); camera.lookAt(0, 0.68, 0);
    r.pv.rotation.set(0, VW.yaw * Math.PI / 180, 0);
    if (VW.anim === 'attack' || VW.anim === 'super') { VW.loop -= dt; if (VW.loop <= 0) { r.rig.play(VW.anim); if (VW.anim === 'attack' && r.rig.tongueTo) setTimeout(() => r.rig.tongueTo(null), 60); VW.loop = 1.35; } }
    r.rig.update(VW.still ? 0 : dt, { moving: VW.anim === 'walk', cheer: VW.anim === 'cheer' });
  }
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
}

/* =========================================================
   NAVEGACIÓN ENTRE PANTALLAS
   ========================================================= */
const SCREENS = ['home', 'decks', 'detail', 'prebattle', 'shop-page', 'lab', 'user', 'friends', 'settings'];
const TAB_SCREEN = { shop: 'shop-page', bestiary: 'decks', battle: 'home', friends: 'friends', settings: 'settings' };
function show(screen) {
  G.screen = screen; if (screen !== 'battle') { G.sandbox = null; G.story = null; const sb = $('#sbStart'); if (sb) sb.remove(); }
  for (const id of SCREENS) $('#' + id).classList.toggle('hide', id !== screen);
  const tab = Object.keys(TAB_SCREEN).find(k => TAB_SCREEN[k] === screen); if (screen === 'friends') socVe('plaza'); else socFin();
  $('#nav').classList.toggle('hide', !tab);
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  const battle = screen === 'battle'; if (!battle) musicPlay('lobby');
  $('#battleHud').classList.toggle('hide', !battle);
  $('#scene').style.visibility = labelsEl.style.visibility = battle ? 'visible' : 'hidden';
  if (screen !== 'detail' && screen !== 'user') VW = null;
  if (screen !== 'detail' && ST.renderer) ST.renderer.domElement.style.filter = '';
  if (screen === 'detail') stageMount(screen);
  if (screen === 'user' && VW && $('#pf3d')) stageMount('profile');
  if (battle) layout(); else if (B3.renderer && canvas.width > 2) { suelta3D(B3.renderer, B3.scene); for (const c of [canvas, fxc]) c.width = c.height = 2; }   // al salir de la partida se suelta su memoria (layout la recupera)
  if (screen !== 'detail' && screen !== 'user' && ST.w && !STG.on) { ST.renderer.setSize(2, 2, false); ST.w = 0; }
  if (screen === 'battle' || screen === 'friends') sueltaInicio(); podaModelos();
  if (screen === 'home') { if (!window.__rkb) { window.__rkb = 1; rkOnBoot(); } applyLobby(myProfile().bg); renderHomeAvatar(); renderMisBadge(); renderWallet(); setTimeout(calAuto, 1500); setTimeout(() => openNews(), 900); setTimeout(navGift, 1200); setTimeout(labWelcome, 1300); setTimeout(dosLlaves, 1450); setTimeout(openSharedReplay, 400); renderHomeDeck(); syncHomeDeck(); setTimeout(openPendingPacks, 350); }
}
let decksScroll = 0;
document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => {
  sfx.click();
  if (b.dataset.back === 'decks') { renderDecks(); show('decks'); $('#decks').scrollTop = decksScroll; } else show(b.dataset.back);
});
$('#goBattle').onclick = () => { initAudio(); sfx.click(); if (G.mode === 'amistoso' && !PROG.tut) openModes('amistoso'); else if (G.mode === 'draft' && !PROG.tut) openDraft(); else openPrebattle(); };
$('#pbDecks').onclick = () => { sfx.click(); openDecks(); };
$('#pbGo').onclick = () => { G.draft = 0; G.rule = ''; if (deckTypes().length < DECK_MAX) return sfx.no(); G.tut = PROG.tut === 'B' ? 'guided' : PROG.tut === 'C' ? 'test' : null;
  G.tor = !G.tut && G.mode === 'torneo' ? torFase() : 0; if (G.tor && (G.tor > 5 || torOut())) { sfx.no(); lobbyWarn(G.tor > 5 ? '¡Ya has completado el torneo de hoy!<small>Vuelve mañana para uno nuevo.</small>' : '¡Has gastado todas tus vidas de hoy!<small>Solo tenías un intento. Vuelve mañana.</small>'); G.tor = 0; return; }
  if (!G.tut && G.mode === 'online') { sfx.click(); show('home'); return onlineSearch(); }
  G.boss = !G.tut && G.mode === 'jefe';
  if (G.boss && bossUsedToday()) { sfx.no(); lobbyWarn('¡Ya has usado tu intento de hoy contra el jefe!<small>Tienes uno cada día. Vuelve mañana.</small>'); G.boss = false; return; }
  if (G.boss) { bossWeek().day = dayKey(); saveProg(); }   // cuenta como usado aunque salgas
  if (G.tor) { G.torD = torDeck(G.tor); PROG.tor.out = true; saveProg(); }   // una vida: cuenta como perdida hasta que ganes (si sales a mitad, también)
  sfx.click(); show('battle'); newMatch(); };
document.querySelectorAll('#nav button').forEach(b => b.onclick = () => {
  initAudio(); sfx.click();
  const t = b.dataset.tab;
  if (G.screen === TAB_SCREEN[t]) return;
  if (t === 'bestiary') openDecks();
  else if (t === 'settings') { renderSettings(); show('settings'); }
  else if (t === 'friends') { show('friends'); refreshFriends().then(probeFriends); }
  else if (t === 'shop') { renderShopPage(); show('shop-page'); }
  else show(TAB_SCREEN[t]);
});
$('#exit').onclick = () => { sfx.click(); if (SPEC.conn) specLeave(); if (NET.on) netClose(true); const st = G.story; stopMatch(); show('home'); if (st && window.__story) window.__story.back(st); };
$('#endRep').onclick = () => { $('#end').classList.add('hide'); if (NET.on) netClose(false); openReplayMenu(); };
$('#endMenu').onclick = () => { $('#end').classList.add('hide'); const st = G.story; stopMatch(); if (st && st.guerra) { show('friends'); socVe('clan'); return window.__guerra.abre(); } show('home'); if (st && window.__story) window.__story.back(st); if (PROG.tut) setTimeout(tutStart, 500); };
$('#again').onclick = () => { $('#end').classList.add('hide'); if (G.story) return storyRetry(); if (G.sandbox) return sandboxPlay(G.sandbox); if (G.draft) return draftPlay(); if (G.boss) { if (bossUsedToday()) return; bossWeek().day = dayKey(); saveProg(); return newMatch(); } if (G.tor) { G.tor = torFase(); if (G.tor > 5 || torOut()) return; G.torD = torDeck(G.tor); PROG.tor.out = true; saveProg(); } newMatch(); };

/* =========================================================
   BESTIARIO
   ========================================================= */
/* =========================================================
   PROGRESO DEL JUGADOR (se guarda en el móvil con localStorage)
   ========================================================= */
// Criaturas con las que se empieza. El resto se consiguen en sobres.
const STARTER = ['bolab', 'bushi', 'rogue', 'ogul', 'jess', 'sevora'];
// desbloqueados para todos, también en partidas guardadas de antes
// PRUEBAS: de momento todos desbloqueados (para volver a bloquearlos, deja aquí solo los que quieras)
const ALWAYS_UNLOCKED = [];   // (pruebas terminadas el 5-12-2026: cada cuenta empieza con sus 6 personajes de los focos)
// NIVEL DE CARTA (bestiario): del 1 al 10. Cada nivel sube un 3% la vida y el daño (sobre el nivel 1): nv10 = +27%.
// Con eso, entre dos personajes iguales gana el de más nivel con algo de margen (~8-11% de vida restante).
const MAX_LEVEL = 10, CARD_STEP = 0.03;
const cardMult = L => 1 + CARD_STEP * (Math.max(1, L || 1) - 1);
// Coste PROVISIONAL para subir de nivel: [nivel destino] = { cartas, monedas } (cada nivel cuesta más)
const LEVEL_COST = {
  2: { cards: 5, coins: 50 }, 3: { cards: 10, coins: 150 }, 4: { cards: 20, coins: 350 }, 5: { cards: 35, coins: 650 }, 6: { cards: 50, coins: 1000 },
  7: { cards: 75, coins: 1500 }, 8: { cards: 100, coins: 2100 }, 9: { cards: 150, coins: 2900 }, 10: { cards: 200, coins: 4000 },
};
// COFRES (sobres): 4 tipos según la luz de la garra. % de cada tipo, cartas repartidas entre 2 personajes, monedas y % de personaje nuevo.
// Si sale personaje nuevo: el nuevo + 5 cartas de otro que ya tengas + las monedas.
const PACK_TIERS = [
  { id: 'normal',   p: 50,  cards: 10, coins: [40, 70],   nuevo: 8 },
  { id: 'azul',     p: 25,  cards: 15, coins: [45, 75],   nuevo: 15 },
  { id: 'roja',     p: 15,  cards: 20, coins: [50, 80],   nuevo: 17 },
  { id: 'dorada',   p: 9.9, cards: 25, coins: [60, 100],  nuevo: 20 },
  { id: 'arcoiris', p: 0.1, cards: 30, coins: [100, 150] },   // personaje nuevo seguro + 30 cartas repartidas entre 1 o 2 que tengas (si los tienes todos, solo las cartas)
];
const NEW_EXTRA_CARDS = 5;
// LLAVES Y LABORATORIO (para todos desde el 23-12-2026): cada llave abre una colección (4 skins + 1 emoji + 1 frase + 1 marco + 1 estadio).
// Una colección es pública sola cuando tiene sus 4 skins hechas (ver keyPub); las demás solo las ven las cuentas de desarrollo
const LLAVES = {
  vaquero: { name: 'Llave vaquera', col: 'Colección Salvaje Oeste', color: '#ffb02a', frase: '¡Arriba las manos!', emo: ['estrella', 'Emoji Estrella de sheriff'], marco: ['k-vaquero', 'Marco vaquero'], skins: ['pomona:justiciera', 'ayew:remate', 'dirk:bandido', 'jess:serif'] },
  historia: { name: 'Llave histórica', col: 'Colección Histórica', color: '#c9b8ff', frase: '¡Esto hará historia!', emo: ['luna', 'Emoji Luna'], marco: ['k-historia', 'Marco histórico'], skins: ['kogi:lunar', 'feiron:kraken', 'rix:faraon', 'umbra:caballero'] },
  olimpo: { name: 'Llave del Olimpo', col: 'Colección del Olimpo', color: '#3aa0ff', frase: '¡Rayos y truenos!', emo: ['rayo', 'Emoji Rayo'], marco: ['k-olimpo', 'Marco del Olimpo'], skins: ['cromwan:trueno', 'barny:grifo', 'denton:mitico', 'barwinn:herculeo'] },
  dulce: { name: 'Llave de chuches', col: 'Colección de Chuches', color: '#ff5fb8', frase: '¡Qué dulce victoria!', emo: ['galleta', 'Emoji Galleta'], marco: ['k-dulce', 'Marco de chuches'], skins: ['gloop:dulce', 'bolab:chocolate', 'dollix:helado', 'glop:dulce'] },
  navidad: { name: 'Llave navideña', col: 'Colección Navideña', color: '#ff4a55', hasta: '2026-12-31', frase: '¡Jo, jo, jo!', emo: ['regalo', 'Emoji Regalo'], marco: ['k-navidad', 'Marco navideño'], skins: ['baltor:nieve', 'istian:elfo', 'batisko:nieve', 'jaspe:navidad'] },
  lava: { name: 'Llave de lava', col: 'Colección de Lava', color: '#ff3a0a', frase: '¡Estoy que ardo!', emo: ['volcan', 'Emoji Volcán'], marco: ['k-lava', 'Marco volcánico'], skins: ['orion:lava', 'osko:fatuo', 'nelu:ardiente', 'rogue:lava'] },
  musica: { name: 'Llave musical', col: 'Colección Musical', color: '#b04aff', frase: '¡Que no pare la música!', emo: ['nota', 'Emoji Nota musical'], marco: ['k-musica', 'Marco musical'], skins: ['kairo:productor', 'treason:jeque', 'eiv:musical', 'mauna:musical'] },   // llave: tools/blender/musica_fx.py; pública desde el 25-12
  heroes: { name: 'Llave heroica', col: 'Colección de Superhéroes', color: '#ffd60a', frase: '¡Al rescate!', emo: ['antifaz', 'Emoji Antifaz'], marco: ['k-heroes', 'Marco de superhéroes'], skins: ['paira:heroe', 'bushi:heroe', 'peipo:heroe', 'artur:heroe'] },   // Llave: tools/blender/heroes_fx.py; emoji y marco: tools/heroes_img.js
  cueva: { name: 'Llave cavernícola', col: 'Colección Cavernícola', color: '#e0893a', dev: true, frase: '¡Uga, uga!', emo: ['trofeo', 'Emoji Piedra tallada'], marco: ['k-cueva', 'Marco cavernícola'], skins: ['tanko:cueva', 'willson:neolitico', 'duno:fuego', 'sise:chaman'] },   // modo cavernícola: temporada futura, solo desarrollo (brain/proyectos/modo_cavernicola.md). tools/blender/cueva_fx.py y tools/cueva_img.js
  zombi: { name: 'Llave zombi', col: 'Colección Zombi', color: '#7fd13b', dev: true, frase: '¡Cerebrooos!', emo: ['mano', 'Emoji Mano zombi'], marco: ['k-zombi', 'Marco zombi'], skins: ['clomny:zombi'] },   // temporada futura, solo desarrollo: faltan 3 de sus 4 skins. tools/blender/zombi_fx.py y tools/zombi_img.js
};
for (const k in LLAVES) LLAVES[k].est = k === 'vaquero' ? 'est_desierto' : 'est_' + k;   // estadio de cada colección: lo más raro del laboratorio
// TEMPORADAS de 2 meses: su llave solo sale mientras dura; al acabar desaparece 6 meses y después vuelve a salir como las demás.
// Con TEMP_ON en false no empieza ninguna (solo se ven en cuentas de desarrollo): el usuario dice cuándo se encienden
const TEMP_ON = false, TEMPORADAS = { dulce: ['2027-01-18', '2027-03-18'], cueva: ['2027-03-18', '2027-05-18'], zombi: ['2027-05-18', '2027-07-18'] };
const tempFase = (k, hoy = new Date()) => { const T = TEMPORADAS[k]; if (!T) return 'libre'; const [a, b] = T.map(x => new Date(x + 'T00:00:00')), v = new Date(b); v.setMonth(v.getMonth() + 6); return hoy < a ? 'antes' : hoy < b ? 'dentro' : hoy < v ? 'pausa' : 'libre'; };
const tempVis = k => TEMP_ON && tempFase(k) !== 'antes';
const SKIN_PRONTO = {};   // en su colección pero sin modelo aún: salen como «Próximamente» y no pueden tocar. Al meter la skin en SKINS con ese id funciona sola
// una llave con «hasta» deja de poder tocar cuando pasa ese día (incluido); las que ya tienes se siguen pudiendo usar
const keyLive = k => { const h = LLAVES[k].hasta; return (!h || Date.now() < new Date(h + 'T23:59:59.999').getTime()) && (!TEMP_ON || tempFase(k) !== 'pausa'); }, keysLive = () => Object.keys(LLAVES).filter(k => keyLive(k) && (keyPub(k) || isDevAcc()));
const keyPub = k => (TEMPORADAS[k] ? tempVis(k) : !LLAVES[k].dev) && LLAVES[k].skins.length > 3 && LLAVES[k].skins.every(id => { const [t, v] = id.split(':'); return !!skinOf(t, v); });   // las de temporada esperan a la suya
const LAB_P = { skin: 10, emo: 15, frase: 15, marco: 15, est: 15 };   // % de cada skin, del emoji, de la frase (se usa como un emoji), del marco y del estadio (desde el 27-12 no tocan monedas: su parte es del estadio). Lo que ya tienes reparte su % entre todo lo que falta
const KEY_PACK = 3, KEY_FROM_NEW = 2;   // sobres: 3 % de llave al azar; 2 de esos 3 puntos se quitan a los personajes nuevos y 1 a las cartas
// SKINS (aspectos): todas iguales, sin categorías. No cambian nada de la partida.
// MODO DULCE (temporada de dulces, aún sin activar; ver brain/proyectos/modo_dulce.md): sus skins (dulce: true) solo se ven en cuentas de desarrollo
const SKINS = {
  // modo zombi (solo desarrollo): zombi: true → malabares con brazos arrancados (tools/blender/clomny_zombi_*.py)
  clomny: [{ id: 'zombi', name: 'Clomny Zombi', tex: 'glb:sk_clomny_zombi', zombi: true, fxc: '#7fd13b', pose: 'assets/skins/clomny_zombi_pose.webp', dulce: true }],
  // modo cavernícola (solo desarrollo): cueva: true → proyectiles de piedra, hielo y carne (cavProp)
  tanko: [{ id: 'cueva', name: 'Mory Cavernícola', tex: 'glb:sk_mory_cueva', cueva: true, fxc: '#c9a184', pose: 'assets/skins/mory_cueva_pose.webp', dulce: true }],
  willson: [{ id: 'neolitico', name: 'Willson, mayordomo del Neolítico', tex: 'glb:sk_willson_neolitico', cueva: true, fxc: '#c9a184', pose: 'assets/skins/willson_neolitico_pose.webp', dulce: true }],
  duno: [{ id: 'fuego', name: 'Duno, inventor del fuego', tex: 'glb:sk_duno_fuego', cueva: true, fxc: '#ff7a1e', pose: 'assets/skins/duno_fuego_pose.webp', dulce: true }],
  sise: [{ id: 'chaman', name: 'Sise, chamán del Paleolítico', tex: 'glb:sk_sise_chaman', cueva: true, fxc: '#c9a184', pose: 'assets/skins/sise_chaman_pose.webp', dulce: true }],
  // skins del Olimpo: modelo propio y sus criaturas (de momento solo en cuentas de desarrollo)
  // superhéroes: comic: '<quién>' → efectos de cómic hechos en Blender (tools/blender/heroes_vfx.py): tajo, golpe, onomatopeya, nube, torbellino y onda
  paira: [{ id: 'heroe', name: 'Paira Superhéroe', tex: 'glb:sk_paira_heroe', comic: 'paira', fxc: '#8a3cff', pose: 'assets/skins/paira_heroe_pose.webp', dulce: true }],
  bushi: [{ id: 'heroe', name: 'Bushi Superhéroe', tex: 'glb:sk_bushi_heroe', comic: 'bushi', fxc: '#e01f5c', pose: 'assets/skins/bushi_heroe_pose.webp', dulce: true }],
  artur: [{ id: 'heroe', name: 'Artur Llama Esmeralda', tex: 'glb:sk_artur_heroe', comic: 'artur', fxc: '#2fe05a', pose: 'assets/skins/artur_heroe_pose.webp', dulce: true }],
  peipo: [{ id: 'heroe', name: 'Peipo Superhéroe', tex: 'glb:sk_peipo_heroe', comic: 'peipo', fxc: '#ff2f9a', pose: 'assets/skins/peipo_heroe_pose.webp', dulce: true }],
  // colección musical: efectos propios (musica: true → discos y altavoz de Kairo; vinilo: true → vinilos en vez de cartas)
  kairo: [{ id: 'productor', name: 'Kairo Productor musical', tex: 'glb:sk_kairo_musica', musica: true, fxc: '#c04aff', pose: 'assets/skins/kairo_productor_pose.webp', dulce: true }],
  treason: [{ id: 'jeque', name: 'Treason Jeque musical', tex: 'glb:sk_treason_jeque', vinilo: true, fxc: '#ffc93c', pose: 'assets/skins/treason_jeque_pose.webp', dulce: true }],
  eiv: [{ id: 'musical', name: 'E.I.V. musical', tex: 'glb:sk_eiv_musica', musica: true, fxc: '#c04aff', pose: 'assets/skins/eiv_musical_pose.webp', dulce: true }],
  mauna: [{ id: 'musical', name: 'Mauna musical', tex: 'glb:sk_mauna_musica', guitarra: true, fxc: '#ff6a2a', pose: 'assets/skins/mauna_musical_pose.webp', dulce: true }],
  umbra: [{ id: 'caballero', name: 'Umbra Caballero', tex: 'glb:sk_umbra_caballero', cristal: true, fxc: '#b48aff', pose: 'assets/skins/umbra_caballero_pose.webp', dulce: true }],
  bolab: [{ id: 'chocolate', name: 'Bolab Chocolate', tex: 'glb:sk_bolab_chocolate', choco: true, fxc: '#c8742a', pose: 'assets/skins/bolab_chocolate_pose.webp', dulce: true }],
  rix: [{ id: 'faraon', name: 'Rix Faraón', tex: 'glb:sk_rix_faraon', hueso: 'rix_ankh', colmillo: 'rix_piramide', fxc: '#ffc93c', pose: 'assets/skins/rix_faraon_pose.webp', dulce: true }],
  feiron: [{ id: 'kraken', name: 'Feirón Kraken', tex: 'glb:sk_feiron_kraken', agua: true, fxc: '#2aa7ff', pose: 'assets/skins/feiron_kraken_pose.webp', dulce: true }],
  kogi: [{ id: 'lunar', name: 'Kogi Lunar', tex: 'glb:sk_coggy_lunar', humo: true, losas: true, fxc: '#d9d6ff', pose: 'assets/skins/coggy_lunar_pose.webp', dulce: true }],
  cromwan: [{ id: 'trueno', name: 'Crowan del Trueno', tex: 'glb:sk_cromwan_trueno', rayo: true, fxc: '#ffc93c', pose: 'assets/skins/cromwan_trueno_pose.webp', dulce: true }],
  denton: [{ id: 'mitico', name: 'Lodon mítico', tex: 'glb:sk_lodon_mitico', toro: 'sk_lodon_toro', fxc: '#ffc93c', pose: 'assets/skins/lodon_mitico_pose.webp', dulce: true }],
  barwinn: [{ id: 'herculeo', name: 'Barwinn Hercúleo', tex: 'glb:sk_barwinn_herculeo', mazo: true, leon: 'sk_barwinn_leon', fxc: '#ffc93c', pose: 'assets/skins/barwinn_herculeo_pose.webp', dulce: true }],
  barny: [{ id: 'grifo', name: 'Barny Guardagrifos', tex: 'glb:sk_barny_grifo', vuela: 'sk_barny_grifo_vuela', onda: '255,200,50', fxc: '#ffc93c', pose: 'assets/skins/barny_grifo_pose.webp', dulce: true }],
  gloop: [{ id: 'dulce', name: 'Aly Monstruo de chuches', tex: 'glb:sk_aly_dulce', fxc: '#ff6fc0', portal: 'aly_portal_dulce', pose: 'assets/skins/aly_dulce_pose.webp', dulce: true }],
  dollix: [{ id: 'helado', name: 'Dollix Helado', tex: 'glb:dollix_helado_anim', pose: 'assets/skins/dollix_helado_pose.webp', dulce: true, hilos: 'regaliz', muelle: 'assets/skins/dollix_helado_oreo.webp' }],
  glop: [{ id: 'dulce', name: 'Blob Dulce', tex: 'glb:glop_dulce_anim', pose: 'assets/skins/glop_dulce_pose.webp', dulce: true, proj: 'baston', sombra: 'rosa' }],
  rogue: [{ id: 'lava', name: 'Rogue de lava', tex: 'glb:sk_rogue_lava', fxc: '#ff4028', pose: 'assets/skins/rogue_lava_pose.webp', star: '255,64,40' }],
  jess: [{ id: 'serif', name: 'Jess Serif', tex: 'glb:sk_jess_serif', fxc: '#e8a040', pose: 'assets/skins/jess_serif_pose.webp', dulce: true }],
  orion: [{ id: 'lava', name: 'Orión de lava', tex: 'glb:sk_orion_lava', fxc: '#ff4a12', pose: 'assets/skins/orion_lava_pose.webp', dulce: true }],
  nelu: [{ id: 'ardiente', name: 'Nelu flor ardiente', tex: 'glb:sk_nelu', fxc: '#ff4a1c', pose: 'assets/skins/nelu_pose.webp', dulce: true }],
  osko: [{ id: 'fatuo', name: 'Wyrex fuego fatuo', tex: 'glb:sk_wirex', fxc: '#ff6a1a', pose: 'assets/skins/wirex_pose.webp', dulce: true }],
  jaspe: [{ id: 'navidad', name: 'Jaspe navideño', tex: 'glb:sk_jaspe', fxc: '#5fd8ff', pose: 'assets/skins/jaspe_pose.webp', dulce: true }],
  istian: [{ id: 'elfo', name: 'Intian Elfo', tex: 'glb:sk_istian_elfo', fxc: '#2fbf55', pose: 'assets/skins/istian_elfo_pose.webp', dulce: true }],
  batisko: [{ id: 'nieve', name: 'Batisko de nieve', tex: 'glb:sk_batisko', fxc: '#9fdcff', pose: 'assets/skins/batisko_pose.webp', dulce: true }],
  baltor: [{ id: 'nieve', name: 'Báltor de las nieves', tex: 'glb:sk_baltor_nieve', fxc: '#2f8fff', pose: 'assets/skins/baltor_nieve_pose.webp', dulce: true }],
  pomona: [{ id: 'justiciera', name: 'Pomona Justiciera', tex: 'glb:sk_pomona', fxc: '#c8743a', pose: 'assets/skins/pomona_pose.webp', dulce: true }],
  ayew: [{ id: 'remate', name: 'Ayew Remate limpio', tex: 'glb:sk_ayew', fxc: '#c99a5b', pose: 'assets/skins/ayew_pose.webp', dulce: true }],
  dirk: [{ id: 'bandido', name: 'Dirk bandido', tex: 'glb:sk_dirk', fxc: '#d8262e', pose: 'assets/skins/dirk_pose.webp', dulce: true }],
};
// TUTORIAL: activo desde el 25-12-2026 para las cuentas nuevas (código al final del archivo). Para quitarlo: TUT_ON = false
const TUT_ON = true;
const SAVE_KEY = 'bdb_progreso_v1';
const RESET_ID = 'r3';   // reinicio de todas las cuentas (3º, 5-12-2026): cambiarlo vuelve a empezar de cero en todos los dispositivos
// CUENTAS DE DESARROLLO (por su código): no se reinician, lo tienen todo y en Ajustes pueden pasar a «modo normal» para probar
const DEV_CODES = ['LUVP9LJJ', 'V9UCGRVJ', 'G9CYCJPL', '2VQ9YRL9'];
const DEV_NAMES = ['pro 777 grv'];   // también por nombre: al pasar las cuentas a otro almacén cada una recibió un código nuevo y el de desarrollo ya no coincidía
const devKey = n => String(n || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const devAccOf = a => !!a && (DEV_CODES.includes(a.code) || DEV_NAMES.includes(devKey(a.name)));
const NORMAL_RESET = 'n3';   // modo normal = otra cuenta distinta (código, nombre, perfil y amigos propios)
const DEV_SAVE_KEY = 'bdb_dev_guardado', NORMAL_SAVE_KEY = 'bdb_normal_guardado';   // subir para reiniciar el «Modo normal» de las cuentas de desarrollo
function freshProg() {
  const all = TYPES.slice(); for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(RND() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  const picked = all.slice(0, 6);
  return { epoch: RESET_ID, coins: 0, packs: 0, stage: 1, tut: TUT_ON ? 'B' : null, picked, chars: Object.fromEntries(picked.map(t => [t, { level: 1, cards: 0 }])) };
}
const PROG = (() => {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && s.chars && s.devNormal && s.nr !== NORMAL_RESET) {   // modo normal antiguo (compartía la cuenta de desarrollo): se guarda la de desarrollo aparte y el modo normal empieza de cero, sin cuenta
      if (devAccOf(s.account)) localStorage.setItem(DEV_SAVE_KEY, JSON.stringify({ ...s, devNormal: false, epoch: RESET_ID }));
      localStorage.removeItem(NORMAL_SAVE_KEY);
      const f = { ...freshProg(), devNormal: true, nr: NORMAL_RESET }; localStorage.setItem(SAVE_KEY, JSON.stringify(f)); return f;
    }
    if (s && s.chars && s.epoch === RESET_ID) return s;
    if (s && s.chars && (devAccOf(s.account) || !s.devNormal && s.clubName === 'hkmood')) { s.epoch = RESET_ID; return s; }   // las de desarrollo se conservan
  } catch (e) { }   // progreso de antes del reinicio: se descarta
  // cuenta nueva: empieza con 6 personajes al azar (se descubren en el escenario de los focos); el resto se desbloquean jugando
  return freshProg();
})();
for (const k in PROG.chars) if (!CHARS[k]) delete PROG.chars[k];
if (!TUT_ON && PROG.tut) delete PROG.tut; else if (PROG.tut && !['B', 'M', 'C', 'D'].includes(PROG.tut)) PROG.tut = 'B';
// PRUEBAS (2-12-2026): todos los personajes desbloqueados en todas las cuentas (los 6 de los focos siguen siendo los iniciales)
for (const t of ALWAYS_UNLOCKED) if (!PROG.chars[t]) PROG.chars[t] = { level: 1, cards: 0 };   // cuentas de antes: todos (pruebas); las nuevas solo sus 6
const COLLECTION = PROG.chars;
// MAZOS: 5 mazos de hasta 6 bestias; el seleccionado es el que se usa en batalla
const DECK_COUNT = 5, DECK_MAX = 6;
if (!Array.isArray(PROG.decks)) PROG.decks = [Object.keys(PROG.chars).slice(0, DECK_MAX)];
while (PROG.decks.length < DECK_COUNT) PROG.decks.push([]);
PROG.decks = PROG.decks.slice(0, DECK_COUNT).map(d => [...new Set(d)].filter(t => PROG.chars[t]).slice(0, DECK_MAX));
if (!(PROG.deck >= 0 && PROG.deck < DECK_COUNT)) PROG.deck = 0;
if (typeof PROG.name !== 'string') PROG.name = '';
if (!Array.isArray(PROG.hist)) PROG.hist = PROG.lastRep ? [PROG.lastRep] : []; delete PROG.lastRep;
for (const k of ['trophies', 'wins', 'streak', 'bestStreak']) if (!(PROG[k] >= 0)) PROG[k] = 0;
if (!PROG.plays || typeof PROG.plays !== 'object') PROG.plays = {};
if (!Array.isArray(PROG.skins)) PROG.skins = [];
if (!PROG.skinOn || typeof PROG.skinOn !== 'object') PROG.skinOn = {};
const skinVis = k => !k.dulce || tempVis(k.zombi ? 'zombi' : k.cueva ? 'cueva' : 'dulce');   // a la venta / la IA puede llevarla
const skinTry = k => skinVis(k) || !!k.llave || isDevAcc();   // se puede ver y usar en la ficha
const skinOf = (t, id) => (SKINS[t] || []).find(k => k.id === id) || null;
for (const k in LLAVES) if (keyPub(k)) for (const id of LLAVES[k].skins) { const [t, v] = id.split(':'); SKINS[t].find(x => x.id === v).llave = k; }   // skins que se consiguen en el laboratorio
const ownsSkin = (t, id) => !id || PROG.skins.includes(t + ':' + id);
const activeSkin = t => { const k = skinOf(t, PROG.skinOn[t]); return k && skinTry(k) && ownsSkin(t, k.id) ? k : null; };
const activeSkinTex = t => { const k = activeSkin(t); return k ? k.tex : null; };
// FOTO y EMOJI de cada skin (assets/ava/skin y assets/emo/skin; se generan con tools/fotos_skins). En las skins de una colección van por tandas:
// primero la skin, después su emoji y por último su foto (PROG.skx: «semo:tipo:id» y «sava:tipo:id»); las skins sin colección los traen puestos
if (!Array.isArray(PROG.skx)) PROG.skx = PROG.skins.flatMap(id => ['semo:' + id, 'sava:' + id]);   // quien ya tenía skins conserva sus fotos y emojis
const inLab = id => Object.values(LLAVES).some(L => L.skins.includes(id));
const skxHas = (p, id) => PROG.skins.includes(id) && (devAccOf(PROG.account) || !inLab(id) || PROG.skx.includes(p + ':' + id));   // p: semo (emoji) o sava (foto)
const mySkins = p => Object.entries(SKINS).flatMap(([t, l]) => l.filter(k => skxHas(p, t + ':' + k.id)).map(k => ({ t, id: k.id, name: k.name })));
const skinAva = (t, v) => String(v || '').startsWith('sk-') && skinOf(t, v.slice(3)) ? v.slice(3) : null;   // foto «tipo:sk-id»
// cartas con skin: la foto de la skin y un marco blanco alrededor
const unitSkin = u => u && u.tex ? (SKINS[u.type] || []).find(k => k.tex === u.tex) || null : null;
// id de la skin que lleva la unidad (para sus efectos). SOLO para lo que se ve: nunca para daño, tiempos ni azar de la partida
const skinId = u => (unitSkin(u) || {}).id || null;
const skinImg = (t, v, k) => k && k.pose ? k.pose : src(t, v);

const owns = t => !!COLLECTION[t];
function toFrags() { for (const t in COLLECTION) { const c = COLLECTION[t]; if (c && c.level >= MAX_LEVEL && c.cards > 0) { PROG.frag = (PROG.frag || 0) + c.cards; c.cards = 0; } } }   // cartas de personajes a nivel 10 → fragmentos
function saveProg() { toFrags(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(PROG)); } catch (e) { } renderWallet(); if (typeof syncProfile === 'function') syncProfile(); if (PROG.mail) cloudQueue(); }
let cloudT = null;   // guardado en la nube (si la cuenta tiene correo): como mucho una vez cada 20 s
function cloudQueue() { if (cloudT || !PROG.account || isDevAcc()) return; cloudT = setTimeout(() => { cloudT = null; api('cloudSave', { prog: PROG }).catch(() => { }); }, 20000); }
const randInt = (a, b) => a + Math.floor(RND() * (b - a + 1));
// monedas de los marcadores (inicio y tienda): la moneda 3D girando; si no hay WebGL se queda la imagen
function coinIcons() { const L = [...document.querySelectorAll('.wallet > img, .shopcoins > img')].map(im => { const box = document.createElement('span'); box.className = 'coin3d'; im.after(box); return { im, box }; }); if (!L.length) return; const ok = mountCoin(L[0].box, { size: 96, copias: L.slice(1).map(x => x.box) }); for (const x of L) (ok ? x.im : x.box).remove(); }
coinIcons();
// imágenes que no llegan a cargar (mala cobertura): se reintentan solas hasta 4 veces
addEventListener('error', e => {
  const im = e.target; if (!(im instanceof HTMLImageElement) || !im.src || im.src.startsWith('data:')) return;
  const n = +(im.dataset.retry || 0); if (n >= 4) return; im.dataset.retry = n + 1;
  const base = im.src.replace(/([?&])rt=\d+&?/, '$1').replace(/[?&]$/, '');
  setTimeout(() => { im.src = base + (base.includes('?') ? '&' : '?') + 'rt=' + Date.now(); }, 1200 * (n + 1));
}, true);
function renderWallet() { const w = $('#coinNum'); if (w) w.textContent = PROG.coins; }

function rollPack() {
  let r = RND() * 100, tier = PACK_TIERS[0];
  for (const T of PACK_TIERS) { if ((r -= T.p) < 0) { tier = T; break; } }
  let force = (PROG.packQ && PROG.packQ.length ? PROG.packQ.shift() : null) || new URLSearchParams(location.search).get('cofre');   // PRUEBAS: ?cofre=azul|roja|dorada|arcoiris fuerza el tipo
  let forceNew = force && force.startsWith('nuevo:') ? force.slice(6) : null; if (forceNew) force = null;
  if (forceNew === 'azar') { forceNew = pick(TYPES.filter(t => !owns(t))) || null; PROG.tutNew = forceNew; }   // sobres del tutorial: siempre un personaje que no tienes
    // sobre que da ese personaje (sobre de prueba)
  if (force && force.startsWith('min:')) {   // sobre «mínimo X»: las probabilidades de los peores pasan a X; los mejores siguen igual
    const k = force.slice(4), mi = PACK_TIERS.findIndex(T => T.id === k);
    const P = k === 'dorada' ? PACK_TIERS.map(T => T.id === 'dorada' ? 90 : T.id === 'arcoiris' ? 10 : 0)   // mínimo dorado: 90 % dorado, 10 % arcoíris
      : PACK_TIERS.map((T, i) => i < mi ? 0 : i === mi ? PACK_TIERS.slice(0, mi + 1).reduce((a, x) => a + x.p, 0) : T.p);
    let q = RND() * P.reduce((a, b) => a + b, 0); tier = PACK_TIERS[mi];
    for (let i = 0; i < PACK_TIERS.length; i++) if ((q -= P[i]) < 0) { tier = PACK_TIERS[i]; break; }
  } else if (force && force !== 'rand') tier = PACK_TIERS.find(T => T.id === force) || tier;
  const locked = TYPES.filter(t => !owns(t)), items = [];
  // cartas a personajes que tengas (mejor a los que aún no están al máximo)
  const pool = ex => { const o = TYPES.filter(t => owns(t) && !ex.includes(t)), up = o.filter(t => COLLECTION[t].level < MAX_LEVEL); return up.length ? up : o; };
  const give = (t, n) => { if (!t || n <= 0) return; items.push({ kind: 'cartas', t, n, max: COLLECTION[t].level >= MAX_LEVEL }); COLLECTION[t].cards += n; };   // max: ya está a nivel 10, las cartas se convierten en fragmentos
  const keyK = !forceNew && RND() * 100 < KEY_PACK ? pick(keysDrop()) || null : null, pNew = Math.max(0, (tier.nuevo - KEY_FROM_NEW) * 100 / (100 - KEY_PACK));
  const newChar = () => { const t = pick(locked); COLLECTION[t] = { level: 1, cards: 0 }; items.push({ kind: 'nuevo', t }); return t; };
  // reparte n cartas entre k personajes al azar (cada uno al menos 2)
  const split = (n, k, ex = []) => {
    const opts = shuffle(pool(ex).slice()).slice(0, k); if (!opts.length) return;
    const w = opts.map(() => .5 + RND()), sw = w.reduce((a, b) => a + b, 0);
    let left = n; opts.forEach((t, i) => { const c = i === opts.length - 1 ? left : Math.max(2, Math.min(left - 2 * (opts.length - 1 - i), Math.round(n * w[i] / sw))); give(t, c); left -= c; });
  };
  if (forceNew === 'todos') {   // sobre de prueba: todos los personajes que no tengas, uno detrás de otro
    tier = PACK_TIERS[0]; for (const t of locked) { COLLECTION[t] = { level: 1, cards: 0 }; items.push({ kind: 'nuevo', t }); }
    PROG.gifts = [...(PROG.gifts || []), TEST_BOX.id + ':abierto'];
  } else if (forceNew && CHARS[forceNew]) {
    const tb = forceNew === TEST_BOX.t && testBoxPending();   // sobre de prueba: sale a nivel 10 si así está puesto
    tier = PACK_TIERS[0]; if (!owns(forceNew)) { COLLECTION[forceNew] = { level: tb && TEST_BOX.max ? MAX_LEVEL : 1, cards: 0 }; items.push({ kind: 'nuevo', t: forceNew }); }
    if (tb) PROG.gifts = [...(PROG.gifts || []), TEST_BOX.id + ':abierto'];
    give(pick(pool([forceNew])), NEW_EXTRA_CARDS);
  } else if (keyK && !(tier.id === 'arcoiris' && locked.length)) {   // llave en lugar del personaje nuevo o de las cartas
    addKey(keyK); items.push({ kind: 'llave', k: keyK, n: 1 }); give(pick(pool([])), NEW_EXTRA_CARDS);
  } else if (tier.id === 'arcoiris') {
    const nt = locked.length ? newChar() : null;
    split(tier.cards, randInt(1, 2), nt ? [nt] : []);
  } else if (locked.length && RND() * 100 < pNew) {
    const nt = newChar(); give(pick(pool([nt])), NEW_EXTRA_CARDS);
  } else {
    split(tier.cards, randInt(2, 3));
  }
  const coins = randInt(...tier.coins); PROG.coins += coins; items.push({ kind: 'monedas', n: coins });
  PROG.packs = Math.max(0, PROG.packs - 1);
  saveProg();
  return { tier: tier.id, items };
}
function cardBar(t) {
  const c = COLLECTION[t], next = LEVEL_COST[c.level + 1];
  if (!next) return `<div class="cbar max"><i style="width:100%"></i><span>Nivel máx.</span></div>`;
  const ok = c.cards >= next.cards;
  return `<div class="cbar${ok ? ' ok' : ''}"><i style="width:${Math.min(100, c.cards / next.cards * 100)}%"></i><span>${c.cards}/${next.cards}</span></div>`;
}

/* ---------- Sobres pendientes: se abren al volver al inicio ---------- */
let packBusy = false;
async function openPendingPacks() {
  if (packBusy || !PROG.packs || G.screen !== 'home') return;
  packBusy = true;
  try {
    while (PROG.packs > 0 && G.screen === 'home') {
      const res = rollPack(); sueltaInicio();
      await abrirSobre({ luz: res.tier, ...(PROG.tut ? { textoToca: '¡Pasa el dedo por el sobre para abrirlo!' } : {}) });
      for (const it of res.items) { try { await showReward(it, res.tier); } catch (e) { console.error('premio', e); document.querySelectorAll('#reward').forEach(x => x.remove()); } }   // si un premio falla se pasa al siguiente (ya está guardado): nunca se queda la pantalla en blanco
      await showSummary(res.items, res.tier);   // al final: recuento de todo lo que te ha tocado
      cerrarSobre();
      await new Promise(r => setTimeout(r, 500));
    }
  } catch (e) { console.error('sobre', e); } finally { cerrarSobre(); packBusy = false; }
}
// al cerrarse cualquier ventana (misiones, novedades, perfil…) estando en Inicio, se abren los sobres pendientes sin tener que cambiar de pestaña
let packWatch = 0;
new MutationObserver(muts => {
  if (!muts.some(m => [...m.removedNodes].some(n => n.nodeType === 1 && (n.classList.contains('overlay') || n.classList.contains('mdbox'))))) return;
  clearTimeout(packWatch); packWatch = setTimeout(() => { if (PROG && PROG.packs > 0 && G.screen === 'home' && !packBusy && !document.querySelector('.overlay:not(.hide):not(#nameGate)')) openPendingPacks(); }, 350);
}).observe(document.body, { childList: true });
const TIER_NAME = { azul: 'Cofre azul', roja: 'Cofre rojo', dorada: 'Cofre dorado', arcoiris: 'Cofre arcoíris' };
// personaje nuevo: caja de juguete de espaldas; al tocarla da la vuelta y dentro del plástico está el personaje en 3D
function showNewBox(res, tier) {
  return new Promise(done => {
    const ch = CHARS[res.t], el = document.createElement('div');
    el.id = 'reward'; el.className = 'tier-' + tier + ' rwbox';
    el.innerHTML = `<div class="rw-bg"></div><div class="rw-rays"></div><div class="rw-in"><div class="rw-box"></div>
      <h2 class="o">¡Nuevo personaje!</h2><p class="o">${ch.name} se une a tu bestiario</p></div><div class="rw-tap o">Toca la caja para darle la vuelta</div>`;
    document.body.appendChild(el); rayos(el); sfx.merge();
    let flipped = false, ready = false;
    const B = mountBlister(el.querySelector('.rw-box'), res.t, { onFlip: () => { ready = true; el.classList.add('open'); el.querySelector('.rw-tap').textContent = 'Toca para continuar'; sfx.merge(); } });
    if (!B) { el.remove(); return showReward({ ...res, nobox: true }, tier).then(done); }
    const t0 = performance.now();
    el.addEventListener('pointerup', () => {
      if (performance.now() - t0 < 450 || el.classList.contains('out')) return;
      if (!flipped) { flipped = true; sfx.click(); B.flip(); return; }
      if (!ready) return;
      sfx.click(); el.classList.add('out'); setTimeout(() => { B.stop(); el.remove(); }, 350); done();
    });
  });
}
// rayos de luz del premio: un lienzo de 512 estirado (el navegador lo gira sin guardar una capa gigante)
function rayos(el) {
  const d = el.querySelector('.rw-rays'); if (!d) return; const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 512; c.className = 'rw-rays'; x.translate(256, 256); x.fillStyle = 'rgba(255,216,74,.28)';
  for (let i = 0; i < 360; i += 20) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 256, i * Math.PI / 180, (i + 7) * Math.PI / 180); x.fill(); }
  x.globalCompositeOperation = 'destination-in'; const g = x.createRadialGradient(0, 0, 0, 0, 0, 362); g.addColorStop(.1, '#000'); g.addColorStop(.5, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(-256, -256, 512, 512); d.replaceWith(c);
}
function showReward(res, tier = 'normal') {
  if (res.kind === 'nuevo' && !res.nobox) return showNewBox(res, tier);
  return new Promise(done => {
    const el = document.createElement('div');
    el.id = 'reward';
    let art, title, sub, extra = '';
    if (res.kind === 'monedas') {
      art = `<div class="rw-coin"><img src="assets/moneda.webp" alt=""></div>`;   // mientras carga el modelo 3D se ve el icono; luego gira la moneda en 3D
      title = `+${res.n} monedas`; sub = `Ahora tienes ${PROG.coins}`;
    } else if (res.kind === 'llave') {
      const L = LLAVES[res.k]; art = `<div class="rw-key"><img src="assets/lab/llave_${res.k}.webp" alt=""></div>`; title = `¡${L.name}!`; sub = 'Úsala en el laboratorio de la tienda';
    } else if (res.kind === 'marco') {
      art = `<div class="rw-key rw-marco">${avatarHtml(myProfile().avatar || 'bushi', 'sp:' + res.k)}</div>`; title = `¡${res.name}!`; sub = 'Póntelo en Personalizar → Marco';
    } else if (res.kind === 'frase') {
      art = `<div class="rw-key"><b class="rw-frase o">${res.name}</b></div>`; title = '¡Frase nueva!'; sub = 'Ya puedes usarla como emoji en las partidas';
    } else if (res.kind === 'est') {
      art = `<div class="rw-key rw-est"><img src="${estMini(res.k)}" alt=""></div>`; title = '¡Estadio nuevo!'; sub = res.name || estN(res.k); extra = `<p class="rw-next">Póntelo en tu perfil: Personalizar → Estadio</p>`;
    } else if (res.kind === 'emoji') {
      art = `<div class="rw-key"><img src="assets/emo/${res.e}_anim.webp" alt=""></div>`; title = '¡Emoji nuevo!'; sub = `${res.name}: ya puedes usarlo en las partidas`;
    } else if (res.kind === 'semo') {
      art = `<div class="rw-key"><img src="assets/emo/skin/${res.t}_${res.sk.id}_anim.webp" alt=""></div>`; title = '¡Emoji nuevo!'; sub = res.sk.name; extra = '<p class="rw-next">Úsalo en las partidas con la skin puesta. Ahora puede tocarte su foto</p>';
    } else if (res.kind === 'sava') {
      art = `<div class="rw-key rw-marco">${avatarHtml(res.t + ':sk-' + res.sk.id, '')}</div>`; title = '¡Foto nueva!'; sub = res.sk.name; extra = '<p class="rw-next">Póntela en Personalizar → Foto</p>';
    } else if (res.kind === 'skin') {
      art = `<div class="rw-key sk"><img src="${res.sk.pose}" alt=""></div>`; title = '¡Skin nueva!'; sub = res.sk.name; const sid = res.id.split(':')[1];
      extra = `${inLab(res.id) && !skxHas('semo', res.id) ? '<p class="rw-next">Con más llaves puedes conseguir su emoji y después su foto</p>' : ''}<button class="btn green rw-use">Activar skin</button>`;
    } else {
      const ch = CHARS[res.t];
      art = `<div class="bcard rw-card" style="--fam:${ch.color};--trio:${trioC(res.t)}"><img src="${src(res.t, 'pose')}" alt=""><div class="band"><div class="nm">${ch.name}</div></div>${res.kind === 'cartas' ? (res.max ? `<div class="rw-x rw-frag o">+${res.n}</div>` : `<div class="rw-x o">x${res.n}</div>`) : ''}${res.kind === 'cartas' && res.max ? '<div class="rw-cross">✕</div>' : ''}</div>`;
      if (res.kind === 'nuevo') { title = '¡Nuevo personaje!'; sub = `${ch.name} se une a tu bestiario`; }
      else if (res.max) { title = `+${res.n} fragmentos`; sub = `${ch.name} ya está al máximo: sus cartas se convierten en fragmentos`; }
      else { title = `+${res.n} cartas`; sub = `de ${ch.name}`; extra = cardBar(res.t); }
    }
    el.className = 'tier-' + tier;
    el.innerHTML = `<div class="rw-bg"></div><div class="rw-rays"></div><div class="rw-in">${res.kind === 'nuevo' ? '<div class="rw-tag o">NUEVO</div>' : ''}${art}
      <h2 class="o">${title}</h2><p class="o">${sub}</p>${extra}</div><div class="rw-tap o">Toca para continuar</div>`;
    document.body.appendChild(el); rayos(el);
    const ub = el.querySelector('.rw-use'); if (ub) {   // ponerse la skin sin salir del premio (tocar el botón no lo cierra)
      const sid = res.id.split(':')[1], on = () => { ub.disabled = true; ub.className = 'btn gold rw-use'; ub.textContent = '✓ Activada'; };
      if (PROG.skinOn[res.t] === sid) on();
      ub.addEventListener('pointerup', e => e.stopPropagation()); ub.onclick = () => { PROG.skinOn[res.t] = sid; saveProg(); sfx.place(); on(); };
    }
    sfx.merge();
    let stopCoin = null; const rc = el.querySelector('.rw-coin');
    if (rc) { const box = document.createElement('div'); box.className = 'rw-coin3d'; rc.appendChild(box); const im = rc.querySelector('img'); stopCoin = mountCoin(box, { size: 300, onReady: () => im && im.remove() }); }   // el icono se quita justo cuando aparece la moneda 3D (antes se veían las dos un momento)
    tapToClose(el, () => { stopCoin && stopCoin(); done(); });   // tocar en cualquier parte pasa a la siguiente
  });
}
function tapToClose(el, fn) {
  const t0 = performance.now();
  el.addEventListener('pointerup', () => { if (performance.now() - t0 < 450 || el.classList.contains('out')) return; sfx.click(); el.classList.add('out'); setTimeout(() => el.remove(), 350); fn(); });
}
// recuento final del sobre: monedas, cartas de cada personaje y personajes nuevos
function showSummary(items, tier = 'normal') {
  return new Promise(done => {
    const coins = items.filter(i => i.kind === 'monedas').reduce((a, i) => a + i.n, 0), per = {};
    for (const i of items) if (i.kind !== 'monedas' && i.kind !== 'llave') { const o = per[i.t] || (per[i.t] = { n: 0, nuevo: false }); if (i.kind === 'nuevo') o.nuevo = true; else o.n += i.n; }
    const rows = Object.entries(per).map(([t, o]) => `<div class="rws-it" style="--fam:${CHARS[t].color}"><img src="${src(t, 'pose')}" alt=""><b class="o">${CHARS[t].name}</b><span class="o">${o.nuevo ? '¡NUEVO!' + (o.n ? ' +' + o.n : '') : 'x' + o.n}</span></div>`).join('')
      + items.filter(i => i.kind === 'llave').map(i => `<div class="rws-it coin"><img src="assets/lab/llave_${i.k}.webp" alt=""><b class="o">${LLAVES[i.k].name}</b><span class="o">x${i.n}</span></div>`).join('')
      + (coins ? `<div class="rws-it coin"><img src="assets/moneda.webp" alt=""><b class="o">Monedas</b><span class="o">+${coins}</span></div>` : '');
    const el = document.createElement('div'); el.id = 'reward'; el.className = 'tier-' + tier + ' rwsum';
    el.innerHTML = `<div class="rw-bg"></div><div class="rw-in"><h2 class="o">Has conseguido</h2><div class="rws-grid">${rows}</div></div><div class="rw-tap o">Toca para cerrar</div>`;
    document.body.appendChild(el); sfx.merge();
    tapToClose(el, done);
  });
}
/* =========================================================
   MAZOS Y PANTALLA PREVIA A LA BATALLA
   ========================================================= */
const deckTypes = () => G.story && G.story.deck ? G.story.deck : G.draft && PROG.draft ? PROG.draft.deck : PROG.decks[PROG.deck].filter(owns);
let editDeck = 0, swapT = null;
// cartas: aumento de la foto de los que salían pequeños (llevan algo en alto o tenían margen). [aumento, centro del cuerpo en % del ancho]; clave: tipo o tipo:skin
const CARD_Z = { paira: [1.18, 60], kairo: [1.24, 50], clomny: [1.2, 47], cromwan: [1.3, 62], ayew: [1.07, 47], orion: [1.08, 50], umbra: [1.04, 50] };
const cardZ = (t, k) => { const z = CARD_Z[k ? t + ':' + k.id : t]; return z ? ` style="transform-origin:${z[1]}% 97%;transform:translateX(${(-z[1]).toFixed(0)}%) scale(${z[0]})"` : ''; };
function miniCard(t, extra = '') {
  const ch = CHARS[t], c = COLLECTION[t];
  const nx = c && LEVEL_COST[c.level + 1], canUp = nx && c.cards >= nx.cards && PROG.coins >= nx.coins;   // borde verde: se puede subir de nivel
  const k = c ? activeSkin(t) : null;
  return `<div class="dcard${c ? '' : ' locked'}${canUp ? ' canup' : ''}${k ? ' skinned' : ''}" data-t="${t}" style="--fam:${ch.color};--trio:${trioC(t)}"><img src="${skinImg(t, 'pose', k)}" alt=""${cardZ(t, k)}><div class="dcost">${ch.cost}</div>${c ? `<div class="dlv">Nv.${c.level}</div>` : `<div class="dlock">${ic('candado')}</div>`}<div class="band"><div class="nm">${ch.name}</div></div>${extra}</div>`;
}
function slotsHtml(deck) {
  return Array.from({ length: DECK_MAX }, (_, i) => deck[i] ? miniCard(deck[i]) : '<div class="dslot"><span>+</span></div>').join('');
}
const deckFull = deck => deck.filter(owns).length >= DECK_MAX;   // solo se puede jugar con el mazo completo
function deckInfo(deck) {
  if (!deck.length) return 'Mazo vacío · <span class="warn">añade 6 bestias para poder jugar</span>';
  const avg = deck.reduce((a, t) => a + CHARS[t].cost, 0) / deck.length;
  return `${deck.length}/${DECK_MAX} · Coste medio <b>${avg.toFixed(1).replace('.', ',')}</b>` + (deck.length < DECK_MAX ? ` · <span class="warn">${DECK_MAX - deck.length === 1 ? 'falta 1' : 'faltan ' + (DECK_MAX - deck.length)} para poder jugar</span>` : '');
}
function openDecks() {
  editDeck = PROG.deck; renderDecks(); show('decks'); $('#decks').scrollTop = 0;
}
function renderDecks() {
  renderEmoSel();
  const deck = PROG.decks[editDeck];
  $('#dkCount').textContent = `Mazo ${PROG.deck + 1} en uso · ${TYPES.filter(owns).length}/${TYPES.length} personajes`;
  $('#dtabs').innerHTML = PROG.decks.map((d, i) => `<button class="dtab${i === editDeck ? ' on' : ''}${i === PROG.deck ? ' sel' : ''}" data-i="${i}">${i + 1}${i === PROG.deck ? '<i>✓</i>' : ''}</button>`).join('');
  $('#dslots').innerHTML = slotsHtml(deck);
  $('#dkInfo').innerHTML = deckInfo(deck);
  const sb = $('#dkSelect'), isSel = editDeck === PROG.deck;
  sb.disabled = !isSel && !deckFull(deck); sb.classList.toggle('on', isSel); sb.title = isSel ? 'Mazo en uso' : 'Usar este mazo';
  const SORTS = { coste: (a, b) => CHARS[a].cost - CHARS[b].cost, nivel: (a, b) => cardLv(a) - cardLv(b), nombre: (a, b) => CHARS[a].name.localeCompare(CHARS[b].name, 'es'), mejora: (a, b) => CHARS[a].cost - CHARS[b].cost, trio: () => 0 };
  const SORT_LBL = { coste: 'Coste', nivel: 'Nivel', nombre: 'A-Z', mejora: 'Mejora', trio: 'Tríos' }, SORT_DIR = { coste: 1, nivel: -1, nombre: 1, mejora: 1, trio: 1 };
  const srt = 'trio', dir = PROG.dkDir === 1 || PROG.dkDir === -1 ? PROG.dkDir : SORT_DIR[srt];
  const canUpCards = t => { const c = COLLECTION[t], nx = c && LEVEL_COST[c.level + 1]; return nx && c.cards >= nx.cards ? 1 : 0; };   // tienes cartas para subirlo
  document.querySelectorAll('#dksort button').forEach(b => {
    const k = b.dataset.s, on = k === srt; b.classList.toggle('on', on); b.innerHTML = SORT_LBL[k] + (on ? `<i class="sdir">${dir > 0 ? '▲' : '▼'}</i>` : '');
    if (k === 'trio') { b.innerHTML = SORT_LBL[k]; b.title = ''; b.onclick = () => { sfx.click(); PROG.dkSort = k; saveProg(); renderDecks(); }; return; }
    b.title = on ? (dir > 0 ? 'De menor a mayor (toca para invertir)' : 'De mayor a menor (toca para invertir)') : '';
    b.onclick = () => { sfx.click(); if (on) PROG.dkDir = -dir; else { PROG.dkSort = k; PROG.dkDir = SORT_DIR[k]; } saveProg(); renderDecks(); };
  });
  const order = TYPES.slice().sort((a, b) => (owns(b) - owns(a)) || (srt === 'mejora' ? canUpCards(b) - canUpCards(a) : 0) || dir * SORTS[srt](a, b) || CHARS[a].name.localeCompare(CHARS[b].name, 'es'));   // los que tienes primero; en «Mejora», arriba los que puedes subir de nivel
  $('#dkClear').disabled = !deck.length;
  const mc = t => miniCard(t, deck.includes(t) ? '<div class="inDeck o">✓</div>' : '');
  $('#dcoll').classList.toggle('trios', srt === 'trio');
  $('#dcoll').innerHTML = srt === 'trio'   // filas de 3 por trío, con su nombre encima; los que faltan, huecos negros
    ? TRIOS.map(([n, c, l], i) => `<div class="trioH" style="--trio:${c}"><span>${n}</span>${TRIO_MASTERY[i] ? `<button class="trioM" data-i="${i}">Maestría de trío</button>` : ''}</div>` + [0, 1, 2].map(k => l[k] && CHARS[l[k]] ? mc(l[k]) : '<div class="dhole"></div>').join('')).join('')
    : order.map(mc).join('');
  document.querySelectorAll('#dcoll .trioM').forEach(b => b.onclick = () => { sfx.click(); openTrioMastery(+b.dataset.i); });
  document.querySelectorAll('#dcoll .dcard').forEach(el => { if (deck.includes(el.dataset.t)) el.classList.add('used'); });
  document.querySelectorAll('.dtab').forEach(b => b.onclick = () => { sfx.click(); swapT = null; editDeck = +b.dataset.i; renderDecks(); });
  // cambiar: tras pulsar «Usar» en la ficha, se toca la carta del mazo que sale (o un hueco libre)
  $('#decks').classList.toggle('swapping', !!swapT);
  if (swapT) {
    $('#dkInfo').innerHTML = `Toca la carta del mazo que cambiarás por <b>${CHARS[swapT].name}</b> <button class="btn gray mini" id="swCancel">Cancelar</button>`;
    $('#swCancel').onclick = () => { sfx.click(); swapT = null; renderDecks(); };
    document.querySelectorAll('#dslots .dcard, #dslots .dslot').forEach((el, i) => el.onclick = () => {
      if (el.classList.contains('dslot')) deck.push(swapT); else deck[deck.indexOf(el.dataset.t)] = swapT;
      sfx.merge(); swapT = null; saveProg(); renderDecks();
    });
  } else document.querySelectorAll('#dslots .dcard').forEach(el => el.onclick = () => { sfx.click(); decksScroll = $('#decks').scrollTop; openDetail(el.dataset.t, true); });   // tocar una del mazo: abre su ficha (ahí está «Quitar del mazo»)
  // tocar una carta abre su ficha (estadísticas, 3D…); desde ahí, «Usar» la mete en el mazo y «Quitar del mazo» la saca
  document.querySelectorAll('#dcoll .dcard').forEach(el => {
    el.onclick = () => { if (el.dataset.dragged) { delete el.dataset.dragged; return; } swapT = null; decksScroll = $('#decks').scrollTop; sfx.click(); openDetail(el.dataset.t, true); };
    if (owns(el.dataset.t) && !deck.includes(el.dataset.t)) dragToDeck(el, deck);
  });
}
/* ---------- MODO HISTORIA (idea 8): se desbloquea con los 3 personajes de un trío a nivel 8. Unos 10 niveles que cuentan la historia del trío,
   solo con sus 3 personajes y contra jefes y situaciones especiales. De momento, EN MANTENIMIENTO (el usuario irá diciendo los niveles) ---------- */
const storyOpen = i => trioHas(i, 8);
function openStory(i) {
  if (window.__story && window.__story.has(i)) return window.__story.open(i);
  const [n, c, l] = TRIOS[i], ok = storyOpen(i);
  document.querySelectorAll('.overlay.storybox').forEach(x => x.remove());
  const el = document.createElement('div'); el.className = 'overlay storybox';
  el.innerHTML = `<div class="mdbox" style="--trio:${c}"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">Historia · ${n}</h2>
    <div class="stchars">${l.map(t => `<img src="${src(t, 'pose')}" alt="">`).join('')}</div>
    ${ok ? `<div class="stmaint o">En mantenimiento</div>`
      : `<div class="stmaint lock o">Bloqueado ${l.filter(t => (owns(t) ? cardLv(t) : 0) >= 8).length}/3 ${iTip('Se desbloquea al tener a <b>los 3 personajes</b> del trío a <b>nivel 8</b>.')}</div>`}
    <div class="stlevels">${Array.from({ length: 10 }, (_, k) => `<div class="stlv">${k + 1}</div>`).join('')}</div></div>`;
  el.querySelector('.mdx').onclick = () => el.remove(); el.onclick = e => { if (e.target === el) el.remove(); };
  document.body.appendChild(el);
}
// BIBLIOTECA: cada estante es una imagen de Blender (tools/blender/biblioteca.py) con sus libros; aquí va el contorno de cada libro (en % de la imagen) para tocarlo
const BIBLIO = [{"0":[[22.6,34.8],[3.7,11.8],[37.6,11.2],[38.3,11.2],[38.8,84.0],[4.9,84.5],[4.2,84.5]],"1":[[54.9,71.3],[45.1,8.6],[64.6,8.6],[64.6,90.5],[45.1,90.5]],"2":[[82.2,71.3],[72.8,13.8],[91.6,13.8],[91.6,90.5],[72.8,90.5]]},{"3":[[52.5,78.2],[5.6,58.0],[65.3,58.0],[65.3,90.5],[5.6,90.5]],"4":[[51.9,53.8],[9.0,34.0],[64.6,34.0],[64.6,65.7],[9.0,65.7]],"5":[[48.0,30.3],[7.6,10.9],[60.4,10.9],[60.4,41.8],[7.6,41.8]]},{"6":[[15.3,71.3],[5.6,12.8],[25.0,12.8],[25.0,90.5],[5.6,90.5]],"7":[[36.8,71.3],[27.1,8.6],[46.5,8.6],[46.5,90.5],[27.1,90.5]],"8":[[75.4,35.0],[56.0,84.1],[56.5,10.3],[57.2,10.3],[93.2,10.9],[92.7,84.7],[92.0,84.7]]},{"9":[[48.0,76.8],[12.8,56.6],[60.8,56.6],[60.8,89.9],[12.8,89.9]],"10":[[47.6,50.6],[11.8,30.3],[60.4,30.3],[60.4,63.6],[11.8,63.6]],"11":[[79.6,33.3],[63.2,84.5],[63.8,11.7],[64.4,11.7],[94.2,12.2],[93.7,85.0],[93.0,85.0]]},{"12":[[17.4,71.3],[7.6,12.8],[27.1,12.8],[27.1,90.5],[7.6,90.5]],"13":[[40.0,71.3],[30.3,8.6],[49.7,8.6],[49.7,90.5],[30.3,90.5]],"14":[[62.8,71.3],[52.7,10.7],[72.8,10.7],[72.8,90.5],[52.7,90.5]]},{"15":[[16.0,71.3],[6.2,11.8],[25.7,11.8],[25.7,90.5],[6.2,90.5]],"16":[[48.3,33.3],[29.9,9.5],[64.6,9.5],[64.6,9.5],[64.6,84.4],[29.9,84.4]],"17":[[75.7,71.3],[66.0,13.8],[85.4,13.8],[85.4,90.5],[66.0,90.5]]}];
let bibScroll = 0;
function openStoryList() {
  document.querySelectorAll('.overlay.storybox').forEach(x => x.remove());
  const el = document.createElement('div'), en = window.LANG === 'en' ? 'en' : 'es', im = f => `assets/historia/biblio/b${f}.webp`; el.className = 'overlay storybox bibbox';
  const estado = i => { const l = TRIOS[i][2], n = l.filter(t => (owns(t) ? cardLv(t) : 0) >= 8).length; return !storyOpen(i) ? ['lock', `${n}/3`] : window.__story && window.__story.has(i) ? ['', ''] : ['lock', 'Pronto']; };
  const libro = (i, [[cx, cy], ...P]) => { const [c, t] = estado(+i);
    return `<button class="biblib ${c}" data-i="${i}" aria-label="${TRIOS[i][0]}" style="clip-path:polygon(${P.map(p => p[0] + '% ' + p[1] + '%').join(',')})"></button>${t ? `<span class="biblk o" style="left:${cx}%;top:${cy}%">${t}</span>` : ''}`; };
  const puestos = new Set(BIBLIO.flatMap(b => Object.keys(b))), sueltos = Object.keys(TRIO_MASTERY).filter(i => !puestos.has(i));   // un trío nuevo sin libro todavía sale como botón
  el.innerHTML = `<div class="bib"><div class="bibtop"><img src="${im('remate')}" alt=""><h2 class="o">Modo historia ${iTip('Cada trío tiene su historia. Se desbloquea con sus 3 personajes a nivel 8.')}</h2><button class="mdx" aria-label="Cerrar">✕</button></div>
    ${BIBLIO.map((b, k) => `<div class="bibfila"><img src="${im(k + '_' + en)}" alt=""><svg class="bibsom" viewBox="0 0 100 100" preserveAspectRatio="none">${Object.entries(b).filter(([i]) => estado(+i)[0]).map(([, P]) => `<polygon points="${P.slice(1).join(' ')}"/>`).join('')}</svg>${Object.entries(b).filter(([i]) => TRIOS[i]).map(([i, P]) => libro(i, P)).join('')}</div>`).join('')}
    ${sueltos.map(i => `<button class="mdopt sttrio" data-i="${i}" style="--trio:${TRIOS[i][1]}"><b class="o">${TRIOS[i][0]}</b><small>${estado(+i)[1]}</small></button>`).join('')}<img class="bibbase" src="${im('base')}" alt=""></div>`;
  const cerrar = () => { bibScroll = el.firstElementChild.scrollTop; el.remove(); };
  el.querySelector('.mdx').onclick = () => { sfx.click(); cerrar(); }; el.onclick = e => { if (e.target === el) cerrar(); };
  el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { sfx.click(); cerrar(); openStory(+b.dataset.i); });
  document.body.appendChild(el); el.firstElementChild.scrollTop = bibScroll;
}
// MAESTRÍA DE TRÍO: llega a nivel 10 (maestría) con los tres del trío y te llevas una maestría especial. De momento solo el trío 1
function openTrioMastery(i) {   // como la maestría de un personaje, pero cada nivel hay que tenerlo con LOS TRES
  const [n, c, l] = TRIOS[i], M = TRIO_MASTERY[i], lv = t => owns(t) ? cardLv(t) : 0, minL = Math.min(...l.map(lv));
  const ICON = { foto: ic('foto'), marco: ic('foto'), fondo: ic('foto'), maestria: ic('medalla'), historia: ic('lista') }, id = 'trio:' + M.key;
  const used = k => { if (k === 'historia') return false; const me = myProfile(); return k === 'foto' ? me.avatar === id : k === 'marco' ? me.frame === id : k === 'fondo' ? me.bg === M.bg : me.mastery === id; };
  const el = document.createElement('div'); el.className = 'overlay favpick';
  const draw = () => {
  el.innerHTML = `<div class="mdbox trioBox" style="--trio:${c}"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">Maestría de trío · ${n} ${iTip('Cada recompensa se consigue al llegar a ese nivel <b>con los tres</b> personajes del trío.')}</h2>
    <div class="trioProg">${l.map(t => `<div class="${lv(t) >= 10 ? 'ok' : ''}"><img src="${src(t, 'pose')}" alt=""><b>${CHARS[t].name}</b><i style="width:${lv(t) * 10}%"></i><small>${owns(t) ? 'Nv. ' + lv(t) : 'No lo tienes'}</small></div>`).join('')}</div>
    <div class="mastlist">${M.lv.map(m => { const ok = minL >= m.lv; return `<div class="mastrow${ok ? ' ok' : ''}"><div class="mastlv o">Nv.${m.lv}<small>con los 3</small></div><div class="mastitems">${m.items.map(([k, nm]) =>
      `<div class="mastitem"><div class="mastprev${ok ? '' : ' locked'}">${k === 'foto' ? trioPhoto(M, c) : k === 'marco' ? trioFrame(M, c) : k === 'fondo' ? trioLobby(M) : `<div class="ava empty">${ICON[k]}</div>`}</div><div class="mastname"><b>${k === 'maestria' ? 'Maestría «' + M.name + '»' : nm}</b>${!ok ? '' : k === 'historia' ? `<button class="btn purple mastuse" data-k="historia">Abrir</button>` : used(k) ? '<small class="inuse">✓ En uso</small>' : `<button class="btn green mastuse" data-k="${k}">Usar</button>`}<small>${ok ? '' : `${l.filter(t => lv(t) >= m.lv).length}/3 a nivel ${m.lv}`}</small></div></div>`).join('')}</div></div>`; }).join('')}</div></div>`;
  el.querySelector('.mdx').onclick = () => { sfx.click(); el.remove(); };
  el.querySelectorAll('.mastuse').forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === 'historia') { sfx.click(); return openStory(i); } sfx.merge();
    if (k === 'foto') { PROG.avatar = id; if (!frameFits(PROG.frame, id)) PROG.frame = ''; }
    else if (k === 'marco') { PROG.frame = id; if (!frameFits(id, myProfile().avatar)) PROG.avatar = id; }   // el marco de trío va con la foto del trío (o de uno de los tres)
    else if (k === 'fondo') { PROG.bg = M.bg; applyLobby(M.bg); }
    else PROG.mastery = id;
    saveProg(); renderHomeAvatar(); draw(); });
  };
  draw(); el.onclick = e => { if (e.target === el) el.remove(); };
  document.body.appendChild(el);
}
// mantener pulsada una carta de abajo y arrastrarla encima de una del mazo (o de un hueco): al soltar se cambian
function dragToDeck(el, deck) {
  let hold = null, ghost = null, sx = 0, sy = 0, over = null, auto = null, lastX = 0, lastY = 0;
  const target = (x, y) => { const e = document.elementFromPoint(x, y); return e && e.closest('#dslots .dcard, #dslots .dslot'); };
  const end = () => { clearTimeout(hold); hold = null; clearInterval(auto); auto = null; over && over.classList.remove('dropon'); document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); document.removeEventListener('touchmove', tm); };
  const lift = () => {   // la carta se "levanta" y se puede arrastrar
    const r = el.getBoundingClientRect(); ghost = el.cloneNode(true); ghost.className += ' dragghost'; ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px';
    ghost.style.left = sx + 'px'; ghost.style.top = sy + 'px'; document.body.appendChild(ghost); el.classList.add('dragging'); document.body.classList.add('nodrag');
    sfx.click(); if (navigator.vibrate) try { navigator.vibrate(30); } catch (x) { }
  };
  let mouse = false;
  const tm = e => { if (ghost && e.cancelable) e.preventDefault(); };   // móvil: una vez levantada la carta, el dedo no desplaza la lista (si no, el navegador cancelaba el arrastre)
  const move = e => {
    if (!ghost) { if (Math.hypot(e.clientX - sx, e.clientY - sy) > (mouse ? 6 : 10)) { if (mouse) { clearTimeout(hold); hold = null; lift(); } else return end(); } else return; }   // ratón: arrastrar ya; dedo: si se mueve antes de tiempo, es un desplazamiento normal   // si se mueve antes de tiempo, es un desplazamiento normal
    e.preventDefault(); ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
    // cerca del borde de arriba / abajo, la lista se desplaza sola (el mazo está arriba)
    lastY = e.clientY; lastX = e.clientX; if (!auto) auto = setInterval(() => { const sc = $('#decks'), d = lastY < 150 ? -14 : lastY > innerHeight - 170 ? 14 : 0; if (d) { sc.scrollTop += d; const t = target(lastX, lastY); if (t !== over) { over && over.classList.remove('dropon'); over = t; over && over.classList.add('dropon'); } } }, 16);
    const t = target(e.clientX, e.clientY); if (t !== over) { over && over.classList.remove('dropon'); over = t; over && over.classList.add('dropon'); }
  };
  const up = e => {
    end();
    if (!ghost) return;
    const t = e.type === 'pointercancel' ? null : target(e.clientX, e.clientY); ghost.remove(); ghost = null; el.classList.remove('dragging'); el.dataset.dragged = 1; setTimeout(() => delete el.dataset.dragged, 50);
    document.body.classList.remove('nodrag');
    if (!t) { sfx.no(); return; }
    if (t.classList.contains('dslot')) deck.push(el.dataset.t); else deck[deck.indexOf(t.dataset.t)] = el.dataset.t;
    sfx.merge(); saveProg(); renderDecks();
  };
  el.addEventListener('dragstart', e => e.preventDefault());   // sin el arrastre de imágenes del navegador (en PC cortaba el nuestro)
  el.addEventListener('pointerdown', e => {
    sx = e.clientX; sy = e.clientY; mouse = e.pointerType === 'mouse'; if (mouse && e.button !== 0) return;
    document.addEventListener('pointermove', move, { passive: false }); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up); document.addEventListener('touchmove', tm, { passive: false });
    hold = setTimeout(lift, 380);   // tras mantener pulsado
  });
  el.addEventListener('contextmenu', e => e.preventDefault());
}
// AZAR: rellena al azar los huecos libres del mazo con personajes que tengas y no estén ya en él
// VACIAR: borra el mazo entero de una vez (toca dos veces para confirmar)
$('#dkClear').onclick = e => {
  const b = e.currentTarget, deck = PROG.decks[editDeck]; if (!deck.length) return;
  if (!b.classList.contains('sure')) { sfx.click(); b.classList.add('sure'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('sure'), 2500); return; }
  b.classList.remove('sure');
  deck.length = 0; if (editDeck === PROG.deck) swapT = null; saveProg(); sfx.merge(); renderDecks();
};
$('#dkRandom').onclick = () => {
  const deck = PROG.decks[editDeck], free = DECK_MAX - deck.length;
  if (free <= 0) { sfx.no(); $('#dkInfo').innerHTML = '<span class="warn">El mazo ya está completo</span>'; return; }
  const pool = shuffle(TYPES.filter(t => owns(t) && !deck.includes(t)));
  if (!pool.length) { sfx.no(); $('#dkInfo').innerHTML = '<span class="warn">No tienes más personajes</span>'; return; }
  deck.push(...pool.slice(0, free)); saveProg(); sfx.merge(); renderDecks();
};
$('#dkSelect').onclick = () => {
  if (editDeck === PROG.deck) return;
  if (!deckFull(PROG.decks[editDeck])) return sfx.no();
  PROG.deck = editDeck; saveProg(); sfx.merge(); renderDecks();
};
/* =========================================================
   PERFIL
   ========================================================= */
/* ---------- Perfil: foto, marco, maestría, fondo, favorito, rachas, clan y copas ---------- */
const isDevAcc = () => devAccOf(PROG.account);   // (el código se actualiza desde el servidor al conectar)
// lobbies de trío: se desbloquean con los 3 personajes del trío (trío completo) a nivel 9 de maestría; índice del trío en TRIOS
const TRIO_LOBBY = { salvaje: 0, t_sindescanso: 1, t_loto: 2, estadio: 3, t_visitantes: 5, t_piedra: 4, t_selva: 6, t_circo: 7, t_circuito: 12, t_profundidades: 8, t_ecos: 9, t_fogon: 10, t_engranajes: 11 };
const BACKS = { fantasia: 'Fantasía', playa: 'Playa', selva: 'Selva', ciudad: 'Ciudad' };   // las lobbies de trío (Territorio Salvaje, Estadio Nocturno) se quitaron de momento
for (const [k, i] of Object.entries(TRIO_LOBBY)) BACKS[k] = k === 'salvaje' ? 'Territorio Salvaje' : k === 'estadio' ? 'Estadio Nocturno' : TRIOS[i][0];
const TRIO_BACKS = Object.keys(TRIO_LOBBY);   // lobbies de maestría de trío: no salen en la tienda   // solo Fantasía de inicio; el resto se gana/compra (PROG.bgs); dev: todos
const backOk = k => !!BACKS[k] && (k === 'fantasia' || (isDevAcc() && !PROG.devNormal) || (PROG.bgs || []).includes(k));   // fondo = la lobby (pantalla de inicio)   // de momento solo estos
/* ---------- MAESTRÍA: recompensas de cada personaje según su nivel de carta ----------
   Nv.3 foto y marco de bronce · Nv.5 marco de plata · Nv.8 foto plateada + marco de oro · Nv.9 foto dorada + marco de diamante · Nv.10 marco con su nombre girando + maestría (por definir)
   Fotos: "tipo" o "tipo:bronce|plata|oro". Marcos: "" o "tipo:nombre|oro|diamante". Maestrías: "" o "tipo". */
const MASTERY = [
  { lv: 3, items: [['foto', 'bronce', 'Foto de bronce'], ['marco', 'bronce', 'Marco de bronce']] },
  { lv: 5, items: [['foto', 'plata', 'Foto plateada'], ['marco', 'plata', 'Marco de plata']] },
  { lv: 8, items: [['foto', 'oro', 'Foto dorada'], ['marco', 'oro', 'Marco de oro']] },
  { lv: 9, items: [['foto', 'diamante', 'Foto de diamante'], ['marco', 'diamante', 'Marco de diamante']] },
  { lv: 10, items: [['maestria', '', 'Maestría'], ['marco', 'nombre', 'Marco de neón']] },
];
// Maestrías (nivel 10): título que se lleva en el perfil. Las que faltan se irán añadiendo.
const MASTERY_NAMES = { carl: 'Hoy es mi día de suerte', gabriel: 'Dame un abrazo', joki: 'Caja sorpresa', treason: 'Carta marcada', syle: 'Jaque mate', egis: 'Ángel de la guarda', serafo: 'Música celestial', nimbo: 'En las nubes', glacius: 'El frío lo pongo yo', cerbi: 'Buen chico', baltor: 'Larga vida al rey', caros: 'El último pasajero', eiv: 'Enemigo imposible de vencer', willson: 'Su café, señor', dollix: 'Juguete roto', maxer: 'Vuelta rápida', sise: 'Veneno y plumas', batisko: 'Presión máxima', feiron: 'Ocho brazos, cero piedad', nelu: 'Florecer', kogi: 'Ojo clínico', mauna: 'Aloha... y adiós', artur: 'Hasta la muerte', istian: 'En tu cara', tanko: 'Sargento pico congelado', osko: 'Entre vivo y muerto',  peipo: 'Let me cook', pomona: 'Fruto prohibido', rogue: 'Puño y corazón de piedra', paira: 'Deslizándose a la gloria', orion: 'Cazador nato', clomny: 'La última en reír', fix: 'Traca final', ogul: 'Premonición de victoria', denton: 'Mentalidad de tiburón', bolab: 'Rival pringado', jess: 'He venido a por ti', umbra: 'Soy tu sombra', barny: 'No te escucho', jaspe: 'Duro de roer', ayew: 'De otro mundo', sevora: 'Copia y pega', rix: 'Rexy, ataca', kairo: 'Zensei', bushi: 'Honor y acero', barwinn: 'Búscale tres pies al gato', cromwan: 'El rey del jardín', dirk: 'Te tengo a tiro', glop: 'Buen provecho' };
/* ---------- BOTÓN «i»: los textos de explicación van escondidos; al tocar la i salen en un recuadro gris ahí mismo ---------- */
const iTip = html => `<button class="itip" type="button" aria-label="Información">i</button><span class="itx" hidden>${html}</span>`;
window.iTip = iTip;
function openTip(btn, html) {
  const o = document.querySelector('.itpop'), same = o && o._b === btn; if (o) o.remove(); if (same) return;
  const el = document.createElement('div'); el.className = 'itpop'; el._b = btn; el.innerHTML = html; document.body.appendChild(el);
  const r = btn.getBoundingClientRect(), w = el.offsetWidth, hh = el.offsetHeight, up = r.top - hh - 10 > 8 && !btn.classList.contains('psinfo');
  el.style.left = clamp(r.left + r.width / 2 - w / 2, 10, innerWidth - w - 10) + 'px'; el.style.top = Math.max(8, up ? r.top - hh - 10 : Math.min(r.bottom + 10, innerHeight - hh - 8)) + 'px';
}
addEventListener('click', e => {
  const b = e.target.closest && (e.target.closest('.itip') || e.target.closest('.setrow .stxt'));
  if (!b) { document.querySelectorAll('.itpop').forEach(x => x.remove()); return; }
  const t = b.classList.contains('itip') ? b.nextElementSibling : b.querySelector('small:not(.fix)'); if (!t) return;
  e.stopPropagation(); e.preventDefault(); initAudio(); sfx.click(); openTip(b, t.innerHTML);
}, true);
addEventListener('scroll', () => document.querySelectorAll('.itpop').forEach(x => x.remove()), true);

/* ---------- MAESTRÍAS DE DIAMANTE (datos en js/diamante.js): PROG.dia[t] = número o lista de personajes; PROG.diaGot = conseguidas. Id del título: «dia:tipo». Cuentan en Clasificatoria y en el torneo diario ---------- */
const diaOf = id => { const [a, t] = String(id || '').split(':'); return a === 'dia' && DIA[t] ? t : null; };
const diaSet = k => TYPES.filter(x => CHARS[x].cost > 0 && (k === 'set:todos' || (x !== 'sevora' && (CHARS[x].abil === 'super' || COPY_START[x]))));
const diaGoal = t => typeof DIA[t][2] === 'number' ? DIA[t][2] : Math.min(DIA[t][3] || 1e9, diaSet(DIA[t][2]).length) * (DIA[t][4] || 1);
const DIA_FIX = DIA.fix[2] / 3;   // cohetes de cada color
const diaList = (t, l) => { const n = {}, k = DIA[t][4] || 1; for (const x of l) n[x] = Math.min(k, (n[x] || 0) + 1); return Object.values(n).sort((a, b) => b - a).slice(0, diaGoal(t) / k).reduce((a, b) => a + b, 0); };   // misiones de lista: cada personaje sale tantas veces como lo has hecho
const diaHas = t => (PROG.diaGot || []).includes(t);
const diaNow = t => { const v = (PROG.dia || {})[t]; return diaHas(t) ? diaGoal(t) : !v ? 0 : t === 'fix' ? Object.values(v).reduce((a, n) => a + Math.min(DIA_FIX, n), 0) : Array.isArray(v) ? diaList(t, v) : Math.min(diaGoal(t), v); };
const diaOk = t => !!DIA[t] && diaHas(t);   // también en las cuentas de desarrollo hay que ganársela
// suma n a la misión del personaje t si u es tuyo. who = personaje (misiones de lista) o color del cohete (Fix). No toca la partida: solo cuenta
function dia(u, t, n = 1, who = null) {
  if (!u || u.type !== t || u.summon || u.team !== myTm() || G.watch || !(NET.on ? NET.online : G.tor && !G.sandbox && !G.story) || !(n > 0) || diaHas(t) || !owns(t)) return;
  const D = PROG.dia = PROG.dia || {};
  if (t === 'fix') { const o = D.fix = D.fix || {}; o[who] = (o[who] || 0) + n; }
  else if (typeof DIA[t][2] !== 'number') { const l = D[t] = D[t] || []; if (l.filter(x => x === who).length >= (DIA[t][4] || 1) || !diaSet(DIA[t][2]).includes(who)) return; l.push(who); }
  else D[t] = (D[t] || 0) + n;
  if (diaNow(t) >= diaGoal(t)) { PROG.diaGot = [...(PROG.diaGot || []), t]; (G.diaNew = G.diaNew || []).push(t); saveProg(); }
}
function diaKill(s, v, sky) {   // bajas que cuentan para alguna misión
  if (s.type === 'jess') { if (s.rage > 0) dia(s, 'jess'); } else if (s.type === 'cromwan') { if (s.cwT > 0) dia(s, 'cromwan'); }
  else if (s.type === 'istian') { if (Math.abs(s.r - v.r) >= 5) dia(s, 'istian'); } else if (s.type === 'eiv' && sky) dia(s, 'eiv');
}
function showDiaReward() {   // al acabar la partida: las que hayas conseguido
  const t = (G.diaNew || []).shift(); if (!t) return;
  const el = document.createElement('div'); el.id = 'mreward';
  el.innerHTML = `<div class="mrrays"></div><div class="mrin"><div class="mrtop o">¡Maestría de diamante!</div><div class="mrrank o r-diamante">${CHARS[t].name}</div>
    <div class="mritems"><div class="mritem"><div class="mrart"><div class="ava empty mrbig-medal">${ic('gema')}</div></div><div class="mrname o">«${DIA[t][0]}»</div></div></div>
    <p class="mrnote">Úsalo desde el personaje o en Perfil → Personalizar</p><button class="btn green" id="mrOk">¡Genial!</button></div>`;
  document.body.appendChild(el); sfx.win();
  el.querySelector('#mrOk').onclick = () => { sfx.click(); el.classList.add('out'); setTimeout(() => { el.remove(); showDiaReward(); }, 350); };
}
const masteryName = t => diaOf(t) ? DIA[diaOf(t)][0] : trioOf(t) != null ? TRIO_MASTERY[trioOf(t)].name : MASTERY_NAMES[t] || null;
const MLV = { bronce: 3, plata: 5, oro: 8, diamante: 9 }, FRAME_LV = { bronce: 3, plata: 5, oro: 8, diamante: 9, nombre: 10 };
const cardLv = t => (COLLECTION[t] || {}).level || 0;
const avatarOk = id => { if (trioOf(id) != null) return trioHas(trioOf(id), 3); const [t, v] = String(id || '').split(':'); if (String(v).startsWith('sk-')) return !!skinAva(t, v) && skxHas('sava', t + ':' + v.slice(3)); return !!CHARS[t] && (PROG.allPass || owns(t)) && (PROG.allPass ||!v || cardLv(t) >= (MLV[v] || 99)); };
/* ---------- MARCOS ESPECIALES: valen con cualquier foto. Se consiguen con fragmentos, en las ligas y en el pase de temporada ---------- */
const SFRAMES = { neon: ['Marco neón', 'frag'], selva: ['Marco selva', 'frag'], deporte: ['Marco deportivo', 'frag'], tigre: ['Marco tigre', 'frag'], mago: ['Marco mago', 'frag'], espacio: ['Marco espacial', 'frag'], madera: ['Marco de madera', 'frag'], hielo: ['Marco de hielo', 'frag'], lava: ['Marco de lava', 'frag'], arcoiris: ['Marco arcoíris', 'frag'], realeza: ['Marco real', 'frag'], slime: ['Marco de slime', 'frag'], caballero: ['Marco de caballero', 'frag'], dulce: ['Marco de caramelo', 'frag'], cadenas: ['Marco de cadenas', 'frag'], tecno: ['Marco tecno', 'frag'], estandarte: ['Marco estandarte', 'frag'],
  ...Object.fromEntries(Object.values(LLAVES).map(L => [L.marco[0], [L.marco[1], 'llave']])),   // los de las colecciones del laboratorio (el de música, de momento, solo en cuentas de desarrollo)
  'l-oro': ['Marco Liga Oro', 'liga'], 'l-diamante': ['Marco Liga Diamante', 'liga'], 'l-leyenda': ['Marco Leyenda', 'liga'], 'p-temp': ['Marco de temporada', 'pase'], 'p-elite': ['Marco Élite', 'pase'], calendario: ['Marco del calendario', 'calendario'] };
const MARCOS2 = ["neon", "selva", "deporte", "tigre", "mago", "espacio", "madera", "hielo", "lava", "arcoiris", "realeza", "slime", "caballero", "dulce", "cadenas", "tecno", "estandarte", "k-vaquero", "k-historia", "k-olimpo", "k-dulce", "k-navidad", "k-lava", "k-musica", "k-heroes", "k-cueva", "k-zombi", "calendario"].reduce((o, k) => (o[k] = 1, o), {});   // marcos de imagen (assets/marcos2/<k>.webp)
const isSF = id => String(id || '').startsWith('sp:');
const sfOwned = k => !!SFRAMES[k] && ((PROG.sframes || []).includes(k) || (isDevAcc() && !PROG.devNormal));
const giveSF = k => { PROG.sframes = [...new Set([...(PROG.sframes || []), k])]; };
const frameOk = id => { if (!id) return true; if (isSF(id)) return sfOwned(id.slice(3)); if (trioOf(id) != null) return trioHas(trioOf(id), 5); const [t, v] = String(id).split(':'); return !!CHARS[t] && (PROG.allPass ? !!FRAME_LV[v] : owns(t) && cardLv(t) >= (FRAME_LV[v] || 99)); };
const masteryOk = t => !t || diaOk(diaOf(t)) || trioOf(t) != null && trioHas(trioOf(t), 10) || (CHARS[t] && (PROG.allPass || cardLv(t) >= 10) && !!MASTERY_NAMES[t]);   // PROG.allPass: quien recogió la oferta «Todo desbloqueado» (ya retirada) lo conserva
const sameChar = (a, b) => String(a || '').split(':')[0] === String(b || '').split(':')[0];   // el marco solo vale con la foto de SU personaje
const frameFits = (fr, av) => { if (!fr || isSF(fr)) return true; const ti = trioOf(fr); if (ti != null) return trioOf(av) === ti || TRIOS[ti][2].includes(String(av || '').split(':')[0]); return trioOf(av) == null && sameChar(fr, av); };   // el marco de trío vale con la foto del trío o de cualquiera de los tres
const frameName = id => { if (!id) return 'Sin marco'; if (isSF(id)) return (SFRAMES[id.slice(3)] || ['Marco'])[0]; if (trioOf(id) != null) return 'Marco del trío'; const [t, v] = id.split(':'); return { bronce: 'Marco de bronce', plata: 'Marco de plata', nombre: 'Marco de neón', oro: 'Marco de oro', diamante: 'Marco de diamante' }[v]; };
function avatarHtml(av, frame) {
  if (isSF(frame)) { const k = frame.slice(3); return MARCOS2[k] ? `<div class="afr afr-m-${k}">${avatarHtml(av, '')}<i class="afr-im"></i></div>` : `<div class="afr afr-sp sp-${k}"><i class="sp-ring"></i>${avatarHtml(av, '')}</div>`; }
  const ti = trioOf(av), tf = trioOf(frame);
  if (ti != null || tf != null) {   // foto y/o marco de trío
    const img = ti != null ? trioPhoto(TRIO_MASTERY[ti]) : avatarHtml(av, '');
    return tf != null ? `<div class="afr afr-t${TRIO_MASTERY[tf].key}">${img}<i class="afr-im"></i><b class="afr-eng">${TRIO_MASTERY[tf].plate}</b></div>` : img;
  }
  const [t, v] = String(av || '').split(':');
  if (!CHARS[t]) return '<div class="ava empty">?</div>';
  const img = `<div class="ava${v ? ' m-' + v : ''}" style="--fam:${CHARS[t].color}"><img src="${skinAva(t, v) ? `assets/ava/skin/${t}_${skinAva(t, v)}.webp` : `assets/ava/${t}.webp${vq(t)}`}" alt=""></div>`;
  const [ft, fv] = String(frame || '').split(':');
  if (!CHARS[ft]) return img;
  const nm = CHARS[ft].name.toUpperCase();   // en la placa va el personaje del marco (el que subiste)
  return `<div class="afr afr-${fv}">${img}<i class="afr-im"></i><b class="afr-eng">${nm}</b></div>`;   // marco de imagen (assets/marcos) con el nombre en la placa
}
// rango de maestría según el nivel del personaje (lo que se ve bajo tu favorito)
const RANKS = [{ lv: 10, id: 'as', name: 'As' }, { lv: 9, id: 'diamante', name: 'Diamante' }, { lv: 8, id: 'oro', name: 'Oro' }, { lv: 5, id: 'plata', name: 'Plata' }, { lv: 3, id: 'bronce', name: 'Bronce' }];   // los mismos niveles que las recompensas de MASTERY
const masteryRank = L => RANKS.find(r => L >= r.lv) || null;
function autoFav() {   // el favorito elegido o, si no hay, el más jugado
  if (PROG.favPick && owns(PROG.favPick)) return PROG.favPick;
  let best = '', n = 0; for (const t of TYPES) if ((PROG.plays[t] || 0) > n && owns(t)) { n = PROG.plays[t]; best = t; }
  return best;
}
const topPlays = () => Object.entries(PROG.plays || {}).filter(([t]) => CHARS[t]).sort((a, b) => b[1] - a[1]).slice(0, 3);
function myProfile() {
  const own = TYPES.filter(owns), av = avatarOk(PROG.avatar) ? PROG.avatar : (PROG.favPick && owns(PROG.favPick) ? PROG.favPick : own[0]);
  return { avatar: av, frame: frameOk(PROG.frame) && frameFits(PROG.frame, av) ? PROG.frame || '' : '', mastery: masteryOk(PROG.mastery) ? PROG.mastery || '' : '', bg: PROG.bg && backOk(PROG.bg) ? PROG.bg : 'fantasia', fav: autoFav(), favLv: autoFav() ? cardLv(autoFav()) : 0, streak: PROG.streak || 0, bestStreak: PROG.bestStreak || 0, trophies: PROG.trophies || 0, clan: PROG.clubName || 'Sin clan', wins: PROG.wins || 0,
    torDay: PROG.tor ? PROG.tor.day : '', torF: PROG.tor ? Math.max(0, (PROG.tor.f || 1) - 1) : 0, bossWk: PROG.boss ? PROG.boss.wk : '', bossPct: PROG.boss ? PROG.boss.best : 0,
    games: PROG.games || 0, gwins: PROG.gwins || 0, used: Object.keys(PROG.plays || {}).length, top: topPlays().map(x => x.join(':')).join(',') };
}
function renderHomeAvatar() { const b = $('#homeAva'); if (b) { const m = myProfile(); b.innerHTML = avatarHtml(m.avatar, m.frame); } }
let PFVIEW = null;   // null = mi perfil; { name, profile } = perfil de un amigo
// cambiar de nombre: 1ª vez gratis, luego 500, 1000, 1500… (las cuentas de desarrollo, siempre gratis)
const renameCost = () => (isDevAcc() && !PROG.devNormal) ? 0 : 500 * (PROG.renames || 0);
function openRename() {
  if (PFVIEW || !PROG.account) return;
  sfx.click(); const cost = renameCost();
  const el = document.createElement('div'); el.className = 'overlay rename';
  el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">Cambiar nombre</h2>
    <input class="rnin" maxlength="14" placeholder="Nuevo nombre" autocomplete="off" spellcheck="false" value="${(PROG.name || '').replace(/"/g, '&quot;')}">
    <p class="ngmsg rnmsg">${cost ? `Cuesta <b>${cost}</b> monedas (cada cambio cuesta 500 más)` : 'Este cambio es <b>gratis</b>' + (isDevAcc() && !PROG.devNormal ? ' (cuenta de desarrollo)' : '. El siguiente costará 500 monedas')}</p>
    <button class="btn green rnok">${cost ? 'Cambiar · ' + cost + ' monedas' : 'Cambiar gratis'}</button></div>`;
  document.body.appendChild(el);
  const inp = el.querySelector('.rnin'), msg = el.querySelector('.rnmsg'), ok = el.querySelector('.rnok');
  const close = () => el.remove();
  el.querySelector('.mdx').onclick = () => { sfx.click(); close(); }; el.onclick = e => { if (e.target === el) close(); };
  let busy = false;
  const go = async () => {
    const n = inp.value.replace(/\s+/g, ' ').trim();
    if (!/^[\p{L}\p{N} _.-]{3,14}$/u.test(n)) { msg.className = 'ngmsg rnmsg warn'; msg.textContent = 'Entre 3 y 14 letras o números'; return sfx.no(); }
    if (n === PROG.name) { msg.className = 'ngmsg rnmsg warn'; msg.textContent = 'Ese ya es tu nombre'; return sfx.no(); }
    if (PROG.coins < cost) { msg.className = 'ngmsg rnmsg warn'; msg.textContent = `Te faltan ${cost - PROG.coins} monedas`; return sfx.no(); }
    if (busy) return; busy = true; ok.disabled = true; msg.className = 'ngmsg rnmsg'; msg.textContent = 'Comprobando…';
    try {
      const j = await api('rename', { newName: n });
      PROG.coins -= cost; PROG.account.name = j.me.name; PROG.name = j.me.name; PROG.renames = j.me.renames; FR = { ...FR, ...j.me };
      saveProg(); renderWallet(); renderProfile(); sfx.merge(); close();
      const hn = document.querySelector('#battleHud .side.p .nm'); if (hn) hn.textContent = PROG.name;
    } catch (e) { msg.className = 'ngmsg rnmsg warn'; msg.textContent = /Failed to fetch|NetworkError|JSON/i.test(e.message) ? 'No hay conexión con el servidor. Inténtalo de nuevo.' : e.message; sfx.no(); }
    busy = false; ok.disabled = false;
  };
  ok.onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
  setTimeout(() => inp.focus(), 50);
}
$('#pfName').onclick = $('#pfRename').onclick = () => { if (!PFVIEW && PROG.account) openRename(); };
let PFDE = '';   // de dónde se abrió el perfil: al volver se regresa ahí
function openProfile(view = null) { PFVIEW = view; PFDE = view && G.screen === 'friends' && SOC.v !== 'plaza' ? SOC.v : ''; renderProfile(); show('user'); }
function pintaPfAdd(n) {   // perfil de otra persona: añadirla como amiga si aún no lo es
  const b = $('#pfAdd'), ya = n && FR.friends.some(f => same2(f, n)), env = n && FR.sent.some(f => same2(f, n)); b.classList.toggle('hide', !n || ya || same2(n, PROG.name)); if (b.classList.contains('hide')) return;
  b.disabled = !!env; b.textContent = env ? 'Solicitud enviada' : 'Amigo';
  b.onclick = async () => { if (b.disabled) return; b.disabled = true; sfx.click(); try { const j = await api('invite', { to: n }); FR = { ...FR, ...j.me }; if (!FR.friends.some(f => same2(f, n)) && !FR.sent.some(f => same2(f, n))) FR.sent = [...FR.sent, n]; sfx.merge(); } catch (e) { sfx.no(); lobbyWarn(e.message); } if (PFVIEW && PFVIEW.name === n) pintaPfAdd(n); };
}
function renderProfile() {
  const mineV = !PFVIEW, pr = mineV ? myProfile() : PFVIEW.profile || {}, name = mineV ? PROG.name : PFVIEW.name;
  $('#pfName').textContent = name || '—';
  $('#pfName').classList.toggle('canedit', mineV && !!PROG.account); $('#pfRename').classList.toggle('hide', !(mineV && PROG.account));
  $('#pfTitle').textContent = pr.mastery && masteryName(pr.mastery) ? '«' + masteryName(pr.mastery) + '»' : '';
  $('#pfAva').innerHTML = avatarHtml(pr.avatar, pr.frame);
  const pc = mineV ? (FR.code || (PROG.account && PROG.account.code)) : PFVIEW.code; $('#pfCode').textContent = pc ? '#' + pc : (mineV && _frErr ? 'ID: ' + _frErr.slice(0, 40) : '');
  $('#pfTrophy').textContent = pr.trophies || 0;
  $('#pfWins').textContent = pr.streak || 0;
  $('#pfStreak').textContent = pr.bestStreak || 0;
  $('#pfClan').textContent = pr.clan || 'Sin clan';
  { const sh = mineV ? PROG.clubName && PROG.clubShield : PFVIEW.shield; $('#pfShield').innerHTML = sh ? shieldHtml(sh, 48) : ''; $('#pfClan').classList.toggle('withsh', !!sh); }   // escudo del club
  $('#pfCustom').classList.toggle('hide', !mineV); pintaPfAdd(mineV ? '' : name);
  $('#user').classList.toggle('readonly', !mineV);
  // favorito: el elegido; si no hay, el que más batallas has jugado (solo en el mío)
  const fav = $('#pfFav');
  let t = pr.fav && CHARS[pr.fav] ? pr.fav : null;
  if (!t && mineV) { const best = Math.max(0, ...TYPES.map(x => PROG.plays[x] || 0)); if (best) t = pick(TYPES.filter(x => (PROG.plays[x] || 0) === best)); }
  if (!t) { VW = null; fav.innerHTML = `<div class="pfq o">?</div><div class="pfn o">${mineV ? 'Elige tu favorito en Personalizar' : 'Sin favorito'}</div>`; return; }
  const fl = mineV ? cardLv(t) : (pr.favLv || 0), rank = masteryRank(fl), mk = 'mk-' + (rank ? rank.id : 'no');   // color del marco según la maestría (negro si no tiene)
  // si ya se ve el mismo favorito en 3D (p. ej. al refrescarse el perfil por el sondeo de amigos), no se toca: así no desaparece ni se resetea el giro
  const pfOld = fav.querySelector('#pf3d');
  if (pfOld && VW && VW.t === t && ST.renderer && pfOld.contains(ST.renderer.domElement)) { pfOld.className = 'pf3d ' + mk; const n = fav.querySelector('.pfn'), m = fav.querySelector('.pfs'); if (n) n.textContent = CHARS[t].name; if (m) { m.className = 'pfs o mrank ' + (rank ? 'r-' + rank.id : ''); m.textContent = rank ? 'Maestría: ' + rank.name : 'Sin maestría'; } return; }
  fav.innerHTML = `<div class="pf3d ${mk}" id="pf3d"></div><div class="pfn o">${CHARS[t].name}</div><div class="pfs o mrank ${rank ? 'r-' + rank.id : ''}">${rank ? 'Maestría: ' + rank.name : 'Sin maestría'}</div>`;
  VW = { t, yaw: 0, pitch: 8, auto: false, vel: 0, goal: null, dragging: false, anim: 'idle', loop: 0, skin: mineV ? undefined : null };   // de cara; solo gira si lo arrastras y se queda donde lo sueltes
}
$('#pfBack').onclick = () => { sfx.click(); const back = PFVIEW ? 'friends' : 'home'; PFVIEW = null; show(back); if (back === 'friends') { if (PFDE) socVe(PFDE); renderFriends(); } PFDE = ''; };
$('#homeAva').onclick = () => { initAudio(); sfx.click(); openProfile(null); };
// personalizar: foto, marco, maestría y fondo (de momento solo hay uno de cada salvo la foto)
const estComo = k => { const i = estHist(k), l = Object.keys(LLAVES).find(x => LLAVES[x].est === k); return i >= 0 ? (window.__story && window.__story.has(i) ? 'Termina la historia de ' + TRIOS[i][0] : 'Historia de ' + TRIOS[i][0] + ': próximamente') : l ? LLAVES[l].col : ''; };
function openCustomize(tab = 'foto') {
  const el = document.createElement('div'); el.className = 'overlay favpick';
  const tabs = [['foto', 'Foto'], ['marco', 'Marco'], ['maestria', 'Maestría'], ['fondo', 'Lobby'], ['fav', 'Favorito']];
  const body = () => {
    const me = myProfile();
    if (tab === 'foto') {
      const ids = [...Object.values(TRIO_MASTERY).map(M => 'trio:' + M.key).filter(avatarOk), ...mySkins('sava').map(k => k.t + ':sk-' + k.id), ...TYPES.flatMap(t => [t, ...['bronce', 'plata', 'oro', 'diamante'].map(v => t + ':' + v).filter(avatarOk)])];
      return `<p class="cuhint">${iTip('Fotos de tus personajes. Las de bronce, plata y oro se ganan en su Maestría.')}</p><div class="dcoll fpgrid">${ids.map(id => { const ok = avatarOk(id); return `<div class="cuava${ok ? '' : ' locked'}${me.avatar === id ? ' on' : ''}" data-id="${id}">${avatarHtml(id, '')}${ok ? '' : `<b class="o">${ic('candado')}</b>`}</div>`; }).join('')}</div>`;
    }
    if (tab === 'marco') {
      const ft = String(me.avatar || '').split(':')[0], ids = ['', ...(CHARS[ft] ? ['bronce', 'plata', 'oro', 'diamante', 'nombre'].map(v => ft + ':' + v) : []), ...Object.values(TRIO_MASTERY).map(M => 'trio:' + M.key), ...Object.keys(SFRAMES).map(k => 'sp:' + k)].filter(id => !id || frameOk(id) && frameFits(id, me.avatar));   // solo los marcos del personaje de tu foto (los que has subido con él)
      return `<p class="cuhint">${iTip(`${ids.length > 1 ? '' : 'Aún no tienes marcos de ' + (CHARS[ft] ? CHARS[ft].name : 'esta foto') + '. '}Solo puedes usar los marcos del personaje de tu foto (los de trío, con la foto del trío o de cualquiera de los tres). Se ganan en la Maestría`)}</p><div class="dcoll fpgrid">${ids.map(id => `<div class="cuava cufr${me.frame === id ? ' on' : ''}" data-fr="${id}" title="${frameName(id)}${id && CHARS[id.split(':')[0]] ? ' · ' + CHARS[id.split(':')[0]].name : ''}">${avatarHtml(me.avatar, id)}</div>`).join('')}</div>`;
    }
    if (tab === 'estadio') {
      const cur = PROG.est && estOk(PROG.est) ? PROG.est : '', L = [...estMios(), ...Object.keys(ESTADIOS).filter(k => !estOk(k) && (estHist(k) >= 0 || Object.keys(LLAVES).some(l => LLAVES[l].est === k && keysLive().includes(l))))];
      return `<p class="cuhint">${iTip('Online, abajo se ve tu estadio y arriba el de tu rival. Contra bots y jefes sale solo el tuyo. Los de los tríos se ganan al terminar su historia y los de las colecciones, en el laboratorio.')}</p><button class="mdopt cuest${cur ? '' : ' on'}" data-e=""><span class="mdic">${ic('dado')}</span><b class="o">Automático</b><small>Uno de los tuyos al azar</small></button><div class="cuests">${L.map(k => { const ok = estOk(k); return `<button class="cuest cuestc${ok ? '' : ' locked'}${k === cur ? ' on' : ''}" data-e="${k}"><img src="${estMini(k)}" alt="" loading="lazy"><b class="o">${estN(k)}</b><small>${k === cur ? 'En uso' : ok ? '' : estComo(k)}</small></button>`; }).join('')}</div>`;
    }
    if (tab === 'fav') return `${autoFav() ? '<div class="pf3d cu3d" id="cu3d"></div>' : ''}<button class="mdopt fpauto${PROG.favPick ? '' : ' on'}"><span class="mdic">${ic('dado')}</span><b class="o">Automático</b><small>El que más batallas has jugado</small></button>
      <div class="dcoll fpgrid">${TYPES.filter(owns).map(t => miniCard(t, PROG.favPick === t ? '<div class="inDeck o">★</div>' : '')).join('')}</div>`;
    const list = tab === 'maestria' ? Object.fromEntries([['', 'Sin maestría'], ...Object.values(TRIO_MASTERY).map(M => 'trio:' + M.key).filter(masteryOk).map(t => [t, '«' + masteryName(t) + '»']), ...TYPES.filter(t => masteryOk(t) && masteryName(t)).map(t => [t, '«' + masteryName(t) + '»']), ...TYPES.filter(diaOk).map(t => ['dia:' + t, '«' + DIA[t][0] + '»'])]) : Object.fromEntries(Object.entries(BACKS).filter(([k]) => backOk(k)));
    const cur = tab === 'maestria' ? me.mastery : me.bg;
    return `<p class="cuhint">${iTip(tab === 'fondo' ? 'El fondo de tu pantalla de inicio. Más adelante habrá más para elegir' : 'Las maestrías se ganan con un personaje a nivel 10. Las de diamante, con su misión en Clasificatoria o en el torneo diario')}</p><div class="culist">${Object.entries(list).map(([k, n]) => `<button class="mdopt cuopt noic${tab === 'maestria' && k ? ' cumast' : ''}${k === cur ? ' on' : ''}" data-k="${k}"><b class="o">${n}</b><small>${k === cur ? 'En uso' : ''}</small></button>`).join('')}</div>`;
  };
  const draw = () => {
    const me = myProfile(), mt = me.mastery && masteryName(me.mastery);
    // vista previa: cómo queda tu perfil ahora mismo (se actualiza con cada cambio)
    const prev = `<div class="cuprev"><div class="cuprev-ava">${avatarHtml(me.avatar, me.frame)}</div><div class="cuprev-txt"><b class="o">${PROG.name || ''}</b>${mt ? `<small class="o">«${mt}»</small>` : ''}<span>${BACKS[me.bg] ? 'Lobby: ' + BACKS[me.bg] : ''}</span></div></div>`;
    el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">Personalizar</h2>${prev}<div class="cutabs">${tabs.map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" data-tab="${k}">${n}</button>`).join('')}<button class="cuestb${tab === 'estadio' ? ' on' : ''}" data-tab="estadio">Estadio</button></div>${body()}</div>`;
    el.querySelector('.mdx').onclick = () => { sfx.click(); el.remove(); };
    el.querySelectorAll('.cuest[data-e]').forEach(c => c.onclick = () => { const k = c.dataset.e; if (k && !estOk(k)) { sfx.no(); return lobbyWarn(estN(k) + '<small>' + estComo(k) + '</small>'); } sfx.merge(); if (k) { PROG.est = k; if (ESTADIOS[k]) cargaEstadio(k); } else delete PROG.est; saveProg(); const y = el.querySelector('.mdbox').scrollTop; draw(); el.querySelector('.mdbox').scrollTop = y; });
    el.querySelectorAll('.cutabs button').forEach(b => b.onclick = () => { sfx.click(); tab = b.dataset.tab; draw(); });
    const favOk = t => { sfx.merge(); if (t) PROG.favPick = t; else delete PROG.favPick; saveProg(); renderProfile(); const y = el.querySelector('.mdbox').scrollTop; draw(); el.querySelector('.mdbox').scrollTop = y; };
    if (tab === 'fav') { el.querySelector('.fpauto').onclick = () => favOk(null); el.querySelectorAll('.fpgrid .dcard').forEach(c => c.onclick = () => favOk(c.dataset.t)); }
    el.querySelectorAll('.cuava[data-id]').forEach(c => c.onclick = () => { if (!avatarOk(c.dataset.id)) return sfx.no(); sfx.merge(); PROG.avatar = c.dataset.id; saveProg(); renderProfile(); renderHomeAvatar(); draw(); });
    el.querySelectorAll('.cuava[data-fr]').forEach(c => c.onclick = () => { sfx.merge(); PROG.frame = c.dataset.fr; saveProg(); renderProfile(); renderHomeAvatar(); draw(); });
    el.querySelectorAll('.cuopt').forEach(c => c.onclick = () => { sfx.click(); const k = c.dataset.k; if (tab === 'maestria') PROG.mastery = k; else PROG.bg = k; saveProg(); renderProfile(); draw(); });
  };
  draw(); document.body.appendChild(el); el.onclick = e => { if (e.target === el) el.remove(); };
}
$('#pfCustom').onclick = () => { sfx.click(); openCustomize(); };

/* ---------- Cuenta: nombre único (no se puede cambiar) y amigos, guardados en el servidor (/api/cuenta) ---------- */
const API = '/api/cuenta';
let _hbT = 0;
async function api(op, data = {}) {
  if (op === 'me' && PROG.clubName && Date.now() - _hbT > 55000) { _hbT = Date.now(); const f = autoFav() || TYPES.find(owns) || ''; data = { ...data, hb: { fav: f, sk: f && activeSkin(f) ? PROG.skinOn[f] : '' } }; }   // «estoy conectado» (salón del clan)
  const acc = PROG.account || {};
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op, name: acc.name, token: acc.token, ...data }) });
  let j = null; try { j = await r.json(); } catch (e) { }
  if (!j) throw new Error('No se pudo conectar con el servidor');
  if (!j.ok && j.msg) throw new Error(j.msg);
  return j;
}
let _syncT = null, _lastSync = '';
function syncProfile() {   // sube tu perfil público (lo ven tus amigos); agrupa cambios seguidos
  if (!PROG.account) return; clearTimeout(_syncT);
  _syncT = setTimeout(() => { const p = JSON.stringify(myProfile()); if (p === _lastSync) return; api('save', { profile: myProfile() }).then(() => { _lastSync = p; }).catch(() => { }); }, 1500);
}
// CUENTAS DE DESARROLLO: todo al máximo (todos los personajes a nivel 10, monedas y cartas de sobra, todas las skins)
// SOBRE DE PRUEBA para una cuenta concreta (YHM #2VQ9YRL9): se le quita el personaje y en la tienda tiene un sobre gratis que se lo da (para ver la caja de personaje nuevo)
const TEST_BOX = { code: '2VQ9YRL9', id: 'cajabatisko4', t: 'batisko', on: true, max: true };   // max: al tocarle sale directamente a nivel 10   // on: mientras esté, esa cuenta no recibe el «todo al máximo» de desarrollo en los personajes
const testBoxMine = () => ((FR && FR.code) || (PROG.account && PROG.account.code)) === TEST_BOX.code;
const testBoxHas = k => (PROG.gifts || []).includes(TEST_BOX.id + ':' + k);
const testBoxPending = () => TEST_BOX.on && testBoxMine() && !testBoxHas('abierto');
function testBoxPrep() {   // le quita el personaje una sola vez
  if (!testBoxPending() || testBoxHas('quitado')) return;
  PROG.gifts = [...(PROG.gifts || []), TEST_BOX.id + ':quitado'];
  if (TEST_BOX.t !== 'todos') { delete COLLECTION[TEST_BOX.t]; saveProg(); return; }   // solo ese personaje
  for (const t of Object.keys(COLLECTION)) delete COLLECTION[t];   // sin ningún personaje
  delete PROG.stage; PROG.tut = null; PROG.devTut = 't1'; saveProg();   // sin la presentación de los 6 ni el tutorial
}
// REGALOS a una cuenta concreta (por su código): se entregan una sola vez, al abrir el juego con esa cuenta
const GIFTS = [
];
function claimGifts() {
  const code = (FR && FR.code) || (PROG.account && PROG.account.code); if (!code) return;
  PROG.gifts = PROG.gifts || []; let n = 0; testBoxPrep();
  for (const g of GIFTS) if (g.code === code && !PROG.gifts.includes(g.id)) { PROG.gifts.push(g.id); PROG.packQ = [...(PROG.packQ || []), ...g.packs]; PROG.packs = (PROG.packs || 0) + g.packs.length; n += g.packs.length; }
  if (n) { saveProg(); precargarSobre(); if (G.screen === 'home') openPendingPacks(); }
}
// cuenta de desarrollo: todo al máximo (nivel 10 de carta, todos los personajes, maestrías, marcos, fotos, skins, monedas)
// CUENTAS CON TODO AL MÁXIMO (sin ser de desarrollo): todos los personajes desbloqueados y a nivel 10
const MAXED_CODES = ['GJYUYL2G'];
function maxedBoost() {
  if (!PROG.account || !MAXED_CODES.includes(PROG.account.code) || isDevAcc()) return;
  let ch = false;
  for (const t of TYPES) { const c = COLLECTION[t] || (COLLECTION[t] = { level: 1, cards: 0 }); if (c.level < MAX_LEVEL) { c.level = MAX_LEVEL; ch = true; } }
  if (ch) { saveProg(); renderWallet && renderWallet(); }
}
function devBoost() {
  maxedBoost();
  if (!isDevAcc() || PROG.devNormal) return;
  PROG.allPass = true;
  for (const t of TYPES) { if (testBoxPending() && (TEST_BOX.t === 'todos' || t === TEST_BOX.t)) continue; COLLECTION[t] = COLLECTION[t] || { level: 1, cards: 0 }; COLLECTION[t].level = MAX_LEVEL; COLLECTION[t].cards = Math.max(COLLECTION[t].cards, 9999); }
  PROG.coins = Math.max(PROG.coins || 0, 999999); delete PROG.stage;
  for (const [t, l] of Object.entries(SKINS)) for (const k of l) if (!PROG.skins.includes(t + ':' + k.id)) PROG.skins.push(t + ':' + k.id);
  saveProg(); renderWallet && renderWallet();
}
/* Escenario de los focos (solo la primera vez, al crear la cuenta): los 6 personajes iniciales se descubren de uno en uno.
   Sale un foco; al tocarlo se enciende, aparece el personaje en 3D celebrando y el botón «Siguiente» trae el siguiente foco. */
const STG = { on: false };
function showStage() {
  const list = (PROG.picked || Object.keys(PROG.chars)).slice(0, 6); let i = 0;
  const el = document.createElement('div'); el.id = 'stage';
  el.innerHTML = `<h2 class="o" id="stgH"></h2>
    <div class="spot1" id="stgSpot"><div class="stg3d" id="stgView"></div><img class="sp-cone" src="assets/foco.webp" alt=""><div class="sp-tap o">Toca el foco</div></div>
    <div class="sp1-name o" id="stgName"></div>
    <div class="stg-dots">${list.map((_, k) => `<i data-k="${k}"></i>`).join('')}</div>
    <button class="btn green" id="stgNext">Siguiente</button>`;
  document.body.appendChild(el); if (!ST.renderer) initStage(); STG.on = true;
  const spot = el.querySelector('#stgSpot'), next = el.querySelector('#stgNext'), name = el.querySelector('#stgName');
  const setup = () => {
    spot.classList.remove('on'); name.classList.remove('on'); next.classList.remove('show');
    spot.classList.remove('enter'); void spot.offsetWidth; spot.classList.add('enter');
    $('#stgH').textContent = `Personaje ${i + 1} de ${list.length}`; VW = null; stageMount('stage');
  };
  spot.onclick = () => {
    if (spot.classList.contains('on')) return;
    initAudio(); const t = list[i]; spot.classList.add('on'); sfx.merge();
    VW = { t, yaw: 0, pitch: 6, auto: false, vel: 0, goal: null, dragging: false, anim: 'idle', still: true, loop: 0, skin: null }; stageMount('stage');   // quieto y de cara
    name.innerHTML = `${CHARS[t].name}<small>${CHARS[t].role}</small>`; name.classList.add('on');
    const d = el.querySelector(`.stg-dots i[data-k="${i}"]`); d.style.backgroundImage = `url(assets/ava/${t}.webp${vq(t)})`; d.classList.add('on');
    next.textContent = i === list.length - 1 ? '¡A jugar!' : 'Siguiente'; setTimeout(() => next.classList.add('show'), 900);
  };
  next.onclick = () => {
    if (!next.classList.contains('show')) return; sfx.click();
    if (i < list.length - 1) { i++; setup(); return; }
    delete PROG.stage; saveProg(); STG.on = false; VW = null; el.classList.add('out'); setTimeout(() => el.remove(), 500); syncHomeDeck(); setTimeout(tutStart, 900);
  };
  setup();
}
// cambia entre «desarrollo» (todo) y «normal»: son DOS cuentas distintas (cada una con su código, nombre, perfil y amigos). Se guardan las dos en el móvil.
function setDevNormal(on) {
  try {
    if (on) {
      if (!isDevAcc()) return;
      localStorage.setItem(DEV_SAVE_KEY, JSON.stringify(PROG));
      let n = null; try { n = JSON.parse(localStorage.getItem(NORMAL_SAVE_KEY)); } catch (e) { }
      if (!(n && n.chars && n.nr === NORMAL_RESET && n.epoch === RESET_ID)) n = { ...freshProg(), devNormal: true, nr: NORMAL_RESET };
      localStorage.setItem(SAVE_KEY, JSON.stringify(n));
    } else {
      if (!PROG.devNormal) return;
      const d = localStorage.getItem(DEV_SAVE_KEY); if (!d) return;
      localStorage.setItem(NORMAL_SAVE_KEY, JSON.stringify(PROG));
      localStorage.setItem(SAVE_KEY, d);
    }
  } catch (e) { return; }
  location.reload();
}
function nameGate() {
  const pl = $('#ngPass'); if (pl) pl.onclick = () => openPass_('login');
  devBoost(); renderDevBox();
  if (PROG.account) { if (PROG.stage) setTimeout(showStage, 300); else if (PROG.tut) setTimeout(tutStart, 900); return; }
  const g = $('#nameGate'), inp = $('#ngName'), msg = $('#ngMsg'), ok = $('#ngOk'); g.classList.remove('hide');
  inp.value = PROG.name || '';
  let busy = false;
  const go = async () => {
    const n = inp.value.replace(/\s+/g, ' ').trim();
    if (!/^[\p{L}\p{N} _.-]{3,14}$/u.test(n)) { msg.className = 'ngmsg warn'; msg.textContent = 'Entre 3 y 14 letras o números'; return sfx.no(); }
    if (busy) return; busy = true; ok.disabled = true; msg.className = 'ngmsg'; msg.textContent = 'Comprobando…';
    const token = Array.from(crypto.getRandomValues(new Uint8Array(24)), b => b.toString(16).padStart(2, '0')).join('');
    try {
      const prev = PROG.account; PROG.account = null;
      const j = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'register', name: n, token, profile: myProfile() }) }).then(r => r.json());
      if (!j.ok) { PROG.account = prev; throw new Error(j.msg || 'Error'); }
      PROG.account = { name: j.me.name, token, code: j.me.code }; PROG.name = j.me.name; if (!prev) PROG.labGift = 'ok'; saveProg(); sfx.merge(); devBoost();
      g.classList.add('hide'); renderHomeAvatar(); $('#battleHud .side.p .nm').textContent = PROG.name; if (PROG.stage) showStage(); setTimeout(() => pollFriends(), 500);
    } catch (e) { msg.className = 'ngmsg warn'; msg.textContent = /Failed to fetch|NetworkError|JSON/i.test(e.message) ? 'No hay conexión con el servidor. Inténtalo de nuevo.' : e.message; sfx.no(); }
    busy = false; ok.disabled = false;
  };
  ok.onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
  const ml = $('#ngMail'); if (ml) ml.onclick = () => { sfx.click(); openMail('login'); };
  const back = $('#ngDev'); if (back) { back.classList.toggle('hide', !PROG.devNormal); back.onclick = () => { sfx.click(); setDevNormal(false); }; }
}
/* ---------- Amigos ---------- */
let FR = { friends: [], requests: [], sent: [] };
let frMsg = (t, err) => { for (const m of [$('#frMsg'), $('#frMsg2')]) { m.textContent = t || ''; m.className = 'frmsg' + (err ? ' warn' : ''); } };
function renderFriends() {
  const code = FR.code || (PROG.account && PROG.account.code) || '';
  $('#frMe').innerHTML = (PROG.name || '') + (code ? ` · <span id="frCode" title="Toca para copiar">#${code}</span>` : (_frErr ? ' · <small>ID: ' + _frErr.slice(0, 40) + '</small>' : ''));
  const fc = $('#frCode'); if (fc) fc.onclick = () => { sfx.click(); try { navigator.clipboard.writeText(code); } catch (e) { } frMsg('Tu código es #' + code + ' (copiado). Díselo a tus amigos.'); };
  const row = (n, btns, dot) => `<div class="frrow" data-n="${n.replace(/"/g, '&quot;')}"><b class="o">${dot ? `<i class="dot${ON[n] ? ' on' : ''}" ></i>` : ''}<em>${n}</em>${dot ? `<small class="${ON[n] ? 'on' : ''}">${ON[n] ? 'Conectado' : 'Desconectado'}</small>` : ''}</b><span>${btns}</span></div>`;
  $('#frReqBox').classList.toggle('hide', !FR.requests.length);
  $('#frReq').innerHTML = FR.requests.map(n => row(n, '<button class="btn green frok">Aceptar</button><button class="btn red frno">✕</button>')).join('');
  $('#frList').innerHTML = FR.friends.length ? FR.friends.map(n => row(n, (ROOM[n] ? `<button class="btn purple frwatch" data-room="${ROOM[n]}">Ver partida</button>` : `<button class="btn green frfight"${ON[n] ? '' : ' disabled'}>Invitar</button>`) + `<button class="btn blue frsee">Ver perfil</button>`, 1)).join('') : '<p class="note snote">Aún no tienes amigos. ¡Busca a alguien por su código!</p>';
  $('#frSentBox').classList.toggle('hide', !FR.sent.length);
  $('#frSent').innerHTML = FR.sent.map(n => row(n, '<small>Pendiente</small>')).join('');
  socAvisos(); const nameOf = b => b.closest('.frrow').dataset.n;
  document.querySelectorAll('#frList .frwatch').forEach(b => b.onclick = () => { initAudio(); sfx.click(); specJoin(b.dataset.room, nameOf(b)); });
  document.querySelectorAll('#frReq .frok').forEach(b => b.onclick = () => frDo('respond', { from: nameOf(b), accept: true }, '¡Ahora sois amigos!'));
  document.querySelectorAll('#frReq .frno').forEach(b => b.onclick = () => frDo('respond', { from: nameOf(b), accept: false }, 'Solicitud rechazada'));
  document.querySelectorAll('#frList .frfight').forEach(b => b.onclick = () => inviteFriend(nameOf(b)));
  document.querySelectorAll('#frList .frsee').forEach(b => b.onclick = async () => { sfx.click(); frMsg('Cargando perfil…'); try { const j = await api('profile', { of: nameOf(b) }); frMsg(''); openProfile(j.user); } catch (e) { frMsg(e.message, true); } });
}
async function frDo(op, data, okMsg) { sfx.click(); try { const j = await api(op, data); FR = { ...FR, ...j.me }; _seenReq = FR.requests.slice(); navAvisos(); renderFriends(); frMsg(j.msg || okMsg); sfx.merge(); } catch (e) { frMsg(e.message, true); sfx.no(); } }
let _seenReq = null, _frErr = '';
async function pollFriends() {   // aviso de solicitudes nuevas (punto rojo en Amigos + mensaje)
  if (!PROG.account || document.hidden) return;
  try {
    let r; try { r = await api('me'); } catch (e) {
      // la cuenta no está en el servidor (cuenta muy antigua): se vuelve a registrar con el mismo nombre y el mismo token del dispositivo
      if (!/ningún jugador/i.test(e.message)) throw e;
      if (PROG.epoch !== RESET_ID) throw e;
      const j = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'register', name: PROG.account.name, token: PROG.account.token, profile: myProfile() }) }).then(x => x.json());
      if (!j.ok) throw new Error(j.msg || 'No se pudo recuperar la cuenta'); r = { me: j.me };
    }
    FR = { ...r.me, requests: r.me && r.me.requests || [] }; _frErr = ''; if (r.me && r.me.renames != null && PROG.renames !== r.me.renames) { PROG.renames = r.me.renames; saveProg(); }
    if (FR.code && PROG.account && PROG.account.code !== FR.code) { PROG.account.code = FR.code; saveProg(); }   // cuentas antiguas: guarda su código nuevo
    claimGifts(); devBoost(); renderDevBox();
    if (G.screen === 'user') renderProfile();
    const n = FR.requests.length; navAvisos();
    const fresh = FR.requests.filter(x => !(_seenReq || []).includes(x));
    if (_seenReq && fresh.length) notify(fresh.length > 1 ? `${fresh[0]} y ${fresh.length - 1} más quieren ser tu amigo` : `${fresh[0]} quiere ser tu amigo`, () => { show('friends'); socVe('amigos'); });
    else if (!_seenReq && n) notify(n > 1 ? `Tienes ${n} solicitudes de amistad` : 'Tienes 1 solicitud de amistad', () => { show('friends'); socVe('amigos'); });
    _seenReq = FR.requests.slice();
    if (G.screen === 'friends') renderFriends();
    presenceStart();
  } catch (e) { console.warn('pollFriends', e); _frErr = e.message || 'error'; if (G.screen === 'user') renderProfile(); if (G.screen === 'friends') renderFriends(); }
}
function notify(text, onTap) {
  const el = document.createElement('div'); el.className = 'notif o'; el.textContent = text; document.body.appendChild(el); sfx.merge();
  el.onclick = () => { el.remove(); if (G.screen !== 'battle') onTap && onTap(); };
  setTimeout(() => el.classList.add('out'), 4500); setTimeout(() => el.remove(), 5000);
}
setInterval(pollFriends, 30000);
setTimeout(pollFriends, 1500);
document.addEventListener('visibilitychange', () => { if (!document.hidden) pollFriends(); });
/* ---------- Amigos conectados e invitaciones directas a batalla ----------
   Cada jugador con sesión abre un punto de encuentro PeerJS con su código ('grevosu-<código>'). Un amigo está conectado si ese punto responde,
   y una invitación es un mensaje directo con el código de la sala. Sin servidor propio ni escrituras en la base de datos. */
const PRES = window.__pres = { peer: null, ready: false, wait: new Map(), starting: false, blocked: 0 }, ON = {}, ROOM = {};
const presId = c => 'grevosu-' + String(c).toLowerCase();
async function presenceStart() {
  const code = FR.code || (PROG.account && PROG.account.code);
  if (!code || PRES.peer || PRES.starting || Date.now() - PRES.blocked < 60000) return;
  PRES.starting = true;
  try {
    const Peer = await loadPeer(), peer = new Peer(presId(code), peerOpts()); PRES.peer = peer;
    peer.on('open', () => { PRES.ready = true; });
    peer.on('connection', conn => conn.on('data', m => presenceMsg(conn, m)));
    peer.on('disconnected', () => { PRES.ready = false; try { peer.reconnect(); } catch (e) { } });
    peer.on('close', () => { if (PRES.peer === peer) { PRES.peer = null; PRES.ready = false; } });
    peer.on('error', e => {
      if (e.type === 'peer-unavailable') { const id = (/grevosu-[a-z0-9]+/.exec(e.message) || [])[0], w = PRES.wait.get(id); if (w) w(false); }
      else if (e.type === 'unavailable-id') { PRES.blocked = Date.now(); PRES.peer = null; PRES.ready = false; try { peer.destroy(); } catch (x) { } }   // la misma cuenta está abierta en otra pestaña
    });
  } catch (e) { PRES.peer = null; }
  PRES.starting = false;
}
function presenceSend(friend, msg) {   // manda un mensaje al punto de encuentro del amigo y espera su respuesta; false = no responde (desconectado)
  const code = FR.codes && FR.codes[friend];
  if (!code || !PRES.peer || !PRES.ready) return Promise.resolve(false);
  return new Promise(res => {
    const id = presId(code); let done = false, conn = null;
    const fin = v => { if (done) return; done = true; PRES.wait.delete(id); clearTimeout(tm); try { conn && conn.close(); } catch (e) { } res(v); };
    const tm = setTimeout(() => fin(false), 7000); PRES.wait.set(id, fin);
    try { conn = PRES.peer.connect(id, { reliable: true }); } catch (e) { return fin(false); }
    conn.on('open', () => conn.send(msg)); conn.on('data', m => fin(m || false)); conn.on('error', () => fin(false));
  });
}
function presenceMsg(conn, m) {
  if (!m || typeof m !== 'object') return;
  if (m.t === 'ping') return conn.send({ t: 'pong', room: NET.on && G.state !== 'end' ? NET.code : '' });
  if (m.t !== 'invite') return;
  const from = String(m.from || '').slice(0, 14), room = String(m.room || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  if (!room || !FR.friends.some(f => devKey(f) === devKey(from))) return conn.send({ t: 'no' });   // solo aceptamos invitaciones de amigos
  if (NET.on || (G.screen === 'battle' && G.state !== 'end')) return conn.send({ t: 'busy' });
  conn.send({ t: 'ok' }); showInvite(from, room);
}
function showInvite(from, room) {
  document.querySelectorAll('.invite').forEach(x => x.remove());
  const el = document.createElement('div'); el.className = 'invite';
  el.innerHTML = `<div class="o">${from.replace(/</g, '&lt;')} te invita a una batalla</div><div class="ibtns"><button class="btn green" data-a="y">Aceptar</button><button class="btn gray" data-a="n">Ahora no</button></div>`;
  document.body.appendChild(el); sfx.merge();
  const tm = setTimeout(() => el.remove(), 45000);
  el.querySelector('[data-a=n]').onclick = () => { sfx.click(); clearTimeout(tm); el.remove(); };
  el.querySelector('[data-a=y]').onclick = () => { initAudio(); sfx.click(); clearTimeout(tm); el.remove(); setMode('amistoso'); openModes('amistoso'); friendlyJoin(room); };
}
let _probing = false, _probed = false;
async function probeFriends() {
  if (_probing || !PROG.account || !FR.friends.length) return; _probing = true;
  try {
    await presenceStart(); for (let i = 0; i < 25 && !PRES.ready; i++) await new Promise(r => setTimeout(r, 300));
    if (PRES.ready) await Promise.all(FR.friends.map(async n => { const r = await presenceSend(n, { t: 'ping' }); ON[n] = !!(r && r.t === 'pong'); ROOM[n] = r && r.room || ''; }));
    if (G.screen === 'friends') renderFriends();
  } finally { _probing = false; _probed = true; renderModesOnline(); }
}
setInterval(() => { if ((G.screen === 'friends' || modesFriendOpen()) && !document.hidden) probeFriends(); }, 20000);
// Amistoso: debajo salen solo los amigos conectados, con un botón para invitarles directamente
const modesFriendOpen = () => !$('#modes').classList.contains('hide') && G.mode === 'amistoso';
function renderModesOnline() {
  const box = $('#mdOnline'); if (!box) return;
  if (!PROG.account || !FR.friends.length) { box.innerHTML = ''; return; }
  const on = FR.friends.filter(n => ON[n]);
  box.innerHTML = `<h3 class="o">Amigos conectados</h3>` + (on.length ? on.map(n => `<div class="frrow" data-n="${n.replace(/"/g, '&quot;')}"><b class="o"><i class="dot on"></i>${n}</b><span><button class="btn green mdinv">Invitar</button></span></div>`).join('')
    : `<p class="note snote">${_probed ? 'Ningún amigo conectado ahora mismo' : 'Buscando amigos conectados…'}</p>`);
  box.querySelectorAll('.mdinv').forEach(b => b.onclick = () => inviteFriend(b.closest('.frrow').dataset.n, true));
}
async function inviteFriend(n, fromModes = false) {
  if (fromModes) { const m0 = frMsg; frMsg = (t, err) => { m0(t, err); if (t && err) modesMsg(t, true); }; try { return await inviteFriend(n); } finally { frMsg = m0; } }
  if (!ON[n]) return frMsg(n + ' no está conectado ahora mismo', true);
  if (!deckFull(PROG.decks[PROG.deck])) return frMsg('Tu mazo tiene que tener 6 personajes', true);
  sfx.click(); frMsg('Creando sala…'); setMode('amistoso'); openModes('amistoso');
  const code = await friendlyCreate(); if (!code) return frMsg('');
  frMsg('Invitando a ' + n + '…');
  const r = await presenceSend(n, { t: 'invite', from: PROG.name, room: code });
  if (r && r.t === 'ok') { frMsg('Invitación enviada a ' + n + '. En cuanto acepte empieza la batalla.'); $('#mdRoom p').textContent = 'Invitación enviada a ' + n + '. Esperando a que acepte…'; return; }
  netClose(false); modesMsg(''); closeModes(); ON[n] = false; renderFriends(); renderModesOnline();
  frMsg(r && r.t === 'busy' ? n + ' está en otra partida' : n + ' no ha recibido la invitación', true);
}
const same2 = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
async function refreshFriends() { if (!PROG.account) return frMsg('Primero elige tu nombre', true); try { FR = (await api('me')).me; PROG.clubName = FR.club || ''; if (FR.club) api('clubInfo').then(j => { PROG.clubShield = j.club ? j.club.shield : null; saveProg(); socBand(); }).catch(() => { }); else { PROG.clubShield = null; socBand(); } _seenReq = FR.requests.slice(); document.querySelector('#nav [data-tab=friends]').classList.toggle('badge', FR.requests.length > 0); document.querySelector('#nav [data-tab=friends]').dataset.n = FR.requests.length; renderFriends(); } catch (e) { frMsg(/fetch/i.test(e.message) ? 'No hay conexión con el servidor' : e.message, true); } }
// buscar por código: primero aparece el jugador encontrado (foto, nombre y código) y desde ahí se le invita
$('#frInvite').onclick = async () => {
  const n = $('#frName').value.trim(); if (!n) return frMsg('Escribe el código de tu amigo', true);
  sfx.click(); frMsg('Buscando…'); $('#frFound').innerHTML = '';
  try {
    const { user } = await api('find', { to: n }); frMsg('');
    const pr = user.profile || {}, already = FR.friends.includes(user.name), sent = FR.sent.some(f => same2(f, user.name));
    $('#frFound').innerHTML = `<div class="frrow frfound"><span class="frfa">${avatarHtml(pr.avatar, pr.frame)}</span><b class="o">${user.name}<small>#${user.code || ''}</small></b><span>${already ? '<small>Ya sois amigos</small>' : sent ? '<small>Pendiente</small>' : '<button class="btn green" id="frSend">Invitar</button>'}</span></div>`;
    const b = $('#frSend'); if (b) b.onclick = () => frDo('invite', { to: user.code || user.name }).then(() => { $('#frName').value = ''; $('#frFound').innerHTML = ''; });
  } catch (e) { frMsg(e.message, true); }
};
$('#frName').addEventListener('keydown', e => { if (e.key === 'Enter') $('#frInvite').click(); });

/* =========================================================
   AJUSTES
   ========================================================= */
const SND_ROWS = [
  ['master', ic('volumen'), 'Volumen general', 'Todo el juego a la vez', 'click'],
  ['music', ic('musica'), 'Música de fondo', 'Una canción distinta en el menú, en cada escenario y contra el jefe', 'click'],
  ['battle', ic('espada'), 'Sonidos de batalla', 'Golpes, explosiones, victoria y derrota', 'hit'],
  ['chars', ic('huella'), 'Sonidos de personajes', 'Ataques, disparos y trucos', 'slash'],
  ['ui', ic('boton'), 'Botones y menús', 'Clics, colocar y subir de nivel', 'click'],
];
function renderDiag() {
  const L = [];
  try {
    const c = document.createElement('canvas'), g2 = c.getContext('webgl2'), g = g2 || c.getContext('webgl');
    L.push('WebGL: ' + (g2 ? '2' : g ? '1' : 'NO'));
    if (g) {
      const d = g.getExtension('WEBGL_debug_renderer_info');
      L.push('GPU: ' + (d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)));
      L.push('Texturas en vértices: ' + g.getParameter(g.MAX_VERTEX_TEXTURE_IMAGE_UNITS) + ' · Float: ' + (g2 ? 'sí' : (g.getExtension('OES_texture_float') ? 'sí' : 'NO')) + ' · Máx. textura: ' + g.getParameter(g.MAX_TEXTURE_SIZE));
    }
  } catch (e) { L.push('WebGL error: ' + e.message); }
  L.push('Navegador: ' + navigator.userAgent);
  L.push('Pantalla: ' + innerWidth + 'x' + innerHeight + ' @' + devicePixelRatio);
  L.push('Errores (' + window.__log.length + '):'); window.__log.slice(-12).forEach(x => L.push('· ' + x));
  $('#diag').textContent = L.join('\n');
}
async function diagTest() {
  const out = [], put = t => { out.push(t); $('#diag2').textContent = out.join('\n'); };
  put('Probando…');
  // 1) imagen 2D
  await new Promise(res => { const i = new Image(); i.onload = () => { put('Imagen: OK ' + i.naturalWidth + 'x' + i.naturalHeight); res(); }; i.onerror = () => { put('Imagen: FALLA'); res(); }; i.src = 'assets/rogue_pose.webp?t=' + Date.now(); });
  // 2) render 3D: cubo rojo + Rogue animado, y se cuentan los píxeles dibujados
  try {
    const cv = $('#diagCv'); cv.style.display = 'block';
    const r = new THREE.WebGLRenderer({ canvas: cv, alpha: true, preserveDrawingBuffer: true }); r.setSize(160, 160, false);
    const sc = new THREE.Scene(); setupScene(r, sc, { shadows: false });
    const cam = new THREE.PerspectiveCamera(30, 1, .1, 50); cam.position.set(0, .8, 4.2); cam.lookAt(0, .6, 0);
    const box = new THREE.Mesh(new THREE.BoxGeometry(.3, .3, .3), new THREE.MeshBasicMaterial({ color: 0xff0000 })); box.position.set(-.75, 1.2, 0); sc.add(box);
    const rig = createCharacter('rogue'); sc.add(rig.root); rig.root.position.x = .2;
    for (let i = 0; i < 40; i++) { await new Promise(f => setTimeout(f, 60)); rig.update(.06, {}); r.render(sc, cam); }
    const gl = r.getContext(), px = new Uint8Array(160 * 160 * 4); gl.readPixels(0, 0, 160, 160, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let red = 0, other = 0; for (let i = 0; i < px.length; i += 4) { if (px[i + 3] < 10) continue; if (px[i] > 200 && px[i + 1] < 40 && px[i + 2] < 40) red++; else other++; }
    put('3D cubo: ' + red + ' px · personaje: ' + other + ' px');
    put(red > 100 && other > 300 ? '→ 3D OK' : red > 100 ? '→ el cubo se ve pero el personaje NO' : '→ no se dibuja nada en 3D');
  } catch (e) { put('3D error: ' + e.message); }
  put('Errores ahora (' + window.__log.length + '):'); window.__log.slice(-8).forEach(x => put('· ' + x));
}
$('#diagTest').onclick = () => { sfx.click(); diagTest(); };
/* =========================================================
   TIENDA: ofertas diarias, skin de la semana y personajes
   ========================================================= */
// Precios PROVISIONALES
const SHOP = {
  packs: [{ n: 5, price: 50 }, { n: 10, price: 95 }, { n: 20, price: 180 }],   // cartas de un personaje
  gift: { coins: [20, 40], cards: [3, 6] },                                     // regalo gratis diario (hueco 1)
  skinPrice: 500,
  lobbyPrice: 500,                                                              // lobby del día
  charPrice: { 2: 800, 3: 1000, 4: 1300, 5: 1600 },                             // personaje bloqueado, según su coste de elíxir
};
const dayKey = (d = new Date()) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const weekKey = (d = new Date()) => { const t = new Date(d); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return dayKey(t); };   // lunes
function seeded(str) { let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; }
function dailyOffers() {
  const day = dayKey();
  if (!PROG.shop || PROG.shop.day !== day) PROG.shop = { day, bought: [] };
  const R = seeded('grevos' + day), own = TYPES.filter(owns), pickR = a => a[Math.floor(R() * a.length)];
  const offers = [];
  const giftCards = R() < .5 && own.length;
  offers.push(giftCards ? { kind: 'gift', t: pickR(own), n: Math.round(SHOP.gift.cards[0] + R() * (SHOP.gift.cards[1] - SHOP.gift.cards[0])), price: 0 }
    : { kind: 'gift', coins: Math.round(SHOP.gift.coins[0] + R() * (SHOP.gift.coins[1] - SHOP.gift.coins[0])), price: 0 });
  const pool = own.slice(); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  for (let i = 0; i < 5 && pool.length; i++) { const pk = SHOP.packs[Math.floor(R() * SHOP.packs.length)]; offers.push({ kind: 'cards', t: pool[i % pool.length], n: pk.n, price: pk.price }); }
  return offers;
}
function dailyLobby() {   // un lobby distinto cada día (de los que no son el de inicio)
  const l = Object.keys(BACKS).filter(k => k !== 'fantasia' && !TRIO_BACKS.includes(k)); return l.length ? l[Math.floor(seeded('lobby' + dayKey())() * l.length)] : null;
}
function weeklySkin() {
  const all = Object.entries(SKINS).flatMap(([t, l]) => l.filter(skinVis).map(k => ({ t, ...k }))); if (!all.length) return null;
  return all[Math.floor(seeded('skin' + weekKey())() * all.length)];
}
const fmtLeft = ms => { const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60; return h >= 24 ? Math.floor(h / 24) + ' d ' + (h % 24) + ' h' : h + ' h ' + m + ' min'; };
function shopTimers() {
  const now = new Date(), tom = new Date(now); tom.setHours(24, 0, 0, 0);
  const mon = new Date(now); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() + 7 - ((mon.getDay() + 6) % 7));
  $('#shopTimer').textContent = 'Nuevas en ' + fmtLeft(tom - now); $('#skinTimer').textContent = 'Cambia en ' + fmtLeft(mon - now); if ($('#lobbyTimer')) $('#lobbyTimer').textContent = 'Cambia en ' + fmtLeft(tom - now);
}
setInterval(() => { if (G.screen === 'shop-page') { if (PROG.shop && PROG.shop.day !== dayKey() || PROG.swap && PROG.swap.k !== halfKey()) renderShopPage(); else { shopTimers(); renderSwap(); } } }, 30000);
const priceBtn = (price, done, label) => done ? `<button class="btn gray" disabled>${label || '✓ Comprado'}</button>` : price ? `<button class="btn green sbuy"><img src="assets/moneda.webp" alt="">${price}</button>` : '<button class="btn gold sbuy">¡Gratis!</button>';
function buyWith(price, apply) {
  if (PROG.coins < price) { sfx.no(); toastShop('Te faltan ' + (price - PROG.coins) + ' monedas'); return false; }
  PROG.coins -= price; apply(); saveProg(); sfx.merge(); renderShopPage(); return true;
}
function toastShop(t) { const el = document.createElement('div'); el.className = 'stoast o'; el.textContent = t; $('#shop-page').appendChild(el); setTimeout(() => el.remove(), 1800); }
// OFERTA TEMPORAL: cofres gratis (uno de cada, por jugador) hasta la hora indicada
const PROMO = { until: 1796463623000, tiers: [['normal', 'Cofre normal', '#8b6cff'], ['roja', 'Cofre rojo', '#ff3a4a'], ['dorada', 'Cofre dorado', '#ffc21a'], ['arcoiris', 'Cofre arcoíris', 'rainbow']], tag: 'p6' };   // regalo de prueba: uno de cada durante 5 minutos
function renderPromo() {
  const box = $('#shopPromo'), left = PROMO.until - Date.now();
  if (testBoxPending() && !testBoxHas('recogido')) {   // sobre de prueba (solo esa cuenta)
    if ($('#testBoxBtn')) return;
    box.innerHTML = `<div class="promo"><div class="promo-head"><b class="o">¡Sobre de prueba!</b><small>Solo para ti</small></div><div class="promo-grid"><div class="promo-it"><div class="promo-art" style="--glow:#b14dff"><img src="assets/sobre.png" alt=""></div><span class="o">${TEST_BOX.t === 'todos' ? 'Todos los personajes' : CHARS[TEST_BOX.t].name + (TEST_BOX.max ? ' (nivel 10)' : '')}</span><button class="btn gold" id="testBoxBtn">¡Gratis!</button></div></div></div>`;
    $('#testBoxBtn').onclick = () => {
      if (testBoxHas('recogido')) return;
      PROG.gifts = [...(PROG.gifts || []), TEST_BOX.id + ':recogido']; PROG.packQ = [...(PROG.packQ || []), 'nuevo:' + TEST_BOX.t]; PROG.packs = (PROG.packs || 0) + 1;
      saveProg(); sfx.merge(); precargarSobre(); renderPromo(); toastShop('¡Sobre recogido! Se abre en el inicio');
    };
    return;
  }
  if (left <= 0) { box.innerHTML = ''; return; }
  const m = Math.floor(left / 60000), sec = Math.floor(left / 1000) % 60, got = PROG.promos || [];
  box.innerHTML = `<div class="promo"><div class="promo-head"><b class="o">¡${PROMO.tiers.length > 1 ? 'Cofres' : 'Cofre'} GRATIS!</b><small>Termina en ${m}:${String(sec).padStart(2, '0')}</small></div><div class="promo-grid">${PROMO.tiers.map(([t, n, c]) => {
    const id = PROMO.tag + ':' + t, done = got.includes(id);
    return `<div class="promo-it"><div class="promo-art" style="--glow:${c === 'rainbow' ? '#fff' : c}"><img src="assets/sobre.png" alt="" class="${c === 'rainbow' ? 'rb' : ''}"></div><span class="o">${n}</span>${done ? '<button class="btn gray" disabled>✓</button>' : `<button class="btn gold promoBtn" data-t="${t}">¡Gratis!</button>`}</div>`; }).join('')}</div></div>`;
  box.querySelectorAll('.promoBtn').forEach(b => b.onclick = () => {
    if (Date.now() > PROMO.until) return renderPromo();
    const id = PROMO.tag + ':' + b.dataset.t; if ((PROG.promos || []).includes(id)) return;
    PROG.promos = [...(PROG.promos || []), id]; PROG.packQ = [...(PROG.packQ || []), b.dataset.t]; PROG.packs = (PROG.packs || 0) + 1; saveProg(); sfx.merge();
    precargarSobre(); renderPromo(); toastShop('¡Cofre recogido! Se abre en el inicio');
  });
}
setInterval(() => { if (G.screen === 'shop-page') renderPromo(); }, 1000);
function renderShopPage() {
  navAvisos();
  renderPromo();
  $('#shopCoins').textContent = PROG.coins; shopTimers();
  const offers = dailyOffers(), bought = PROG.shop.bought;
  $('#shopDaily').innerHTML = offers.map((o, i) => {
    const done = bought.includes(i);
    if (o.kind === 'gift' && o.coins) return `<div class="sitem gift" data-i="${i}"><div class="stag o">Regalo</div><div class="sart coin"><img src="assets/moneda.webp" alt=""></div><div class="sname o">+${o.coins} monedas</div>${priceBtn(0, done, '✓ Recogido')}</div>`;
    const ch = CHARS[o.t];
    return `<div class="sitem${o.kind === 'gift' ? ' gift' : ''}" data-i="${i}" style="--fam:${ch.color}">${o.kind === 'gift' ? '<div class="stag o">Regalo</div>' : ''}<div class="sart"><img src="assets/ava/${o.t}.webp${vq(o.t)}" alt=""></div><div class="sname o">${ch.name}</div><b class="sx2 o">${o.n} cartas</b>${priceBtn(o.price, done, o.price ? null : '✓ Recogido')}</div>`;
  }).join('');
  document.querySelectorAll('#shopDaily .sitem').forEach(el => { const b = el.querySelector('.sbuy'); if (!b) return; b.onclick = () => {
    const i = +el.dataset.i, o = offers[i];
    buyWith(o.price, () => { PROG.shop.bought.push(i); if (o.coins) PROG.coins += o.coins; else COLLECTION[o.t].cards += o.n; });
  }; });
  // skin de la semana
  const k = weeklySkin(), box = $('#shopSkin');
  if (!k) box.innerHTML = '<p class="note">Aún no hay skins a la venta.</p>';
  else {
    const has = ownsSkin(k.t, k.id), price = SHOP.skinPrice;
    box.innerHTML = `<div class="sskin"><img src="${k.pose || src(k.t, 'pose')}" alt="" class="${k.pose ? '' : k.t + '-' + k.id}"><div class="sskinfo"><b class="o">${k.name}</b><small>Solo cambia el aspecto</small>${has ? '<button class="btn gray" disabled>✓ Ya la tienes</button>' : priceBtn(price, false)}</div></div>`;
    const b = box.querySelector('.sbuy'); if (b) b.onclick = () => buyWith(price, () => PROG.skins.push(k.t + ':' + k.id));
  }
  // lobby del día
  const lb = dailyLobby(), lbox = $('#shopLobby');
  if (lbox) {
    if (!lb) lbox.innerHTML = '';
    else {
      const has = backOk(lb);
      lbox.innerHTML = `<div class="sskin slobby"><img src="${(LOBBIES[lb] || {}).img || ''}" alt=""><div class="sskinfo"><b class="o">${BACKS[lb]}</b><small>Fondo de tu pantalla de inicio. Se cambia en Personalizar → Lobby.</small>${priceBtn(SHOP.lobbyPrice, has, '✓ Ya lo tienes')}</div></div>`;
      const b = lbox.querySelector('.sbuy'); if (b) b.onclick = () => buyWith(SHOP.lobbyPrice, () => { PROG.bgs = [...new Set([...(PROG.bgs || []), lb])]; });
    }
  }
  renderSwap(); renderFragShop(); renderLabBtn();
  // (la tienda ya no vende personajes: se desbloquean en los cofres)
}
/* ---------- LABORATORIO: metes una llave en la máquina y te da una recompensa al azar de su colección ---------- */
const keyN = k => (PROG.keys || {})[k] || 0;
// colección completa (sus 4 skins, su emoji y su marco): deja de dar llaves; las que sobren se cambian 2 por 1 (así no se sacan monedas sin parar)
const keyDone = k => { const L = LLAVES[k]; return L.skins.every(id => { const [t, v] = id.split(':'); return !!skinOf(t, v) && !labStage(id); }) && (!L.emo || labHas('emo:' + L.emo[0])) && (!L.frase || labHas('frase:' + k)) && (!L.marco || labHas('marco:' + L.marco[0])) && (!L.est || labHas('est:' + L.est)); };
const keyNada = k => labOdds(k, false).nada;   // ahora mismo no puede dar nada: lo tienes todo, o solo faltan skins de personajes que no tienes
const keysDrop = () => keysLive().filter(k => !keyNada(k));
const keySwap = k => keyNada(k) && keysDrop().length > 0;   // no se usa en la máquina: se puede cambiar
function addKey(k, n = 1) { PROG.keys = { ...(PROG.keys || {}), [k]: Math.max(0, keyN(k) + n) }; }
// las cuentas de desarrollo ya tienen todas las skins: para probar, el laboratorio lleva su propia lista de lo que ya ha tocado
const labHas = id => isDevAcc() ? (PROG.labGot || []).includes(id) : id.startsWith('marco:') ? (PROG.sframes || []).includes(id.slice(6)) : id.startsWith('frase:') ? (PROG.frases || []).includes(id.slice(6)) : id.startsWith('est:') ? (PROG.ests || []).includes(id.slice(4)) : id.startsWith('emo:') ? (PROG.emos || []).includes(id.slice(4)) : /^s(emo|ava):/.test(id) ? skxHas(id.slice(0, 4), id.slice(5)) : PROG.skins.includes(id);
const labStage = id => !labHas(id) ? 'skin' : !labHas('semo:' + id) ? 'semo' : !labHas('sava:' + id) ? 'sava' : '';   // qué puede tocar de cada skin: la skin → su emoji → su foto → nada (ya lo tienes todo)
function labOdds(k, sure = PROG.labSure === k) {   // % ahora mismo: cada skin da por tandas skin → emoji → foto con el mismo %; la parte de lo que ya tienes se reparte entre todo lo que falta
  const L = LLAVES[k], sk = L.skins.map(id => { const [t, v] = id.split(':'); return { id, t, sk: skinOf(t, v), st: labStage(id), has: !labStage(id), own: owns(t), name: SKIN_PRONTO[id] }; }), can = sk.filter(s => s.sk && !s.has && s.own), nue = can.filter(s => s.st === 'skin');
  if (sure && nue.length) {   // llave de regalo: skin segura
    for (const s of sk) s.p = nue.includes(s) ? 100 / nue.length : 0;
    return { sk, sure: true, emo: L.emo ? { id: 'emo:' + L.emo[0], e: L.emo[0], name: L.emo[1], has: labHas('emo:' + L.emo[0]), p: 0 } : null, frase: L.frase ? { id: 'frase:' + k, name: L.frase, has: labHas('frase:' + k), p: 0 } : null, marco: L.marco ? { id: 'marco:' + L.marco[0], k: L.marco[0], name: L.marco[1], has: labHas('marco:' + L.marco[0]), p: 0 } : null, est: L.est ? { id: 'est:' + L.est, k: L.est, name: estN(L.est), has: labHas('est:' + L.est), p: 0 } : null };
  }
  const total = can.length ? LAB_P.skin * sk.filter(x => x.sk && !x.has).length : 0;   // lo de personajes que no tienes se reparte entre las otras skins
  for (const s of sk) s.p = can.includes(s) ? total / can.length : 0;
  const ex = (pre, d, p) => { if (!d) return null; const id = pre + ':' + d[0], has = labHas(id); return { id, name: d[1], has, p: has ? 0 : p }; };
  const emo = ex('emo', L.emo, LAB_P.emo), marco = ex('marco', L.marco, LAB_P.marco), frase = ex('frase', L.frase && [k, L.frase], LAB_P.frase), est = ex('est', L.est && [L.est, estN(L.est)], LAB_P.est); if (est) est.k = L.est; if (emo) emo.e = L.emo[0]; if (marco) marco.k = L.marco[0];
  const T = [...sk, emo, frase, marco, est].filter(Boolean), suma = T.reduce((a, x) => a + x.p, 0); if (suma) for (const x of T) x.p *= 100 / suma;   // lo conseguido reparte su % entre todo lo demás: siempre suma 100
  return { sk, emo, frase, marco, est, nada: !suma };
}
function labRoll(k) {   // gasta la llave y guarda el premio ya (la animación va después: si se cierra el juego no se pierde nada)
  const O = labOdds(k); if (O.nada) return null; let q = Math.random() * 100, res = null; const uno = O.est && O.est.p ? O.est : O.marco && O.marco.p ? O.marco : O.frase && O.frase.p ? O.frase : O.emo && O.emo.p ? O.emo : null;
  for (const s of O.sk) if (!res && s.p && (q -= s.p) < 0) res = { kind: s.st, id: s.st === 'skin' ? s.id : s.st + ':' + s.id, t: s.t, sk: s.sk };
  if (!res && (O.sure || !uno)) { const s = O.sk.filter(x => x.p).pop(); res = { kind: s.st, id: s.st === 'skin' ? s.id : s.st + ':' + s.id, t: s.t, sk: s.sk }; }   // (redondeos)
  if (!res && O.emo && O.emo.p && ((q -= O.emo.p) < 0 || uno === O.emo)) res = { kind: 'emoji', id: O.emo.id, e: O.emo.e, name: O.emo.name };
  if (!res && O.frase && O.frase.p && ((q -= O.frase.p) < 0 || uno === O.frase)) res = { kind: 'frase', id: O.frase.id, k, name: O.frase.name };
  if (!res && O.marco && O.marco.p && ((q -= O.marco.p) < 0 || uno === O.marco)) res = { kind: 'marco', id: O.marco.id, k: O.marco.k, name: O.marco.name };
  if (!res && O.est && O.est.p && ((q -= O.est.p) < 0 || uno === O.est)) res = { kind: 'est', id: O.est.id, k: O.est.k, name: O.est.name };
  { if (isDevAcc()) PROG.labGot = [...(PROG.labGot || []), res.id]; if (res.kind === 'skin') PROG.skins = [...new Set([...PROG.skins, res.id])]; else if (res.kind === 'semo' || res.kind === 'sava') PROG.skx = [...new Set([...PROG.skx, res.id])]; else if (res.kind === 'marco') giveSF(res.k); else if (res.kind === 'est') PROG.ests = [...new Set([...(PROG.ests || []), res.k])]; else if (res.kind === 'frase') PROG.frases = [...new Set([...(PROG.frases || []), k])]; else PROG.emos = [...new Set([...(PROG.emos || []), res.e])]; }
  if (PROG.labSure === k) { delete PROG.labSure; PROG.labGift = 'ok'; }
  addKey(k, -1); saveProg(); return res;
}
const pctTx = n => (Math.round(n * 10) / 10 + '').replace('.', ',') + ' %';
const tempDia = d => new Date(d + 'T12:00:00').toLocaleDateString(window.LANG === 'en' ? 'en' : 'es', { day: 'numeric', month: 'long' });
function keyInfo(k, sure) {
  sfx.click(); const L = LLAVES[k], O = labOdds(k, sure), el = document.createElement('div'); el.className = 'overlay labinfo';
  const row = (img, n, p, st, cls = '') => `<div class="lirow ${cls}"><img src="${img}" alt=""><b class="o">${n}${st ? `<small>${st}</small>` : ''}</b><span class="o">${p}</span></div>`;
  el.innerHTML = `<div class="mdbox" style="--kc:${L.color}"><button class="mdx" aria-label="Cerrar">✕</button><div class="lihead"><img src="assets/lab/llave_${k}.webp" alt=""><h2 class="o">${L.col}${TEMP_ON && TEMPORADAS[k] ? `<small>${{ dentro: 'Llaves disponibles hasta el ' + tempDia(TEMPORADAS[k][1]), pausa: 'Temporada terminada: vuelve a los 6 meses', libre: '', antes: '' }[tempFase(k)]}</small>` : ''}${L.hasta ? `<small>${keyLive(k) ? 'Llaves disponibles hasta el 31 de diciembre' : 'Ya no salen más llaves'}</small>` : ''}</h2></div>
    ${O.sk.map(s => !s.sk ? row(src(s.t, 'pose'), s.name, ic('candado'), 'Próximamente', 'no') : row(s.has || s.st === 'skin' ? s.sk.pose : `assets/${s.st === 'semo' ? 'emo' : 'ava'}/skin/${s.t}_${s.sk.id}.webp`, s.sk.name, s.has ? '✓' : s.own ? pctTx(s.p) : ic('candado'), s.has ? 'La tienes con su emoji y su foto' : s.st === 'semo' ? 'Emoji de esta skin' : s.st === 'sava' ? 'Foto de esta skin' : s.own ? 'Skin de ' + CHARS[s.t].name : 'Te falta el personaje', s.has ? 'has' : s.own ? '' : 'no')).join('')}
    ${!O.emo ? '' : row(`assets/emo/${O.emo.e}${O.emo.e === 'regalo' ? '' : '_emo'}.webp`, O.emo.name, O.emo.has ? '✓' : pctTx(O.emo.p), O.emo.has ? 'Ya lo tienes' : 'Emoji animado', O.emo.has ? 'has' : '')}
    ${!O.frase ? '' : row('', O.frase.name, O.frase.has ? '✓' : pctTx(O.frase.p), O.frase.has ? 'Ya la tienes' : 'Frase para usar como emoji', O.frase.has ? 'has' : '').replace('<img src="" alt="">', `<i class="lifr o">${ic('frase')}</i>`)}
    ${!O.marco ? '' : row(`assets/marcos2/${O.marco.k}.webp`, O.marco.name, O.marco.has ? '✓' : pctTx(O.marco.p), O.marco.has ? 'Ya lo tienes' : 'Marco para cualquier foto', O.marco.has ? 'has' : '')}
    ${!O.est ? '' : row(estMini(O.est.k), O.est.name, O.est.has ? '✓' : pctTx(O.est.p), O.est.has ? 'Ya lo tienes' : 'Estadio para tus partidas', 'liest' + (O.est.has ? ' has' : ''))}
    ${O.sure ? '<p class="note"><b>Llave de regalo: ¡skin segura!</b></p>' : ''}<p class="note">${iTip('Solo tocan skins de personajes que ya tienes. Al conseguir una skin, su porcentaje pasa a ser el de su emoji, y después el de su foto. Lo que ya tienes deja de salir y su porcentaje se reparte entre todo lo que te falta. Al completar la colección dejan de salir sus llaves y las que te sobren se cambian 2 por 1.')}</p></div>`;
  el.onclick = e => { if (e.target === el || e.target.closest('.mdx')) { sfx.click(); el.remove(); } }; document.body.appendChild(el);
}
// elegir una llave (pase, niveles 1, 25, 50, 75 y 100)
function pickKey(done, from) {   // from: cambiar 2 llaves de una colección completa
  const ks = keysDrop().length ? keysDrop() : keysLive(), el = document.createElement('div'); el.className = 'overlay labinfo';
  el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">Elige una llave</h2>${from ? `<p class="note">Cambias <b>2</b> de <b>${LLAVES[from].name}</b> por <b>1</b> de estas:</p>` : ''}<div class="kpick">${ks.map(k => [k, LLAVES[k]]).map(([k, L]) => `<div class="kpit" style="--kc:${L.color}"><button class="kinf o" data-i="${k}" aria-label="Información">i</button><img src="assets/lab/llave_${k}.webp" alt=""><b class="o">${L.name}</b><small class="o">Tienes ${keyN(k)}</small><button class="btn green" data-k="${k}">Elegir</button></div>`).join('')}</div></div>`;
  el.querySelector('.mdx').onclick = () => { sfx.click(); el.remove(); };
  el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => keyInfo(b.dataset.i));
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { el.remove(); done(b.dataset.k); }); document.body.appendChild(el);
}
/* REGALO DE BIENVENIDA AL LABORATORIO: una vez, a quien ya tenía cuenta. Elige una llave de una colección de la que tenga algún personaje, se le lleva
   de la mano hasta el laboratorio y esa llave da una skin segura. PROG.labGift: sin poner = pendiente · 'llave' = elegida y sin usar · 'ok' = hecho (o cuenta nueva) */
let labWT = null, navWT = null, dosWT = null;
/* REGALO DE NAVIDAD: 3 llaves navideñas, una vez por cuenta (PROG.navi26), al llegar al inicio; solo el 25-12-2026 (hora de España) */
const NAVI_FIN = Date.parse('2026-12-26T00:00:00+01:00');
function navGift() {
  clearTimeout(navWT); if (PROG.navi26 || !(Date.now() < NAVI_FIN) || G.screen !== 'home') return;
  if (!PROG.account || PROG.stage || PROG.tut || TUT.on || STG.on || packBusy || PROG.packs || document.querySelector('.overlay:not(.hide), #reward') || !$('#nameGate').classList.contains('hide') || !$('#loading').classList.contains('hide')) { navWT = setTimeout(navGift, 700); return; }
  const el = document.createElement('div'), copo = () => `<i style="left:${Math.random() * 100}%;--d:${(4 + Math.random() * 5).toFixed(1)}s;animation-delay:-${(Math.random() * 9).toFixed(1)}s;--s:${(5 + Math.random() * 8).toFixed(0)}px"></i>`; el.className = 'overlay labinfo labgift navgift';
  el.innerHTML = `<div class="nieve">${Array.from({ length: 36 }, copo).join('')}</div><div class="mdbox"><h2 class="o">¡Feliz Navidad!</h2><div class="nkeys">${'<img src="assets/lab/llave_navidad.webp" alt="">'.repeat(3)}</div><p class="note">Te regalamos <b>3 llaves navideñas</b>. Úsalas en el <b>laboratorio</b>.</p><button class="btn green lgok">¡Gracias!</button></div>`;
  el.querySelector('.lgok').onclick = () => { if (!PROG.navi26) { PROG.navi26 = 1; addKey('navidad', 3); saveProg(); } initAudio(); sfx.merge(); el.remove(); };
  document.body.appendChild(el);
}
/* CALENDARIO DEL MES: una casilla por cada día que entras (en orden, aunque te saltes alguno). Dibujo del usuario según los días del mes (assets/calendario/<28-31>.webp).
   PROG.cal = { m: mes, n: casillas recogidas, d: último día recogido } */
const CAL_C = { 28: [596, 496, 46, 74.3, 70, [[134, 70], [208, 70], [282, 70], [356, 78]]], 29: [592, 496, 44, 74.6, 71, [[133, 68], [204, 68], [276, 66], [346, 61], [411, 50]]], 30: [578, 496, 35, 73.4, 69, [[126, 70], [200, 67], [270, 66], [340, 61], [405, 56]]], 31: [592, 496, 40, 74.2, 70, [[126, 70], [200, 67], [270, 66], [340, 61], [405, 56]]] };   // ancho, alto, x de la 1.ª columna, paso, ancho y [y, alto] de cada fila
const CAL_M = [['Enero', 'January'], ['Febrero', 'February'], ['Marzo', 'March'], ['Abril', 'April'], ['Mayo', 'May'], ['Junio', 'June'], ['Julio', 'July'], ['Agosto', 'August'], ['Septiembre', 'September'], ['Octubre', 'October'], ['Noviembre', 'November'], ['Diciembre', 'December']];
const calHoy = () => { const d = new Date(), p = x => String(x).padStart(2, '0'), m = d.getFullYear() + '-' + p(d.getMonth() + 1); return { m, d: m + '-' + p(d.getDate()), mes: d.getMonth(), dias: new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() }; };
function calGet() { const H = calHoy(); if (!PROG.cal || PROG.cal.m !== H.m) PROG.cal = { m: H.m, n: 0, d: '' }; return PROG.cal; }
const calPuede = () => { const C = calGet(), H = calHoy(); return C.d !== H.d && C.n < H.dias; };
// cada semana, mejor: monedas 10 → 15 → 20 → 25 → 30; sobre el 7, el 14 y el 21; llave el 28; y el último día, el marco (si ya lo tienes, otra llave)
const calPremio = (n, dias) => n === dias ? ((PROG.sframes || []).includes('calendario') ? { key: 1 } : { sf: 'calendario' }) : n === 28 ? { key: 1 } : n % 7 === 0 ? { box: ['rand', 'min:azul', 'min:roja'][n / 7 - 1] } : { c: 10 + 5 * Math.floor((n - 1) / 7) };
const calIco = r => r.key ? '<img src="assets/lab/llave_negra.webp" alt="">' : r.sf ? '<img src="assets/marcos2/calendario.webp" alt="">' : r.box ? '<img src="assets/sobre.png" alt="">' : `<img class="m" src="assets/moneda.webp" alt=""><b class="o">${r.c}</b>`;
function openCal() {
  document.querySelectorAll('.overlay.calbox').forEach(x => x.remove()); const el = document.createElement('div'); el.className = 'overlay calbox';
  const pinta = () => {
    const H = calHoy(), C = calGet(), [w, h, x0, dx, cw, F] = CAL_C[H.dias], pu = calPuede(), pc = (v, t) => (v / t * 100).toFixed(2) + '%';
    el.innerHTML = `<div class="calin"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">${CAL_M[H.mes][window.LANG === 'en' ? 1 : 0]}</h2><div class="calp" style="aspect-ratio:${w}/${h};background-image:url(assets/calendario/${H.dias}.webp)">${Array.from({ length: H.dias }, (_, i) => { const n = i + 1, [y, hh] = F[Math.floor(i / 7)], got = n <= C.n, ya = pu && n === C.n + 1, r = calPremio(n, H.dias); return `<button class="calc${got ? ' got' : ''}${ya ? ' ya' : ''}${r.c ? '' : ' esp'}" data-n="${n}" style="left:${pc(x0 + dx * (i % 7), w)};top:${pc(y, h)};width:${pc(cw, w)};height:${pc(hh, h)}">${got && r.sf ? calIco(r) : calIco(r)}${got ? '<i class="o">✓</i>' : ''}</button>`; }).join('')}</div>
      ${pu ? '<button class="btn green calok">Recoger</button>' : `<p class="note">${C.n >= H.dias ? '¡Calendario completo!' : 'Vuelve mañana a por la siguiente casilla'}</p>`}</div>`;
    el.querySelector('.mdx').onclick = () => { sfx.click(); el.remove(); }; const ok = el.querySelector('.calok'); if (ok) ok.onclick = coge; const y = el.querySelector('.calc.ya'); if (y) y.onclick = coge;
    el.querySelectorAll('.calc:not(.ya)').forEach(b => b.onclick = () => { const r = calPremio(+b.dataset.n, H.dias); sfx.click(); lobbyWarn(r.key ? 'Una llave<small>La eliges tú</small>' : rewardTxt(r)); });
  };
  const coge = () => {
    if (!calPuede()) return; const H = calHoy(), C = calGet(), n = C.n + 1, r = calPremio(n, H.dias), hecho = () => { C.n = n; C.d = H.d; setTimeout(syncMenuBadge); };
    if (r.key) return pickKey(k => { if (!calPuede()) return; hecho(); addKey(k); saveProg(); sfx.merge(); pinta(); lobbyWarn(`¡${LLAVES[k].name}!<small>Úsala en el laboratorio de la tienda</small>`); });
    hecho(); const tx = giveReward(r); saveProg(); renderWallet(); sfx.merge(); pinta(); lobbyWarn('¡' + tx + '!' + (r.box ? '<small>Se abre al cerrar el calendario</small>' : r.sf ? '<small>Póntelo en Personalizar → Marco</small>' : ''));
  };
  pinta(); el.onclick = e => { if (e.target === el) el.remove(); }; document.body.appendChild(el);
}
let calWT = null, calVisto = '';
function calAuto() {   // sale solo la primera vez que llegas al inicio cada día, si hay casilla por recoger
  clearTimeout(calWT); if (G.screen !== 'home' || !PROG.account || calVisto === calHoy().d || !calPuede()) return;
  if (PROG.labGift === 'llave' || PROG.stage || PROG.tut || TUT.on || STG.on || packBusy || PROG.packs || document.querySelector('.overlay:not(.hide), #reward') || !$('#nameGate').classList.contains('hide') || !$('#loading').classList.contains('hide')) { calWT = setTimeout(calAuto, 900); return; }
  calVisto = calHoy().d; openCal();
}
/* REGALO: ya están la llave musical y la histórica; se elige UNA, una vez por cuenta (PROG.dosLl), al llegar al inicio */
function dosLlaves() {
  clearTimeout(dosWT); if (PROG.dosLl || G.screen !== 'home') return;
  if (!PROG.account || PROG.labGift === 'llave' || PROG.stage || PROG.tut || TUT.on || STG.on || packBusy || PROG.packs || document.querySelector('.overlay:not(.hide), #reward') || !$('#nameGate').classList.contains('hide') || !$('#loading').classList.contains('hide')) { dosWT = setTimeout(dosLlaves, 800); return; }
  const el = document.createElement('div'); el.className = 'overlay labinfo labgift';
  el.innerHTML = `<div class="mdbox"><h2 class="o">¡Nuevas llaves!</h2><p class="note">Ya están disponibles la <b>llave musical</b> y la <b>llave histórica</b>. Te regalamos una: ¡elige!</p><div class="kpick">${['musica', 'historia'].map(k => { const L = LLAVES[k]; return `<div class="kpit" style="--kc:${L.color}"><button class="kinf o" data-i="${k}" aria-label="Información">i</button><img src="assets/lab/llave_${k}.webp" alt=""><b class="o">${L.name}</b><small class="o">${keySwap(k) ? 'Colección completa' : 'Tienes ' + keyN(k)}</small><button class="btn green" data-k="${k}">Elegir</button></div>`; }).join('')}</div><p class="note">Se usa en el <b>laboratorio</b>.</p></div>`;
  el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => keyInfo(b.dataset.i));
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (PROG.dosLl) return; PROG.dosLl = b.dataset.k; addKey(b.dataset.k); saveProg(); initAudio(); sfx.merge(); el.remove(); });
  document.body.appendChild(el);
}
const keySure = k => labOdds(k, true).sure === true;   // ¿puede dar una skin segura? (tiene algún personaje de la colección cuya skin le falta)
function labWelcome() {
  clearTimeout(labWT); if (PROG.labGift === 'ok' || !PROG.account || isDevAcc() || G.screen !== 'home') return;
  if (PROG.stage || PROG.tut || TUT.on || STG.on || packBusy || PROG.packs || document.querySelector('.overlay:not(.hide), #reward') || !$('#nameGate').classList.contains('hide')) { labWT = setTimeout(labWelcome, 1000); return; }
  if (PROG.labGift === 'llave') { if (PROG.labSure && keyN(PROG.labSure)) labGuide(PROG.labSure); else { PROG.labGift = 'ok'; delete PROG.labSure; saveProg(); } return; }
  const some = keysLive().some(keySure); if (!some && PROG.labWait) return;   // aún no tiene ningún personaje de estas colecciones: el regalo le espera
  const el = document.createElement('div'); el.className = 'overlay labinfo labgift';
  el.innerHTML = `<div class="mdbox"><h2 class="o">¡Gracias por estar aquí!</h2><img class="lgkey" src="assets/lab/llave_negra.webp" alt=""><p class="note">${some ? 'Abrimos el <b>laboratorio</b> y, por jugar desde antes, te regalamos una <b>llave</b>. Elige la que quieras: esta primera vez te toca una <b>skin segura</b>.' : 'Abrimos el <b>laboratorio</b> y tienes una <b>llave de regalo</b> con una skin segura. Te la daremos en cuanto consigas un personaje de sus colecciones.'}</p><button class="btn green lgok">${some ? 'Elegir mi llave' : '¡Vale!'}</button></div>`;
  el.querySelector('.lgok').onclick = () => { initAudio(); sfx.merge(); el.remove(); if (some) labPick(); else { PROG.labWait = 1; saveProg(); } };
  document.body.appendChild(el);
}
function labPick() {
  let got = null; const ks = keysLive(), first = ks.find(keySure), el = document.createElement('div'); el.className = 'overlay labinfo labpick';
  el.innerHTML = `<div class="mdbox"><h2 class="o">Elige tu llave</h2><div class="kpick">${ks.map(k => { const L = LLAVES[k], ok = keySure(k); return `<div class="kpit${ok ? '' : ' no'}" style="--kc:${L.color}"><button class="kinf o" data-i="${k}" aria-label="Información">i</button><img src="assets/lab/llave_${k}.webp" alt=""><b class="o">${L.name}</b><small class="o">${ok ? 'Skin segura' : L.skins.some(id => owns(id.split(':')[0])) ? 'Ya tienes sus skins' : 'Te falta un personaje'}</small><button class="btn ${ok ? 'green' : 'gray'}" data-k="${k}"${ok ? '' : ' disabled'}>Elegir</button></div>`; }).join('')}</div></div>`;
  el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => keyInfo(b.dataset.i, true));
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (got) return; got = b.dataset.k; addKey(got); PROG.labGift = 'llave'; PROG.labSure = got; saveProg(); sfx.merge(); el.remove(); });
  document.body.appendChild(el);
  tutRun([
    { sel: `.labpick [data-i=${first}]`, click: true, text: 'Cada llave es de una colección. Toca la <b>i</b> para ver todo lo que te puede tocar.' },
    { sel: '.labinfo:not(.labpick) .mdbox', hand: false, box: 'bottom', text: 'Aquí salen sus <b>skins</b> y tus posibilidades. Solo tocan skins de personajes que <b>ya tienes</b>.' },
    { sel: '.labinfo:not(.labpick) .mdx', click: true, text: 'Ciérralo.' },
    { sel: '.labpick .kpick', hand: false, box: 'bottom', allow: ['.labinfo'], wait: () => !!got, text: 'Ahora mira las que quieras y <b>elige tu llave</b>.' },
  ], () => labGuide(got));
}
function labGuide(k) {   // del inicio al laboratorio, y a meter la llave
  const n0 = keyN(k); let mark = null;
  tutRun([
    { sel: '#nav [data-tab=shop]', click: true, text: '¡Ya tienes tu llave! El laboratorio está en la <b>tienda</b>.' },
    { sel: '#shopLab .labgo', click: true, text: 'Entra en el <b>laboratorio</b>.' },
    { sel: `#labKeys [data-k=${k}]`, delay: 900, noScroll: true, box: 'top', dragTo: '#labSlot', allow: ['#labKeys .lkbtn', '#lab3d'], wait: () => keyN(k) < n0, text: 'Mantén pulsada tu llave y <b>arrástrala hasta la ranura</b> de la máquina.',
      do: () => { mark = document.createElement('i'); mark.id = 'labSlot'; mark.style.cssText = 'position:fixed;width:40px;height:40px;pointer-events:none'; $('#lab').appendChild(mark); const put = () => { if (!mark) return; if (LAB) { const p = LAB.slot(); mark.style.left = p.x - 20 + 'px'; mark.style.top = p.y - 20 + 'px'; } setTimeout(put, 300); }; put(); }, after: () => { mark.remove(); mark = null; } },
    { free: true, wait: () => !labBusy && !$('#reward') },
    { sel: '#labKeys', hand: false, noScroll: true, box: 'top', text: '¡Skin conseguida! Póntela en el <b>Bestiario</b>, con las flechas de tu personaje.' },
    { sel: '#labKeys .kinf', noScroll: true, box: 'top', text: 'Las próximas llaves pueden dar una <b>skin</b>, un <b>emoji</b> o un <b>estadio</b>: mira tus posibilidades en la <b>i</b>.' },
    { sel: '#labKeys', hand: false, noScroll: true, box: 'top', text: 'Consigues más llaves en los <b>sobres</b> y en los niveles <b>1 y 30</b> del pase.' },
  ]);
}
function renderLabBtn() {
  const b = $('#shopLab'); b.classList.remove('hide');
  const n = Object.keys(LLAVES).reduce((a, k) => a + keyN(k), 0);
  b.innerHTML = `<button class="labgo" aria-label="Ir al laboratorio"><img src="assets/lab/boton.webp" alt=""><span class="o">Ir al laboratorio</span>${n ? `<i class="o">${n}</i>` : ''}</button>`;
  b.firstChild.onclick = () => { initAudio(); sfx.click(); openLab(); };
}
let LAB = null, labBusy = false, labLoose = null;   // labLoose: llave sacada (en la mano o suelta por la pantalla); no se gasta hasta que entra en la ranura
function openLab() { show('lab'); labBusy = false; labLoose = null; $('#lab').classList.remove('busy'); renderLab(); if (!LAB) LAB = mountLab($('#lab3d'), { keys: Object.keys(LLAVES).filter(keyN).map(k => 'llave_' + k) }); }
function closeLab() { if (labBusy) return; sfx.click(); if (LAB) { LAB.stop(); LAB = null; } show('shop-page'); renderShopPage(); }
function renderLab() {
  $('#labCoins').textContent = PROG.coins;
  const left = k => keyN(k) - (labLoose === k ? 1 : 0);
  $('#labKeys').innerHTML = Object.entries(LLAVES).filter(([k]) => keysLive().includes(k) || keyN(k)).map(([k, L]) => `<div class="lkey${left(k) && !keySwap(k) ? '' : ' no'}" style="--kc:${L.color}"><button class="lkbtn" data-k="${k}"><img src="assets/lab/llave_${k}.webp" alt="${L.name}" draggable="false"><b class="o">x${left(k)}</b></button><button class="kinf o" data-i="${k}" aria-label="Información">i</button><small class="o">${L.name}</small>${keySwap(k) && !labLoose ? `<button class="kswap o" data-s="${k}"${keyN(k) < 2 ? ' disabled' : ''}>2 → 1</button>` : ''}</div>`).join(''); $('#labKeys').classList.toggle('m7', $('#labKeys').children.length > 6); $('#labKeys').classList.toggle('m9', $('#labKeys').children.length > 8);
  $('#labDev').innerHTML = isDevAcc() ? '<button class="btn gray" id="ldAdd">+1 llave</button><button class="btn gray" id="ldRes">Reiniciar</button>' : '';
  if (isDevAcc()) { $('#ldAdd').onclick = () => { for (const k of keysLive()) addKey(k); saveProg(); sfx.place(); renderLab(); }; $('#ldRes').onclick = () => { PROG.labGot = []; delete PROG.labSure; saveProg(); sfx.place(); lobbyWarn('Laboratorio reiniciado<small>Vuelven a poder tocar todas las skins y emojis de las colecciones (solo para probar).</small>'); }; }
  document.querySelectorAll('#labKeys [data-i]').forEach(b => b.onclick = () => keyInfo(b.dataset.i));
  document.querySelectorAll('#labKeys [data-s]').forEach(b => b.onclick = () => { const a = b.dataset.s; sfx.click(); pickKey(k => { if (keyN(a) < 2) return; addKey(a, -2); addKey(k); saveProg(); sfx.merge(); renderLab(); lobbyWarn(`¡${LLAVES[k].name}!<small>Cambio hecho</small>`); }, a); });
}
function useKey(k) {   // la llave ha entrado en la ranura: ahora se gasta y arranca la máquina
  labLoose = null; const res = labRoll(k); if (!res) return renderLab(); labBusy = true; renderLab(); $('#lab').classList.add('busy');
  const fin = async () => { await showReward(res, res.kind === 'skin' ? 'dorada' : res.kind === 'est' ? 'dorada' : ['emoji', 'frase', 'marco', 'semo', 'sava'].includes(res.kind) ? 'roja' : 'normal'); labBusy = false; $('#lab').classList.remove('busy'); if (G.screen === 'lab') renderLab(); };
  if (!LAB) return fin();
  LAB.run(LLAVES[k].color, (e, n) => { if (e === 'mete') sfx.place(); else if (e === 'barra') sfx.super(); else { sfx.boom(); fin(); } });
}
// mantener pulsada una llave y arrastrarla: al mover el dedo sale el modelo 3D. Si se suelta fuera de la ranura se queda ahí y hay que volver a cogerla
{
  const box = $('#lab .labin'); let D = null;
  box.addEventListener('contextmenu', e => e.preventDefault());
  box.addEventListener('pointerdown', e => {
    if (labBusy || D || e.button) return; if (e.target.closest('.kinf, .kswap, #labBack, #labDev')) return; initAudio();
    if (LAB && LAB.hit(e.clientX, e.clientY)) { e.preventDefault(); D = { id: e.pointerId, k: labLoose, on: true, over: false }; LAB.grab(e.clientX, e.clientY); sfx.click(); return; }
    const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; e.preventDefault();
    if (labLoose === k ? keyN(k) < 2 : !keyN(k)) { sfx.no(); if (!keyN(k)) lobbyWarn('No tienes esta llave<small>Salen en los sobres y en los niveles 1 y 30 del pase.</small>'); return; }
    if (keySwap(k)) { sfx.no(); lobbyWarn(keyDone(k) ? '¡Colección completa!<small>Esta llave ya no se usa: cambia 2 por 1 de otra colección con el botón «2 → 1».</small>' : 'Te falta un personaje<small>Solo quedan skins de personajes que no tienes. Guarda la llave o cambia 2 por 1.</small>'); return; }
    if (keyNada(k)) { sfx.no(); lobbyWarn(keyDone(k) ? '¡Lo tienes todo!<small>Guarda la llave: podrás cambiarla cuando salga otra colección.</small>' : 'Te falta un personaje<small>Solo quedan skins de personajes que no tienes. Guarda la llave.</small>'); return; }
    if (!LAB) return useKey(k);
    D = { id: e.pointerId, k, on: false, over: false, x: e.clientX, y: e.clientY, b }; b.classList.add('hold'); sfx.click();
  });
  addEventListener('pointermove', e => {
    if (!D || e.pointerId !== D.id || !LAB) return;
    if (!D.on) { if (Math.hypot(e.clientX - D.x, e.clientY - D.y) < 7) return; D.on = true; LAB.take('llave_' + D.k, e.clientX, e.clientY); labLoose = D.k; renderLab(); }
    const o = LAB.move(e.clientX, e.clientY); if (o !== D.over) { D.over = o; if (o) sfx.place(); }
  });
  const up = (e, ok) => {
    if (!D || e.pointerId !== D.id) return; const d = D; D = null; if (d.b) d.b.classList.remove('hold'); if (!LAB) return;
    if (!d.on) { const h = $('#labHint'); h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); return; }   // solo ha tocado: se resalta la ayuda
    const inside = LAB.drop(); if (inside && ok) useKey(d.k); else sfx.click();
  };
  addEventListener('pointerup', e => up(e, true)); addEventListener('pointercancel', e => up(e, false));
}
$('#labBack').onclick = closeLab;
/* ---------- TIENDA DE FRAGMENTOS: las cartas que te salen de personajes a nivel 10 se convierten en fragmentos 💎; con ellos compras lobbies o marcos (las skins ya no) ---------- */
const FRAG_PRICE = { skin: 400, lobby: 250, marco: 300 };
function renderFragShop() {
  const box = $('#shopFrag'); if (!box) return; const f = PROG.frag || 0; $('#fragNum').textContent = f;
  const items = [];
  // (19-12-2026) las skins ya no se compran con fragmentos
  for (const b of Object.keys(BACKS)) if (!backOk(b) && LOBBIES[b] && !TRIO_BACKS.includes(b)) items.push({ kind: 'lobby', b, name: 'Lobby ' + BACKS[b], img: LOBBIES[b].img, price: FRAG_PRICE.lobby });
  { const R = seeded('marcos' + dayKey()), pool = Object.entries(SFRAMES).filter(([k, [n, from]]) => from === 'frag' && !(PROG.sframes || []).includes(k)).sort((x, y) => x[0] < y[0] ? -1 : 1); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  for (const [k, [n]] of pool.slice(0, 5)) items.push({ kind: 'marco', k, name: n, html: avatarHtml(myProfile().avatar || 'bushi', 'sp:' + k), price: FRAG_PRICE.marco }); }
  box.innerHTML = `<p class="note fragnote">${iTip('Cuando un personaje está a nivel 10, sus cartas nuevas se convierten en fragmentos. Cada día hay 5 marcos distintos a la venta.')}</p><div class="sgrid">` + items.map((o, i) => `<div class="sitem frag" data-i="${i}"><div class="sart${o.html ? ' sfart' : ''}">${o.html || `<img src="${o.img}" alt="">`}</div><div class="sname o">${o.name}</div><button class="btn ${f >= o.price ? 'purple' : 'gray'} fbuy">${o.price}</button></div>`).join('') + '</div>';
  box.querySelectorAll('.sitem').forEach(el => el.querySelector('.fbuy').onclick = () => {
    const o = items[+el.dataset.i]; if ((PROG.frag || 0) < o.price) { sfx.no(); return toastShop('Te faltan ' + (o.price - (PROG.frag || 0)) + ' fragmentos'); }
    PROG.frag -= o.price;
    if (o.kind === 'skin') PROG.skins.push(o.t + ':' + o.k.id); else if (o.kind === 'lobby') PROG.bgs = [...new Set([...(PROG.bgs || []), o.b])]; else { giveSF(o.k); toastShop('¡' + o.name + '! Póntelo en Personalizar → Marco'); }
    saveProg(); sfx.merge(); renderShopPage();
  });
}
/* ---------- INTERCAMBIO: cada 12 h, cambia las cartas que tienes de un personaje (uno al azar) por las mismas de otro.
   El que RECIBE se elige con más probabilidad cuanto más te gusta: tu favorito (x12), los de tu mazo y tus 6 más jugados (x4), el resto (x1).
   Solo cuentan las cartas que tienes ahora (las gastadas al subir de nivel ya no están). Máximo 15. */
const SWAP_MAX = 15;
const halfKey = (d = new Date()) => dayKey(d) + (d.getHours() < 12 ? 'a' : 'b');
function swapOffer() {
  const k = halfKey();
  if (PROG.swap && PROG.swap.k === k) return PROG.swap;
  const Rr = seeded('swap' + k + ((PROG.account && PROG.account.code) || PROG.name || '')), own = TYPES.filter(owns);
  const fav = autoFav(), deck = PROG.decks[PROG.deck] || [], top = own.slice().sort((a, b) => (PROG.plays[b] || 0) - (PROG.plays[a] || 0)).filter(t => PROG.plays[t]).slice(0, 6);
  const w = t => t === fav ? 12 : deck.includes(t) || top.includes(t) ? 4 : 1;
  const recvs = own.filter(t => LEVEL_COST[cardLv(t) + 1]);   // que aún pueda subir de nivel
  let off = { k, done: false };
  for (let tries = 0; tries < 6 && recvs.length; tries++) {
    let r = Rr() * recvs.reduce((a, t) => a + w(t), 0), recv = recvs[0];
    for (const t of recvs) { r -= w(t); if (r <= 0) { recv = t; break; } }
    const gives = own.filter(t => t !== recv && (COLLECTION[t].cards || 0) > 0);
    if (!gives.length) continue;
    const give = gives[Math.floor(Rr() * gives.length)];
    off = { k, done: false, give, recv, n: Math.min(SWAP_MAX, COLLECTION[give].cards) }; break;
  }
  PROG.swap = off; saveProg(); return off;
}
function renderSwap() {
  const box = $('#shopSwap'); if (!box) return;
  const o = swapOffer(), now = new Date(), nx = new Date(now); nx.setHours(now.getHours() < 12 ? 12 : 24, 0, 0, 0);
  $('#swapTimer').textContent = 'Nuevo en ' + fmtLeft(nx - now);
  if (!o.give) { box.innerHTML = '<p class="note">Hoy no hay intercambio: necesitas cartas sobrantes de algún personaje.</p>'; return; }
  const have = Math.min(o.n, (COLLECTION[o.give] || {}).cards || 0), A = CHARS[o.give], B = CHARS[o.recv];
  box.innerHTML = `<div class="sswap"><div class="swside" style="--fam:${A.color}"><img src="${src(o.give, 'pose')}" alt=""><b class="sx o">x${o.done ? o.n : have}</b><span class="o">${A.name}</span><small>Das</small></div>
    <div class="swarrow o">⇄</div>
    <div class="swside get" style="--fam:${B.color}"><img src="${src(o.recv, 'pose')}" alt=""><b class="sx o">x${o.done ? o.n : have}</b><span class="o">${B.name}</span><small>Recibes</small></div>
    ${o.done ? '<button class="btn gray" disabled>✓ Intercambiado</button>' : have ? '<button class="btn gold" id="swapGo">Intercambiar</button>' : `<button class="btn gray" disabled>Ya no tienes cartas de ${A.name}</button>`}</div>`;
  const b = $('#swapGo'); if (b) b.onclick = () => {
    const n = Math.min(o.n, COLLECTION[o.give].cards || 0); if (!n) return sfx.no();
    COLLECTION[o.give].cards -= n; COLLECTION[o.recv].cards += n; o.n = n; o.done = true; saveProg(); sfx.merge();
    toastShop(`+${n} cartas de ${B.name}`); renderShopPage();
  };
}

function renderDevBox() {
  const box = $('#devBox'); if (!box) return; const dev = isDevAcc() || !!PROG.devNormal; box.classList.toggle('hide', !dev); document.querySelectorAll('.devonly').forEach(e => e.classList.toggle('hide', !dev)); if (!dev) return;
  const sw = $('#devSw'), on = !!PROG.devNormal; sw.classList.toggle('on', on); sw.setAttribute('aria-checked', on);
  sw.onclick = () => { sfx.click(); setDevNormal(!PROG.devNormal); };
}
/* ---------- AVISOS (notificaciones push): nuevo jefe, misiones renovadas. Las manda el servidor una vez al día ---------- */
const VAPID_PUB = 'BPk8uh0rBFjcwlClbQCwt2ir_v_aR7Zl4wx_jc-GUj6MTOWhe4d7Un_r0KhVWYSWMt6KGYc01a4zugPxDvWxt_E';
const b64u = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
async function setPush(on) {
  try {
    if (on) {
      if (!PROG.account) { lobbyWarn('Necesitas una cuenta para recibir avisos'); return; }
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) { lobbyWarn('Este navegador no admite avisos<small>En iPhone: instala el juego en la pantalla de inicio (Compartir → Añadir a pantalla de inicio) y actívalos desde ahí.</small>'); return; }
      const perm = await Notification.requestPermission(); if (perm !== 'granted') { lobbyWarn('Has bloqueado los avisos<small>Actívalos en los permisos del navegador para este sitio.</small>'); return; }
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUB) });
      await api('pushSub', { sub: sub.toJSON() }); SET.push = true;
    } else {
      SET.push = false; try { const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) { }
      if (PROG.account) api('pushUnsub').catch(() => { });
    }
  } catch (e) { lobbyWarn('No se pudieron activar los avisos<small>' + (e.message || '') + '</small>'); }
  saveSet(); renderSettings();
}
/* ---------- CORREO: vincular la cuenta y entrar con el correo en otro dispositivo ---------- */
function openPass_(mode) {
  sfx.click(); if (mode === 'set' && !PROG.account) return lobbyWarn('Primero elige tu nombre');
  const el = document.createElement('div'); el.className = 'overlay misbox passbox';
  el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">${mode === 'set' ? 'Tu contraseña' : 'Entrar en mi cuenta'}</h2>${mode === 'set' ? `<p class="ngtxt">Apúntala: con ella y tu nombre (<b>${escH(PROG.account.name)}</b>) entras desde otro móvil.</p>` : '<input id="pwName" placeholder="Nombre de jugador" maxlength="14" autocomplete="username">'}<input id="pwPass" type="password" placeholder="Contraseña (mínimo 6)" maxlength="60" autocomplete="${mode === 'set' ? 'new-password' : 'current-password'}"><button class="btn green" id="pwOk">${mode === 'set' ? 'Guardar' : 'Entrar'}</button><p class="note snote" id="pwMsg"></p></div>`;
  el.querySelector('.mdx').onclick = () => el.remove(); document.body.appendChild(el);
  el.querySelector('#pwOk').onclick = async () => {
    const pass = el.querySelector('#pwPass').value, m = el.querySelector('#pwMsg'); if (pass.length < 6) { m.textContent = 'Mínimo 6 caracteres'; return sfx.no(); }
    m.textContent = 'Un momento…';
    try {
      if (mode === 'set') { await api('passSet', { pass }); PROG.hasPass = true; saveProg(); await api('cloudSave', { prog: PROG }); el.remove(); sfx.merge(); renderMailBox(); return lobbyWarn('¡Contraseña guardada!<small>Tu partida ya se guarda en la nube</small>'); }
      const j = await api('passLogin', { name: el.querySelector('#pwName').value.trim(), pass, token: undefined });
      const np = j.save || {}; np.account = { name: j.name, token: j.token, code: j.me.code }; np.name = j.name; np.hasPass = true; if (!j.save) np.tut = null;
      localStorage.setItem(SAVE_KEY, JSON.stringify(np)); m.textContent = '¡Listo! Cargando tu partida…'; setTimeout(() => location.reload(), 600);
    } catch (e) { m.textContent = e.message; sfx.no(); }
  };
}
function renderMailBox() {
  const box = $('#mailBox'); if (!box) return;
  box.innerHTML = PROG.mail ? `<div class="setrow"><div class="stxt"><b>Correo vinculado</b><small>${PROG.mail} · tu partida se guarda en la nube. En otro móvil, entra con «Entrar con mi correo».</small></div></div>`
    : `<div class="setrow hide"><div class="stxt"><b>Guardar en la nube</b><small>Vincula tu correo para no perder tu partida y poder jugar desde otro dispositivo.</small></div><button class="btn blue sbtn" id="mailLink">Vincular</button></div>`;
  const b = $('#mailLink'); if (b) b.onclick = () => { sfx.click(); if (!PROG.account) return lobbyWarn('Primero necesitas una cuenta'); openMail('link'); };
  box.insertAdjacentHTML('beforeend', `<div class="setrow"><div class="stxt"><b>Contraseña</b><small>Ponla para entrar en tu cuenta desde otro móvil con tu nombre${PROG.hasPass ? ' · ya tienes una' : ''}</small></div><button class="btn blue sbtn" id="passSet">${PROG.hasPass ? 'Cambiar' : 'Crear'}</button></div>
    <div class="setrow"><div class="stxt"><b>Ya tengo cuenta</b><small>Entra con tu nombre y contraseña</small></div><button class="btn blue sbtn" id="passIn">Entrar</button></div>`);
  box.querySelector('#passSet').onclick = () => openPass_('set'); box.querySelector('#passIn').onclick = () => openPass_('login');
}
function openMail(mode) {
  document.querySelectorAll('.overlay.mailbox').forEach(x => x.remove());
  const el = document.createElement('div'); el.className = 'overlay mailbox'; let email = '';
  const step1 = () => {
    el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">${mode === 'link' ? 'Vincular correo' : 'Entrar con mi correo'}</h2><p class="ngtxt">${mode === 'link' ? 'Te mandaremos un código de 6 cifras para comprobar que el correo es tuyo.' : 'Escribe el correo que vinculaste a tu cuenta y te mandaremos un código.'}</p><input id="mlMail" type="email" placeholder="tucorreo@ejemplo.com" autocomplete="email" value="${email}"><p class="ngmsg" id="mlMsg"></p><button class="btn green" id="mlGo">Enviar código</button></div>`;
    el.querySelector('.mdx').onclick = () => el.remove();
    el.querySelector('#mlGo').onclick = async () => {
      email = el.querySelector('#mlMail').value.trim(); const m = el.querySelector('#mlMsg'); m.textContent = 'Enviando…';
      try { await (mode === 'link' ? api('mailSend', { email }) : api('mailSend', { email, name: undefined, token: undefined })); step2(); } catch (e) { m.textContent = e.message; sfx.no(); }
    };
  };
  const step2 = () => {
    el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">Revisa tu correo</h2><p class="ngtxt">Hemos mandado un código a <b>${email}</b> (mira también en spam).</p><input id="mlCode" inputmode="numeric" maxlength="6" placeholder="123456" autocomplete="one-time-code"><p class="ngmsg" id="mlMsg"></p><button class="btn green" id="mlOk">Confirmar</button><button class="btn gray" id="mlBack">Cambiar correo</button></div>`;
    el.querySelector('.mdx').onclick = () => el.remove(); el.querySelector('#mlBack').onclick = step1;
    el.querySelector('#mlOk').onclick = async () => {
      const code = el.querySelector('#mlCode').value.trim(), m = el.querySelector('#mlMsg'); m.textContent = 'Comprobando…';
      try {
        if (mode === 'link') { await api('mailVerify', { email, code }); PROG.mail = email; saveProg(); api('cloudSave', { prog: PROG }).catch(() => { }); el.remove(); sfx.merge(); renderMailBox(); lobbyWarn('¡Correo vinculado!<small>Tu partida ya se guarda en la nube</small>'); return; }
        const j = await api('mailVerify', { email, code, name: undefined, token: undefined });
        const np = j.save || {}; np.account = { name: j.name, token: j.token, code: j.me.code }; np.name = j.name; np.mail = email; if (!j.save) np.tut = null;
        localStorage.setItem(SAVE_KEY, JSON.stringify(np)); m.textContent = '¡Listo! Cargando tu partida…'; setTimeout(() => location.reload(), 600);
      } catch (e) { m.textContent = e.message; sfx.no(); }
    };
  };
  step1(); document.body.appendChild(el);
}
const ERRLOG = [];
function logErr(e) { ERRLOG.push(String(e && (e.stack || e.message) || e).slice(0, 300)); if (ERRLOG.length > 10) ERRLOG.shift(); }
function openBugReport() {
  sfx.click(); if (!PROG.account) return lobbyWarn('Necesitas una cuenta para enviar el aviso');
  const el = document.createElement('div'); el.className = 'overlay misbox bugbox';
  el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">Reportar un bug</h2><p class="ngtxt">Cuenta qué ha pasado. Se envía junto con tu última partida.</p><textarea id="bugTx" maxlength="600" rows="4"></textarea><button class="btn green" id="bugSend">Enviar</button><p class="note snote" id="bugMsg"></p></div>`;
  el.querySelector('.mdx').onclick = () => el.remove(); document.body.appendChild(el);
  el.querySelector('#bugSend').onclick = async () => {
    const text = el.querySelector('#bugTx').value.trim(), m = el.querySelector('#bugMsg'); if (!text) { m.textContent = 'Escribe qué ha pasado'; return; }
    const v = (document.querySelector('script[src*="game.js"]') || {}).src || '', data = { text, v: v.split('v=')[1] || '', ua: navigator.userAgent, screen: innerWidth + 'x' + innerHeight, errors: ERRLOG, match: (PROG.hist || [])[0] || null };
    if (JSON.stringify(data).length > 290000) data.match = null;
    m.textContent = 'Enviando…';
    try { await api('bugReport', { data }); sfx.merge(); el.remove(); lobbyWarn('¡Gracias!<small>Aviso enviado con tu última partida</small>'); } catch (e) { m.textContent = e.message; sfx.no(); }
  };
}
function renderSettings() {
  renderDiag(); renderDevBox(); renderMailBox();
  renderInstall();
  const cb = $('#cbSw'); cb.classList.toggle('on', !!SET.cb); cb.setAttribute('aria-checked', !!SET.cb);
  cb.onclick = () => { SET.cb = !SET.cb; saveSet(); applyCb(); sfx.click(); renderSettings(); };
  const ps = $('#pushSw'); ps.classList.toggle('on', !!SET.push); ps.setAttribute('aria-checked', !!SET.push);
  ps.onclick = () => { sfx.click(); setPush(!SET.push); };
  const lb = $('#langBtn'); lb.textContent = window.LANG === 'en' ? 'Español' : 'English';
  lb.onclick = () => { SET.lang = window.LANG === 'en' ? 'es' : 'en'; saveSet(); sfx.click(); location.reload(); };
  const lw = $('#lowSw'); lw.classList.toggle('on', !!SET.low); lw.setAttribute('aria-checked', !!SET.low);
  lw.onclick = () => { SET.low = !SET.low; saveSet(); sfx.click(); location.reload(); };
  const av = $('#avSw'); av.classList.toggle('on', avisosOn()); av.setAttribute('aria-checked', avisosOn()); av.onclick = () => { SET.avisos = !avisosOn(); saveSet(); sfx.click(); renderSettings(); navAvisos(); };
  $('#bugBtn').onclick = openBugReport;
  const ds = $('#dmgSw'); ds.classList.toggle('on', SET.dmgNums !== false); ds.setAttribute('aria-checked', SET.dmgNums !== false);
  ds.onclick = () => { SET.dmgNums = SET.dmgNums === false; saveSet(); sfx.click(); renderSettings(); };
  $('#sndBox').innerHTML = `<div class="setrow mute"><div class="stxt"><b>Silenciar todo</b><small>Apaga todos los sonidos del juego</small></div>
    <button class="switch${SET.mute ? ' on' : ''}" id="muteAll" role="switch" aria-checked="${!!SET.mute}"><i></i></button></div>` +
    SND_ROWS.map(([k, ic, nm, sub]) => `<div class="setrow vol" data-k="${k}"><span class="sic">${ic}</span><div class="stxt"><b>${nm}</b><small>${sub}</small>
      <div class="sl"><input type="range" min="0" max="100" step="5" value="${SET[k]}" aria-label="${nm}"${SET.mute ? ' disabled' : ''}><output class="o">${SET[k]}</output></div></div></div>`).join('');
  const refresh = () => { $('#sndBox').classList.toggle('muted', !!SET.mute); document.querySelectorAll('#sndBox .vol input').forEach(i => { i.disabled = !!SET.mute; }); };   // en silencio las barras no se mueven: primero hay que quitarlo
  refresh();
  $('#muteAll').onclick = e => {
    SET.mute = !SET.mute; saveSet(); musicSetVol(); e.currentTarget.classList.toggle('on', SET.mute); e.currentTarget.setAttribute('aria-checked', SET.mute); refresh(); initAudio(); sfx.click();
  };
  document.querySelectorAll('#sndBox .vol').forEach(row => {
    const k = row.dataset.k, inp = row.querySelector('input'), out = row.querySelector('output'), probe = SND_ROWS.find(r => r[0] === k)[4];
    inp.oninput = () => { SET[k] = +inp.value; out.textContent = inp.value; inp.style.setProperty('--v', inp.value + '%'); musicSetVol(); };
    inp.onchange = () => { saveSet(); initAudio(); sfx[probe](); };
    inp.style.setProperty('--v', inp.value + '%');
  });
}
function openPrebattle() {
  const deck = PROG.decks[PROG.deck];
  $('#pbName').textContent = `Mazo ${PROG.deck + 1}`;
  $('#pbSlots').innerHTML = slotsHtml(deck);
  $('#pbNote').innerHTML = deckFull(deck) ? deckInfo(deck) : `<span class="warn">Tu mazo tiene ${deck.length}/${DECK_MAX} bestias: complétalo en Mazos para poder jugar</span>`;
  $('#pbGo').disabled = !deckFull(deck);
  show('prebattle');
}
(function embers() {
  const box = $('#embers'); if (!box) return;
  box.innerHTML = Array.from({ length: 18 }, () => {
    const s = 3 + RND() * 6;
    return `<i style="left:${RND() * 100}%;width:${s}px;height:${s}px;animation-duration:${7 + RND() * 7}s;animation-delay:${-RND() * 14}s;--dx:${(RND() - .5) * 80}px"></i>`;
  }).join('');
})();
/* ---------- Pantalla de inicio: imagen animada con el mazo sobre las rocas ---------- */
// Coordenadas sobre la imagen inicio.webp (941x1672). La primera roca (la de arriba) es para la primera bestia del mazo.
let HIMG = { w: 941, h: 1672 };
let HROCKS = [[480, 362], [470, 680], [200, 800], [760, 850], [210, 1132], [735, 1146]];
let HFALLS = [   // cascadas: [arriba-izq, arriba-dcha, abajo-dcha, abajo-izq]
  [[592, 332], [822, 332], [802, 565], [600, 565]],
  [[664, 596], [812, 596], [802, 812], [668, 812]],
  [[522, 852], [654, 852], [612, 1140], [487, 1140]],
];
let HGLOW = [[207, 440, '120,230,255', 150], [867, 800, '120,230,255', 110], [333, 1093, '120,230,255', 70],
  [93, 547, '220,140,255', 70], [120, 1027, '220,140,255', 95], [887, 987, '220,140,255', 95], [887, 1267, '220,140,255', 85], [117, 1280, '220,140,255', 45],
  [710, 450, '120,255,200', 210], [735, 700, '120,255,220', 160], [560, 1000, '120,255,200', 170], [500, 1185, '100,230,255', 140]];
const HS = { ready: false, rigs: {}, types: [], t: 0 };
/* ---------- Fondos de la lobby (se eligen en Personalizar > Fondo) ---------- */
const LOBBIES = {
  fantasia: { img: 'assets/inicio.webp', w: 941, h: 1672, rocks: HROCKS, falls: HFALLS, glow: HGLOW, flies: 26, stars: [330, 5, 450, 210], ripple: [510, 1175] },
  // playa: el agua de abajo se alargó para que los dos flotadores (también son sitios para personajes) queden por encima de los botones
  playa: { img: 'assets/lobby_playa.webp', w: 992, h: 1946,
    rocks: [[296, 714], [752, 728], [248, 1038], [770, 1044], [245, 1278], [764, 1276]],
    falls: [[[478, 742], [600, 742], [596, 1046], [482, 1046]]],
    glow: [[540, 1060, '220,255,255', 120], [530, 760, '255,255,230', 90]],
    flies: 0, stars: [0, 1100, 992, 830], glints: true, ripple: [540, 1080],
    floats: [{ src: 'assets/lobby_flot_l.webp', x: 46, y: 1241, ph: 0 }, { src: 'assets/lobby_flot_r.webp', x: 568, y: 1237, ph: 1.9 }],   // los personajes 5 y 6 van encima
    palms: [{ box: [262, 10, 300, 200], piv: [445, 178], amp: .035, ph: 0 }, { box: [808, 436, 184, 178], piv: [905, 560], amp: .04, ph: 1.3 }, { box: [10, 240, 170, 110], piv: [85, 330], amp: .03, ph: 2.2 }] },
  // selva: 6 plataformas de piedra con musgo (agua alargada abajo, igual que la playa)
  selva: { img: 'assets/lobby_selva.webp', w: 992, h: 1946,
    rocks: [[497, 420], [262, 682], [732, 682], [497, 922], [242, 1184], [750, 1186]],
    falls: [[[935, 380], [992, 380], [992, 560], [935, 560]]],
    glow: [[160, 466, '255,210,120', 70], [500, 1330, '220,255,255', 110]],
    flies: 0, stars: [0, 1250, 992, 650], glints: true, ripple: [500, 1310],
    // la serpiente del árbol (y su rama) se balancea un poco; las hojas de arriba se mecen
    palms: [{ box: [60, 95, 300, 195], piv: [235, 270], amp: .045, ph: 0 }, { box: [380, 0, 220, 170], piv: [430, 165], amp: .03, ph: 1.7 }] },
  // ciudad: 6 plataformas de piedra (calle alargada abajo); el árbol y los arbustos se mecen, la farola brilla
  ciudad: { img: 'assets/lobby_ciudad.webp', w: 992, h: 1946,
    rocks: [[503, 444], [258, 728], [740, 728], [497, 954], [250, 1298], [748, 1298]],
    falls: [], glow: [[345, 215, '255,220,120', 110], [950, 300, '255,210,120', 60], [30, 560, '255,210,120', 50]],
    flies: 10, stars: [380, 110, 500, 240], ripple: null,
    palms: [{ box: [0, 0, 380, 300], piv: [150, 330], amp: .025, ph: 0 }, { box: [370, 270, 170, 110], piv: [450, 380], amp: .03, ph: 1.1 }, { box: [0, 890, 240, 200], piv: [110, 1080], amp: .03, ph: 2.1 }, { box: [840, 930, 152, 180], piv: [930, 1100], amp: .03, ph: .6 }] },
  // lobbies de maestría de trío (mismas 6 plataformas que la Ciudad)
  salvaje: { img: 'assets/lobby_salvaje.webp', w: 992, h: 1946, rocks: [[517, 856], [292, 1057], [742, 1057], [517, 1231], [246, 1387], [776, 1387]],
    falls: [], glow: [[110, 760, '255,170,70', 70], [880, 760, '255,170,70', 70]], flies: 0, stars: [0, 0, 1, 1], ripple: null },
  // lobbies de otros tríos ya adaptadas (se desbloquean cuando el trío esté completo y a nivel 9; las demás se irán añadiendo)
  estadio: { img: 'assets/lobby_estadio.webp', w: 992, h: 1946, rocks: [[503, 444], [258, 728], [740, 728], [497, 954], [250, 1298], [748, 1298]],
    falls: [], glow: [[70, 75, '255,250,220', 130], [922, 75, '255,250,220', 130], [496, 185, '255,220,90', 70]], flies: 0, stars: [0, 0, 992, 260], ripple: null },
  t_sindescanso: { img: 'assets/lobby_t_sindescanso.webp', w: 992, h: 1946, rocks: [[511, 865], [295, 1111], [730, 1105], [511, 1267], [265, 1411], [761, 1405]], falls: [], glow: [], flies: 0, stars: [0, 0, 1, 1], ripple: null },
  t_loto: { img: 'assets/lobby_t_loto.webp', w: 992, h: 1946, rocks: [[520, 655], [307, 856], [727, 856], [520, 1021], [271, 1186], [776, 1186]], falls: [], glow: [], flies: 0, stars: [0, 0, 1, 1], ripple: null },
  t_fogon: { img: 'assets/lobby_t_fogon_2.webp', w: 992, h: 1946, rocks: [[500, 717],  [232, 969],  [749, 969],  [500, 1151],  [232, 1393],  [749, 1393]],
    falls: [], glow: [], flies: 0, stars: [0, 0, 1, 1], ripple: null },
  t_profundidades: { img: 'assets/lobby_t_profundidades_2.webp', w: 992, h: 1946, rocks: [[485, 717],  [253, 959],  [749, 959],  [485, 1161],  [253, 1383],  [760, 1383]],
    falls: [], glow: [], flies: 0, stars: [0, 0, 1, 1], ripple: null },
  t_ecos: { img: 'assets/lobby_t_ecos_2.webp', w: 992, h: 1946, rocks: [[500, 686],  [249, 959],  [749, 959],  [500, 1161],  [232, 1373],  [760, 1373]],
    falls: [], glow: [], flies: 0, stars: [0, 0, 1, 1], ripple: null },
  t_engranajes: { img: 'assets/lobby_t_engranajes_2.webp', w: 992, h: 1946, rocks: [[500, 656],  [249, 939],  [749, 939],  [500, 1141],  [232, 1373],  [760, 1373]],
    falls: [], glow: [], flies: 0, stars: [0, 0, 1, 1], ripple: null },
  t_selva: { img: 'assets/lobby_t_selva_3.webp', w: 992, h: 1946, rocks: [[500, 717],  [257, 969],  [749, 969],  [500, 1171],  [232, 1393],  [770, 1393]],
    falls: [], glow: [], flies: 0, stars: [0, 0, 1, 1], ripple: null },
  t_circo: { img: 'assets/lobby_t_circo_3.webp', w: 992, h: 1946, rocks: [[507, 747],  [253, 975],  [749, 975],  [507, 1171],  [232, 1393],  [760, 1393]],
    falls: [], glow: [], flies: 0, stars: [0, 0, 1, 1], ripple: null },
  t_circuito: { img: 'assets/lobby_t_circuito_3.webp', w: 992, h: 1946, rocks: [[500, 707],  [249, 919],  [749, 919],  [500, 1121],  [232, 1353],  [760, 1353]],
    falls: [], glow: [], flies: 0, stars: [0, 0, 1, 1], ripple: null },
  t_piedra: { img: 'assets/lobby_t_piedra_3.webp', w: 992, h: 1946, rocks: [[485, 656],  [253, 939],  [760, 939],  [485, 1141],  [253, 1373],  [760, 1373]],
    falls: [], glow: [], flies: 0, stars: [0, 0, 1, 1], ripple: null },
  t_visitantes: { img: 'assets/lobby_t_visitantes.webp', w: 992, h: 1946, rocks: [[502, 751], [292, 1006], [742, 1006], [502, 1177], [249, 1342], [752, 1342]], falls: [], glow: [], flies: 0, stars: [0, 0, 1, 1], ripple: null },
};
let LOBBY = LOBBIES.fantasia;
let LOB_REQ = null; const LOB_OK = {};
function applyLobby(id) {   // la lobby nueva se pone cuando su imagen ya está lista (mientras tanto se ve la anterior, nunca pantalla negra)
  const L = LOBBIES[id] || LOBBIES.fantasia; if (L === LOBBY && HS.lobbyOk) return;
  LOB_REQ = L; if (LOB_OK[L.img]) return applyLobbyNow(L);
  const pre = new Image(); pre.src = L.img;
  (pre.decode ? pre.decode() : Promise.resolve()).catch(() => { }).then(() => { LOB_OK[L.img] = 1; if (LOB_REQ === L) applyLobbyNow(L); });
}
function preloadLobbies() { for (const k of Object.keys(BACKS)) if (backOk(k) && LOBBIES[k] && !LOB_OK[LOBBIES[k].img]) { const im = new Image(); im.src = LOBBIES[k].img; (im.decode ? im.decode() : Promise.resolve()).catch(() => { }).then(() => { LOB_OK[LOBBIES[k].img] = 1; }); } }
setTimeout(preloadLobbies, 2500);
function applyLobbyNow(L) {
  LOBBY = L; HS.lobbyOk = true;
  HIMG = { w: L.w, h: L.h }; HROCKS = L.rocks; HFALLS = L.falls; HGLOW = L.glow;
  const im = $('.hb-img'); if (im && !im.src.endsWith(L.img)) im.src = L.img;
  $('.hbg').style.setProperty('--hbg', `url("${new URL(L.img, location.href).href}")`);
  $(".hbg").classList.add("ok");
  // sprites: flotadores y copas de palmera (recortadas de la imagen con borde suave, para mecerlas)
  L.sp = L.sp || {};
  for (const f of L.floats || []) if (!f.im) { f.im = new Image(); f.im.src = f.src; }
  if (L.palms && !L.palmsReady) { const base = new Image(); base.onload = () => { for (const p of L.palms) {
    const [x, y, w, h] = p.box, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.drawImage(base, x, y, w, h, 0, 0, w, h); g.globalCompositeOperation = 'destination-in';
    const r = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .25, w / 2, h / 2, Math.max(w, h) * .55); r.addColorStop(0, '#000'); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, h); p.cv = c; } L.palmsReady = true; }; base.src = L.img; }
  if (HS.ready) { resetHomeFx(); for (const k of Object.keys(HS.rigs)) { HS.scene.remove(HS.rigs[k].rig.root); delete HS.rigs[k]; } syncHomeDeck(); }
}
function resetHomeFx() {
  const L = LOBBY, [sx, sy, sw, sh] = L.stars;
  HS.flies = Array.from({ length: L.flies }, () => ({ x: RND() * HIMG.w, y: 180 + RND() * 1150, p: RND() * 7, s: .4 + RND() * .8, r: 2 + RND() * 2.5 }));
  HS.stars = Array.from({ length: L.glints ? 46 : 30 }, () => ({ x: sx + RND() * sw, y: sy + RND() * sh, p: RND() * 7, s: .6 + RND() * 1.6, r: .8 + RND() * 1.4 }));
  HS.streaks = HFALLS.map(() => Array.from({ length: 22 }, () => ({ u: RND(), v: RND(), w: .02 + RND() * .05, l: .12 + RND() * .25, sp: .55 + RND() * .5 })));
}
function initHome() {
  const gl = $('#hGL'); let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, alpha: true }); } catch (e) { gfxFail(); throw e; }
  renderer.setPixelRatio(pxRatio());
  const scene = new THREE.Scene(); setupScene(renderer, scene, { shadows: false });
  const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -2000, 2000); camera.position.z = 1000;
  const _f = Array.from({ length: 0 }, () => ({ x: RND() * HIMG.w, y: 180 + RND() * 1150, p: RND() * 7, s: .4 + RND() * .8, r: 2 + RND() * 2.5 }));
  const stars = Array.from({ length: 30 }, () => ({ x: 330 + RND() * 450, y: 5 + RND() * 210, p: RND() * 7, s: .6 + RND() * 1.6, r: .8 + RND() * 1.4 }));
  const streaks = HFALLS.map(() => Array.from({ length: 22 }, () => ({ u: RND(), v: RND(), w: .02 + RND() * .05, l: .12 + RND() * .25, sp: .55 + RND() * .5 })));
  Object.assign(HS, { renderer, scene, camera, bk: $('#hFxB').getContext('2d'), fr: $('#hFxF').getContext('2d'), ready: true, w: 0, h: 0 }); resetHomeFx();
}
const WIDE = matchMedia('(min-aspect-ratio: 3/4)');   // PC / pantallas anchas: la imagen del inicio entera, sin recortar
function homeMap() {   // misma colocación que la imagen (object-fit: cover en móvil, contain en pantallas anchas)
  const W = innerWidth, H = innerHeight, s = WIDE.matches ? Math.min(W / HIMG.w, H / HIMG.h) : Math.max(W / HIMG.w, H / HIMG.h);
  return { s, ox: (W - HIMG.w * s) / 2, oy: (H - HIMG.h * s) / 2, W, H };
}
function syncHomeDeck() {
  if (!HS.ready) initHome();
  const types = PROG.stage ? [] : deckTypes().slice(0, HROCKS.length);   // cuenta nueva: no se ven hasta descubrirlos en los focos
  for (const k of Object.keys(HS.rigs)) if (!types.includes(HS.rigs[k].type) || types.indexOf(HS.rigs[k].type) !== +k) { HS.scene.remove(HS.rigs[k].rig.root); delete HS.rigs[k]; }
  types.forEach((t, i) => { if (!HS.rigs[i] || HS.rigs[i].tex !== activeSkinTex(t)) { if (HS.rigs[i]) HS.scene.remove(HS.rigs[i].rig.root); const rig = createCharacter(t, activeSkinTex(t)); HS.scene.add(rig.root); HS.rigs[i] = { type: t, tex: activeSkinTex(t), rig, yaw: (RND() - .5) * .5, next: 3 + RND() * 6, cheer: 0 }; } });
}
// el inicio suelta su memoria al entrar en una partida, en la plaza o al abrir un sobre; homeTick la recupera al volver a dibujar
function sueltaInicio() { if (!HS.w) return; HS.w = HS.h = 0; suelta3D(HS.renderer, HS.scene); for (const c of [$('#hFxB'), $('#hFxF')]) c.width = c.height = 2; }
function homeTick(dt) {
  if (!HS.ready) return;
  { const sb = document.querySelector('.sb-root'); if (sb && sb.style.opacity !== '0') { sueltaInicio(); return; } }   // sobre abierto: el inicio no se ve
  if (document.getElementById('reward')) return;   // mientras se abre un sobre / caja, el inicio no dibuja (en el móvil no daba la memoria para todo a la vez)
  HS.t += dt; const T = HS.t, M = homeMap(), { s, ox, oy, W, H } = M, P = (x, y) => [ox + x * s, oy + y * s];
  const dpr = Math.min(devicePixelRatio || 1, 2);
  if (W !== HS.w || H !== HS.h) {
    HS.w = W; HS.h = H; HS.renderer.setSize(W, H, false);
    for (const c of [$('#hFxB'), $('#hFxF')]) { c.width = W * dpr; c.height = H * dpr; }
    Object.assign(HS.camera, { left: 0, right: W, top: 0, bottom: -H }); HS.camera.updateProjectionMatrix();
  }
  // ---- fondo: agua de las cascadas, brillos de cristales y setas, sombras
  const b = HS.bk; b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H);
  b.globalCompositeOperation = 'lighter';
  for (const [x, y, col, r] of HGLOW) { const a = .18 + .14 * Math.sin(T * 1.6 + x * .01 + y * .003), [px, py] = P(x, y), R = r * s;
    const g = b.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); b.fillStyle = g; b.fillRect(px - R, py - R, R * 2, R * 2); }
  HFALLS.forEach((q, fi) => {
    const pt = (u, v) => { const tx = q[0][0] + (q[1][0] - q[0][0]) * u, ty = q[0][1] + (q[1][1] - q[0][1]) * u, bx = q[3][0] + (q[2][0] - q[3][0]) * u, by = q[3][1] + (q[2][1] - q[3][1]) * u; return P(tx + (bx - tx) * v, ty + (by - ty) * v); };
    b.save(); b.beginPath(); q.forEach(([x, y], i) => { const [px, py] = P(x, y); i ? b.lineTo(px, py) : b.moveTo(px, py); }); b.closePath(); b.clip();
    for (const st of HS.streaks[fi]) {
      st.v += dt * st.sp; if (st.v > 1 + st.l) { st.v = -st.l; st.u = RND(); }
      const [x0, y0] = pt(st.u, st.v - st.l), [x1, y1] = pt(st.u, st.v), wpx = st.w * Math.abs(q[1][0] - q[0][0]) * s;
      const g = b.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.7, 'rgba(235,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,.05)');
      b.strokeStyle = g; b.lineWidth = Math.max(1.5, wpx); b.lineCap = 'round'; b.beginPath(); b.moveTo(x0, y0); b.lineTo(x1, y1); b.stroke();
    }
    b.restore();
    // espuma al pie de cada cascada
    const [fx0, fy0] = P(q[3][0], q[3][1]), [fx1] = P(q[2][0], q[2][1]);
    for (let i = 0; i < 7; i++) { const k = (i + .5) / 7, ph = T * 3 + i * 1.7, px = fx0 + (fx1 - fx0) * k, r = s * (14 + 8 * Math.sin(ph));
      const g = b.createRadialGradient(px, fy0, 0, px, fy0, r); g.addColorStop(0, 'rgba(240,255,255,.45)'); g.addColorStop(1, 'rgba(200,255,255,0)'); b.fillStyle = g; b.beginPath(); b.arc(px, fy0 - r * .2, r, 0, 6.283); b.fill(); }
  });
  // ondas en la poza
  b.strokeStyle = 'rgba(220,255,255,.35)'; b.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) { if (!LOBBY.ripple) break; const k = ((T * .35 + i / 4) % 1), [px, py] = P(...LOBBY.ripple); b.globalAlpha = 1 - k; b.beginPath(); b.ellipse(px, py, (20 + 90 * k) * s, (6 + 24 * k) * s, 0, 0, 6.283); b.stroke(); }
  b.globalAlpha = 1; b.globalCompositeOperation = 'source-over';
  // playa: copas de palmera que se mecen y flotadores que suben y bajan con el agua
  for (const p of LOBBY.palms || []) if (p.cv) { const [x, y, w, h] = p.box, [px, py] = P(...p.piv), a = Math.sin(T * 1.3 + p.ph) * p.amp + Math.sin(T * 2.9 + p.ph) * p.amp * .3;
    b.save(); b.translate(px, py); b.rotate(a); b.drawImage(p.cv, (x - p.piv[0]) * s, (y - p.piv[1]) * s, w * s, h * s); b.restore(); }
  for (const f of LOBBY.floats || []) if (f.im && f.im.complete && f.im.naturalWidth) { const dy = Math.sin(T * 1.6 + f.ph) * 5, rot = Math.sin(T * 1.1 + f.ph) * .015, [px, py] = P(f.x + f.im.naturalWidth / 2, f.y + f.im.naturalHeight / 2 + dy);
    b.save(); b.translate(px, py); b.rotate(rot); b.drawImage(f.im, -f.im.naturalWidth / 2 * s, -f.im.naturalHeight / 2 * s, f.im.naturalWidth * s, f.im.naturalHeight * s); b.restore(); }
  // sombras bajo las bestias
  for (const k of Object.keys(HS.rigs)) { const [x, y] = HROCKS[k], [px, py] = P(x, y); b.fillStyle = 'rgba(10,30,10,.35)'; b.beginPath(); b.ellipse(px, py + 4 * s, 62 * s, 16 * s, 0, 0, 6.283); b.fill(); }
  // ---- bestias en sus rocas (3D)
  for (const k of Object.keys(HS.rigs)) {
    const fl = LOBBY.floats && k >= 4 ? LOBBY.floats[k - 4] : null, R = HS.rigs[k], [x, y0] = HROCKS[k], y = y0 + (fl ? Math.sin(T * 1.6 + fl.ph) * 5 : 0), [px, py] = P(x, y), size = 165 * s * (0.92 + y / HIMG.h * .16);
    R.next -= dt; if (R.next <= 0) { R.cheer = 1.4; R.next = 7 + RND() * 9; }
    if (R.cheer > 0) R.cheer -= dt;
    R.rig.root.position.set(px, -py, y * .1); R.rig.root.scale.setScalar(size * (R.type === 'cerbi' ? 1.5 : R.type === 'nimbo' ? 1.35 : 1));   /* Cerbi es un cachorro (mide la mitad): en el lobby se agranda para que no se vea enano */ R.rig.root.rotation.set(.32, R.yaw + Math.sin(T * .4 + +k) * .12, 0);
    R.rig.update(dt, { cheer: R.cheer > 0 });
  }
  HS.renderer.render(HS.scene, HS.camera);
  // ---- delante: luciérnagas y estrellas que se encienden y apagan
  const f = HS.fr; f.setTransform(dpr, 0, 0, dpr, 0, 0); f.clearRect(0, 0, W, H); f.globalCompositeOperation = 'lighter';
  for (const st of HS.stars) { const a = Math.max(0, Math.sin(T * st.s + st.p)) ** 3, [px, py] = P(st.x, st.y); if (a < .02) continue;
    f.fillStyle = LOBBY.glints ? `rgba(235,255,255,${a * .8})` : `rgba(255,255,240,${a})`; f.beginPath(); f.arc(px, py, st.r * Math.max(s, .5), 0, 6.283); f.fill();
    f.strokeStyle = `rgba(255,255,240,${a * .6})`; f.lineWidth = 1; const L = st.r * 4 * a * Math.max(s, .5); f.beginPath(); f.moveTo(px - L, py); f.lineTo(px + L, py); f.moveTo(px, py - L); f.lineTo(px, py + L); f.stroke(); }
  for (const fl of HS.flies) {
    fl.x += Math.sin(T * .7 * fl.s + fl.p) * 18 * dt; fl.y += Math.cos(T * .5 * fl.s + fl.p * 1.3) * 14 * dt - 4 * dt;
    if (fl.y < 150) fl.y = 1330; if (fl.x < -10) fl.x = HIMG.w + 10; if (fl.x > HIMG.w + 10) fl.x = -10;
    const a = .25 + .75 * Math.max(0, Math.sin(T * 1.8 * fl.s + fl.p)) ** 2, [px, py] = P(fl.x, fl.y), r = fl.r * Math.max(s, .55);
    const g = f.createRadialGradient(px, py, 0, px, py, r * 5); g.addColorStop(0, `rgba(255,240,140,${a})`); g.addColorStop(.25, `rgba(255,220,90,${a * .55})`); g.addColorStop(1, 'rgba(255,200,60,0)');
    f.fillStyle = g; f.beginPath(); f.arc(px, py, r * 5, 0, 6.283); f.fill();
  }
  f.globalCompositeOperation = 'source-over';
}
function renderHomeDeck() {
  // (el resumen del mazo ya no se muestra en el inicio)
}

function levelPanel(t) {
  if (!COLLECTION[t]) return `<div class="lvup"><div class="lvrow"><b>Aún no lo tienes</b></div><p class="idesc">Se desbloquea al conseguirlo en un sobre.</p></div>`;
  const c = COLLECTION[t], next = LEVEL_COST[c.level + 1];
  if (!next) return `<div class="lvup"><div class="lvrow"><b>Nivel máximo</b></div>${cardBar(t)}</div>`;
  const okC = c.cards >= next.cards, okM = PROG.coins >= next.coins;
  return `<div class="lvup"><div class="lvrow"><b>Subir a nivel ${c.level + 1}</b><span class="lvcoins${okM ? '' : ' no'}"><img src="assets/moneda.webp" alt="">${next.coins} <small>(tienes ${PROG.coins})</small></span></div>
    ${cardBar(t)}<button class="btn gold" id="lvBtn"${okC && okM ? '' : ' disabled'}>${okC ? (okM ? 'Subir de nivel' : 'Faltan monedas') : `Faltan ${next.cards - c.cards} cartas`}</button></div>`;
}
function levelUp(t) {
  const c = COLLECTION[t], next = LEVEL_COST[c.level + 1];
  if (!next || c.cards < next.cards || PROG.coins < next.coins) return sfx.no();
  c.cards -= next.cards; PROG.coins -= next.coins; c.level++;
  saveProg(); sfx.merge(); openDetail(t); levelUpFx(c.level);
  const m = MASTERY.find(x => x.lv === c.level); if (m) setTimeout(() => showMasteryReward(t, m), 500);   // casi al momento
  const ti = trioOfChar(t), M = TRIO_MASTERY[ti], tm = M && M.lv.find(x => x.lv === c.level);
  if (tm && trioMinLv(ti) === c.level) setTimeout(() => showTrioReward(ti, tm), m ? 1200 : 500);   // este era el que faltaba: premio de trío
}
// efecto de subir de nivel en el visor 3D: aura dorada que sale del suelo, anillos, columna de luz y chispas que suben
function levelUpFx(lv) {
  const box = $('#viewer'); if (!box) return;
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  box.querySelectorAll('.lvfx').forEach(e => e.remove());
  const back = document.createElement('div'); back.className = 'lvfx lvback';
  back.innerHTML = '<i class="lvbeam"></i><i class="lvaura"></i><i class="lvring"></i><i class="lvring r2"></i><i class="lvring r3"></i><i class="lvring r4"></i>';
  box.insertBefore(back, box.firstChild.nextSibling);   // detrás del personaje (el canvas 3D va después)
  const front = document.createElement('div'); front.className = 'lvfx lvfront';
  front.innerHTML = `<canvas></canvas><b class="lvtxt o">¡Nivel ${lv}!</b>`;
  box.appendChild(front);
  const cv = front.querySelector('canvas'), dpr = Math.min(2, devicePixelRatio || 1), W = box.clientWidth, H = box.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr; const x = cv.getContext('2d'); x.scale(dpr, dpr);
  const cx = W / 2, by = H * .83, ps = [];
  const add = n => { for (let i = 0; i < n; i++) { const a = RND() * Math.PI * 2, r = RND() * W * .3; ps.push({ x: cx + Math.cos(a) * r, y: by + Math.sin(a) * r * .25, vy: -(1.2 + RND() * 2.8), vx: (RND() - .5) * .5, s: 1.5 + RND() * 3.5, life: 1, d: .008 + RND() * .012, c: RND() < .7 ? '255,216,74' : '255,255,255', star: RND() < .3 }); } };
  add(70); let t0 = performance.now();
  const star = (px, py, r) => { x.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * .35 : r, a = i * Math.PI / 4; x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } x.fill(); };
  const loop = now => {
    if (!front.isConnected) return;
    const el = now - t0; if (el < 2000) add(3);
    x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
    for (const p of ps) { p.x += p.vx; p.y += p.vy; p.vy *= .995; p.life -= p.d; if (p.life <= 0) continue;
      x.fillStyle = `rgba(${p.c},${p.life})`; x.shadowColor = `rgba(${p.c},1)`; x.shadowBlur = 10;
      if (p.star) star(p.x, p.y, p.s * 2.2); else { x.beginPath(); x.arc(p.x, p.y, p.s, 0, 7); x.fill(); } }
    if (el < 3400) requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  try { sfx.super(); } catch (e) { }
  setTimeout(() => { back.classList.add('out'); front.classList.add('out'); }, 2900);
  setTimeout(() => { back.remove(); front.remove(); }, 3500);
}
// pantalla de recompensa de maestría: fondo beis, objeto(s) en grande y el rango alcanzado
function showTrioReward(i, m) {
  const M = TRIO_MASTERY[i], [n] = TRIOS[i], [k, nm] = m.items[0];
  const art = k === 'foto' ? trioPhoto(M) : k === 'marco' ? trioFrame(M) : k === 'fondo' ? trioLobby(M) : `<div class="ava empty mrbig-medal">${ic('medalla')}</div>`;
  const el = document.createElement('div'); el.id = 'mreward';
  el.innerHTML = `<div class="mrrays"></div><div class="mrin"><div class="mrtop o">¡Maestría de trío!</div><div class="mrrank o">${n}</div>
    <div class="mritems"><div class="mritem"><div class="mrart">${art}</div><div class="mrname o">${k === 'maestria' ? '«' + M.name + '»' : nm}</div></div></div>
    <p class="mrnote">Úsalo desde Mazos → Tríos → Maestría de trío, o en Perfil → Personalizar</p><button class="btn green" id="mrOk">¡Genial!</button></div>`;
  document.body.appendChild(el); sfx.win();
  el.querySelector('#mrOk').onclick = () => { sfx.click(); el.classList.add('out'); setTimeout(() => el.remove(), 350); };
}
function showMasteryReward(t, m) {
  const ch = CHARS[t], rank = masteryRank(m.lv);
  const big = ([k, v, n]) => {
    const art = k === 'foto' ? avatarHtml(t + ':' + v, '') : k === 'marco' ? avatarHtml(t, t + ':' + v) : `<div class="ava empty mrbig-medal">${ic('medalla')}</div>`;
    const label = k === 'maestria' ? (masteryName(t) ? '«' + masteryName(t) + '»' : 'Maestría (por definir)') : n;
    return `<div class="mritem"><div class="mrart">${art}</div><div class="mrname o">${label}</div></div>`;
  };
  const el = document.createElement('div'); el.id = 'mreward';
  el.innerHTML = `<div class="mrrays"></div><div class="mrin"><div class="mrtop o">¡Maestría de ${ch.name}!</div>
    <div class="mrrank o ${rank ? 'r-' + rank.id : ''}">${rank ? 'Rango ' + rank.name : ''}</div>
    <div class="mritems">${m.items.map(big).join('')}</div>
    <p class="mrnote">Úsalo desde la Maestría del personaje o en Perfil → Personalizar</p>
    <button class="btn green" id="mrOk">¡Genial!</button></div>`;
  document.body.appendChild(el); sfx.win();
  el.querySelector('#mrOk').onclick = () => { sfx.click(); el.classList.add('out'); setTimeout(() => el.remove(), 350); };
}
function setAnim(a) {
  if (!VW) return; VW.anim = a; VW.loop = 0;
  const rig = ST.rigs[VW.t].rig; rig.atkT = rig.supT = -1;
  document.querySelectorAll('#anims .btn').forEach(b => b.classList.toggle('on', b.dataset.a === a));
}
function openMastery(t) {
  const el = document.createElement('div'), L = cardLv(t), ch = CHARS[t]; el.className = 'overlay favpick';
  const draw = () => {
    const me = myProfile();
    el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">Maestría · ${ch.name}</h2><p class="cuhint">${L ? 'Nivel actual: ' + L + ' ' + iTip('Sube a ' + ch.name + ' de nivel para desbloquear recompensas.') : 'Aún no tienes a ' + ch.name + '.'}</p>
      <div class="mastlist">${MASTERY.map(m => { const ok = PROG.allPass || L >= m.lv; return `<div class="mastrow${ok ? ' ok' : ''}"><div class="mastlv o">Nv.${m.lv}</div><div class="mastitems">${m.items.map(([k, v, n]) => {
        const prev = k === 'foto' ? avatarHtml(t + ':' + v, '') : k === 'marco' ? avatarHtml(t, t + ':' + v) : `<div class="ava empty">${ic('medalla')}</div>`;
        const id = k === 'foto' ? t + ':' + v : k === 'marco' ? t + ':' + v : t, used = k === 'foto' ? me.avatar === id : k === 'marco' ? me.frame === id && frameFits(id, me.avatar) : me.mastery === id;
        const btn = !ok ? '<small>Bloqueado</small>' : k === 'maestria' && !masteryName(t) ? '<small>Próximamente</small>' : used ? '<small class="inuse">✓ En uso</small>' : `<button class="btn green mastuse" data-k="${k}" data-id="${id}">Usar</button>`;
        return `<div class="mastitem"><div class="mastprev${ok ? '' : ' locked'}">${prev}</div><div class="mastname"><b>${k === 'maestria' ? (masteryName(t) ? '«' + masteryName(t) + '»' : 'Maestría (por definir)') : n}</b>${btn}</div></div>`; }).join('')}</div></div>`; }).join('')}</div></div>`;
    el.querySelector('.mdx').onclick = () => { sfx.click(); el.remove(); };
    el.querySelectorAll('.mastuse').forEach(b => b.onclick = () => { sfx.merge(); if (b.dataset.k === 'foto') PROG.avatar = b.dataset.id; else if (b.dataset.k === 'maestria') PROG.mastery = b.dataset.id; else { PROG.frame = b.dataset.id; if (!sameChar(myProfile().avatar, b.dataset.id)) PROG.avatar = b.dataset.id.split(':')[0]; }   // el marco va con la foto de su personaje
      saveProg(); renderHomeAvatar(); draw(); });
  };
  draw(); document.body.appendChild(el); el.onclick = e => { if (e.target === el) el.remove(); };
}
function diaPanel(t) {   // debajo de «Maestría»: misión de diamante con su barra
  const D = DIA[t]; if (!D) return '';
  const own = owns(t), g = diaGoal(t), n = diaNow(t), ok = diaOk(t), on = myProfile().mastery === 'dia:' + t, f = x => x.toLocaleString('es');
  return `<div class="diabox${ok ? ' ok' : ''}${own ? '' : ' no'}"><div class="diah o">Maestría de diamante ${iTip('Solo cuenta en Clasificatoria y en el torneo diario, y cuando ya tienes el personaje.')}${ok ? (on ? '<small>✓ En uso</small>' : '<button class="btn green" id="diaUse">Usar</button>') : own ? '' : `<small>${ic('candado')}</small>`}</div>
    <b class="dian o">«${D[0]}»</b><p>${D[1]}</p>${t === 'fix' ? '<div class="diabar3">' + [['azul', 'Azul'], ['rojo', 'Rojo'], ['morado', 'Morado']].map(([k, nm]) => { const v = ok ? DIA_FIX : Math.min(DIA_FIX, ((PROG.dia || {}).fix || {})[k] || 0); return `<div class="diabar ${k}"><i style="width:${100 * v / DIA_FIX}%"></i><b class="o">${f(v)} / ${f(DIA_FIX)}</b></div><small>${nm}</small>`; }).join('') + '</div>' : `<div class="diabar"><i style="width:${Math.min(100, 100 * n / g)}%"></i><b class="o">${f(n)} / ${f(g)}</b></div>`}</div>`;
}
function openDetail(t, fromDecks = false) {
  const ch = CHARS[t], lvl = (COLLECTION[t] || { level: 1 }).level, m = cardMult(lvl);
  { const bg = TRIO_BG[ch.trio], col = bg && BG_COL[bg]; $('#detail').style.setProperty('--dcol', col || 'transparent'); $('#detail').classList.toggle('hasbg', !!bg); $('#viewer').classList.toggle('hasbg', !!bg); placeBg(bg); }
  const ub = $('#dUse'), inDeck = PROG.decks[editDeck].includes(t);
  ub.classList.toggle('hide', !fromDecks || !owns(t)); ub.disabled = false; ub.classList.toggle('red', inDeck); ub.classList.toggle('green', !inDeck); ub.textContent = inDeck ? 'Quitar' : 'Usar';
  ub.onclick = () => {
    sfx.click();
    if (inDeck) { const dk = PROG.decks[editDeck]; dk.splice(dk.indexOf(t), 1); saveProg(); swapT = null; renderDecks(); show('decks'); $('#decks').scrollTop = decksScroll || 0; return; }   // solo si está en el mazo: sale del mazo
    swapT = t; renderDecks(); show('decks'); $('#decks').scrollTop = 0;
  };
  $('#dName').textContent = ch.name; $('#dLevel').textContent = COLLECTION[t] ? 'Nivel ' + lvl : 'Bloqueado';
  const anims = [['idle', 'Reposo'], ['walk', 'Andar'], ['attack', 'Atacar']]; if (ch.abil === 'super') anims.push(['super', 'Truco']);
  $('#anims').innerHTML = anims.map(([a, n]) => `<button class="btn blue" data-a="${a}">${n}</button>`).join('');
  $('#dInfo').innerHTML = `<button class="btn gold mastbtn" id="mastBtn">Maestría <small>${COLLECTION[t] ? MASTERY.filter(m => cardLv(t) >= m.lv).length + '/' + MASTERY.length : ic('candado')}</small></button>` + diaPanel(t) + levelPanel(t) + `
    <div class="itags"><span style="background:${ch.color};color:#fff">${ch.role}</span><span>${ch.cost} de elíxir</span></div>` + `<div id="fichaBox"></div>`;
  { // Fix (según ★) y Umbra (según modo): selector para ver las estadísticas de cada versión
    const MODES = t === 'fix' ? [['★1 Azul', 1], ['★2 Rojo', 2], ['★3 Morado', 3]] : t === 'umbra' ? [['Cuerpo a cuerpo', 0], ['Francotiradora', 1]] : null;
    const FIXB = ['Cohete azul: 30 de daño y quema al rival 2,5 s.', 'Cohete rojo: pega muy fuerte al rival más lejano.', 'Fuego morado: rebota en hasta 3 rivales.'];
    const draw = k => {
      let o = { lvl: 1, hp: Math.round(ch.hp * m), atk: atkAt(t, 1, m), as: +(ch.as * PACE).toFixed(2), range: rangeOf(t, 1), cl: lvl, live: false };
      if (t === 'fix') o = { ...o, lvl: k, hp: Math.round(ch.hp * LVL_MULT[k] * m), atk: atkAt(t, k, m), as: +([1, 1, 1.2][k - 1] * PACE).toFixed(2), range: rangeOf(t, k), bt: FIXB[k - 1], br: ['3 casillas', '5 casillas', '3 casillas'][k - 1] };
      if (t === 'umbra') o = k ? { ...o, hp: Math.round(ch.hp * m * 570 / 800), atk: Math.round(atkAt(t, 1, m) * 70 / 80), as: +(1.4 * PACE).toFixed(2), range: 4, br: '4 casillas', bt: 'Dispara una bala de sombra a un rival hasta a 4 casillas.' } : { ...o, br: 'Pegado', bt: 'Da un zarpazo al rival que tiene pegado.' };
      $('#fichaBox').innerHTML = (MODES ? `<div class="fmodes">${MODES.map(([n, v]) => `<button class="${v === k ? 'on' : ''}" data-k="${v}">${n}</button>`).join('')}</div>` : '') + fichaHtml(t, o);
      document.querySelectorAll('#fichaBox .fmodes button').forEach(b => b.onclick = () => { sfx.click(); draw(+b.dataset.k); });
    };
    draw(MODES ? MODES[0][1] : 0);
  }
  VW = { t, yaw: 0, pitch: 8, auto: false, vel: 0, goal: null, dragging: false, anim: 'idle', loop: 0, skin: PROG.skinOn[t] && ownsSkin(t, PROG.skinOn[t]) ? PROG.skinOn[t] : null };
  renderSkinBar();
  show('detail'); setAnim('idle'); $('#detail').scrollTop = 0;
  const lb = $('#lvBtn'); if (lb) lb.onclick = () => levelUp(t);
  $('#mastBtn').onclick = () => { sfx.click(); openMastery(t); };
  { const b = $('#diaUse'); if (b) b.onclick = () => { sfx.merge(); PROG.mastery = 'dia:' + t; saveProg(); syncProfile(); openDetail(t, fromDecks); }; }
  document.querySelectorAll('#anims .btn').forEach(b => b.onclick = () => { sfx.click(); setAnim(b.dataset.a); });
}
/* ---------- Skins en la ficha: flechas a los lados del personaje ---------- */
function skinList(t) { return [null, ...(SKINS[t] || []).filter(skinTry).map(k => k.id)]; }
function renderSkinBar() {
  if (!VW) return;
  const t = VW.t, list = skinList(t), k = skinOf(t, VW.skin), owned = ownsSkin(t, VW.skin) && !!COLLECTION[t], inUse = (PROG.skinOn[t] || null) === (VW.skin || null);
  $('#skPrev').disabled = $('#skNext').disabled = list.length < 2;
  $('#skLock').classList.toggle('hide', ownsSkin(t, VW.skin));
  if (ST.renderer) ST.renderer.domElement.style.filter = ownsSkin(t, VW.skin) ? '' : 'grayscale(1) brightness(.85)';
  $('#skBar').innerHTML = `<div class="skinfo"><b>${k ? k.name : 'Original'}</b><small>${list.indexOf(VW.skin || null) + 1}/${list.length}</small></div>` +
    (!ownsSkin(t, VW.skin) ? '<button class="btn gray" disabled>Bloqueada</button>' : inUse ? '<button class="btn gold" disabled>✓ En uso</button>' : `<button class="btn green" id="skUse"${owned ? '' : ' disabled'}>Usar</button>`);
  const b = $('#skUse'); if (b) b.onclick = () => { sfx.merge(); if (VW.skin) PROG.skinOn[t] = VW.skin; else delete PROG.skinOn[t]; saveProg(); renderSkinBar(); };
}
function stepSkin(d) {
  if (!VW) return; const list = skinList(VW.t); if (list.length < 2) return;
  sfx.click(); VW.skin = list[(list.indexOf(VW.skin || null) + d + list.length) % list.length];
  const r = ST.rigs[VW.t]; if (r) { ST.scene.remove(r.pv); delete ST.rigs[VW.t]; }
  stageMount('detail'); setAnim(VW.anim || 'idle'); renderSkinBar();
}
for (const [id, d] of [['#skPrev', -1], ['#skNext', 1]]) { const b = $(id); b.addEventListener('pointerdown', e => e.stopPropagation()); b.onclick = e => { e.stopPropagation(); stepSkin(d); }; }
function viewerTick() {
  if (!VW) return;
  if (ST.mode === 'profile' && ST.rigs[VW.t] && ST.rigs[VW.t].pv.visible) { const im = document.querySelector('#pf3d .pfimg'); if (im) im.remove(); }   // la foto fija sirve de relleno hasta que el 3D está listo
  if (VW.goal) { VW.yaw += angDiff(VW.goal.yaw, VW.yaw) * .12; VW.pitch += (VW.goal.pitch - VW.pitch) * .12; if (Math.abs(angDiff(VW.goal.yaw, VW.yaw)) < .3 && Math.abs(VW.goal.pitch - VW.pitch) < .3) VW.goal = null; }
  else if (!VW.dragging) { VW.yaw += VW.auto ? -0.3 : VW.vel; VW.vel *= 0.94; }
}
(function viewerInput() {
  const box = $('#viewer'); let d = null;
  { // perfil: arrastra el favorito para girarlo; al soltar se queda como lo dejas (sin inercia)
    const pf = $('#pfFav'); let pd = null;
    pf.addEventListener('pointerdown', e => { if (!VW || !e.target.closest('#pf3d')) return; pd = { x: e.clientX, y: e.clientY }; VW.dragging = true; VW.vel = 0; VW.goal = null; pf.setPointerCapture(e.pointerId); });
    pf.addEventListener('pointermove', e => { if (!pd || !VW) return; VW.yaw += (e.clientX - pd.x) * 0.6; pd = { x: e.clientX, y: e.clientY }; });
    const pup = () => { pd = null; if (VW) { VW.dragging = false; VW.vel = 0; } };
    pf.addEventListener('pointerup', pup); pf.addEventListener('pointercancel', pup);
    let cd = null;   // lo mismo en Personalizar → Favorito
    document.addEventListener('pointerdown', e => { if (VW && e.target.closest && e.target.closest('#cu3d')) { cd = e.clientX; VW.dragging = true; VW.vel = 0; VW.goal = null; } });
    document.addEventListener('pointermove', e => { if (cd == null || !VW) return; VW.yaw += (e.clientX - cd) * 0.6; cd = e.clientX; });
    const cup = () => { if (cd == null) return; cd = null; if (VW) { VW.dragging = false; VW.vel = 0; } };
    document.addEventListener('pointerup', cup); document.addEventListener('pointercancel', cup);
  }
  box.addEventListener('pointerdown', e => { if (!VW) return; d = { x: e.clientX, y: e.clientY }; Object.assign(VW, { auto: false, goal: null, dragging: true, vel: 0 }); box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove', e => {
    if (!d || !VW) return;
    const dx = (e.clientX - d.x) * 0.6; VW.yaw += dx; VW.vel = dx;
    // solo gira a su alrededor: arrastrar arriba/abajo ya no inclina la cámara
    d = { x: e.clientX, y: e.clientY };
  });
  const up = () => { d = null; if (VW) { VW.dragging = false; VW.vel = 0; } };   // al soltar se queda quieto, sin inercia
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
})();

/* =========================================================
   TIENDA E INTERFAZ DE BATALLA
   ========================================================= */
const cards = [...document.querySelectorAll('.card')];
const bestUpgrade = (tm, type) => team(tm).filter(u => u.type === type && u.level < 3).sort((a, b) => b.level - a.level)[0];
// subir de ★2 a ★3 cuesta 1 de elíxir más
const priceFor = (type, target) => CHARS[type].cost + (target && target.level === 2 ? 1 : 0);
// El jugador solo recibe en la tienda las bestias de su mazo seleccionado; la máquina puede usar todas.
// cada jugador solo puede tener un personaje de cada tipo: la tienda no ofrece los que ya tiene al máximo (★3)
const drawShop = (tm = 'p') => { if (G.story && G.story.noShop && tm === 'p') return [null, null, null]; if (G.tut === 'guided' && tm === 'p') return tutShop(); const base = tm === 'p' ? deckTypes() : G.story && G.story.bot ? G.story.bot : G.tor && G.torD ? G.torD.deck : G.draft && G.draftBot ? G.draftBot : TYPES, maxed = t => !(G.boss && tm === 'p') && !(G.story && G.story.solo && tm === 'p') && !(G.story && G.story.botDup && tm === 'e') && team(tm).some(u => u.type === t && u.level >= 3); const pool = base.filter(t => !maxed(t)); return [0, 1, 2].map(() => pool.length ? pick(pool) : null); };
function renderShop(fresh = false) {
  cards.forEach((el, i) => {
    const t = G.shop[i];
    if (!t) { el.className = 'card empty'; el.innerHTML = PUZ() ? (i < PUZ().n ? 'Colocado' : '') : 'Comprado'; el.style.visibility = PUZ() && i >= PUZ().n ? 'hidden' : ''; return; }
    if (PUZ() && team('p').length >= PUZ().n) { el.className = 'card pzest'; el.style.visibility = ''; el.innerHTML = '<b>⭐</b><div class="band"><div class="nm">Estrella</div></div>'; return; } el.style.visibility = '';
    const d = CHARS[t], ex = PUZ() ? null : bestUpgrade('p', t), so = G.story && G.story.solo ? team('p').find(u => u.type === t && !u.summon) : null;
    const price = so && so.level >= 3 ? d.cost + Math.floor((so.xs || 0) / 3) : priceFor(t, ex);
    el.className = 'card' + (G.elixir.p < price && !PUZ() ? ' poor' : '') + (fresh ? ' fresh' : '');
    el.style.setProperty('--fam', d.color); el.style.setProperty('--trio', trioC(t));
    const k = activeSkin(t); if (k) el.className += ' skinned';
    el.innerHTML = `<img src="${skinImg(t, 'front', k)}" alt=""><div class="cost">${price}</div>${so ? `<div class="up">★×${soloStars(so) + 1}</div>` : ex ? `<div class="up">★${ex.level + 1}</div>` : ''}<div class="band"><div class="nm">${d.name}</div></div>`;
  });
}
function renderHud() {
  $('#elixirNum').textContent = G.elixir.p;
  $('#roundLbl').textContent = G.boss && G.story ? 'Jefe' : G.boss ? 'Jefe del día' : G.story && G.story.guerra ? 'Guerra de clanes' : PUZ() ? `Puzle ${Math.min(G.score.p + 1, G.story.puz.length)}/${G.story.puz.length}` : 'Ronda ' + Math.max(1, G.round) + (G.rule && RULES[G.rule] ? ' · ' + RULES[G.rule][0] : ''); $('#battleHud').classList.toggle('bossm', !!G.boss); document.body.classList.toggle('puzz', !!PUZ());
  document.querySelectorAll('#pipsP i').forEach((p, i) => p.classList.toggle('on', i < G.score.p));
  document.querySelectorAll('#pipsE i').forEach((p, i) => p.classList.toggle('on', i < G.score.e));
  const plan = G.state === 'plan', rr = $('#reroll');
  rr.disabled = !plan || (!G.freeRoll && !G.boss && !(G.story && G.story.foes) && G.elixir.p < 1);
  rr.innerHTML = `↻<small>${G.freeRoll || G.boss || G.story && G.story.foes ? 'Gratis' : '1 elíxir'}</small>`;
  const rd = $('#ready');
  const wt = G.state === 'waiting' && NET.on;
  rd.disabled = wt ? false : (!plan || (G.round === 1 && !team('p').length));
  rd.classList.toggle('wait', !plan && !wt); rd.classList.toggle('cancel', wt); rd.classList.toggle('gone', !plan && !wt);
  const pk = $('#peek'); pk.disabled = !plan || !G.lastE || !G.lastE.length; if (pk.disabled) G.peek = false; pk.classList.toggle('on', !!G.peek);   // ya le has dado: el botón pone «Esperando»
  renderShop();
}
const hint = t => { $('#hint').textContent = t; };
function bumpElixir(ok = true) { const e = $('#elixir'); e.className = ''; void e.offsetWidth; e.className = ok ? 'bump' : 'no'; }

function autoTile(tm, type) {
  const front = FRONT_ROLES.includes(CHARS[type].role), rg = Math.max(1, rangeOf(type, 1));
  const best = tm === 'p' ? Math.max(0, 4 - rg) : Math.min(7, 3 + rg);   // desde aquí su básico llega a la primera fila del rival
  const reach = tm === 'p' ? [0, 1, 2, 3].filter(r => r >= best) : [7, 6, 5, 4].filter(r => r <= best);   // de más atrás a más adelante
  const rows = tm === 'p' ? (front ? [3, 2, 1, 0] : [...reach, ...[3, 2, 1, 0].filter(r => !reach.includes(r))]) : (front ? [4, 5, 6, 7] : [...reach, ...[4, 5, 6, 7].filter(r => !reach.includes(r))]);
  for (const r of rows) for (const c of (tm === 'p' ? [2, 1, 3, 0, 4] : shuffle([0, 1, 2, 3, 4]))) if (!unitAtHome(c, r)) return { c, r };
  return null;
}
function upgrade(u) {
  u.level++; stats(u); u.pop = 0.0001;
  burstAt(u.hc + .5, u.hr + .5, .6, '#ffd84a', 18, { spd: 1.4, up: 2.6, size: .07, glow: true });
  floatText(u, soloStars(u) ? '★×' + soloStars(u) : '★'.repeat(u.level), 'big');
}
function buy(i, tile = null) {
  if (G.state !== 'plan') return false;
  const type = G.shop[i]; if (!type) return false;
  const d = CHARS[type], n = team('p').length;
  const fail = m => { sfx.no(); hint(m); return false; };
  if (PUZ()) {
    const en = tile && unitAtHome(tile.c, tile.r), todos = n >= PUZ().n;
    if (todos || en && en.team === 'p' && en.level < 3 && puzEst() > 0) {   // estrella: tocarla la da al que más tenga; soltarla encima de uno, a ese
      const u = tile ? (en && en.team === 'p' && en.level < 3 ? en : null) : bestUpgrade('p', type); if (!u || puzEst() <= 0) return fail(tile ? 'Suelta la estrella encima de uno de los tuyos' : 'Ya están al máximo');
      upgrade(u); sfx.merge(); G.shop = puzShop(); hint(puzEst() > 0 ? `Te ${puzEst() === 1 ? 'queda 1 estrella' : 'quedan ' + puzEst() + ' estrellas'}. Tócala o suéltala encima de uno` : 'Estrellas repartidas. Para cambiarlas, quita al personaje y vuelve a ponerlo'); renderHud(); return true;
    }
    if (tile && !isZone('p', tile.r)) return fail('Solo puedes colocar en tu mitad (abajo)'); if (tile && unitAtHome(tile.c, tile.r)) return fail('Casilla ocupada');
    const t = tile || autoTile('p', type); if (!t) return false; puzMine(PUZ(), t.c, t.r); G.shop[i] = null; if (n + 1 >= PUZ().n) G.shop = puzShop(); sfx.place(); hint(n + 1 >= PUZ().n && puzEst() > 0 ? `¡Reparte tus estrellas! Tienes ${puzEst()}: tócala o suéltala encima de uno` : 'Arrastra tus criaturas para moverlas · tócalas para ver su ficha'); renderHud(); return true;
  }
  let own = team('p').find(u => u.type === type && !u.summon);   // no se puede tener dos iguales: si ya lo tienes, se mejora
  if (G.boss) {   // modo jefe: puedes repetir. Soltarla en una casilla vacía pone otro; tocarla o soltarla encima de uno igual lo mejora
    const at = tile && unitAtHome(tile.c, tile.r);
    own = tile ? (at && at.type === type && at.level < 3 ? at : null) : bestUpgrade('p', type) || null;
    if (tile && at && !own) return fail('Casilla ocupada');
  }
  const solo = G.story && G.story.solo && own && own.level >= 3;   // modo historia con un solo personaje: puedes seguir subiendo estrellas (+20 % de vida y daño por estrella extra; cada 3 cuesta 1 más)
  const price = solo ? d.cost + Math.floor((own.xs || 0) / 3) : priceFor(type, own || null), maxU = G.boss ? BOSS_MAX_UNITS : MAX_UNITS;
  if (own && own.level >= 3 && !solo) return fail(`${d.name} ya está al nivel máximo`);
  if (G.elixir.p < price) { bumpElixir(false); return fail('No tienes suficiente elíxir'); }
  if (solo) { own.xs = (own.xs || 0) + 1; stats(own); own.hp = own.maxHp; own.pop = 0.0001; sfx.merge(); burstAt(own.hc + .5, own.hr + .5, .6, '#ffd84a', 18, { spd: 1.4, up: 2.6, size: .07, glow: true }); floatText(own, '★×' + (3 + own.xs), 'big'); }
  else if (own) { upgrade(own); sfx.merge(); }
  else if (tile) {
    if (!isZone('p', tile.r)) return fail('Solo puedes colocar en tu mitad (abajo)');
    if (unitAtHome(tile.c, tile.r)) return fail('Casilla ocupada');
    if (n >= maxU) return fail('Tablero lleno: mejora o vende criaturas'); createUnit(type, 'p', tile.c, tile.r); sfx.place();
  } else { const t = n < maxU && autoTile('p', type); if (!t) return fail('Tablero lleno: mejora o vende criaturas'); createUnit(type, 'p', t.c, t.r); sfx.place(); }
  G.elixir.p -= price; G.shop[i] = null; bumpElixir();
  hint('Arrastra tus criaturas para moverlas · tócalas para ver su ficha');
  renderHud(); return true;
}
function reroll() {
  if (G.state !== 'plan') return;
  if (G.boss || G.story && G.story.foes) { /* jefe del día y guerra de clanes: reroll siempre gratis */ } else if (!G.freeRoll) { if (G.elixir.p < 1) return; G.elixir.p -= 1; } else G.freeRoll = 0;
  G.shop = drawShop(); sfx.click(); renderHud(); renderShop(true);
}
const sellValue = u => Math.max(1, u.def.cost * u.level - 1);
// zona de venta: la tienda de abajo
const overShop = y => { const r = $('#panel').getBoundingClientRect(); return y > r.top - 6; };
function showSell(u) {
  const el = $('#sellDrop');
  if (!u) { el.classList.remove('on'); return; }
  el.querySelector('b').textContent = PUZ() ? '' : '+' + sellValue(u); el.querySelector(':scope > span').textContent = PUZ() ? 'Suelta para quitar' : 'Suelta para vender'; el.classList.add('on');
}
function sell(u) {
  if (PUZ()) { removeUnit(u); G.shop = puzShop(); sfx.click(); closeInfo(); return renderHud(); }
  G.elixir.p = Math.min(G.boss ? bossE() : G.story && G.story.cap || ELIXIR_CAP, G.elixir.p + sellValue(u));
  burstAt(u.gx, u.gy, .3, '#c04dff', 14, { spd: 1.5, up: 2, glow: true });
  removeUnit(u); sfx.click(); bumpElixir(); closeInfo(); renderHud();
}
/* ---------- FICHA visual (partida y bestiario): vida, básico, súper, habilidad y tabla de ★ ---------- */
const atkAt = (t, L, cm) => { const d = CHARS[t]; if (t === 'istian') return Math.round([76, 44, 44][L - 1] * cm); if (t === 'orion') return Math.round([5, 5.5, 6][L - 1] * cm * 10) / 10; return Math.round(d.atk * LVL_MULT[L] * cm); };
const fmtN = v => String(typeof v === 'number' ? +v.toFixed(1) : v).replace(/(\d)\.(\d)/g, '$1,$2');
// leyenda del alcance: se abre justo debajo del «?» pulsado; otro «?» la mueve allí y el mismo «?» la cierra
window.__fleg = btn => {
  const area = btn.closest('.farea'), wrap = btn.closest('.fwrap'), cur = wrap.querySelector('.flegend'), here = cur && cur.previousElementSibling === area;
  if (cur) cur.remove(); wrap.querySelectorAll('.flegbtn.on').forEach(b => b.classList.remove('on'));
  if (!here) { area.insertAdjacentHTML('afterend', FLEGEND); btn.classList.add('on'); }
};
function fichaHtml(t, o) {   // o: { lvl (★), hp, atk, as, range, cl (nivel de carta), live (en partida), br/bt/ba (sustituyen el alcance, texto y dibujo del básico) }
  const d = CHARS[t], f = FICHA[t] || {}, L = o.lvl, A = o.atk, chip = (ic, v, lb) => `<div class="fchip"><i>${ic}</i><b>${fmtN(v)}</b><small>${lb}</small></div>`;
  const rng = o.br || f.br || (o.range === 1 ? 'Pegado' : o.range + ' casillas');
  const bd = f.bd ? f.bd(A, L) : A, cd = (f.sc || [])[L - 1] ?? d.charge;
  const area = (pat, txt) => `<div class="farea">${areaSvg(pat, L)}<div><small>${FICON.alcance}Alcance</small><b>${txt}</b></div><button class="flegbtn" type="button" onclick="window.__fleg(this)">?</button></div>`;
  let h = `<div class="fwrap"><div class="fhp"><i>${FICON.vida}</i><b class="o">${o.hp}</b><small>Vida</small></div>
    <div class="fbox fbasic"><h4>${FICON.basico}Básico${d.atkName ? ' · ' + d.atkName : ''}</h4><p>${o.bt || f.b || d.atkDesc || ''}</p><div class="fchips">${chip(FICON.dano, bd, 'Daño')}${chip(FICON.recarga, o.as + ' s', 'Recarga')}</div>${area(o.ba || f.ba || (o.range >= 9 ? 'all' : null) || ((rr) => { const n = rr, N = 2 * n + 1, g = Array.from({ length: N }, () => Array(N).fill('.')); for (let i2 = 1; i2 <= n; i2++) { g[n - i2][n] = g[n + i2][n] = g[n][n - i2] = g[n][n + i2] = 'x'; } g[n][n] = 'o'; return g.map(x => x.join('')); })(Math.min(4, o.range || 1)), rng)}</div>`;
  if (f.s) h += `<div class="fbox fsuper"><h4>${FICON.super}Súper${d.abilName ? ' · ' + d.abilName : ''}</h4><p>${(() => { const n = (d.abilName || '').toLowerCase(), x = f.s; const k = x.indexOf(': '); return k > 0 && x.slice(0, k).toLowerCase() === n ? x[k + 2].toUpperCase() + x.slice(k + 3) : x; })()}</p><div class="fchips">${chip(FICON.dano, f.sd ? f.sd(A, L) : '—', 'Daño')}${chip(FICON.carga, cd + ' golpes', 'Carga')}</div>${f.sa || f.sr ? area(f.sa, f.sr || '—') : ''}</div>`;
  if (f.h) h += `<div class="fbox fabil"><h4>${FICON.habil}Habilidad · ${f.h[0]}</h4><p>${f.h[1]}</p></div>`;
  if (f.st) h += `<div class="fbox fstars"><h4>${FICON.estrella}Estrellas en partida</h4>${f.st.map((x, i) => `<div class="fst${!o.live || i < L ? ' on' : ''}"><b>${'★'.repeat(i + 1)}</b><span>${x}</span></div>`).join('')}</div>`;
  return h + '</div>';
}
// ficha en partida: primero solo lo que hace con cada estrella; el botón «i» abre la ficha completa (alcance, daño…)
function openInfo(type, u = null, lvOver = 0, full = false) {
  if (TUT.on && TUT.s && !TUT.s.free && !TUT.s.info) return;   // tutorial: solo cuando el paso lo pide
  if (u && !CHARS[type]) return rivalInfo(u);
  const d = CHARS[type], lvl = u ? u.level : lvOver || 1, m = LVL_MULT[lvl];
  const cl = Math.round(u ? (u.cardLv ?? (u.team === 'p' ? (COLLECTION[u.type] || {}).level : G.aiCardLv) ?? 1) : (COLLECTION[type] || {}).level || 0);   // nivel de carta (1-10): así se ve lo fuerte que es el rival
  const oAtk = u ? u.atk : atkAt(type, lvl, cardMult(cl || 1)), oAs = u ? +(u.baseAs ?? u.as).toFixed(2) : +(d.as * PACE).toFixed(2);
  const ik = u ? unitSkin(u) : activeSkin(type);
  const fst = (FICHA[type] || {}).st || d.lv || [];
  let html = `<div class="ihead${full ? '' : ' short'}">${full ? '' : '<button class="iinfo o" id="iMore" aria-label="Más información">i</button>'}${cl ? `<div class="icardlv"><small>Nivel</small><b class="o">${cl}</b></div>` : ''}<span class="iimg${ik ? ' skinned' : ''}"><img src="${skinImg(type, 'front', ik)}" alt=""></span><div>
    <div class="iname">${d.name}</div>
    <div class="itags"><span style="background:${d.color};color:#fff">${d.role}</span><span>${d.cost} elíxir</span></div>
    <div class="istars">${soloStars(u) ? '★×' + soloStars(u) : '★'.repeat(lvl) + '☆'.repeat(3 - lvl)}</div></div></div>`
    + (full ? fichaHtml(type, { lvl, hp: u ? u.maxHp : Math.round(d.hp * LVL_MULT[lvl] * cardMult(cl || 1)), atk: oAtk, as: oAs, range: u ? u.range : rangeOf(type, lvl), cl, live: true })
      : `<div class="fwrap"><div class="fbox fstars"><h4>${FICON.estrella}Estrellas en partida</h4>${fst.map((x, i) => `<div class="fst${i < lvl ? ' on' : ''}"><b>${'★'.repeat(i + 1)}</b><span>${x}</span></div>`).join('')}</div></div>`) + `<div class="ibtns">`;
  if (u && type === 'umbra' && u.team === 'p' && G.state === 'plan' && !u.opp) html = html.replace('<div class="ibtns">', `<div class="umode"><button class="${u.um ? '' : 'on'}" data-m="0"><span>Cuerpo a cuerpo</span></button><button class="${u.um ? 'on' : ''}" data-m="1">${SCOPE_SVG}<span>Francotiradora</span></button></div><div class="ibtns">`);
  if (u && u.team === 'p' && G.state === 'plan') html += `<button class="btn red" id="iSell">${PUZ() ? 'Quitar' : 'Vender +' + sellValue(u)}</button>`;
  html += '<button class="btn gray" id="iClose">Cerrar</button></div>';
  $('#sheet').innerHTML = html; $('#info').classList.remove('hide');
  $('#iClose').onclick = closeInfo; if ($('#iSell')) $('#iSell').onclick = () => sell(u);
  if ($('#iMore')) $('#iMore').onclick = () => { sfx.click && sfx.click(); openInfo(type, u, lvOver, true); $('#sheet').scrollTop = 0; };
  document.querySelectorAll('#sheet .umode button').forEach(b => b.onclick = () => { if (G.state !== 'plan') return; u.um = +b.dataset.m; stats(u); sfx.click && sfx.click(); openInfo(type, u, lvOver, full); });
}
const SCOPE_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M12 1v6M12 17v6M1 12h6M17 12h6"/></svg>';
function shopInfo(i) { const t = G.shop[i], ex = PUZ() ? null : bestUpgrade('p', t); openInfo(t, null, ex ? Math.min(3, ex.level + 1) : 1); }
function closeInfo() { $('#info').classList.add('hide'); }
$('#info').addEventListener('pointerdown', e => { if (e.target.id === 'info') closeInfo(); });

/* ---------- arrastrar y soltar ---------- */
function tileAt(x, y) {
  const [gx, gy] = screenToGrid(x, y), c = Math.floor(gx), r = Math.floor(gy);
  return c >= 0 && c < COLS && r >= 0 && r < ROWS ? { c, r } : null;
}
function unitAtScreen(x, y) {
  const hit = units.filter(u => u.alive && u.dying <= 0 && !u.hidPlan && x > u.sx - u.dw / 2 && x < u.sx + u.dw / 2 && y > u.top && y < u.sy + 10).sort((a, b) => b.sy - a.sy)[0];
  if (hit) return hit;
  const t = tileAt(x, y), h = t ? unitAtHome(t.c, t.r) : null; return h && !h.hidPlan ? h : null;
}
let drag = null, hl = null;
const cardValid = type => (c, r) => { if (!isZone('p', r)) return false; if (!PUZ() && team('p').some(u => u.type === type)) return true; const u = unitAtHome(c, r); return PUZ() && team('p').length >= PUZ().n ? !!u && u.level < 3 : !u; };
cards.forEach((el, i) => el.addEventListener('pointerdown', e => {
  if (!G.shop[i]) return;
  if (G.state !== 'plan' || e.target.closest('.band') && !(TUT.on && TUT.s && !TUT.s.free && !TUT.s.info)) { shopInfo(i); return; }   // la franja de color con el nombre (o ya le diste a luchar): ficha
  drag = { kind: 'card', i, sx: e.clientX, sy: e.clientY, moved: false };
}));
canvas.addEventListener('pointerdown', e => {
  if (G.screen !== 'battle') return;
  const u = unitAtScreen(e.clientX, e.clientY); if (!u) return;
  if (TUT.on && TUT.s && !TUT.s.free && u !== tutUnit()) return;   // tutorial: solo el personaje señalado
  if (G.state === 'plan' && (u.team === 'p' || G.sandbox)) drag = { kind: 'unit', u, sx: e.clientX, sy: e.clientY, moved: false };
  else if (!u.summon) openInfo(u.type, u);
});
addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8) {
    drag.moved = true;
    if (drag.kind === 'card') { const g = $('#ghost'); g.src = PUZ() && team('p').length >= PUZ().n ? 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text x="50" y="70" font-size="58" text-anchor="middle">⭐</text></svg>' : skinImg(G.shop[drag.i], 'front', activeSkin(G.shop[drag.i])); g.style.display = 'block'; }
    else drag.u.dragging = true;
  }
  if (!drag.moved) return;
  if (drag.kind === 'card') {
    $('#ghost').style.transform = `translate(${e.clientX - 45}px,${e.clientY - 80}px)`;
    const ty = G.shop[drag.i], ex = PUZ() ? null : team('p').find(u => u.type === ty && !u.summon);
    hl = { fn: cardValid(ty), t: tileAt(e.clientX, e.clientY + 10), rt: ty, rl: ex ? Math.min(3, ex.level + 1) : 1, ro: ex ? { c: ex.hc, r: ex.hr } : null };   // si mejora a uno del tablero, su alcance desde donde está
  } else {
    const sel = !G.sandbox && overShop(e.clientY); showSell(sel ? drag.u : null);
    if (sel) { hl = null; return; }
    drag.u.dragG = screenToGrid(e.clientX, e.clientY + 26);
    hl = { fn: (c, r) => G.sandbox || isZone('p', r), t: tileAt(e.clientX, e.clientY + 26), rt: drag.u.type, rl: drag.u.level, um: drag.u.um || 0 };
  }
});
addEventListener('pointerup', e => {
  if (!drag) return;
  const d = drag; drag = null; hl = null; $('#ghost').style.display = 'none';
  if (d.kind === 'card') { if (!d.moved) buy(d.i); else { const t = tileAt(e.clientX, e.clientY + 10); if (t) buy(d.i, t); } return; }
  d.u.dragging = false; showSell(null);
  if (!d.moved) { openInfo(d.u.type, d.u); return; }
  if (!G.sandbox && overShop(e.clientY) && G.state === 'plan') { if (!(TUT.on && TUT.s && TUT.s.noSell)) sell(d.u); return; }
  const t = tileAt(e.clientX, e.clientY + 26);
  if (!t || !(G.sandbox || isZone('p', t.r))) return;   // creación de mapas: cualquier casilla
  const o = unitAtHome(t.c, t.r); if (o === d.u) return;
  if (o) { o.hc = d.u.hc; o.hr = d.u.hr; o.c = o.hc; o.r = o.hr; }
  d.u.hc = d.u.c = t.c; d.u.hr = d.u.r = t.r; sfx.place();
});
addEventListener('pointercancel', () => { showSell(null); if (drag && drag.u) drag.u.dragging = false; drag = null; hl = null; $('#ghost').style.display = 'none'; });
$('#reroll').onclick = reroll;
$('#peek').onclick = () => { if (!G.lastE) return; sfx.click(); G.peek = !G.peek; renderHud(); };
$('#ready').onclick = () => {
  if (G.state === 'plan') startFight();
  else if (G.state === 'waiting' && NET.on && !NET.cancelling) { sfx.click(); NET.cancelling = true; netSend({ t: 'cancel', round: G.round }); }
};
// «Cancelar»: vuelves a colocar solo si el rival aún no había dado a Luchar (el rival responde si ya había empezado la ronda)
function pvpUncancel() { NET.cancelling = false; NET.my = null; for (const u of team('p')) if (u.type === 'umbra' && !u.summon && !u.opp) u.uc = Math.max(0, (u.uc || 0) - 1); G.state = 'plan'; hint('Cancelado: puedes recolocar'); renderHud(); }

/* =========================================================
   IA DEL RIVAL
   ========================================================= */
function aiPlan() {
  let shop = drawShop('e'), free = 1;
  for (let guard = 0; guard < 14; guard++) {
    const opts = [];
    shop.forEach((t, i) => {
      if (!t) return; const d = CHARS[t], ex = bestUpgrade('e', t), cost = priceFor(t, ex); if (cost > G.elixir.e) return;
      const dup = G.story && G.story.botDup;   // historia: el rival puede llevar varios iguales
      if (ex) opts.push({ i, kind: 'up', u: ex, cost, score: 2.6 + ex.level * .4 + RND() });
      if ((dup ? d.cost <= G.elixir.e : !ex && !team('e').some(u => u.type === t)) && team('e').length < (G.story && G.story.botMax || MAX_UNITS) && autoTile('e', t)) opts.push({ i, kind: 'new', type: t, cost: d.cost, score: 2.4 + RND() * 1.2 + aiNeed(t) });
    });
    if (!opts.length) {
      if (free && G.elixir.e >= 2) { free = 0; shop = drawShop('e'); continue; }
      if (G.elixir.e >= 4 && RND() < .5) { G.elixir.e -= 1; shop = drawShop('e'); continue; }
      break;
    }
    opts.sort((a, b) => b.score - a.score);
    const o = opts[0]; G.elixir.e -= o.cost; shop[o.i] = null;
    if (o.kind === 'up') upgrade(o.u); else { const t = autoTile('e', o.type); createUnit(o.type, 'e', t.c, t.r); }
  }
}

// Lo que le falta al equipo: primero alguien que aguante delante, luego daño a distancia, y apoyos si ya hay varios
function aiNeed(t) {
  const E = team('e').filter(u => !u.summon), d = CHARS[t], front = FRONT_ROLES.includes(d.role) || d.range <= 1;
  const nF = E.filter(u => FRONT_ROLES.includes(CHARS[u.type].role) || CHARS[u.type].range <= 1).length, nB = E.length - nF;
  let s = 0;
  if (front && nF < 2) s += .8; if (!front && nB < 1 && E.length) s += .6;
  if (front && nF >= 3) s -= .5; if (!front && nB >= 4) s -= .4;
  if (SUPPORT_TYPES[t] && E.length >= 3) s += .4;            // Pomona, Barny, Clomny, Kogi: mejor con varios aliados
  if (t === 'dollix' && E.some(u => CHARS[u.type].hp >= 800)) s += .3;   // Dollix rinde detrás de un tanque
  return s;
}
// Formación táctica: el rival NO ve cómo has colocado en esta ronda. Solo recuerda tu formación de la ronda anterior
// (G.seenP) y con ella prevé lo que harás y recoloca sus criaturas, buscando la mejor disposición (prueba miles de cambios y se queda con la que mejor puntúa, como una IA de ajedrez).
const LINE_SHOOTERS = { osko: 1, ayew: 1, orion: 1, kairo: 1, jess: 1, ogul: 1, sise: 1, duno: 1, dollix: 1, willson: 1, eiv: 1, serafo: 1, nimbo: 1 };          // solo atacan en línea recta (sin diagonal)
const AOE_TYPES = { ogul: 1, jaspe: 1, peipo: 1, bushi: 1, pomona: 0, mauna: 1, nelu: 1, duno: 1, feiron: 1, batisko: 1, dollix: 1, fix: 1, kairo: 1 };   // castigan ir amontonados
const SUPPORT_TYPES = { pomona: 1, barny: 1, bushi: 1, nelu: 1, clomny: 1, kogi: 1, willson: 1, serafo: 1, nimbo: 1 };   // curan o protegen a los aliados de alrededor
function aiArrange(P) {
  const E = team('e'); if (E.length < 2 && !P.length) return;
  const D = u => CHARS[u.type] || SUMMONS[u.type];
  const isFront = u => FRONT_ROLES.includes(D(u).role) || D(u).range <= 1;
  const tank = u => D(u).hp >= 650 || D(u).role === 'Tanque' || D(u).role === 'Defensor';
  const imp = u => (D(u).cost || 1) * (1 + .5 * (u.level - 1));
  const frag = u => Math.max(0, 1 - D(u).hp / 900) + (isFront(u) ? 0 : .3);    // lo que le duele recibir daño
  const pType = t => P.filter(p => p.type === t);
  const aoeN = P.filter(p => AOE_TYPES[p.type]).length;
  const far = (from, pos, n) => from.length ? E.map((e, i) => [i, Math.max(...from.map(f => Math.hypot(pos[i].c - f.hc, pos[i].r - f.hr)))]).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]) : [];
  function score(pos) {
    let s = 0;
    E.forEach((e, i) => {
      const { c, r } = pos[i], depth = r - 4, d = D(e);
      // profundidad: los de cuerpo a cuerpo delante, los de distancia detrás
      s += isFront(e) ? -depth * 1.1 : -(3 - depth) * .8 * Math.min(1, (d.range || 1) / 3);
      // ataque: los que tiran en línea buscan columna con rivales; los de cuerpo a cuerpo van a por los de distancia del jugador
      for (const p of P) {
        const dc = Math.abs(p.hc - c), dr = r - p.hr;
        if (LINE_SHOOTERS[e.type] && dc === 0 && dr <= d.range + 2) s += .9 * imp(p) / 3;
        if (e.type === 'tanko' && dc === 0 && dr <= 4) s += 1 * imp(p) / 3;
        if (e.type === 'bolab' && dc === 0 && dr >= 1 && dr <= 3) s += 1.3;
        if (e.type === 'denton' && dc === 0 && dr <= 3) s += .8;
        if (isFront(e) && !isFront(p)) s += .5 * imp(p) / 3 / (1 + dc);
        // Dollix: que su títere sea un rival que pegue fuerte (en su columna y a tiro tras avanzar un poco)
        if (e.type === 'dollix' && dc === 0 && dr <= 4) s += .5 * (D(p).atk || 40) / 60;
        if (e.type === 'gabriel' && dc <= 1 && dr <= 4) s += .3;   // Gabriel: rinde con varios rivales delante (abraza lados, esquinas y frente)
        // contra el Juguete roto del jugador: los de cuerpo a cuerpo no se pegan a Dollix si va a caer pronto
        if (p.type === 'dollix' && p.level >= 2 && dc + Math.abs(dr) === 1) s -= .3;
        // defensa: no dejar a los frágiles en la línea de tiro del jugador
        if (LINE_SHOOTERS[p.type] && dc === 0) s -= 1.1 * frag(e);
        if (p.type === 'tanko' && dc === 0) { const first = !E.some((o, j) => j !== i && pos[j].c === c && pos[j].r < r && (dc === 0)); s -= (first ? 1.6 : .4) * frag(e); }
        if (p.type === 'bolab' && dc === 0 && dr >= 1 && dr <= 3) s -= 1 * frag(e) + .3;
        if (p.type === 'denton' && dc === 0 && dr <= 3) s -= .6 * frag(e);
        if (p.type === 'jess' && dc <= 1 && dr <= (p.level >= 2 ? 2 : 1)) s -= .7 * frag(e);
      }
      // protección: un frágil con un tanque aliado delante, en su columna
      if (frag(e) > .4 && E.some((o, j) => j !== i && tank(o) && pos[j].c === c && pos[j].r < r)) s += .9;
      // apoyos: Pomona, Barny, Bushi… quieren aliados pegados (Barny y Pomona curan/protegen alrededor)
      if (SUPPORT_TYPES[e.type]) s += .35 * E.filter((o, j) => j !== i && Math.max(Math.abs(pos[j].c - c), Math.abs(pos[j].r - r)) === 1).length;
      // contra daño en área: no amontonarse
      if (aoeN) E.forEach((o, j) => { if (j > i && Math.max(Math.abs(pos[j].c - c), Math.abs(pos[j].r - r)) === 1) s -= .3 * aoeN; });
    });
    // Ayew (saque) y Paira (deslizada) van a por el más alejado: que sea alguien que aguante
    const ay = pType('ayew'), pa = pType('paira');
    for (const i of far(ay, pos, ay.some(u => u.level >= 3) ? 3 : 1)) s -= 2 * frag(E[i]);
    for (const i of far(pa, pos, 1)) s -= 1.6 * frag(E[i]) - (tank(E[i]) ? .6 : 0);
    // Intian (balón) y Maxer (coche) también van a por el más alejado
    for (const i of far(pType('istian'), pos, 1)) s -= 1.2 * frag(E[i]);
    for (const i of far(pType('maxer'), pos, 1)) s -= 1 * frag(E[i]);
    return s;
  }
  const tiles = []; for (let r = 4; r < ROWS; r++) for (let c = 0; c < COLS; c++) tiles.push({ c, r });
  const kf = (p) => p.c + ',' + p.r;
  let best = E.map(e => ({ c: e.hc, r: e.hr })), bestS = score(best);
  for (let run = 0; run < 4; run++) {
    let cur = run === 0 ? best.map(p => ({ ...p })) : shuffle(tiles.slice()).slice(0, E.length).map(p => ({ ...p })), cs = score(cur);
    for (let it = 0, T = 1.2; it < 1500; it++, T *= .996) {
      const i = Math.floor(RND() * E.length), t = tiles[Math.floor(RND() * tiles.length)];
      const j = cur.findIndex(p => p.c === t.c && p.r === t.r); if (j === i) continue;
      const old = cur[i]; cur[i] = { ...t }; if (j >= 0) cur[j] = old;
      const ns = score(cur);
      if (ns >= cs || RND() < Math.exp((ns - cs) / T)) { cs = ns; if (cs > bestS + 1e-9) { bestS = cs; best = cur.map(p => ({ ...p })); } }
      else { cur[i] = old; if (j >= 0) cur[j] = { ...t }; }
    }
  }
  E.forEach((e, i) => { e.hc = e.c = best[i].c; e.hr = e.r = best[i].r; });   // se deslizan a su nueva casilla durante el «¡A luchar!»
}

/* =========================================================
   COMBATE
   ========================================================= */
const newSim = () => ({ t: 0, events: [], proj: [], domes: [], beams: [], zones: [], vfx: [], quakes: [], marks: [], trails: [], blocks: new Map() });
const fwd = u => u.team === 'p' ? 1 : -1;
const vfx = o => sim.vfx.push({ t: 0, dur: .6, ...o });
let occ = new Map(), sim = newSim(), timers = [];
const later = (ms, fn) => timers.push(setTimeout(fn, ms));
function setOcc(u, c, r) { if (u.occKey && occ.get(u.occKey) === u) occ.delete(u.occKey); u.occKey = key(c, r); occ.set(u.occKey, u); }
const enemiesOf = u => units.filter(v => v.alive && v.team !== u.team);
const schedule = (delay, fn) => sim.events.push({ at: sim.t + delay, fn });

/* =========================================================
   MODO AMISTOSO: dos navegadores conectados por código de sala (PeerJS, conexión directa)
   Cada uno prepara su mitad; al pulsar Luchar se envían las formaciones y los dos simulan el mismo
   combate (paso fijo + azar con la misma semilla), siempre desde el lado del anfitrión. El invitado lo ve girado.
   ========================================================= */
const NET = { on: false, host: false, code: '', peer: null, conn: null, oppName: '', my: null, opp: null, seq: 0, out: [], inN: 0, buf: new Map(), seen: 0, seenR: 0, tx: 0, ping: 0, poll: 0, re: 0, tick: 0, rrq: 0 };
const hashStr = str => { let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
let _peerLib = null;
let _turnAt = 0;
async function loadTurn() {   // pide al servidor credenciales TURN (Cloudflare) para conectar entre redes distintas; se renuevan cada 12 h
  if (Date.now() - _turnAt < 432e5) return;
  try { const j = await (await fetch('/api/turn', { cache: 'no-store' })).json(); if (j.iceServers && j.iceServers.length) { ICE.iceServers = [...ICE_BASE, ...j.iceServers]; _turnAt = Date.now(); } } catch (e) { }
}
function loadPeer() {
  loadTurnP = loadTurn();
  return Promise.all([loadTurnP, _peerLib0()]).then(r => r[1]);
}
let loadTurnP = null;
function _peerLib0() {
  return _peerLib || (_peerLib = new Promise((res, rej) => { if (window.Peer) return res(window.Peer); const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'; sc.onload = () => res(window.Peer); sc.onerror = () => { _peerLib = null; rej(new Error('No se pudo cargar la conexión')); }; document.head.appendChild(sc); }));
}
// STUN de Google + relé TURN (Cloudflare, vía /api/turn): sin relé, dos móviles con datos o redes distintas no llegan a conectarse entre sí
const ICE_BASE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }], ICE = { iceServers: ICE_BASE.slice() };   // + relé TURN de Cloudflare (loadTurn)
function peerOpts() { const q = new URLSearchParams(location.search).get('peer'); if (!q) return { debug: 1, config: ICE }; const [host, port] = q.split(':'); return { host, port: +port || 9000, path: '/', secure: false, debug: 1 }; }
const netRaw = m => { try { if (NET.conn && NET.conn.open) { NET.conn.send(m); return true; } } catch (e) { } return false; };
/* ENVÍO SEGURO: cada mensaje lleva número (_n) y se reenvía hasta que el otro confirma que lo tiene; se procesan en orden y sin repetir.
   Si la conexión directa se corta (o nunca llega a abrirse), los mensajes van por el servidor (api «rel») mientras se intenta reconectar: la partida sigue. */
const NET0 = () => ({ rel: false, relay: false, solo: false, hi: false, seq: 0, out: [], inN: 0, buf: new Map(), seen: 0, seenR: 0, tx: 0, ping: 0, poll: 0, busy: false, re: 0, tick: 0, lastRR: null, rrq: 0, okL: 0, okT: 0, sordo: 0, finN: 0, pend: null, oidT: performance.now(), duelo: null, lastRes: null, meta: null, volviendo: false, carga: 0 });
const netSend = m => { if (!NET.rel) return netRaw(m); const q = { ...m, _n: ++NET.seq }; NET.out.push(q); NET.tx = performance.now(); netRaw(q); if (!netDirect()) NET.poll = 0; guardaVuelta(); };
const netDirect = () => !!(NET.conn && NET.conn.open) && performance.now() - NET.seen < 8000;
const netOk = () => netDirect() || (NET.okL > 0 && performance.now() - NET.okL < 8000);   // ¿tengo yo conexión ahora mismo?
function netCambia() { if (!NET.rel || !(NET.on || NET.relay)) return; NET.seen = -1e9; NET.poll = 0; NET.busy = false; }   // cambio de wifi a datos (o al revés): por el servidor desde ya, sin esperar a que caduque la conexión directa
addEventListener('online', netCambia); addEventListener('offline', netCambia); try { navigator.connection && navigator.connection.addEventListener('change', netCambia); } catch (e) { }
function netIn(m) {   // llega algo del rival, por cualquiera de los dos caminos
  if (!m || typeof m !== 'object') return;
  if (m.t === '_a') { NET.out = NET.out.filter(q => q._n > +m.a); if (m.s) NET.sordo = performance.now(); return; }   // s: el otro no me oye por la conexión directa → también por el servidor
  if (!m._n) return netMsg(m);
  NET.rel = true; if (m._n > NET.inN) NET.buf.set(m._n, m);
  const n0 = NET.inN; while (NET.buf.has(NET.inN + 1)) { const q = NET.buf.get(++NET.inN); NET.buf.delete(NET.inN); try { netMsg(q); } catch (e) { logErr(e); console.error(e); } }
  if (NET.inN !== n0) guardaVuelta();
}
async function netRelay(last) {   // una vuelta por el servidor: dejo lo mío pendiente y recojo lo suyo
  if (!PROG.account || !NET.code || (NET.busy && !last)) return; NET.busy = true; const code = NET.code, side = NET.host ? 'h' : 'g', peer = NET.peer;
  try {
    const body = { code, side, msgs: NET.out.slice(0, 40), ack: NET.inN };
    if (last) { fetch(API, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'rel', name: PROG.account.name, token: PROG.account.token, ...body }) }).catch(() => { }); return; }
    const j = await Promise.race([api('rel', body), new Promise((_, no) => setTimeout(() => no(new Error('tarda')), 6000))]);   // al cambiar de wifi a datos una petición puede quedarse colgada: no se espera más de 6 s
    if (NET.code !== code || NET.peer !== peer || !NET.rel) return; { const n = performance.now(); if (!NET.okL || n - NET.okL > 8000) NET.okT = n; NET.okL = n; }   // okT: desde cuándo tengo yo conexión con el servidor
    if (j.age != null) { const n = performance.now(); if (j.age < 6000) NET.seenR = n; NET.oidT = Math.max(NET.oidT, n - j.age); }
    NET.out = NET.out.filter(q => q._n > (+j.ack || 0)); for (const m of j.msgs || []) netIn(m);
  } catch (e) { } finally { NET.busy = false; }
}
function netReconnect() {   // el invitado vuelve a llamar a la sala del anfitrión
  const p = NET.peer; if (!p || p.destroyed || NET.host) return;
  try { if (p.disconnected) return p.reconnect(); const c = p.connect('grevos-' + NET.code.toLowerCase(), { reliable: true, metadata: { re: 1 } }); c.on('open', () => { if (NET.peer === p && NET.rel) { const old = NET.conn; netWire(c); NET.seen = NET.oidT = performance.now(); if (old && old !== c) try { old.close(); } catch (e) { } } }); } catch (e) { }
}
setInterval(() => {
  if (!NET.rel || !(NET.on || NET.relay)) return; const now = performance.now();
  if (NET.tick && now - NET.tick > 5000) { NET.seen = NET.seenR = NET.okT = NET.oidT = now; }   // vuelvo de segundo plano: el reloj se había parado, no es que el rival se haya ido
  NET.tick = now; const dir = netDirect();
  if (NET.conn && NET.conn.open && now - NET.ping > 2000) { NET.ping = now; netRaw({ t: '_a', a: NET.inN, s: dir ? 0 : 1 }); }
  if (NET.out.length && now - NET.tx > 1500) { NET.tx = now; NET.out.forEach(netRaw); }
  if (dir && now - NET.sordo < 6000 && now - NET.poll > 1500) { NET.poll = now; netRelay(); }
  if (!dir) {
    if (now - NET.poll > 1500) { NET.poll = now; netRelay(); }
    if (!NET.host && now - NET.re > 6000) { NET.re = now; netReconnect(); }
    // a los 30 s sin noticias del rival gana quien SÍ tiene conexión (ver «VOLVER A LA PARTIDA»)
  }
  if (NET.on && !NET.host && sim.waitHost && G.state === 'fight' && now - NET.rrq > 4000) { NET.rrq = now; netSend({ t: 'rrq', round: G.round }); }   // ya he acabado mi ronda y no llega el resultado: lo pido
}, 500);
// amistoso mandado al chat del club: desaparece del chat si sales del juego, entras en una partida o cierras la sala
let CINV = null;   // código de la sala anunciada en el chat
function clubInvSet(on) { if (!CINV || !PROG.account) return; const inv = CINV; if (on === -1) CINV = null; try { fetch(API, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'clubInv', name: PROG.account.name, token: PROG.account.token, inv, on }) }).catch(() => { }); } catch (e) { } }
document.addEventListener('visibilitychange', () => clubInvSet(document.hidden ? 0 : 1));
addEventListener('pagehide', () => clubInvSet(0));
function netClose(notify) { NET.hostRes = null; clubInvSet(-1); if (NET.on) olvidaVuelta();
  if (notify) netSend({ t: 'bye' }); if (NET.rel && NET.out.length) netRelay(true);   // lo que el otro aún no ha recibido (el resultado final, sobre todo) se queda en el servidor
  for (const c of NET.specs || []) { try { c.send({ t: 'specEnd' }); c.close(); } catch (e) { } }
  const c = NET.conn, p = NET.peer; Object.assign(NET, { on: false, ending: false, conn: null, peer: null, my: null, opp: null, specs: [], online: false }, NET0());
  setTimeout(() => { try { c && c.close(); } catch (e) { } try { p && p.destroy(); } catch (e) { } }, 300);
}
function netWire(conn) {
  NET.conn = conn; const mio = () => NET.conn === conn;
  conn.on('data', m => { if (!mio()) return; NET.seen = NET.oidT = performance.now(); netIn(m); });
  const cae = msg => { if (!mio()) return; if (NET.rel) { NET.seen = -1e9; NET.poll = 0; NET.re = performance.now() - 5000; return; } if (NET.on && !NET.ending) friendlyLost(msg); };   // con envío seguro no se acaba la partida: sigue por el servidor y se reconecta
  conn.on('close', () => cae('Se ha perdido la conexión con tu amigo'));
  conn.on('error', () => cae('Error de conexión'));
}
const helloMsg = d => ({ t: 'hello', rel: 1, est: NET.miEst = miEst(), name: PROG.name || d, ava: myProfile().avatar, frame: myProfile().frame, cups: myProfile().trophies || 0, deck: myDeckInfo(), mastery: myProfile().mastery, clan: myProfile().clan, shield: PROG.clubShield || null });
function netMsg(m) {
  if (m.t === 'hello') { NET.oppName = (m.name || 'Amigo').slice(0, 14); NET.oppAva = String(m.ava || ''); NET.oppFrame = String(m.frame || ''); NET.oppCups = +m.cups || 0; NET.oppMastery = String(m.mastery || ''); NET.oppClan = String(m.clan || 'Sin clan').slice(0, 20); NET.oppShield = m.shield || null; NET.oppDeck = Array.isArray(m.deck) ? m.deck.slice(0, 6).filter(x => Array.isArray(x) && CHARS[x[0]]).map(x => [x[0], Math.max(1, +x[1] || 1)]) : null; if (m.rel) NET.rel = true; NET.oppEst = estEs(m.est) ? m.est : ''; if (NET.host && !NET.on) { netSend(helloMsg('Anfitrión')); const ak = randArena(); netSend({ t: 'start', arena: ak, rule: NET.rule || '' }); friendlyStart(ak, NET.rule); } }
  else if (m.t === 'start') { if (!NET.on) friendlyStart(m.arena, m.rule); }
  else if (m.t === 'rrq') { if (NET.host && NET.lastRR && NET.lastRR.round === m.round) netSend(NET.lastRR); }
  else if (m.t === 'ready') { NET.opp = m; pvpTry(); }
  else if (m.t === 'cancel') { if (NET.opp && NET.opp.round === m.round && !(NET.my && NET.my.round === m.round) && G.state === 'plan') { NET.opp = null; hint('Tu rival ha cancelado, espera a que vuelva a dar a Luchar'); netSend({ t: 'cancelok' }); } else if (!NET.my && !NET.opp && G.state === 'plan') netSend({ t: 'cancelok' }); else netSend({ t: 'cancelno' }); }
  else if (m.t === 'cancelok') { if (NET.cancelling && G.state === 'waiting') pvpUncancel(); NET.cancelling = false; }
  else if (m.t === 'cancelno') NET.cancelling = false;
  else if (m.t === 'away') { NET.oppAway = m.v ? Date.now() : 0; NET.carga = 0; }
  else if (m.t === 'cargando') { NET.oppAway = NET.oppAway || Date.now(); NET.carga = 1; }   // el rival ya está abriendo el juego otra vez
  else if (m.t === 'vuelvo') { NET.oppAway = NET.carga = 0; NET.seenR = NET.oidT = performance.now(); netSend({ t: 'donde', r: G.round, st: G.state, s: sim ? sim.t : 0, p: G.planT }); }
  else if (m.t === 'donde') netDonde(m);
  else if (m.t === 'quit') { NET.oppQuit = true; rkWinByQuit(); }
  else if (m.t === 'emo') { if (isEmo(m.e)) showEmoji('e', m.e); }
  else if (m.t === 'rr') {
    const r = NET.lastRes = { round: +m.round, w: m.w === 'e' ? 'e' : 'p', t: +m.at || 0, sc: Array.isArray(m.sc) ? [+m.sc[0] || 0, +m.sc[1] || 0] : null };
    if (r.round < G.round || (r.round === G.round && G.state !== 'fight' && G.state !== 'prefight')) {   // llega tarde (esta ronda ya la cerré yo): solo corrige el marcador con el del anfitrión
      if (r.sc && G.state !== 'end') { G.score.p = r.sc[1]; G.score.e = r.sc[0]; renderHud(); if (G.state === 'plan' || G.state === 'waiting') { const top = G.score.p >= WIN_ROUNDS ? 'p' : G.score.e >= WIN_ROUNDS ? 'e' : null; if (top) endMatch(top); } }
    } else NET.hostRes = r;
  }
  else if (m.t === 'fin' && m.q) { if (G.screen === 'battle' && G.state !== 'end' && NET.on) { timers.forEach(clearTimeout); timers = []; closeInfo(); G.score.p = Math.min(G.score.p, WIN_ROUNDS - 1); endMatch('e'); $('#endTitle').textContent = 'Has estado fuera demasiado tiempo'; } }   // el rival ganó porque me fui: los dos lo vemos igual
  else if (m.t === 'corte') { if (NET.on && !NET.ending) friendlyLost('Se ha perdido la conexión con tu amigo', true); }   // el otro ya dio la partida por cortada: nadie gana, para los dos
  else if (m.t === 'fin') NET.ending = true;   // el amigo ya terminó: su desconexión no es abandono
  else if (m.t === 'bye') { if (!NET.ending) friendlyLost('Tu amigo ha salido de la partida'); }
}
function friendlyStart(arena, rule) {
  NET.relay = false; NET.seen = Math.max(NET.seen, performance.now() - 8000); NET.seenR = NET.oidT = performance.now(); NET.oppAway = 0; NET.lastRR = NET.lastRes = NET.duelo = NET.meta = NET.pend = null; olvidaVuelta();
  clubInvSet(-1); NET.on = true; NET.arena = NET.oppEst && NET.miEst ? mixEst(NET.oppEst, NET.miEst) : arena; closeModes(); G.mode = MM.on ? 'online' : 'amistoso'; NET.online = MM.on; G.rule = MM.on || !RULES[rule] ? '' : rule; G.tut = null; G.tor = 0; G.boss = false; G.draft = 0;
  if (MM.on) { onlineFound(); rkStart(); }
  show('battle'); newMatch();
}
function friendlyLost(msg, avisado) {
  const inMatch = G.screen === 'battle' && G.state !== 'end';
  if (inMatch && !avisado && NET.pend) { const w = NET.pend; NET.pend = null; return endMatch(w); }   // la partida ya había acabado y el resultado está en el servidor: vale
  if (inMatch && !avisado && !(rkLive() && (NET.oppQuit || NET.oppAway))) netSend({ t: 'corte' });
  if (rkLive() && !inMatch) rkEnd();
  if (rkLive() && inMatch) {   // ¿quién se ha ido?
    if (!avisado && (NET.oppQuit || NET.oppAway)) return rkWinByQuit();
    rkEnd(); netClose(false); stopMatch(); show('home');
    return lobbyWarn('Fallo de conexión<small>Nadie gana ni pierde copas</small>');
  }
  netClose(false);
  if (inMatch) { stopMatch(); show('home'); }
  modesMsg(msg, true);
}
async function friendlyCreate() {   // crea la sala y devuelve su código (o null si falla)
  if (!deckFull(PROG.decks[PROG.deck])) { modesMsg('Tu mazo tiene que tener 6 personajes', true); return null; }
  const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', gen = () => Array.from({ length: 5 }, () => L[Math.floor(RND() * L.length)]).join('');
  modesMsg('Creando sala…');
  try {
    const Peer = await loadPeer(); netClose(false); NET.rule = '';
    const attempt = code => new Promise(res => {
      const peer = new Peer('grevos-' + code.toLowerCase(), peerOpts()); let open = false;
      Object.assign(NET, { host: true, code, peer });
      const tm = setTimeout(() => { if (!open) { try { peer.destroy(); } catch (e) { } res('timeout'); } }, 12000);
      peer.on('open', () => { open = true; clearTimeout(tm); res('ok'); });
      peer.on('connection', conn => { if (conn.metadata && conn.metadata.spec) return specAdd(conn); if (conn.metadata && conn.metadata.re) { if (NET.on && NET.rel) conn.on('open', () => { if (NET.peer !== peer) return; netWire(conn); NET.seen = NET.oidT = performance.now(); }); return; } if (NET.on || (NET.conn && NET.conn.open)) { conn.close(); return; } netWire(conn); });   // un intento anterior que no llegó a abrirse no bloquea la sala
      peer.on('disconnected', () => { if (NET.peer === peer && !peer.destroyed) try { peer.reconnect(); } catch (e) { } });   // si se cae el servidor de salas, la sala sigue viva
      peer.on('error', e => { if (!open) { clearTimeout(tm); try { peer.destroy(); } catch (x) { } res(e.type === 'unavailable-id' ? 'dup' : (e.type || e.message || 'error')); } else if (NET.peer === peer && e.type !== 'peer-unavailable') modesMsg('Se ha perdido la sala (' + (e.type || e.message) + ')', true); });
    });
    for (let i = 0; i < 4; i++) {
      const code = gen(), r = await attempt(code);   // código repetido: prueba con otro
      if (r === 'ok') {
        if (MM.on) return code;
        $('#mdRoom').innerHTML = `<div class="mdcode o">${code}</div><p>Pásale este código a tu amigo. Esperando a que se una…</p><button class="btn gray" id="mdCancel">Cancelar</button>`;
        $('#mdCancel').onclick = () => { sfx.click(); netClose(false); modesMsg(''); };
        return code;
      }
      if (r !== 'dup') { netClose(false); modesMsg(r === 'timeout' ? 'No se pudo contactar con el servidor de salas. Inténtalo de nuevo.' : 'No se pudo crear la sala (' + r + ')', true); return null; }
    }
    netClose(false); modesMsg('No se pudo crear la sala, prueba otra vez', true); return null;
  } catch (e) { modesMsg(e.message, true); return null; }
}
async function friendlyJoin(code) {
  code = (code || '').trim().toUpperCase();
  if (code.length < 4) return modesMsg('Escribe el código de la sala', true);
  if (!deckFull(PROG.decks[PROG.deck])) return modesMsg('Tu mazo tiene que tener 6 personajes', true);
  modesMsg('Conectando…');
  try {
    const Peer = await loadPeer(); netClose(false);
    const peer = new Peer(undefined, peerOpts());
    Object.assign(NET, { host: false, code, peer });
    peer.on('open', () => {
      const conn = peer.connect('grevos-' + code.toLowerCase(), { reliable: true });
      netWire(conn); conn.on('open', () => { if (NET.conn !== conn || NET.hi) return; NET.hi = true; NET.seen = performance.now(); netSend(helloMsg('Invitado')); modesMsg('¡Conectado! Empezando…'); });
      setTimeout(() => { if (!NET.on && NET.peer === peer) modesMsg('No se encuentra esa sala', true); }, 9000);
    });
    peer.on('disconnected', () => { if (NET.peer === peer && !peer.destroyed) try { peer.reconnect(); } catch (e) { } });
    peer.on('error', e => modesMsg(e.type === 'peer-unavailable' ? 'No existe ninguna sala con ese código' : 'No se pudo conectar (' + (e.type || e.message) + ')', true));
  } catch (e) { modesMsg(e.message, true); }
}
function pvpReady() {
  G.state = 'waiting'; renderHud();
  const list = team('p').filter(u => !u.summon).map(u => ({ t: u.type, l: u.level, c: u.hc, r: u.hr, lv: (COLLECTION[u.type] || {}).level || 1, tex: activeSkinTex(u.type), um: u.um || 0, uc: u.uc || 0, mk: u.mKills || 0, sm: u.samples || 0 }));
  NET.my = { round: G.round, list }; netSend({ t: 'ready', round: G.round, list });
  hint('Esperando a ' + (NET.oppName || 'tu amigo') + '…'); pvpTry();
}
function pvpTry() {
  if (!NET.my || !NET.opp || NET.my.round !== NET.opp.round) return;
  const opp = NET.opp.list; NET.duelo = { round: NET.my.round, my: NET.my, opp: NET.opp }; NET.my = NET.opp = null;
  G.lastE = opp.map(o => ({ type: o.t, level: o.l, hc: COLS - 1 - o.c, hr: ROWS - 1 - o.r }));   // botón 👁: colocación del rival en esta ronda (vista desde tu lado)
  if (NET.host) for (const o of opp) createUnit(o.t, 'e', COLS - 1 - o.c, ROWS - 1 - o.r, o.l, { tex: o.tex || null, cardLv: o.lv, opp: true, um: o.um, uc: o.uc, mk: o.mk, sm: o.sm });
  else {
    for (const u of team('p')) { u.cardLv = (COLLECTION[u.type] || {}).level || 1; u.team = 'e'; u.hc = COLS - 1 - u.hc; u.hr = ROWS - 1 - u.hr; Object.assign(u, { c: u.hc, r: u.hr, gx: u.hc + .5, gy: u.hr + .5 }); stats(u); }
    for (const o of opp) createUnit(o.t, 'p', o.c, o.r, o.l, { tex: o.tex || null, cardLv: o.lv, opp: true, um: o.um, uc: o.uc, mk: o.mk, sm: o.sm });
    setMirror(true);
  }
  units.sort((a, b) => (a.team === b.team ? 0 : a.team === 'p' ? -1 : 1) || a.hr - b.hr || a.hc - b.hc);
  G.rseed = hashStr(NET.code + ':' + G.round); simRng = mulberry(G.rseed); G.ownRng = false;
  G.state = 'prefight'; renderHud();
  banner('¡A luchar!'); sfx.round(); hint('Combate automático: ¡mira cómo luchan!');
  later(1000, beginCombat);
}
function pvpAfterRound() {
  for (const u of units.filter(u => u.opp)) removeUnit(u);
  if (!NET.host) { for (const u of units) { u.team = 'p'; u.hc = COLS - 1 - u.hc; u.hr = ROWS - 1 - u.hr; } setMirror(false); }
  simRng = null;
}
/* ---------- ONLINE: partida en directo contra un desconocido. Creas una sala y te apuntas a la cola del servidor;
   si ya había alguien esperando, te unes a su sala. Mismas reglas que el amistoso (se gana un sobre). ---------- */
const MM = { on: false, code: '', t0: 0, el: null };
function onlineUi(txt) {
  if (!MM.el) { MM.el = document.createElement('div'); MM.el.className = 'overlay mmbox'; document.body.appendChild(MM.el); }
  MM.el.innerHTML = `<div class="mdbox"><h2 class="o">Clasificatoria</h2><div class="mmspin"></div><p>${txt}</p><button class="btn gray" id="mmCancel">Cancelar</button></div>`;
  $('#mmCancel').onclick = () => { sfx.click(); onlineStop(true); };
}
async function onlineSearch() {
  if (!PROG.account) { sfx.no(); return lobbyWarn('Necesitas una cuenta para jugar online'); }
  if (!deckFull(PROG.decks[PROG.deck])) { sfx.no(); return lobbyWarn('Tu mazo tiene que tener 6 personajes'); }
  if (MM.on) return; MM.on = true; MM.t0 = Date.now(); onlineUi('Buscando rival…');
  while (MM.on && !NET.on) {
    if (!NET.host || (!NET.peer && !NET.solo)) {
      MM.code = await friendlyCreate(); if (!MM.on) return;
      if (!MM.code) { netClose(false); MM.code = Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join(''); Object.assign(NET, { host: true, code: MM.code, solo: true, rule: '' }); }   // sin servidor de salas: se juega por nuestro servidor
    }
    let r = null; try { r = await api('mm', { code: MM.code }); } catch (e) { onlineUi('Sin conexión con el servidor. Reintentando…'); }
    if (!MM.on || NET.on) return;
    if (r && r.match) {
      onlineUi('¡Rival encontrado! Conectando…'); MM.code = ''; netClose(false); friendlyJoin(r.match);
      for (let i = 0; i < 75 && MM.on && !NET.on; i++) {
        await new Promise(r => setTimeout(r, 400));
        if (i === 17 && !NET.on && MM.on) { Object.assign(NET, { host: false, code: r.match, rel: true, relay: true }); if (!NET.hi) { NET.hi = true; netSend(helloMsg('Invitado')); } }   // 7 s sin conexión directa: por nuestro servidor
      }
      if (!MM.on || NET.on) return; netClose(false); MM.fails = (MM.fails || 0) + 1; onlineUi('Se encontró un rival pero no se pudo conectar. Buscando otro…'); await new Promise(r => setTimeout(r, 2500)); continue;   // no conectó: seguir buscando
    }
    if (r && r.wait) {   // alguien ya viene a mi sala: dejo de buscar y le espero (directo o por el servidor)
      onlineUi('¡Rival encontrado! Conectando…'); NET.relay = true; NET.rel = true;
      for (let i = 0; i < 75 && MM.on && !NET.on; i++) await new Promise(r => setTimeout(r, 400));
      if (!MM.on || NET.on) return; netClose(false); continue;
    }
    const secs = Math.round((Date.now() - MM.t0) / 1000); onlineUi(`Buscando rival… ${secs} s`);
    if (secs > 120) { onlineStop(true); return lobbyWarn('No hay nadie buscando partida ahora mismo<small>Prueba un poco más tarde.</small>'); }
    await new Promise(r => setTimeout(r, 3000));
  }
}
function onlineStop(cancel) {
  const code = MM.code; MM.on = false; MM.code = ''; if (MM.el) { MM.el.remove(); MM.el = null; }
  if (code) api('mmCancel', { code }).catch(() => { });
  if (cancel && !NET.on) netClose(false);
}
function onlineFound() { onlineStop(false); }

/* ---------- REPETICIONES: cada ronda guarda quién estaba dónde y la semilla del azar; la última partida se puede volver a ver o compartir ---------- */
function saveReplay(w) {
  if (!G.rec || !G.rec.length || G.tut) return;
  const me = myProfile();
  PROG.hist = [{ v: 1, rule: G.rule || '', when: Date.now(), mode: NET.on ? (NET.online ? 'clasificatoria' : 'amistoso') : G.boss ? 'jefe' : G.tor ? 'torneo' : 'entreno', arena: IMG.arenaKey, win: w === 'p', score: [G.score.p, G.score.e],
    me: { name: PROG.name || 'Tú', ava: me.avatar, frame: me.frame }, opp: NET.on ? { name: NET.oppName || 'Rival', ava: NET.oppAva, frame: NET.oppFrame } : { name: G.aiName || 'Rival', ava: G.aiAva, frame: G.aiFrame }, rounds: G.rec, oppDeck: NET.on && NET.online ? NET.oppDeck || null : null }, ...(PROG.hist || [])].slice(0, 10);
  saveProg();
}
function watchStart(rep, live) {
  stopMatch(); closeModes(); document.querySelectorAll('.overlay.repbox').forEach(x => x.remove());
  const k = estVale(rep.arena) ? rep.arena : randArena(); ponArena(k);
  G.watch = { rep, live, i: 0, busy: false, done: false, res: [] }; G.rule = RULES[rep.rule] ? rep.rule : ''; G.boss = false; G.tor = 0; G.tut = null; G.draft = 0;
  Object.assign(G, { round: 0, score: { p: 0, e: 0 }, state: 'watch', speed: 1, st: {}, rec: [] });
  show('battle'); layout(); document.body.classList.add('watching'); $('#exit').classList.remove('hide');
  $('#battleHud .side.p .nm').textContent = rep.me.name; $('#battleHud .side.e .nm').textContent = rep.opp.name;
  $('#avaP').innerHTML = avatarHtml(rep.me.ava, rep.me.frame); $('#avaE').innerHTML = avatarHtml(rep.opp.ava, rep.opp.frame);
  musicPlay(arenaMus(k)); renderHud(); $('#roundLbl').textContent = live ? 'En directo' : 'Repetición';
  repBarInit();
  hint(live ? 'Viendo la partida en directo' : 'Repetición de la partida'); watchNext();
}
// coloca los personajes de una ronda grabada (misma semilla = misma pelea)
function watchSetup(r) {
  for (const u of units.slice()) removeUnit(u);
  setMirror(!!r.mirror);
  for (const o of r.units) { const u = createUnit(o.t, o.tm, o.c, o.r, o.l, { tex: o.tex, cardLv: o.cl, um: o.um, uc: o.uc, mk: o.mk, sm: o.sm }); if (o.b) { u.boss = true; stats(u); } u.maxHp = u.hp = o.hp; u.atk = o.atk; }
  G.round = r.round; G.rseed = r.seed; simRng = mulberry(r.seed); G.ownRng = false; G.speed = 1; $('#battleHud').classList.remove('frenzy');
}
function watchNext() {
  const W = G.watch; if (!W || W.busy) return;
  const r = W.rep.rounds[W.i];
  if (!r) { if (W.live && !W.done) { hint('Esperando a la siguiente ronda…'); return; } return watchEnd(); }
  W.busy = true; W.i++;
  watchSetup(r); G.state = 'prefight';
  banner('Ronda ' + r.round); sfx.round();
  later(1000, () => { G.state = 'plan'; beginCombat(); });
}
// simula la ronda i sin pintarla hasta el segundo t (o hasta el final); devuelve true si la ronda terminó
function watchFF(i, t) {
  const W = G.watch; watchSetup(W.rep.rounds[i]); G.state = 'plan'; W.ffEnd = null;
  G.ff = true;
  try { beginCombat(); while (G.state === 'fight' && sim.t < t) { withSimRng(() => combatStep(STEP)); for (const u of units) updateUnitVisual(u, STEP); } }
  finally { G.ff = false; }
  parts = []; fxs = []; shake = 0; $('#scene').style.transform = '';
  if (W.ffEnd) W.res[i] = W.ffEnd;
  return !!W.ffEnd;
}
// duración y ganador de cada ronda (se calcula una vez al empezar, para que la barra sea exacta)
function watchMeasure() {
  const W = G.watch, n = W.rep.rounds.length;
  for (let i = 0; i < n; i++) if (!W.res[i]) watchFF(i, Infinity);
  for (const u of units.slice()) removeUnit(u); dropAllMeshes();
}
const roundWin = (W, i) => { const x = W.res[i], r = W.rep.rounds[i]; return x && (r.mirror ? (x.cw === 'p' ? 'e' : 'p') : x.cw); };
// salta a la ronda i, segundo t
function watchSeek(i, t) {
  const W = G.watch; if (!W || W.live) return;
  timers.forEach(clearTimeout); timers = []; $('#end').classList.add('hide');
  G.score = { p: 0, e: 0 }; for (let j = 0; j < i; j++) { const w = roundWin(W, j); if (w) G.score[w]++; }
  W.i = i + 1; W.busy = true;
  const ended = watchFF(i, t);
  if (sim.frenzy) { G.speed = FRENZY_SPEED; $('#battleHud').classList.add('frenzy'); }
  G.acc = 0; renderHud(); $('#roundLbl').textContent = 'Repetición';
  if (ended) watchRoundEnd(W.ffEnd.cw);
}
function watchRoundEnd(cw) {
  const W = G.watch;
  const real = W.rep.rounds[W.i - 1]; if (real && real.w) cw = real.w;   // manda lo que pasó de verdad en la partida
  if (G.ff) { W.ffEnd = { cw, t: sim.t }; G.state = 'ffdone'; return; }
  { const o = W.res[W.i - 1]; W.res[W.i - 1] = { cw, t: sim.t }; if (!W.live && o && Math.abs(o.t - sim.t) > .05) repSegs(); }   // la primera vez que se carga un personaje la medida puede variar un poco: manda lo que se ha visto
  const r = W.rep.rounds[W.i - 1], w = r && r.mirror ? (cw === 'p' ? 'e' : 'p') : cw;
  G.state = 'result'; closeInfo(); G.score[w]++; dropAllMeshes(); sim.proj = []; sim.zones = []; sim.events = []; sim.beams = []; sim.domes = [];
  banner(w === 'p' ? 'Ronda para ' + W.rep.me.name : 'Ronda para ' + W.rep.opp.name, w === 'p' ? 'win' : 'lose');
  for (const u of units) { u.move = null; if (u.alive && u.team === cw) u.cheer = 2; }
  renderHud(); $('#roundLbl').textContent = W.live ? 'En directo' : 'Repetición';
  later(2300, () => { W.busy = false; simRng = null; watchNext(); });
}
function watchEnd() {
  const W = G.watch; G.state = 'end';
  $('#endTitle').textContent = W.live ? 'FIN DE LA PARTIDA' : 'FIN DE LA REPETICIÓN'; $('#endTitle').style.color = '#ffd84a';
  $('#endScore').textContent = `${W.rep.me.name} ${G.score.p} - ${G.score.e} ${W.rep.opp.name}`;
  $('#endPack').classList.add('hide'); $('#endStats').classList.add('hide'); $('#again').classList.add('hide'); $('#endRep').classList.add('hide'); $('#end').classList.remove('hide');
  if (SPEC.conn) specLeave();
}
/* barra de la repetición: abajo, una parte por ronda; arrastras y la partida salta a ese momento */
const RB = { drag: false };
function repBarInit() {
  const W = G.watch, bar = $('#repBar'); bar.classList.toggle('hide', W.live || !W.rep.rounds.length);
  if (W.live || !W.rep.rounds.length) return;
  watchMeasure(); repSegs();
  const inp = $('#repRange'); inp.value = 0;
  inp.oninput = () => { RB.drag = true; $('#repTime').textContent = fmtT(inp.value / 1000 * W.tot) + ' / ' + fmtT(W.tot); };
  inp.onchange = () => { RB.drag = false; const T = inp.value / 1000 * W.tot; let a = 0, i = 0; while (i < W.res.length - 1 && a + W.res[i].t <= T) a += W.res[i++].t; watchSeek(i, Math.max(0, T - a)); };
}
function repSegs() {
  const W = G.watch, tot = W.tot = W.res.reduce((a, x) => a + x.t, 0);
  let acc = 0; $('#repSegs').innerHTML = W.res.map((x, i) => { const l = acc / tot * 100, w = x.t / tot * 100; acc += x.t; return `<span style="left:${l}%;width:${w}%"><b>R${i + 1}</b></span>`; }).join('');
}
const fmtT = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function repBarTick() {
  const W = G.watch; if (!W || W.live || !W.tot || RB.drag) return;
  const cur = Math.max(0, W.i - 1); let T = 0; for (let j = 0; j < cur; j++) T += W.res[j].t;
  const d = W.res[cur] ? W.res[cur].t : 0;
  T += G.state === 'fight' ? Math.min(sim.t, d) : G.state === 'result' || G.state === 'end' ? d : 0;
  $('#repRange').value = Math.round(T / W.tot * 1000); $('#repTime').textContent = fmtT(T) + ' / ' + fmtT(W.tot);
}
async function shareReplay(rep) {
  try {
    const { id } = await api('repSave', { rep }); const url = location.origin + location.pathname + '?rep=' + id;
    if (navigator.share) { try { await navigator.share({ title: 'GREVOS', text: 'Mira mi partida en GREVOS', url }); return; } catch (e) { } }
    try { await navigator.clipboard.writeText(url); } catch (e) { } lobbyWarn('Enlace copiado<small>Pégaselo a tu amigo para que vea la partida</small>');
  } catch (e) { lobbyWarn('No se pudo compartir<small>' + (e.message || '') + '</small>'); }
}
function openReplayMenu() {
  const rep = (PROG.hist || [])[0]; sfx.click();
  if (!rep) return lobbyWarn('Aún no tienes ninguna partida guardada<small>Juega una y vuelve aquí</small>');
  const el = document.createElement('div'); el.className = 'overlay repbox';
  const d = new Date(rep.when);
  el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">Tu última partida</h2><p class="reptx">${rep.me.name} <b>${rep.score[0]} - ${rep.score[1]}</b> ${rep.opp.name}<br><small>${rep.win ? 'Victoria' : 'Derrota'} · ${rep.mode} · ${d.toLocaleDateString('es')} ${d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}</small></p><button class="btn green" id="repPlay">Ver repetición</button><button class="btn blue" id="repShare">Enviar a un amigo</button></div>`;
  el.querySelector('.mdx').onclick = () => el.remove(); el.onclick = e => { if (e.target === el) el.remove(); };
  el.querySelector('#repPlay').onclick = () => { sfx.click(); el.remove(); watchStart(rep, false); };
  el.querySelector('#repShare').onclick = () => { sfx.click(); shareReplay(rep); };
  document.body.appendChild(el);
}
async function openSharedReplay() {
  const id = new URLSearchParams(location.search).get('rep'); if (!id || G.repOpened) return; G.repOpened = true;
  history.replaceState(null, '', location.pathname);
  try { const { rep } = await api('repGet', { id }); if (rep) watchStart(rep, false); } catch (e) { lobbyWarn('No se encontró esa repetición'); }
}

/* ---------- VER LA PARTIDA DE UN AMIGO EN DIRECTO: te conectas a su sala como espectador; el anfitrión te manda cada ronda ---------- */
const SPEC = { conn: null, peer: null };
function specAdd(conn) {
  NET.specs = NET.specs || []; NET.specs.push(conn);
  conn.on('open', () => { const me = myProfile(); conn.send({ t: 'specInit', rule: G.rule || '', arena: NET.arena, me: { name: PROG.name || 'Anfitrión', ava: me.avatar, frame: me.frame }, opp: { name: NET.oppName || 'Rival', ava: NET.oppAva, frame: NET.oppFrame }, score: [G.score.p, G.score.e] }); });
  conn.on('close', () => { NET.specs = (NET.specs || []).filter(c => c !== conn); });
}
const specSend = m => { for (const c of NET.specs || []) { try { c.open && c.send(m); } catch (e) { } } };
async function specJoin(room, who) {
  try {
    lobbyWarn('Conectando con la partida de ' + who + '…');
    const Peer = await loadPeer(); specLeave(); const peer = new Peer(undefined, peerOpts()); SPEC.peer = peer;
    peer.on('open', () => {
      const conn = peer.connect('grevos-' + room.toLowerCase(), { reliable: true, metadata: { spec: true } }); SPEC.conn = conn;
      conn.on('data', m => {
        if (!m || typeof m !== 'object') return;
        if (m.t === 'specInit') { watchStart({ arena: m.arena, rule: m.rule, me: m.me, opp: m.opp, rounds: [] }, true); G.score.p = m.score[0]; G.score.e = m.score[1]; renderHud(); $('#roundLbl').textContent = 'En directo'; }
        else if (m.t === 'specRound' && G.watch && G.watch.live) { G.watch.rep.rounds.push(m); watchNext(); }
        else if (m.t === 'specEnd' && G.watch && G.watch.live) { G.watch.done = true; if (!G.watch.busy) watchNext(); }
      });
      conn.on('close', () => { if (G.watch && G.watch.live) { G.watch.done = true; if (!G.watch.busy) watchNext(); } });
      setTimeout(() => { if (!G.watch && SPEC.conn === conn) { specLeave(); lobbyWarn('No se pudo ver la partida<small>Puede que ya haya terminado</small>'); } }, 9000);
    });
    peer.on('error', () => { if (!G.watch) lobbyWarn('No se pudo ver la partida<small>Puede que ya haya terminado</small>'); });
  } catch (e) { lobbyWarn('No se pudo conectar'); }
}
function specLeave() { try { SPEC.conn && SPEC.conn.close(); } catch (e) { } try { SPEC.peer && SPEC.peer.destroy(); } catch (e) { } SPEC.conn = SPEC.peer = null; }

/* ---------- TEMPORADA (un mes): LIGAS por trofeos + PASE DE TEMPORADA ---------- */
const seasonKey = (d = new Date()) => d.getFullYear() + '-' + (d.getMonth() + 1);
const seasonLeft = () => { const d = new Date(), e = new Date(d.getFullYear(), d.getMonth() + 1, 1); return Math.max(1, Math.ceil((e - d) / 864e5)); };
const LEAGUES = [{ n: 'Bronce', t: 0, ic: ic('medalla', '#cd7f32') }, { n: 'Plata', t: 300, ic: ic('medalla', '#cfd6e6') }, { n: 'Oro', t: 800, ic: ic('medalla', '#ffc93d') }, { n: 'Diamante', t: 1500, ic: ic('gema') }, { n: 'Leyenda', t: 2500, ic: ic('corona') }];
// premio de fin de temporada según la liga más alta a la que llegaste (los marcos de liga se quedan para siempre)
const LEAGUE_PRIZE = [{ c: 100 }, { box: 'azul' }, { box: 'roja', sf: 'l-oro' }, { box: 'dorada', sf: 'l-diamante' }, { box: 'arcoiris', sf: 'l-leyenda' }];
// premio la primera vez que subes a cada liga en la temporada: rota cada mes
const LEAGUE_UP = [null, [{ c: 100 }, { c: 150 }, { box: 'normal' }], [{ box: 'azul' }, { c: 300 }, { box: 'rand' }], [{ box: 'roja' }, { c: 500 }, { box: 'min:azul' }], [{ box: 'dorada' }, { box: 'min:roja' }, { c: 1000 }]];
const upPrize = i => LEAGUE_UP[i][new Date().getMonth() % 3];
const leagueOf = tr => { let i = 0; LEAGUES.forEach((L, j) => { if (tr >= L.t) i = j; }); return i; };
const TROPHY = { win: 30, loss: -20 };
function giveReward(r) {
  const out = [];
  if (r.c) { PROG.coins += r.c; out.push(r.c + ' monedas'); }
  if (r.box) { PROG.packs = (PROG.packs || 0) + 1; PROG.packQ = [...(PROG.packQ || []), r.box]; precargarSobre(); out.push(DRAFT_PNAME[r.box]); }
  if (r.sf) { giveSF(r.sf); out.push(SFRAMES[r.sf][0]); }
  return out.join(' + ');
}
const rewardTxt = r => [r.c && r.c + ' <img class="pcoin" src="assets/moneda.webp" alt="">', r.box && DRAFT_PNAME[r.box], r.sf && SFRAMES[r.sf][0]].filter(Boolean).join(' + ');
function seasonCheck() {   // cambio de mes: premio de la liga y se bajan los trofeos (el pase va aparte: passKey)
  const k = seasonKey(); if (PROG.season && PROG.season.k === k) return;
  const old = PROG.season; PROG.season = { k, best: PROG.trophies || 0 };
  if (old && old.k) {
    const lg = leagueOf(old.best || 0), txt = giveReward(LEAGUE_PRIZE[lg]);
    if (PROG.trophies > 800) PROG.trophies = 800 + Math.floor((PROG.trophies - 800) / 2);
    PROG.season.best = PROG.trophies;
    setTimeout(() => lobbyWarn(`¡Nueva temporada!<small>Llegaste a la liga ${LEAGUES[lg].ic} ${LEAGUES[lg].n}. Premio: ${txt}</small>`), 1500);
  }
  saveProg();
}
/* Protección de copas en clasificatoria: quien se va (cierra, la deja en segundo plano o se queda sin red) tiene 30 s para volver a la partida; si no, pierde (ver «VOLVER A LA PARTIDA») */
function rkStart() { PROG.rk = { t: Date.now(), hidden: 0, quit: 0, err: 0, away: 0 }; saveProg(); NET.oppAway = 0; NET.oppQuit = false; }
function rkEnd() { if (PROG.rk) { delete PROG.rk; saveProg(); } NET.oppAway = 0; NET.oppQuit = false; }
const rkLive = () => NET.on && NET.online && !NET.ending && !!PROG.rk;
function rkPenalty(por = '') {
  seasonCheck(); PROG.trophies = Math.max(0, (PROG.trophies || 0) + TROPHY.loss); PROG.games = (PROG.games || 0) + 1; saveProg(); renderLeagueBtn(); syncProfile();
  setTimeout(() => lobbyWarn(`${por ? 'Has perdido la partida' : 'Abandonaste una clasificatoria'}<small>${por ? por + '<br>' : ''}${TROPHY.loss} copas (${PROG.trophies})</small>`), 1200);
}
function rkOnBoot() {   // la última clasificatoria no llegó a terminar
  const k = PROG.rk; if (!k) return; delete PROG.rk; saveProg();
  if (!k.err && (k.quit || k.hidden)) rkPenalty(); else setTimeout(() => lobbyWarn('La partida se cortó por un fallo<small>No pierdes copas</small>'), 1200);
}
/* ---------- VOLVER A LA PARTIDA: si se cierra el juego o se va la red en una partida online, hay 30 s para volver. El que vuelve aparece en el mismo punto que el rival.
   Cada medio segundo (y con cada mensaje) se guarda en el móvil: la foto de la colocación (planFoto), los mensajes pendientes y el duelo de esta ronda. Al abrir, se rehace la ronda con la misma semilla
   y se adelanta hasta el segundo en el que va el rival («vuelvo» → «donde»). A los 30 s sin volver, gana el que sigue ahí y el otro pierde. ---------- */
const VUELVE = 30000, VK = 'grevos_vuelta', CARGA_MAX = 25000;   // CARGA_MAX: margen extra mientras el juego del rival ya se está abriendo
let planFoto = null;
const leeVuelta = () => { try { const v = JSON.parse(localStorage.getItem(VK)); return v && v.net && PROG.account && v.acc === PROG.account.name ? v : null; } catch (e) { return null; } };
const olvidaVuelta = () => { planFoto = null; try { localStorage.removeItem(VK); } catch (e) { } };
const NET_FOTO = ['code', 'host', 'seq', 'out', 'inN', 'my', 'opp', 'duelo', 'hostRes', 'lastRes', 'lastRR', 'finN', 'pend', 'online', 'arena', 'oppName', 'oppAva', 'oppFrame', 'oppCups', 'oppMastery', 'oppClan', 'oppShield', 'oppDeck', 'oppEst', 'miEst'];
function guardaVuelta() {
  if (!NET.on || !NET.rel || NET.ending || NET.volviendo || G.screen !== 'battle' || G.state === 'end' || !PROG.account) return;
  if (G.state === 'plan' || G.state === 'waiting') planFoto = { g: JSON.stringify({ round: G.round, score: G.score, elixir: G.elixir, shop: G.shop, freeRoll: G.freeRoll, planT: G.planT, planMax: G.planMax, lastLoser: G.lastLoser, lastE: G.lastE, seenP: G.seenP, used: [...(G.used || [])], st: G.st, rec: G.rec }), u: team('p').filter(u => !u.summon && !u.opp).map(u => ({ t: u.type, l: u.level, c: u.hc, r: u.hr, cl: u.cardLv, tex: u.tex || null, um: u.um || 0, uc: u.uc || 0, mk: u.mKills || 0, sm: u.samples || 0 })) };
  const net = {}; for (const k of NET_FOTO) net[k] = NET[k];
  try { localStorage.setItem(VK, JSON.stringify({ ts: Date.now(), acc: PROG.account.name, st: G.state, sim: G.state === 'fight' ? sim.t : 0, rule: G.rule || '', mode: G.mode, foto: G.round ? planFoto : null, net })); } catch (e) { }
}
setInterval(guardaVuelta, 500);
const quienSoy = () => ({ code: VIEJA.net.code, side: VIEJA.net.host ? 'h' : 'g', msgs: VIEJA.net.out.slice(0, 40), ack: VIEJA.net.inN });
let VIEJA = null;
setTimeout(async () => {   // nada más abrir el juego: ¿había una partida a medias?
  const V = leeVuelta(); if (!V) return; VIEJA = V; V.fuera = Date.now() - V.ts; if (V.fuera > 36e5) return;
  await new Promise(r => setTimeout(r, 1300)); const o = leeVuelta(); if (!o || o.ts !== V.ts) { V.otra = true; return; }   // la partida sigue viva en otra pestaña
  if (V.fuera <= VUELVE) { V.net.out.push({ t: 'cargando', _n: ++V.net.seq }); try { localStorage.setItem(VK, JSON.stringify({ ...V, fuera: undefined })); } catch (e) { } }
  while (VIEJA === V && !V.fin) { try { const j = await api('rel', quienSoy()); V.j = j; V.net.out = V.net.out.filter(q => q._n > (+j.ack || 0)); } catch (e) { } await new Promise(r => setTimeout(r, 1500)); }   // aviso al rival de que ya estoy volviendo
}, 0);
async function volverAPartida() {   // true = ya estás dentro de la partida
  const V = VIEJA; if (!V) return false;
  for (let i = 0; i < 40 && !V.j && !V.otra; i++) await new Promise(r => setTimeout(r, 100));
  V.fin = true; VIEJA = null; if (V.otra) { window.__rkb = 1; return false; }
  const ms = (V.j && V.j.msgs) || [], fuera = ms.some(m => m.t === 'fin' && m.q), acabada = V.net.pend || ms.some(m => m.t === 'rr' && Array.isArray(m.sc) && Math.max(...m.sc) >= WIN_ROUNDS);
  if (fuera || (!acabada && V.fuera > VUELVE)) {   // demasiado tarde: derrota
    olvidaVuelta(); if (!fuera && V.fuera < 36e5) { VIEJA = V; const b = quienSoy(); VIEJA = null; b.msgs.push({ t: 'quit', _n: V.net.seq + 1 }); api('rel', b).catch(() => { }); }
    if (V.net.online && PROG.rk) { delete PROG.rk; saveProg(); rkPenalty('Has estado fuera más de 30 segundos'); } else if (!V.net.online) setTimeout(() => lobbyWarn('Has perdido el amistoso<small>Has estado fuera más de 30 segundos</small>'), 1200);
    return false;
  }
  try { retoma(V); return true; } catch (e) { logErr(e); console.error(e); NET.volviendo = false; olvidaVuelta(); netClose(false); stopMatch(); $('#versus') && $('#versus').remove(); return false; }
}
function retoma(V) {
  const n = performance.now(); netClose(false); Object.assign(NET, NET0(), V.net, { on: true, rel: true, ending: false, conn: null, peer: null, specs: [], seen: -1e9, seenR: n, oidT: n, okT: n, okL: V.j ? n : 0, volviendo: V, oppAway: 0, oppQuit: false, carga: 0 });
  if (NET.online) { PROG.rk = { t: Date.now(), hidden: 0, quit: 0, err: 0, away: 0 }; saveProg(); }
  Object.assign(G, { mode: V.mode, rule: V.rule, tut: null, tor: 0, boss: false, draft: 0, story: null });
  show('battle'); newMatch(); NET.volviendo = false; guardaVuelta(); pideDonde(); retomaSala();
}
function retomaRonda() {   // lo llama newMatch en vez de la pantalla VS
  const V = NET.volviendo, F = V.foto, fuera = (Date.now() - V.ts) / 1000; if (!F) return startRound();
  const g = JSON.parse(F.g); planFoto = F; Object.assign(G, g, { used: new Set(g.used), speed: 1, state: 'plan' });
  for (const u of F.u) createUnit(u.t, 'p', u.c, u.r, u.l, { cardLv: u.cl, tex: u.tex, um: u.um, uc: u.uc, mk: u.mk, sm: u.sm });
  if (G.planT != null) G.planT = Math.max(.05, G.planT - fuera);
  renderShop(true); hint('¡Has vuelto a la partida!');
  if (V.st === 'plan') return renderHud();
  G.state = 'waiting'; renderHud(); const D = NET.duelo;
  if (V.st === 'waiting' || !D || D.round !== G.round) return hint('Esperando a ' + (NET.oppName || 'tu amigo') + '…');
  NET.my = D.my; NET.opp = D.opp; pvpTry(); timers.forEach(clearTimeout); timers = [];
  if (!NET.host && NET.lastRes && NET.lastRes.round === G.round) NET.hostRes = NET.lastRes;
  beginCombat(); alDia(V.st === 'result' ? 999 : V.sim + fuera - (V.st === 'prefight' ? 2.5 : 1.5));
}
function alDia(t) {   // adelanta el combate, sin pintarlo, hasta el segundo t
  if (G.state !== 'fight') return; let n = 0; G.ff = true;
  try { while (G.state === 'fight' && sim.t < t && !sim.waitHost && n++ < 9000) { withSimRng(() => combatStep(STEP)); for (const u of units) updateUnitVisual(u, STEP); } } finally { G.ff = false; }
  parts = []; fxs = []; shake = 0; G.acc = 0; $('#scene').style.transform = ''; if (G.state === 'fight' && sim.frenzy) { G.speed = FRENZY_SPEED; $('#battleHud').classList.add('frenzy'); }
}
const pideDonde = () => { NET.vT = performance.now(); netSend({ t: 'vuelvo' }); };
function netDonde(m) {   // por dónde va el rival: me pongo exactamente ahí
  const r = +m.r || 0, viaje = Math.min(4, (performance.now() - (NET.vT || performance.now())) / 2000); if (m.p != null) m.p = Math.max(0, m.p - viaje); if (G.state === 'end' || G.screen !== 'battle') return;
  if (r > G.round) { NET.meta = { r, p: m.p, st: m.st, t: performance.now() }; return alDia(999); }
  if (r < G.round) return;
  if (m.st === 'fight' && G.state === 'prefight') { timers.forEach(clearTimeout); timers = []; beginCombat(); }
  if (m.st === 'fight') return alDia((+m.s || 0) + viaje);
  if (m.st === 'result') return alDia(999);
  if (m.p != null && (G.state === 'plan' || G.state === 'waiting') && G.planT != null) G.planT = Math.max(.05, Math.min(G.planT, +m.p));
}
async function retomaSala() {   // vuelve a abrir la conexión directa (mientras tanto, todo va por el servidor)
  const code = NET.code; let Peer; try { Peer = await loadPeer(); } catch (e) { return; }
  const abre = () => {
    if (!NET.on || NET.ending || NET.code !== code) return; const id = 'grevos-' + code.toLowerCase(), peer = NET.host ? new Peer(id, peerOpts()) : new Peer(undefined, peerOpts()); NET.peer = peer; let ok = false;
    peer.on('open', () => { ok = true; if (NET.peer === peer && !NET.host) { NET.re = performance.now(); netReconnect(); } });
    peer.on('connection', c => { if (c.metadata && c.metadata.spec) return specAdd(c); c.on('open', () => { if (NET.peer !== peer || !NET.on) return; netWire(c); NET.seen = NET.oidT = performance.now(); }); });
    peer.on('disconnected', () => { if (NET.peer === peer && !peer.destroyed && ok) try { peer.reconnect(); } catch (e) { } });
    peer.on('error', () => { if (ok || NET.peer !== peer) return; try { peer.destroy(); } catch (e) { } setTimeout(abre, 5000); });   // la sala vieja aún figura ocupada: se reintenta
  }; abre();
}
// cuánto lleva fuera el rival (o yo) y qué pasa a los 30 s
const oido = () => { const n = performance.now(), callado = n - NET.oidT; return Math.max(callado > 6500 ? callado : 0, NET.oppAway ? Date.now() - NET.oppAway : 0); };
setInterval(() => {
  const el = $('#ausente'), vivo = NET.on && NET.rel && !NET.ending && !NET.volviendo && G.screen === 'battle' && G.state !== 'end'; let txt = '';
  if (vivo && !document.hidden) {
    const n = performance.now();
    if (!netOk()) { const s = n - Math.max(NET.oidT, NET.okL, NET.okT); if (s > 8500) txt = s < VUELVE ? `Sin conexión · tienes ${Math.ceil((VUELVE - s) / 1000)} s para volver` : 'Sin conexión…'; if (s > 180000) fueraYo(); }
    else { const f = oido(), tope = VUELVE + (NET.carga ? CARGA_MAX : 0);
      if (f > 1500) txt = NET.carga ? 'Tu rival está volviendo…' : `Tu rival se ha ido · tiene ${Math.max(0, Math.ceil((VUELVE - f) / 1000))} s para volver`;
      if (f > tope && (netDirect() || n - NET.okT > 4000)) { if (NET.pend) { const w = NET.pend; NET.pend = null; endMatch(w); } else ganaPorAbandono(); txt = ''; } }
  }
  if (el.dataset.t !== txt) { el.dataset.t = txt; el.textContent = txt; el.classList.toggle('hide', !txt); }
}, 250);
function ganaPorAbandono() {
  if (!NET.on || NET.ending || G.screen !== 'battle' || G.state === 'end') return;
  timers.forEach(clearTimeout); timers = []; closeInfo(); $('#versus') && $('#versus').remove(); netSend({ t: 'fin', q: 1 }); endMatch('p'); $('#endTitle').textContent = '¡Tu rival ha abandonado!';
}
function fueraYo() {
  if (!NET.on || G.screen !== 'battle' || G.state === 'end') return;
  timers.forEach(clearTimeout); timers = []; closeInfo(); $('#versus') && $('#versus').remove(); G.score.p = Math.min(G.score.p, WIN_ROUNDS - 1); endMatch('e'); $('#endTitle').textContent = 'Has estado fuera demasiado tiempo';
}
const rkWinByQuit = ganaPorAbandono;
let ocultoT = 0;
document.addEventListener('visibilitychange', () => {
  if (!NET.on || NET.ending || NET.volviendo) return; if (document.hidden) ocultoT = Date.now();
  if (rkLive()) { if (document.hidden) PROG.rk.hidden = Date.now(); else { PROG.rk.away = Math.max(PROG.rk.away, Date.now() - PROG.rk.hidden); PROG.rk.hidden = 0; } saveProg(); }
  netSend({ t: 'away', v: document.hidden ? 1 : 0 }); if (!document.hidden && Date.now() - ocultoT > 1500) pideDonde();
});
addEventListener('pagehide', () => { if (!NET.on || NET.ending || NET.volviendo) return; if (rkLive()) { PROG.rk.quit = 1; saveProg(); } netSend({ t: 'away', v: 2 }); guardaVuelta(); if (NET.rel) netRelay(true); });
for (const ev of ['error', 'unhandledrejection']) addEventListener(ev, e => { logErr(e.reason || e.error || e.message); if (PROG.rk) { PROG.rk.err = 1; saveProg(); } });
function ladderResult(won) {   // trofeos: SOLO en el modo Clasificatoria (partidas en directo contra jugadores). Los bots no dan trofeos
  if (!(NET.on && NET.online)) return '';
  seasonCheck();
  const d = won ? TROPHY.win : TROPHY.loss;
  const before = leagueOf(PROG.trophies || 0); PROG.trophies = Math.max(0, (PROG.trophies || 0) + d); PROG.season.best = Math.max(PROG.season.best || 0, PROG.trophies);
  const after = leagueOf(PROG.trophies); let up = '', S = PROG.season; if (after > (S.rew || 0)) { for (let i = (S.rew || 0) + 1; i <= after; i++) up += ' · ' + giveReward(upPrize(i)); S.rew = after; }
  saveProg(); renderLeagueBtn();
  return `<img class="cupi" src="assets/copa.webp" alt="">${d > 0 ? '+' : ''}${d} trofeos (${PROG.trophies})${up}${after > before ? ` · ¡Subes a ${LEAGUES[after].ic} ${LEAGUES[after].n}!` : after < before ? ` · Bajas a ${LEAGUES[after].n}` : ''}`;
}
function renderLeagueBtn() { const b = $('#homeLeague'); if (!b) return; const L = LEAGUES[leagueOf(PROG.trophies || 0)]; b.innerHTML = `${L.ic}<small>${L.n}</small>`; }
function openLeagues() {
  seasonCheck(); sfx.click();
  const tr = PROG.trophies || 0, cur = leagueOf(tr), best = leagueOf(PROG.season.best || 0);
  const el = document.createElement('div'); el.className = 'overlay misbox lgbox';
  el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">Ligas</h2>
    <p class="lgnow o">${LEAGUES[cur].ic} ${LEAGUES[cur].n} · <img class="cupi" src="assets/copa.webp" alt="">${tr}</p><p class="lgsub">La temporada acaba en ${seasonLeft()} día${seasonLeft() === 1 ? '' : 's'}. ${iTip(`Los trofeos solo se ganan en el modo <b>Clasificatoria</b>: ganar da +${TROPHY.win} y perder quita ${-TROPHY.loss}.<br>Al acabar el mes recibes el premio de la liga más alta a la que hayas llegado y, si tienes más de 800 trofeos, pierdes la mitad de lo que pase de 800.`)}</p>
    ${LEAGUES.map((L, i) => { const nx = LEAGUES[i + 1]; return `<div class="lgrow${i === cur ? ' on' : ''}${i <= best ? ' got' : ''}"><span class="lgic">${L.ic}</span><div><b class="o">${L.n}</b><small>${L.t}${nx ? '–' + (nx.t - 1) : '+'} trofeos · premio de fin de mes: ${rewardTxt(LEAGUE_PRIZE[i])}${i ? `<br>Al subir (este mes): ${i <= (PROG.season.rew || 0) ? '✓ ' : ''}${rewardTxt(upPrize(i))}` : ''}</small></div></div>`; }).join('')}</div>`;
  el.querySelector('.mdx').onclick = () => el.remove(); el.onclick = e => { if (e.target === el) el.remove(); };
  document.body.appendChild(el);
}
// PASE DE TEMPORADA: 100 niveles de 150 XP en 2 meses (empieza el 18 de enero, marzo, mayo…, como las temporadas de colección). 5 llaves gratis en todo el pase
const PASS_LV = 100, PASS_STEP = 150, PASS_PRICE = 1000, PASS_XP = { win: 30, loss: 10, mis: 50, wmis: 100 };
// llave en el 1, 25, 50, 75 y 100; en el 8, 18, 28… un cofre (alterna «al azar» y «mínimo azul»; el 98, «mínimo rojo»); el resto, 10 monedas
const passFree = L => L === 1 || L % 25 === 0 ? { key: 1 } : L === 98 ? { box: 'min:roja' } : L % 10 === 8 ? { box: (L - 8) / 10 % 2 === 0 ? 'rand' : 'min:azul' } : { c: 10 };
// PASE PLUS (de pago; servidor: api/_pagos.js). Apagado para los jugadores hasta el lanzamiento: con PLUS_ON = false solo lo ven las cuentas de desarrollo
const PLUS_ON = false, PLUS_PRECIO = '4,99 €', plusVis = () => PLUS_ON || isDevAcc();
// cofre arcoíris en el 1 (personaje nuevo seguro); llave en el 10, 50 y 75; marcos exclusivos en el 25 y el 100; en el 5, 15, 35… un cofre (alterna «mínimo azul» y «mínimo rojo»); el resto, 20 monedas
const passPlus = L => L === 1 ? { box: 'arcoiris' } : L === 10 || L === 50 || L === 75 ? { key: 1 } : L === 25 ? { sf: 'p-temp' } : L === 100 ? { sf: 'p-elite' } : L % 10 === 5 ? { box: (L - 5) / 10 % 2 === 0 ? 'min:azul' : 'min:roja' } : { c: 20 };
const passSum = f => Array.from({ length: PASS_LV }, (_, i) => f(i + 1).c || 0).reduce((a, b) => a + b, 0), passBoxes = f => Array.from({ length: PASS_LV }, (_, i) => f(i + 1).box ? 1 : 0).reduce((a, b) => a + b, 0);
const passIni = (d = new Date()) => { const m = d.getMonth() - (d.getDate() < 18 ? 1 : 0); return new Date(d.getFullYear(), m - Math.abs(m % 2), 18); };   // día 18 de enero, marzo, mayo, julio, septiembre o noviembre
const passFin = () => { const a = passIni(); return new Date(a.getFullYear(), a.getMonth() + 2, 18); }, passLeft = () => Math.max(1, Math.ceil((passFin() - new Date()) / 864e5));
const passKey = () => { const a = passIni(); return 'p' + a.getFullYear() + '-' + (a.getMonth() + 1); };
function passGet() {
  const k = passKey(), P = PROG.pass; if (P && P.k === k) {
    if (!P.v) {   // 27-12: el nivel 1 pasa a dar llave. Quien ya lo había cobrado como monedas la recibe; quien trajo su llave del pase viejo no la repite
      P.v = 2; if (P.deb == null) { if (P.f.includes(1)) P.deb = 1; } else if (!P.f.includes(1)) P.f.push(1);
    }
    return P;
  }
  PROG.pass = { k, v: 2, xp: 0, elite: false, f: [], e: [] };
  // quien venía del pase mensual de 35 niveles conserva su nivel y lo ya cobrado; si tenía llaves sin cobrar (nivel 30) se le guardan en «deb»; la del 1 la cobra en el 1
  if (P && k === 'p2026-11' && ['2026-12', '2027-1'].includes(P.k)) { const L = Math.min(35, Math.floor(P.xp / 100)), f = P.f || []; Object.assign(PROG.pass, { xp: Math.min(5250, Math.round(P.xp * 1.5)), f, deb: L >= 30 && !f.includes(30) ? 1 : 0 }); }
  return PROG.pass;
}
const passLv = () => Math.min(PASS_LV, Math.floor(passGet().xp / PASS_STEP));
function passXp(n) { const P = passGet(), b = passLv(); if (P.seenXp == null) P.seenXp = P.xp; P.xp += n; const a = passLv(); renderPassBadge(); return a > b ? a : 0; }
function renderPassBadge() { const b = $('#homePass'); if (!b) return; const P = passGet(), L = passLv(); let can = P.deb > 0; for (let i = 1; i <= L; i++) if (!P.f.includes(i) || (P.plus && plusVis() && !P.e.includes(i))) can = true; b.classList.toggle('badge', can); syncMenuBadge(); }
// imagen de cada premio: el cofre y las monedas de siempre del juego (el tipo de cofre va escrito debajo: «mín. azul»…)
const passIcon = r => r.sf ? 'assets/pase/' + r.sf + '.webp' : r.key ? 'assets/lab/llave_negra.webp' : r.box ? 'assets/sobre.png' : 'assets/moneda.webp';
const passCap = r => r.sf ? 'Marco' : r.key ? 'Llave' : r.box ? DRAFT_PNAME[r.box].replace('Cofre ', '').replace('mín. ', 'mín. ') : '+' + r.c;
function passFly(from, src, toCoins) {   // el premio sale volando (a las monedas, o hacia arriba si es un cofre) con chispas
  const a = from.getBoundingClientRect(), w = $('#coinNum'), b = toCoins && w && w.offsetParent ? w.getBoundingClientRect() : { left: innerWidth / 2, top: -40, width: 0, height: 0 };
  const im = document.createElement('img'); im.src = src; im.className = 'psfly'; im.style.left = a.left + 'px'; im.style.top = a.top + 'px'; im.style.width = a.width + 'px'; document.body.appendChild(im);
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
  im.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx * .15}px,${dy * .15 - 60}px) scale(1.5)`, opacity: 1, offset: .35 }, { transform: `translate(${dx}px,${dy}px) scale(${toCoins ? .5 : 1.2})`, opacity: toCoins ? .9 : 0 }], { duration: 850, easing: 'cubic-bezier(.4,0,.6,1)' }).onfinish = () => im.remove();
  for (let k = 0; k < 14; k++) {
    const sp = document.createElement('i'); sp.className = 'psspark'; sp.style.left = a.left + a.width / 2 + 'px'; sp.style.top = a.top + a.height / 2 + 'px'; document.body.appendChild(sp);
    const ang = RND() * 6.28, d = 40 + RND() * 60;
    sp.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(ang) * d}px),calc(-50% + ${Math.sin(ang) * d}px)) scale(.2)`, opacity: 0 }], { duration: 500 + RND() * 300, easing: 'ease-out' }).onfinish = () => sp.remove();
  }
}
// dibujos del pase (corona, reloj de arena, flecha, check, candado y estrella)
const PS_CROWN = '<svg class="pscrown" viewBox="0 0 64 52"><path d="M6 18l14 12 12-22 12 22 14-12-5 30H11z" fill="#ffc531" stroke="#a35a00" stroke-width="3" stroke-linejoin="round"/><path d="M11 40h42l-1 8H12z" fill="#f19a12"/><path d="M32 22l6 9-6 9-6-9z" fill="#8b4bff" stroke="#4a1f9a" stroke-width="2"/><circle cx="6" cy="17" r="4" fill="#ffe27a" stroke="#a35a00" stroke-width="2"/><circle cx="58" cy="17" r="4" fill="#ffe27a" stroke="#a35a00" stroke-width="2"/><circle cx="32" cy="7" r="4" fill="#ffe27a" stroke="#a35a00" stroke-width="2"/></svg>';
const PS_GLASS = '<svg class="psglass" viewBox="0 0 24 32"><path d="M3 2h18M3 30h18" stroke="#ffc531" stroke-width="3.5" stroke-linecap="round"/><path d="M5 4c0 8 6 9 6 12s-6 4-6 12h14c0-8-6-9-6-12s6-4 6-12z" fill="#fff3c9" stroke="#e8a21a" stroke-width="2"/><path d="M8 26c1-4 3-5 4-6 1 1 3 2 4 6z" fill="#ffb21a"/><path d="M8 8h8c-1 3-3 4-4 5-1-1-3-2-4-5z" fill="#ffb21a"/></svg>';
const PS_CHEV = '<svg class="pschev" viewBox="0 0 20 28"><path d="M5 4l10 10-10 10" fill="none" stroke="#5a2e00" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 4l10 10-10 10" fill="none" stroke="#ffc531" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PS_CHECK = '<svg class="psst" viewBox="0 0 40 32"><path d="M6 17l9 9L34 6" fill="none" stroke="#5a3aa0" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 17l9 9L34 6" fill="none" stroke="#e9ddff" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PS_LOCK = '<svg class="psst lk" viewBox="0 0 24 28"><path d="M6 12V8a6 6 0 0112 0v4" fill="none" stroke="#2a1450" stroke-width="5"/><path d="M6 12V8a6 6 0 0112 0v4" fill="none" stroke="#cfc4e6" stroke-width="2.6"/><rect x="2.5" y="11" width="19" height="15" rx="4" fill="#ffc531" stroke="#2a1450" stroke-width="2.2"/><circle cx="12" cy="18" r="2.4" fill="#7a4a00"/></svg>';
const PS_STAR = '<svg class="psstar" viewBox="0 0 24 24"><path d="M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6z" fill="#c07bff" stroke="#5a1fa0" stroke-width="1.6" stroke-linejoin="round"/></svg>';
function openPass() {
  seasonCheck(); sfx.click(); const el = document.createElement('div'); el.className = 'overlay misbox passbox';
  const P = passGet(); let shown = P.seenXp == null ? P.xp : Math.min(P.seenXp, P.xp); const gain = P.xp - shown; P.seenXp = P.xp; saveProg();
  const left = passLeft();
  const draw = (keepScroll) => {
    const L = passLv(), old = el.querySelector('.pstrack'), sl = old ? old.scrollLeft : null;
    const st = n => P.f.includes(n) ? 'got' : n <= L ? 'can' : 'lock';
    const PV = plusVis(), nodeP = n => { const r = passPlus(n), s = P.e.includes(n) ? 'got' : P.plus && n <= L ? 'can' : 'lock';   // fila de abajo: premios del Pase Plus
      return `<div class="psplus ${s}"><button class="psmed" data-p="${n}"${s === 'got' ? ' disabled' : ''} aria-label="Plus, nivel ${n}"><span class="pshex"></span><img class="psico${r.box ? ' pssob' : ''}${r.box === 'arcoiris' ? ' psarc' : ''}" src="${passIcon(r)}" alt="">${s === 'got' ? PS_CHECK : s === 'lock' ? PS_LOCK : ''}</button><span class="pscap o">${passCap(r)}</span></div>`; };
    const node = n => { const r = passFree(n), s = st(n), hito = n % 10 === 0 || r.key;
      return `<div class="psnode ${s}${hito ? ' hito' : ''}${n <= L ? ' on' : ''}" data-n="${n}">${n > 1 ? `<i class="psroad${n <= L ? ' on' : ''}"></i>` : ''}
        <button class="psmed"${s === 'can' ? '' : ' disabled'} aria-label="Nivel ${n}"><span class="pshex"></span><img class="psico${r.box ? ' pssob' : ''}${r.box === 'arcoiris' ? ' psarc' : ''}" src="${passIcon(r)}" alt="">${s === 'got' ? PS_CHECK : s === 'lock' ? PS_LOCK : ''}</button>
        <span class="pscap o">${passCap(r)}</span><b class="psn">${n}</b>${PV ? nodeP(n) : ''}</div>`; };
    const nCan = Array.from({ length: L }, (_, i) => i + 1).filter(n => !P.f.includes(n)).length, fin = passFree(PASS_LV), sFin = st(PASS_LV);
    el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button>
      <div class="psban">${PS_CROWN}<h2 class="o">Pase de temporada</h2><button class="psinfo o" aria-label="Cómo funciona">i</button></div>
      <div class="pstop"><div class="pslv">${PS_CROWN}<span class="pslvhex"></span><b class="o" id="psLv">${Math.floor(shown / PASS_STEP)}</b></div>
        <div class="psxp"><small class="o" id="psTxt"></small><div class="psbar"><i id="psFill"></i></div>${gain > 0 ? `<span class="psgain o">+${gain} XP</span>` : ''}</div>
        <div class="pstime o${left <= 3 ? ' red' : ''}">${PS_GLASS}${left} día${left === 1 ? '' : 's'}</div></div>
      <div class="pswrap"><button class="psarr l" aria-label="Anteriores">${PS_CHEV}<small class="o"></small></button>
        <div class="pstrack">${Array.from({ length: PASS_LV }, (_, i) => node(i + 1)).join('')}</div>
        <button class="psarr r" aria-label="Siguientes">${PS_CHEV}<small class="o"></small></button>
        <div class="psfin ${sFin}" title="Premio final"><small class="o">Premio final</small><div class="psped"><i class="psrays"></i><img class="psico" src="${passIcon(fin)}" alt=""></div><b class="o">Nv. ${PASS_LV}</b></div></div>
      ${PV ? (P.plus ? '<p class="pspl o">Pase Plus activado</p>' : `<button class="btn psbuy"><b class="o">Pase Plus</b><small>${PLUS_PRECIO}</small></button>`) : ''}
      ${nCan >= 2 ? `<button class="btn gold psall">Cobrar todo (${nCan})</button>` : ''}
      <i class="psbot">${PS_CROWN}</i></div>`;
    const inf = el.querySelector('.psinfo'); inf.onclick = e => { e.stopPropagation(); sfx.click(); openTip(inf, `Gana XP jugando: victoria +${PASS_XP.win}, derrota +${PASS_XP.loss}, misión diaria +${PASS_XP.mis} y semanal +${PASS_XP.wmis}. Cada ${PASS_STEP} XP subes un nivel y desbloqueas su premio (monedas, un cofre o una llave). Toca un premio brillante para cobrarlo. Si lo completas: ${passSum(passFree)} monedas + ${passBoxes(passFree)} cofres + 5 llaves. Cada pase dura 2 meses.`); };
    el.querySelector('.mdx').onclick = () => el.remove();
    const bu = el.querySelector('.psbuy'); if (bu) bu.onclick = () => plusBuy();
    const tr = el.querySelector('.pstrack'), arrL = el.querySelector('.psarr.l'), arrR = el.querySelector('.psarr.r');
    const goN = (n, smooth) => { const d = tr.querySelector(`.psnode[data-n="${n}"]`); if (d) tr.scrollTo({ left: d.offsetLeft - tr.firstElementChild.offsetLeft - tr.clientWidth / 2 + d.offsetWidth / 2, behavior: smooth ? 'smooth' : 'auto' }); };   // offsetLeft cuenta desde .pswrap (incluye la flecha): se resta el inicio de la pista
    const midN = () => { const c = tr.scrollLeft + tr.clientWidth / 2, w = tr.querySelector('.psnode').offsetWidth; return Math.max(1, Math.min(PASS_LV, Math.round((c - w / 2) / w) + 1)); };
    const prevM = () => { const m = midN(); return m <= 10 ? 1 : m % 10 === 0 ? m - 10 : Math.floor(m / 10) * 10; };
    const nextM = () => Math.min(PASS_LV, (Math.floor(midN() / 10) + 1) * 10);
    const arrows = () => { const m = midN(); arrL.style.visibility = m <= 1 ? 'hidden' : ''; arrR.style.visibility = m >= PASS_LV ? 'hidden' : ''; arrL.querySelector('small').textContent = prevM(); arrR.querySelector('small').textContent = nextM(); };
    arrL.onclick = () => { sfx.click(); goN(prevM(), true); }; arrR.onclick = () => { sfx.click(); goN(nextM(), true); };
    // arrastrar con el dedo o el ratón para moverse por los niveles (con un poco de inercia)
    let dg = null;
    tr.onpointerdown = e => { if (e.button) return; if (e.pointerType === 'mouse') e.preventDefault(); dg = { x: e.clientX, sl: tr.scrollLeft, v: 0, t: performance.now(), lx: e.clientX, moved: false, id: e.pointerId }; tr.style.scrollSnapType = 'none'; };
    tr.onpointermove = e => { if (!dg) return; const dx = e.clientX - dg.x; if (!dg.moved && Math.abs(dx) > 6) { dg.moved = true; try { tr.setPointerCapture(dg.id); } catch (er) { } } if (!dg.moved) return;
      const now = performance.now(); dg.v = (e.clientX - dg.lx) / Math.max(1, now - dg.t); dg.lx = e.clientX; dg.t = now; tr.scrollLeft = dg.sl - dx; };
    const dgEnd = () => { if (!dg) return; const d = dg; dg = null; if (!d.moved) { tr.style.scrollSnapType = ''; return; }
      tr._noClick = true; setTimeout(() => tr._noClick = false, 80);   // soltar tras arrastrar no cobra el premio
      let v = d.v * 16; const glide = () => { if (Math.abs(v) < .5) { tr.style.scrollSnapType = ''; return; } tr.scrollLeft -= v; v *= .92; requestAnimationFrame(glide); }; glide(); };
    tr.onpointerup = dgEnd; tr.onpointercancel = dgEnd; tr.addEventListener('click', ev => { if (tr._noClick) { ev.stopPropagation(); ev.preventDefault(); } }, true);
    tr.onscroll = arrows; el.querySelector('.psfin').onclick = () => { sfx.click(); goN(PASS_LV, true); };
    // llave a elegir (niveles 1, 25, 50, 75 y 100): primero eliges cuál y entonces se cobra
    const claimKey = (n, next) => pickKey(k => { if (P.f.includes(n)) return; P.f.push(n); addKey(k); saveProg(); sfx.merge(); renderPassBadge(); draw(true); lobbyWarn(`¡${LLAVES[k].name}!<small>Úsala en el laboratorio de la tienda</small>`); if (next) next(); });
    const claim = (n, quiet) => { if (P.f.includes(n) || n > passLv()) return ''; const d = tr.querySelector(`.psnode[data-n="${n}"] .psmed`), r = passFree(n);
      passFly(d, passIcon(r), !r.box); P.f.push(n); const t = giveReward(r); saveProg(); renderWallet(); sfx.merge(); return t; };
    tr.querySelectorAll('.psnode.can .psmed').forEach(b => b.onclick = () => { const n = +b.closest('.psnode').dataset.n, r = passFree(n); if (r.key) { sfx.click(); return claimKey(n); } claim(n); renderPassBadge(); setTimeout(() => draw(true), 380); if (r.box) setTimeout(() => lobbyWarn('¡Premio!<small>' + DRAFT_PNAME[r.box] + '. El cofre se abre en el inicio</small>'), 500); });
    tr.querySelectorAll('.psplus .psmed').forEach(b => b.onclick = () => { const n = +b.dataset.p, r = passPlus(n); if (P.e.includes(n)) return; if (!P.plus) { sfx.click(); return plusBuy(); } if (n > passLv()) return sfx.no();
      const ya = t => { P.e.push(n); saveProg(); sfx.merge(); renderPassBadge(); if (t) lobbyWarn(t); };
      if (r.key) { sfx.click(); return pickKey(k => { if (P.e.includes(n)) return; addKey(k); ya(`¡${LLAVES[k].name}!<small>Úsala en el laboratorio de la tienda</small>`); draw(true); }); }
      passFly(b, passIcon(r), !!r.c); const t = giveReward(r); ya(r.c ? '' : `¡Premio!<small>${t}</small>`); renderWallet(); setTimeout(() => draw(true), 380); });
    const all = el.querySelector('.psall'); if (all) all.onclick = () => { all.disabled = true; const pend = Array.from({ length: passLv() }, (_, i) => i + 1).filter(n => !P.f.includes(n)), list = pend.filter(n => !passFree(n).key), kn = pend.filter(n => passFree(n).key), keys = () => { if (kn.length) claimKey(kn.shift(), keys); }; let box = 0; if (!list.length) { all.disabled = false; return keys(); }
      list.forEach((n, k) => setTimeout(() => { goN(n, true); setTimeout(() => { if (passFree(n).box) box++; claim(n); if (k === list.length - 1) { renderPassBadge(); setTimeout(() => { draw(true); keys(); if (box) lobbyWarn('¡Premios cobrados!<small>' + box + ' cofre' + (box > 1 ? 's' : '') + '. Se abren en el inicio</small>'); }, 500); } }, 120); }, k * 260)); };
    if (keepScroll && sl != null) tr.scrollLeft = sl; else { const f = tr.querySelector('.psnode.can') || tr.querySelector(`.psnode[data-n="${Math.max(1, Math.min(PASS_LV, L + 1))}"]`); requestAnimationFrame(() => { goN(+f.dataset.n); arrows(); }); }
    arrows(); setXp(shown);
  };
  const setXp = x => { const lv = Math.min(PASS_LV, Math.floor(x / PASS_STEP)), r = x - lv * PASS_STEP; const f = el.querySelector('#psFill'); if (!f) return;
    f.style.width = (lv >= PASS_LV ? 100 : r / PASS_STEP * 100) + '%'; el.querySelector('#psLv').textContent = lv; el.querySelector('#psTxt').textContent = lv >= PASS_LV ? '¡Completo!' : `${r}/${PASS_STEP} XP`; };
  draw(); el.onclick = e => { if (e.target === el) el.remove(); }; document.body.appendChild(el);
  if (plusVis() && !P.plus) plusMira().then(ok => { if (ok && el.isConnected) draw(true); });
  const debe = () => { if (P.deb > 0) pickKey(k => { if (!(P.deb > 0)) return; P.deb--; addKey(k); saveProg(); sfx.merge(); renderPassBadge(); lobbyWarn(`¡${LLAVES[k].name}!<small>Úsala en el laboratorio de la tienda</small>`); debe(); }); }; debe();   // llaves que quedaron sin cobrar del pase anterior
  if (gain > 0) { const a = shown, t0 = performance.now(), D = 900 + Math.min(1200, gain * 4); const step = t => { const k = Math.min(1, (t - t0 - 350) / D); if (k > 0) { shown = Math.round(a + gain * (1 - Math.pow(1 - k, 3))); setXp(shown); } if (k < 1 && el.isConnected) requestAnimationFrame(step); }; requestAnimationFrame(step); }
}
// COMPRA DEL PASE PLUS: el servidor crea el pago en Stripe, el jugador paga en su página y al volver el servidor confirma con Stripe que está pagado (el juego nunca ve la tarjeta)
async function plusMira() {   // ¿está pagado el pase de ahora?
  if (!PROG.account) return false; const r = await api('pagos').catch(() => null), P = passGet(); if (!r || !(r.plus || []).includes(P.k)) return false;
  if (!P.plus) { P.plus = true; saveProg(); renderPassBadge(); } return true;
}
function plusBuy() {
  sfx.click(); if (!PROG.account) { sfx.no(); return lobbyWarn('Primero crea tu cuenta<small>Así tu compra queda guardada</small>'); }
  const n = f => Array.from({ length: PASS_LV }, (_, i) => passPlus(i + 1)).filter(f).length, el = document.createElement('div'); el.className = 'overlay labinfo plusbox';
  el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button>${PS_CROWN}<h2 class="o">Pase Plus</h2><p class="note">Más premios en los mismos 100 niveles, además de los gratis:</p>
    <div class="pluarc"><img src="assets/sobre.png" alt=""><div><b class="o">Cofre arcoíris</b><small>${TYPES.some(t => !owns(t)) ? 'Personaje nuevo garantizado, en el nivel 1' : 'Ya tienes todos los personajes: te dará 30 cartas y monedas'}</small></div></div>
    <ul class="pluli"><li><b>${n(r => r.key)}</b> llaves</li><li><b>${n(r => r.box && r.box !== 'arcoiris')}</b> cofres más</li><li><b>${passSum(passPlus)}</b> monedas</li><li><b>${n(r => r.sf)}</b> marcos exclusivos</li></ul>
    <p class="note">Vale para este pase: quedan ${passLeft()} días. Al comprarlo cobras también los niveles que ya tienes.</p>
    <label class="pluok"><input type="checkbox"> <span>Quiero recibirlo ya y sé que, al activarse, pierdo el derecho a desistir de la compra. Si soy menor, tengo permiso de mis padres.</span></label>
    <button class="btn green plugo" disabled>Comprar por ${PLUS_PRECIO}</button></div>`;
  const go = el.querySelector('.plugo'), ck = el.querySelector('input'); ck.onchange = () => { go.disabled = !ck.checked; };
  el.querySelector('.mdx').onclick = () => el.remove(); el.onclick = e => { if (e.target === el) el.remove(); };
  go.onclick = async () => { go.disabled = true; try { const r = await api('comprar', { pase: passKey(), web: location.origin }); location.href = r.url; } catch (e) { sfx.no(); lobbyWarn(e.message || 'No se pudo conectar'); go.disabled = !ck.checked; } };
  document.body.appendChild(el);
}
setTimeout(async () => {   // vuelta de la página de pago
  const v = new URLSearchParams(location.search).get('pago'); if (!v) return; history.replaceState(null, '', location.pathname);
  if (v !== 'ok') return lobbyWarn('Compra cancelada<small>No se ha cobrado nada</small>');
  for (let i = 0; i < 5; i++) { if (await plusMira()) { sfx.merge(); lobbyWarn('¡Pase Plus activado!<small>Gracias por tu compra. Abre el pase y cobra tus premios</small>'); return; } await new Promise(z => setTimeout(z, 2500)); }
  lobbyWarn('Estamos confirmando el pago<small>Abre el pase dentro de unos minutos</small>');
}, 1500);
$('#homePass').onclick = () => { initAudio(); openPass(); };
$('#homeLeague').onclick = () => { initAudio(); openLeagues(); };
setTimeout(() => { seasonCheck(); renderLeagueBtn(); renderPassBadge(); }, 0);

/* ---------- CREACIÓN DE MAPAS: montas los dos equipos y ves quién gana (una sola pelea, sin premios) ---------- */
function openMapEditor() {
  document.querySelectorAll('.overlay.mapbox').forEach(x => x.remove());
  const S = G.mapSpec || { p: [{ t: deckTypes()[0] || 'bushi', s: 1, l: 1 }], e: [{ t: 'orion', s: 1, l: 3 }] }; G.mapSpec = S;
  const el = document.createElement('div'); el.className = 'overlay mapbox';
  const opts = sel => Object.keys(CHARS).map(t => `<option value="${t}"${t === sel ? ' selected' : ''}>${CHARS[t].name}</option>`).join('');
  const num = (n, sel, pre) => Array.from({ length: n }, (_, i) => `<option value="${i + 1}"${i + 1 === sel ? ' selected' : ''}>${pre}${i + 1}</option>`).join('');
  const draw = () => {
    const side = (k, title) => `<h3 class="sub o">${title}</h3>` + S[k].map((o, i) => `<div class="maprow" data-k="${k}" data-i="${i}"><select data-f="t">${opts(o.t)}</select><select data-f="s">${num(3, o.s, '★')}</select><select data-f="l">${num(10, o.l, 'Nv ')}</select><button class="mapdel" aria-label="Quitar">✕</button></div>`).join('') + (S[k].length < 6 ? `<button class="btn blue mapadd" data-k="${k}">+ Añadir</button>` : '');
    el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">Creación de mapas ${iTip('★ = estrellas · Nv = nivel de la carta. Hasta 6 por equipo. No da premios ni trofeos.')}</h2>${side('p', 'Tu equipo')}${side('e', 'Rival')}<button class="btn green" id="mapGo">Luchar</button></div>`;
    el.querySelector('.mdx').onclick = () => el.remove();
    el.querySelectorAll('.maprow select').forEach(se => se.onchange = () => { const r = se.closest('.maprow'), o = S[r.dataset.k][+r.dataset.i], f = se.dataset.f; o[f] = f === 't' ? se.value : +se.value; if (f === 't' && r.dataset.k === 'p') { o.l = cardLv(o.t) || 1; draw(); } });   // tu equipo: arranca con el nivel de carta que tienes en el bestiario
    el.querySelectorAll('.mapdel').forEach(b => b.onclick = () => { const r = b.closest('.maprow'), l = S[r.dataset.k]; if (l.length < 2) return sfx.no(); sfx.click(); l.splice(+r.dataset.i, 1); draw(); });
    el.querySelectorAll('.mapadd').forEach(b => b.onclick = () => { sfx.click(); S[b.dataset.k].push({ t: 'bushi', s: 1, l: b.dataset.k === 'p' ? (cardLv('bushi') || 1) : 1 }); draw(); });
    el.querySelector('#mapGo').onclick = () => { initAudio(); sfx.click(); el.remove(); sandboxPlay(JSON.parse(JSON.stringify(S))); };
  };
  draw(); document.body.appendChild(el);
}
function sandboxPlay(spec) { G.sandbox = spec; G.tut = null; G.tor = 0; G.boss = false; G.draft = 0; G.rule = ''; closeModes(); show('battle'); newMatch(); }
/* ---------- MENÚ (☰): historial de tus últimas partidas y estadísticas de todos ---------- */
const MODE_LBL = { entreno: 'Entreno', torneo: 'Torneo', jefe: 'Jefe', amistoso: 'Amistoso', online: 'Clasificatoria', draft: 'Draft' };
const myDeckInfo = () => deckTypes().map(t => [t, (COLLECTION[t] || {}).level || 1]);
function openOppDeck(r) {   // el mazo que usó el rival en una clasificatoria, con sus niveles; se puede copiar
  const d = (r.oppDeck || []).filter(x => CHARS[x[0]]), el = document.createElement('div'); el.className = 'overlay misbox oppbox';
  el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">Mazo de rival</h2><p class="mdtx small">${(r.opp && r.opp.name) || ''}</p><div class="oppdeck">${d.map(([t, l]) => `<div class="${owns(t) ? '' : 'no'}"><img src="${src(t, 'pose')}" alt=""><b class="o">${CHARS[t].name}</b><small>Nivel ${l}</small></div>`).join('')}</div><button class="btn green" id="oppCopy">Copiar mazo</button></div>`;
  el.querySelector('.mdx').onclick = () => el.remove(); el.onclick = e => { if (e.target === el) el.remove(); };
  el.querySelector('#oppCopy').onclick = () => {
    const mine = d.map(x => x[0]).filter(owns), miss = d.length - mine.length;
    if (!mine.length) { sfx.no(); return lobbyWarn('No tienes ninguno de esos personajes'); }
    if (!confirm('¿Cambiar tu mazo ' + (PROG.deck + 1) + ' por este?')) return;
    PROG.decks[PROG.deck] = mine; saveProg(); syncHomeDeck(); renderHomeDeck(); sfx.merge(); el.remove();
    lobbyWarn('¡Mazo copiado!' + (miss ? `<small>Te faltan ${miss} personajes: complétalo en Mazos</small>` : ''));
  };
  document.body.appendChild(el);
}
function openHistPanel(tab = 'hist') {
  sfx.click(); document.querySelectorAll('.overlay.menubox').forEach(x => x.remove());
  const el = document.createElement('div'); el.className = 'overlay misbox menubox';
  const draw = () => {
    const H = (PROG.hist || []).slice(0, 10);
    const hist = H.length ? H.map((r, i) => { const d = new Date(r.when); return `<div class="hrow ${r.win ? 'w' : 'l'}"><div><b class="o">${r.win ? 'Victoria' : 'Derrota'}${r.score ? ' ' + r.score[0] + '-' + r.score[1] : ''}</b><small>vs ${(r.opp && r.opp.name) || '?'} · ${MODE_LBL[r.mode] || r.mode || ''} · ${d.toLocaleDateString('es')} ${d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}</small></div><button class="btn green hview" data-i="${i}" title="Ver repetición">${ic('ver')}</button><button class="btn blue hsend" data-i="${i}" title="Enviar a un amigo">${ic('enviar')}</button>${r.oppDeck && r.oppDeck.length ? `<button class="btn gold hdeck" data-i="${i}" title="Mazo del rival">${ic('cartas')}</button>` : ''}</div>`; }).join('') : '<p class="mdtx small">Aún no hay partidas guardadas. Juega una y aparecerá aquí.</p>';
    el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">Historial</h2><div class="rktabs" id="mnTabs"><button data-k="hist" class="${tab === 'hist' ? 'on' : ''}">Historial</button><button data-k="glob" class="${tab === 'glob' ? 'on' : ''}">Global</button></div><div id="mnBody">${tab === 'hist' ? hist : '<p class="mdtx small">Cargando…</p>'}</div></div>`;
    el.querySelector('.mdx').onclick = () => el.remove();
    el.querySelectorAll('#mnTabs button').forEach(b => b.onclick = () => { sfx.click(); tab = b.dataset.k; draw(); });
    el.querySelectorAll('.hview').forEach(b => b.onclick = () => { sfx.click(); el.remove(); watchStart(PROG.hist[+b.dataset.i], false); });
    el.querySelectorAll('.hdeck').forEach(b => b.onclick = () => { sfx.click(); openOppDeck(PROG.hist[+b.dataset.i]); });
    el.querySelectorAll('.hsend').forEach(b => b.onclick = () => { sfx.click(); shareReplay(PROG.hist[+b.dataset.i]); });
    if (tab === 'glob') globHtml().then(h => { const bd = el.querySelector('#mnBody'); if (bd && tab === 'glob') bd.innerHTML = h; });
  };
  draw(); el.onclick = e => { if (e.target === el) el.remove(); }; document.body.appendChild(el);
}
async function globHtml() {
  try {
    const s = await api('statGet'), ids = Object.keys(s.uses || {}).filter(t => CHARS[t]);
    if (!ids.length) return '<p class="mdtx small">Aún no hay datos esta semana.</p>';
    const rate = t => Math.round(100 * (s.wins[t] || 0) / s.uses[t]), top = ids.slice().sort((a, b) => s.uses[b] - s.uses[a]).slice(0, 5);
    const best = ids.filter(t => s.uses[t] >= Math.max(3, s.games * .02)).sort((a, b) => rate(b) - rate(a)).slice(0, 5);
    const row = (t, txt) => `<div class="grow"><img src="${src(t, 'pose')}" alt=""><b class="o">${CHARS[t].name}</b><small>${txt}</small></div>`;
    return `<p class="mdtx small">Esta semana · ${s.games} partidas de todos los jugadores</p><h3 class="sub o">Más usados</h3>${top.map(t => row(t, s.uses[t] + ' partidas')).join('')}<h3 class="sub o">Más victoriosos</h3>${best.map(t => row(t, rate(t) + ' % de victorias')).join('') || '<p class="mdtx small">Faltan partidas</p>'}`;
  } catch (e) { return '<p class="mdtx small">No se pudo cargar</p>'; }
}
function syncMenuBadge() { $('#homeMenu').classList.toggle('badge', $('#homeMis').classList.contains('badge') || calPuede()); }
function openHomeMenu() {
  sfx.click(); const old = document.querySelector('.dropscrim'); if (old) { old.remove(); return; }
  const el = document.createElement('div'); el.className = 'dropscrim';
  const bd = id => $(id).classList.contains('badge') ? '<i class="dot"></i>' : '';
  const r = $('#homeMenu').getBoundingClientRect();
  el.innerHTML = `<div class="dropmenu" style="top:${Math.round(r.bottom + 8)}px;right:${Math.max(10, Math.round(innerWidth - r.right))}px">
    <button data-k="hist"><span>${ic('reloj')}</span><b class="o">Historial</b></button>
    <button data-k="league"><span>${LEAGUES[leagueOf(PROG.trophies || 0)].ic}</span><b class="o">Liga</b></button>
    <button data-k="cal"><span>${ic('calendario')}</span><b class="o">Calendario</b>${calPuede() ? '<i class="dot"></i>' : ''}</button>
    <button data-k="mis"><span>${ic('lista')}</span><b class="o">Misiones</b>${bd('#homeMis')}</button></div>`;
  el.onclick = e => { if (e.target === el) el.remove(); };
  el.querySelectorAll('.dropmenu button').forEach(b => b.onclick = () => { const k = b.dataset.k; el.remove(); initAudio(); if (k === 'league') openLeagues(); else if (k === 'mis') openMissions(); else if (k === 'cal') openCal(); else openHistPanel(); });
  document.body.appendChild(el);
}
$('#homeMenu').onclick = () => { initAudio(); openHomeMenu(); };
function openMyStats() {
  sfx.click(); document.querySelectorAll('.overlay.statbox').forEach(x => x.remove());
  const amigo = PFVIEW, pr = amigo ? amigo.profile || {} : myProfile();   // las tuyas o las del amigo que estás viendo
  const g = pr.games || 0, w = pr.gwins || 0, tr = pr.trophies || 0, L = LEAGUES[leagueOf(tr)], jefe = amigo ? (String(pr.bossWk) === String(dayKey()) ? pr.bossPct || 0 : 0) : bossWeek().best;
  const top = String(pr.top || '').split(',').map(x => x.split(':')).filter(([t]) => CHARS[t]).map(([t, n]) => [t, +n || 0]);
  const el = document.createElement('div'); el.className = 'overlay misbox statbox';
  el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">${amigo ? 'Estadísticas de ' + escH(amigo.name) : 'Tus estadísticas'}</h2>
    <div class="stgrid"><div><b class="o">${g}</b><small>Partidas</small></div><div><b class="o">${g ? Math.round(100 * w / g) : 0} %</b><small>Victorias</small></div><div><b class="o">${pr.bestStreak || 0}</b><small>Mejor racha</small></div><div><b class="o">${L.ic} ${tr}</b><small>${L.n}</small></div><div><b class="o">${jefe} %</b><small>Mejor jefe</small></div><div><b class="o">${pr.used || 0}</b><small>Personajes usados</small></div></div>
    <h3 class="sub o">Más usados</h3>${top.length ? top.map(([t, n]) => `<div class="grow"><img src="${src(t, 'pose')}" alt=""><b class="o">${CHARS[t].name}</b><small>${n} partidas</small></div>`).join('') : `<p class="mdtx small">${amigo ? 'Todavía no ha jugado ninguna partida.' : 'Juega para ver tus favoritos.'}</p>`}</div>`;
  el.querySelector('.mdx').onclick = () => el.remove(); el.onclick = e => { if (e.target === el) el.remove(); }; document.body.appendChild(el);
}
$('#pfStats').onclick = openMyStats;
function sandboxBegin() {
  const S = G.sandbox; document.body.classList.add('watching');
  for (const u of units.slice()) removeUnit(u);
  const PC = [[2, 2], [1, 3], [3, 3], [0, 3], [4, 3], [2, 1]];
  S.p.forEach((o, i) => createUnit(o.t, 'p', PC[i][0], PC[i][1], o.s, { cardLv: o.l }));
  S.e.forEach((o, i) => createUnit(o.t, 'e', PC[i][0], ROWS - 1 - PC[i][1], o.s, { cardLv: o.l }));
  G.round = 1; $('#roundLbl').textContent = 'Mapa'; G.state = 'plan'; renderHud();
  hint('Arrastra los personajes (tuyos y del rival) a la casilla que quieras');
  let b = $('#sbStart'); if (b) b.remove();
  b = document.createElement('button'); b.id = 'sbStart'; b.className = 'btn green'; b.textContent = '▶ Empezar';
  b.onclick = () => { sfx.click(); b.remove(); hint(''); beginCombat(); }; document.body.appendChild(b);
}
function sandboxEnd(cw) {
  G.state = 'result';
  setTimeout(() => {
    G.state = 'end'; $('#endTitle').textContent = cw === 'p' ? '¡GANA TU EQUIPO!' : 'GANA EL RIVAL'; $('#endScore').textContent = 'Creación de mapas';
    $('#endPack').classList.add('hide'); $('#endRep').classList.add('hide'); $('#again').classList.remove('hide'); $('#again').textContent = 'Repetir'; $('#end').classList.remove('hide');
  }, 1800);
}

/* ---------- DRAFT: pagas la entrada, eliges 6 veces 1 carta de 3 (de todos los personajes, a nivel 5) y juegas hasta 5 partidas.
   Pierdes una y se acaba. Cuantas más ganes, mejor sobre… y más fuerte el rival. ---------- */
const DRAFT_COST = 100, DRAFT_MY_LV = 10, DRAFT_MAX = 10, DRAFT_LV = Array(DRAFT_MAX).fill(DRAFT_MY_LV);   // el rival tiene tu mismo nivel
const DRAFT_PRIZE = [null, 'normal', 'azul', 'roja', 'dorada', 'arcoiris'];
const DRAFT_W0 = [50, 30, 15, 4, 1], DRAFT_W10 = [0, 0, 62, 30, 8];   // % de normal/azul/roja/dorada/arcoíris con 0 y con 10 victorias (entre medias sube poco a poco)
const draftOdds = w => { const k = Math.min(1, w / DRAFT_MAX); return DRAFT_W0.map((a, i) => a + (DRAFT_W10[i] - a) * k); };
const draftRoll = w => { if (w < 1) return null; const o = draftOdds(w); let r = RND() * 100; for (let i = 0; i < 5; i++) { r -= o[i]; if (r < 0) return DRAFT_PRIZE[i + 1]; } return 'roja'; };
const DRAFT_PNAME = { normal: 'Cofre normal', azul: 'Cofre azul', roja: 'Cofre rojo', dorada: 'Cofre dorado', arcoiris: 'Cofre arcoíris', rand: 'Cofre al azar', 'min:azul': 'Cofre mín. azul', 'min:roja': 'Cofre mín. rojo', 'min:dorada': 'Cofre mín. dorado' };
function draftPrize(w) {   // da el sobre que toca por las victorias y cierra el draft
  const t = draftRoll(w); PROG.draft = null;
  if (t) { PROG.packs = (PROG.packs || 0) + 1; PROG.packQ = [...(PROG.packQ || []), t]; precargarSobre(); }
  saveProg(); return t;
}
function draftResult(won) {
  const d = PROG.draft; if (!d) return '';
  if (won) { d.w++; d.out = false; saveProg(); if (d.w < DRAFT_MAX) return `<span>¡Victoria ${d.w} de ${DRAFT_MAX}!<small>Cada victoria mejora tu sobre. Si paras o pierdes ahora: ${Math.round(draftOdds(d.w).slice(2).reduce((a, b) => a + b))} % de sobre rojo o mejor</small></span>`; }
  const w = d.w, t = draftPrize(w);
  return t ? `<img src="assets/sobre.png" alt=""><span>${w >= DRAFT_MAX ? '¡Draft completado!' : 'Fin del draft'} · ${w} victoria${w === 1 ? '' : 's'}<small>Te llevas: ${DRAFT_PNAME[t]}. Se abrirá al volver al menú</small></span>` : '<span>Fin del draft<small>Sin victorias no hay premio. ¡Prueba otra vez!</small></span>';
}
function draftPlay() {   // siguiente partida del draft (si sales a mitad, cuenta como perdida)
  const d = PROG.draft; if (!d) return;
  d.out = true; saveProg(); closeModes();
  G.draft = d.w + 1; G.tut = null; G.tor = 0; G.boss = false; G.rule = '';
  const pool = TYPES.slice().sort(() => RND() - .5); G.draftBot = pool.slice(0, DECK_MAX);
  sfx.click(); show('battle'); newMatch();
}
function draftBox(html) {
  document.querySelectorAll('.overlay.draftbox').forEach(x => x.remove());
  const el = document.createElement('div'); el.className = 'overlay draftbox'; el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button>${html}</div>`;
  el.querySelector('.mdx').onclick = () => el.remove(); document.body.appendChild(el); return el;
}
function draftCard(t) { const ch = CHARS[t]; return `<div class="dcard" data-t="${t}" style="--fam:${ch.color};--trio:${trioC(t)}"><img src="${src(t, 'pose')}" alt=""${cardZ(t)}><div class="dcost">${ch.cost}</div><div class="dlv">Nv.${DRAFT_MY_LV}</div><div class="band"><div class="nm">${ch.name}</div></div></div>`; }
function openDraft() {
  const d = PROG.draft;
  if (d && d.out) {   // saliste a mitad de una partida: cuenta como perdida
    const w = d.w, t = draftPrize(w); lobbyWarn(t ? `Draft terminado con ${w} victoria${w === 1 ? '' : 's'}<small>Te llevas: ${DRAFT_PNAME[t]}</small>` : 'Draft terminado sin victorias'); renderWallet(); return;
  }
  if (d && d.deck.length === DECK_MAX) {
    const el = draftBox(`<h2 class="o">Draft</h2><p class="dftx">Llevas <b>${d.w}</b> de ${DRAFT_MAX} victorias · rival a tu mismo nivel (<b>${DRAFT_MY_LV}</b>)</p><div class="dfdeck">${d.deck.map(draftCard).join('')}</div><button class="btn green" id="dfGo">Jugar partida ${d.w + 1}</button><button class="btn gray" id="dfStop">Retirarme y cobrar</button>`);
    el.querySelector('#dfGo').onclick = () => { el.remove(); draftPlay(); };
    el.querySelector('#dfStop').onclick = () => { sfx.click(); el.remove(); const t = draftPrize(d.w); lobbyWarn(t ? `Te llevas: ${DRAFT_PNAME[t]}<small>Se abrirá en el inicio</small>` : 'Draft cancelado sin premio'); };
    return;
  }
  if (d) return draftPick();
  const pc = w => draftOdds(w).map(x => Math.round(x)), rows = [1, 3, 5, 7, 9, 10].map(w => `<tr><td>${w}</td>${pc(w).map(x => `<td>${x}</td>`).join('')}</tr>`).join('');
  const el = draftBox(`<h2 class="o">Draft</h2><p class="dftx">Elige 6 veces 1 carta entre 3, de <b>todos</b> los personajes (a nivel ${DRAFT_MY_LV}). Luego juega hasta ${DRAFT_MAX} partidas contra bots de tu mismo nivel: si pierdes una, se acaba. Cuantas más ganes, más probabilidad de sobres mejores; con ${DRAFT_MAX} victorias, <b>mínimo rojo</b>.</p>
    <table class="dftab"><tr><th>Vict.</th><th>Normal</th><th>Azul</th><th>Rojo</th><th>Dorado</th><th>Arcoíris</th></tr>${rows}</table><p class="dftx"><small>Porcentajes (%) del sobre que te llevas al terminar.</small></p>
    <button class="btn gold" id="dfPay"><img src="assets/moneda.webp" alt="" class="dfcoin"> Entrar por ${DRAFT_COST}</button>`);
  el.querySelector('#dfPay').onclick = () => {
    if (PROG.coins < DRAFT_COST) { sfx.no(); return lobbyWarn('No tienes monedas suficientes<small>La entrada cuesta ' + DRAFT_COST + '</small>'); }
    PROG.coins -= DRAFT_COST; PROG.draft = { deck: [], w: 0, out: false }; saveProg(); renderWallet(); sfx.merge(); el.remove(); draftPick();
  };
}
function draftPick() {
  const d = PROG.draft; if (!d) return;
  if (d.deck.length >= DECK_MAX) return openDraft();
  if (!d.opts) { d.opts = TYPES.filter(t => !d.deck.includes(t)).sort(() => RND() - .5).slice(0, 3); saveProg(); }   // las 3 opciones se guardan: recargar no cambia la elección
  const back = `<div class="dback"><span>?</span></div>`;
  const el = draftBox(`<h2 class="o">Elige carta ${d.deck.length + 1} de ${DECK_MAX}</h2><p class="dftx" id="dfHint">Toca las 3 cartas para darles la vuelta</p><div class="dfopts">${d.opts.map(t => `<div class="dflip" data-t="${t}"><div class="dfin"><div class="dface dfb">${back}</div><div class="dface dff">${draftCard(t)}</div></div></div>`).join('')}</div><button class="btn green hide" id="dfOk">Confirmar</button>${d.deck.length ? `<div class="dfdeck small">${d.deck.map(draftCard).join('')}</div>` : ''}`);
  const fl = [...el.querySelectorAll('.dflip')], hint = el.querySelector('#dfHint'), ok = el.querySelector('#dfOk'); let sel = null;
  const upd = () => { const n = fl.filter(f => f.classList.contains('open')).length; if (sel) { hint.textContent = '¿Seguro que quieres a ' + CHARS[sel].name + '?'; } else hint.textContent = n < 3 ? `Toca las 3 cartas para darles la vuelta (${n}/3)` : 'Toca la carta que quieras y confirma'; ok.classList.toggle('hide', !sel); };
  fl.forEach(f => f.onclick = () => {
    sfx.click();
    if (!f.classList.contains('open')) { f.classList.add('open'); return upd(); }
    if (fl.filter(x => x.classList.contains('open')).length < 3) return;   // primero se miran las 3
    sel = f.dataset.t; fl.forEach(x => x.classList.toggle('sel', x === f)); upd();
  });
  ok.onclick = () => { if (!sel) return; sfx.merge(); d.deck.push(sel); d.opts = null; saveProg(); el.remove(); draftPick(); };
}

/* ---------- TORNEO DIARIO: 5 fases contra bots, cada vez más fuertes. Se reinicia cada día ----------
   Fase 1-4: un sobre al azar al ganar · Fase 5: un personaje nuevo al azar. Una sola vida al día: si pierdes (o abandonas), se acaba hasta mañana.
   Cada fase de cada día tiene un mazo de bot fijo (sale de la fecha), así todos los jugadores se enfrentan al mismo. */
const TOR_LV = [[1, 2], [3, 4], [5, 6], [7, 8], [9, 10]];   // nivel de carta de los bots en cada fase
function torFase() { const d = dayKey(); if (!PROG.tor || PROG.tor.day !== d) { PROG.tor = { day: d, f: 1 }; saveProg(); } return PROG.tor.f; }
const torOut = () => { torFase(); return !!PROG.tor.out; };   // ya perdiste hoy
function torDeck(f) {   // mazo del bot de la fase f de hoy: 6 personajes y su nivel de carta, iguales para todos
  const R = mulberry(hashStr('torneo:' + dayKey() + ':' + f)), all = TYPES.slice();
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  const [a, b] = TOR_LV[f - 1], deck = all.slice(0, DECK_MAX), lv = {};
  for (const t of deck) lv[t] = a + Math.floor(R() * (b - a + 1));
  return { deck, lv };
}
function torWin(f) {
  torFase(); if (PROG.tor.f !== f) return '';
  PROG.tor.f = f + 1; PROG.tor.out = false; missionEvent('tor', 1); syncProfile(); let txt = ''; PROG.packs = PROG.packs || 0;
  if (f === 5) {
    PROG.packs++; PROG.packQ = [...(PROG.packQ || []), 'min:roja']; precargarSobre(); txt = '<img src="assets/sobre.png" alt=""><span>¡Torneo completado!<small>Te llevas un sobre mínimo rojo</small></span>';
  }
  saveProg(); return txt;
}
function lobbyWarn(html) {   // aviso rojo en el lobby
  document.querySelectorAll('.lobbyWarn').forEach(x => x.remove());
  const el = document.createElement('div'); el.className = 'lobbyWarn o'; el.innerHTML = html; document.body.appendChild(el);
  el.onclick = () => el.remove(); setTimeout(() => el.classList.add('out'), 3200); setTimeout(() => el.remove(), 3700);
}
function renderTorneo() {
  const b = $('#modes .mdopt[data-m="torneo"] small'); if (!b) return;
  const f = torFase(), d = new Date(), m = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d, h = Math.floor(m / 36e5), mi = Math.floor(m / 6e4) % 60;
  b.textContent = torOut() ? `Eliminado en la fase ${f}. Nuevo torneo en ${h} h ${mi} min` : f > 5 ? `¡Completado! Nuevo torneo en ${h} h ${mi} min` : `Fase ${f} de 5 · bots de nivel ${TOR_LV[f - 1].join('-')} · se reinicia en ${h} h ${mi} min`;
}
/* ---------- MISIONES DIARIAS: 3 al día (botón debajo de tu foto en el inicio). Cada una da 50 monedas al reclamarla ---------- */
const MISSION_COINS = 20;
const MISSION_POOL = [
  { id: 'win', ev: 'win', goal: 1, txt: 'Gana 1 partida' },
  { id: 'win2', ev: 'win', goal: 2, txt: 'Gana 2 partidas' },
  { id: 'play3', ev: 'play', goal: 3, txt: 'Juega 3 partidas' },
  { id: 'with', ev: 'with', goal: 1, txt: 'Gana una partida con {X} en tu equipo' },
  { id: 'dmg', ev: 'dmg', goal: 3000, txt: 'Haz 3000 de daño' },
  { id: 'super', ev: 'super', goal: 5, txt: 'Lanza 5 súperes' },
  { id: 'kill', ev: 'kill', goal: 15, txt: 'Derrota a 15 personajes rivales' },
  { id: 'flaw', ev: 'flaw', goal: 1, txt: 'Gana una ronda sin perder a ningún personaje' },
  { id: 'boss', ev: 'boss', goal: 1, txt: 'Ataca al jefe del día' },
  { id: 'tor', ev: 'tor', goal: 1, txt: 'Gana una fase del torneo diario' },
];
function missions() {
  const d = dayKey();
  if (!PROG.mis || PROG.mis.day !== d) {
    const R = seeded('mis' + d + (PROG.name || '')), pool = MISSION_POOL.slice(), list = [];
    while (list.length < 3) { const m = pool.splice(Math.floor(R() * pool.length), 1)[0]; const own = TYPES.filter(owns); list.push({ id: m.id, n: 0, got: false, x: m.id === 'with' ? own[Math.floor(R() * own.length)] : null }); }
    PROG.mis = { day: d, list }; saveProg();
  }
  return PROG.mis.list;
}
function swapMission(i) {   // una vez al día: cambia una misión diaria que no te guste
  const list = missions(), x = list[i]; if (!x || x.got || PROG.mis.swap) return false;
  const pool = MISSION_POOL.filter(m => !list.some(y => y.id === m.id)), m = pool[Math.floor(Math.random() * pool.length)], own = TYPES.filter(owns);
  list[i] = { id: m.id, n: 0, got: false, x: m.id === 'with' ? own[Math.floor(Math.random() * own.length)] : null }; PROG.mis.swap = 1; saveProg(); return true;
}
const misDef = m => MISSION_POOL.find(x => x.id === m.id);
const misTxt = m => misDef(m).txt.replace('{X}', m.x && CHARS[m.x] ? CHARS[m.x].name : '');
function missionEvent(ev, n = 1, type = null) {
  if (G.tut || G.watch) return; let ch = false;
  if (ev !== 'boss' && ev !== 'tor' && !(NET.on && NET.online)) return;   // las misiones solo cuentan en clasificatoria (las del jefe y el torneo, en su modo)
  for (const m of missions()) { const d = misDef(m); if (!d || d.ev !== ev || m.n >= d.goal) continue; if (ev === 'with' && m.x !== type) continue; m.n = Math.min(d.goal, m.n + n); ch = true; }
  for (const m of weekMissions()) { const d = wDef(m); if (!d || d.ev !== ev || m.n >= d.goal) continue; m.n = Math.min(d.goal, m.n + n); ch = true; }
  { const M = megaGet(); if (ev === MEGA.ev && M.n < MEGA.goal) { M.n = Math.min(MEGA.goal, M.n + n); ch = true; } }
  if (ch) { saveProg(); renderMisBadge(); }
}
function renderMisBadge() { const b = $('#homeMis'); if (b) { b.classList.toggle('badge', missions().some(m => !m.got && m.n >= misDef(m).goal) || weekMissions().some(m => !m.got && m.n >= wDef(m).goal) || (megaGet().n >= MEGA.goal && !megaGet().got)); if ($('#homeMenu')) syncMenuBadge(); } }
/* MISIONES SEMANALES: 7 por semana (lunes), más largas; cada una da WEEK_COINS monedas + 1 megamisión semanal (MEGA) */
const WEEK_POOL = [
  { id: 'wwin', ev: 'win', goal: 10, txt: 'Gana 10 partidas' },
  { id: 'wplay', ev: 'play', goal: 20, txt: 'Juega 20 partidas' },
  { id: 'wdmg', ev: 'dmg', goal: 40000, txt: 'Haz 40.000 de daño' },
  { id: 'wsuper', ev: 'super', goal: 40, txt: 'Lanza 40 súperes' },
  { id: 'wkill', ev: 'kill', goal: 120, txt: 'Derrota a 120 personajes rivales' },
  { id: 'wflaw', ev: 'flaw', goal: 5, txt: 'Gana 5 rondas sin perder a ningún personaje' },
  { id: 'wboss', ev: 'boss', goal: 4, txt: 'Ataca al jefe 4 días' },
  { id: 'wtor', ev: 'tor', goal: 8, txt: 'Gana 8 fases del torneo diario' },
];
function weekMissions() {
  const w = weekKey();
  if (!PROG.wmis || PROG.wmis.wk !== w) { const R = seeded('wmis' + w + (PROG.name || '')), pool = WEEK_POOL.slice(), list = []; while (list.length < 7) list.push({ id: pool.splice(Math.floor(R() * pool.length), 1)[0].id, n: 0, got: false }); PROG.wmis = { wk: w, list }; saveProg(); }
  return PROG.wmis.list;
}
const WEEK_COINS = 40, MEGA = { goal: 15, ev: 'win', txt: '¡MEGAMISIÓN! Gana 15 partidas esta semana', coins: 100, box: 'min:azul' };
function megaGet() { weekMissions(); if (!PROG.wmis.mega) PROG.wmis.mega = { n: 0, got: false }; return PROG.wmis.mega; }
const wDef = m => WEEK_POOL.find(x => x.id === m.id);
function openMissions() {
  sfx.click(); document.querySelectorAll('.overlay.misbox').forEach(x => x.remove());
  const el = document.createElement('div'); el.className = 'overlay misbox';
  const row = (x, i, def, txt, w) => { const g = def.goal, k = Math.min(1, x.n / g); return `<div class="misrow${x.got ? ' got' : ''}">${!w && !PROG.mis.swap && k < 1 ? `<button class="misswap" data-swap="${i}" title="Cambiar misión">${ic('cambio')}</button>` : ''}<div class="mistx"><b>${txt}</b><div class="misbar"><i style="width:${k * 100}%"></i></div><small>${Math.min(x.n, g).toLocaleString('es')} / ${g.toLocaleString('es')}</small></div>` +
    (x.got ? '<span class="misok o">✓</span>' : `<button class="btn ${k >= 1 ? 'green' : 'gray'}" data-${w ? 'w' : 'i'}="${i}"${k >= 1 ? '' : ' disabled'}>${w ? WEEK_COINS + ' <img src="assets/moneda.webp" alt="">' : MISSION_COINS + ' <img src="assets/moneda.webp" alt="">'}</button>`) + '</div>'; };
  const draw = () => {
    const d = new Date(), m = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d, nx = new Date(d); nx.setHours(0, 0, 0, 0); nx.setDate(nx.getDate() + 7 - ((nx.getDay() + 6) % 7)); const wm = nx - d;
    el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">Misiones ${iTip('Solo cuentan las partidas de clasificatoria (las del jefe y el torneo, en su modo).')}</h2>` +
      `<div class="mishead"><h3 class="o">Diarias</h3><span>Nuevas en ${Math.floor(m / 36e5)} h ${Math.floor(m / 6e4) % 60} min</span></div>` + (missions().map((x, i) => x.got ? '' : row(x, i, misDef(x), misTxt(x), false)).join('') || '<p class="misdone">¡Todas hechas! Vuelve mañana</p>') +
      `<div class="mishead"><h3 class="o">Semanales</h3><span>Nuevas en ${Math.floor(wm / 864e5)} d ${Math.floor(wm / 36e5) % 24} h</span></div>` + weekMissions().map((x, i) => x.got ? '' : row(x, i, wDef(x), wDef(x).txt, true)).join('') + (() => { const M = megaGet(), k = Math.min(1, M.n / MEGA.goal); if (M.got) return weekMissions().every(x => x.got) ? '<p class="misdone">¡Todas hechas! Nuevas el lunes</p>' : ''; return `<div class="misrow mega${M.got ? ' got' : ''}"><div class="mistx"><b>${MEGA.txt}</b><div class="misbar"><i style="width:${k * 100}%"></i></div><small>${M.n} / ${MEGA.goal} · Premio: ${MEGA.coins} <img class="pcoin" src="assets/moneda.webp" alt=""> + cofre mínimo azul</small></div>` + (M.got ? '<span class="misok o">✓</span>' : `<button class="btn ${k >= 1 ? 'green' : 'gray'}" data-mega="1"${k >= 1 ? '' : ' disabled'}>Reclamar</button>`) + '</div>'; })() + '</div>';
    el.querySelector('.mdx').onclick = () => { sfx.click(); el.remove(); };
    el.querySelectorAll('button[data-swap]').forEach(b => b.onclick = () => { if (swapMission(+b.dataset.swap)) { sfx.click(); renderMisBadge(); draw(); } });
    el.querySelectorAll('button[data-i]').forEach(b => b.onclick = () => { const x = missions()[+b.dataset.i]; if (x.got || x.n < misDef(x).goal) return; x.got = true; PROG.coins += MISSION_COINS; passXp(PASS_XP.mis); saveProg(); renderWallet(); sfx.merge(); renderMisBadge(); draw(); });
    el.querySelectorAll('button[data-w]').forEach(b => b.onclick = () => { const x = weekMissions()[+b.dataset.w]; if (x.got || x.n < wDef(x).goal) return; x.got = true; passXp(PASS_XP.wmis); PROG.coins += WEEK_COINS; saveProg(); renderWallet(); sfx.merge(); renderMisBadge(); draw(); });
    el.querySelectorAll('button[data-mega]').forEach(b => b.onclick = () => { const M = megaGet(); if (M.got || M.n < MEGA.goal) return; M.got = true; passXp(PASS_XP.wmis * 2); PROG.coins += MEGA.coins; giveReward({ box: MEGA.box }); saveProg(); renderWallet(); sfx.merge(); lobbyWarn('¡Megamisión!<small>' + MEGA.coins + ' monedas y un cofre mínimo azul. El cofre se abre en el inicio</small>'); renderMisBadge(); draw(); });
  };
  el.onclick = e => { if (e.target === el) el.remove(); };
  draw(); document.body.appendChild(el);
}

const shieldHtml = (sh, px = 48) => shieldSvg(sh, px);
/* ---------- APARTADO SOCIAL: plaza (con la fuente) → amigos o clan. El dibujo en movimiento y los personajes que pasean están en js/plaza.js ---------- */
const SOC = { v: '', t: 0 };
const paseantes = () => { const D = PROG.decks[PROG.deck] || [], f = autoFav(), L = [...new Set(D)].filter(t => CHARS[t]).slice(0, 6); if (f && !L.includes(f)) L.push(f); return L.length ? L : TYPES.filter(owns).slice(0, 6); };
// en la plaza salen SOLO los 6 del mazo en uso y, si no está en él, tu favorito (nadie más, aunque sea para el espectáculo del circo)
const socAdios = () => { if (SOC.v !== 'clan' || !PROG.clubName || !PROG.account) return; SOC.g = null; try { navigator.sendBeacon(API, new Blob([JSON.stringify({ op: 'clubAqui', name: PROG.account.name, token: PROG.account.token, fuera: 1 })], { type: 'application/json' })); } catch (e) { } };   // al salir del salón, los demás dejan de verte al momento
addEventListener('pagehide', socAdios);
const socPon = (sitio, gente) => { const F = () => { if (G.screen !== 'friends' || SOC.v !== sitio) return; const A = window.__plaza.monta($('#socV'), sitio, gente); A.talla = socSitios; A.dibuja(0); if (A.w) socSitios(A); }; if (window.__plaza) F(); else addEventListener('plaza-lista', F, { once: true }); };
function socSitios(A) { $('#socV').querySelectorAll('[data-b]').forEach(b => { const [x0, y0, x1, y1] = b.dataset.b.split(',').map(Number); b.style.cssText = `left:${(x0 - A.ox) * A.esc}px;top:${(y0 - A.oy) * A.esc}px;width:${(x1 - x0) * A.esc}px;height:${(y1 - y0) * A.esc}px;font-size:${A.esc * 34}px`; }); }
function socFin() { if (!SOC.v) return; socAdios(); if (window.__guerra && window.__guerra.cierra) window.__guerra.cierra(); SOC.v = ''; clearInterval(SOC.t); if (window.__plaza) window.__plaza.quita(); $('#clPanel').classList.add('hide'); }
const socPre = ['plaza', 'clan'].map(n => { const i = new Image(); i.decoding = 'async'; return [i, n]; });   // los dos fondos, cargados de antemano
function socVe(v) {
  for (const [i, n] of socPre) if (!i.src) i.src = `assets/social/${n}.webp`;
  const sinClan = v === 'clan' && !PROG.clubName && !TUT.on; if (sinClan) v = 'plaza';   // sin clan no se entra al salón: sale directamente crear o buscar clan (en el tutorial sí, para enseñarlo)
  if (v !== 'clan') socAdios(); clearInterval(SOC.t); SOC.v = v; const p = $('#friends'); p.dataset.v = v; $('#nav').classList.toggle('hide', v !== 'plaza' || sinClan); $('#clPanel').classList.add('hide'); $('#frAdd').classList.add('hide'); if (window.__plaza) window.__plaza.quita();
  const V = $('#socV'); V.style.backgroundImage = v === 'amigos' ? '' : `url(assets/social/${v}.webp)`; V.style.backgroundPosition = v === 'clan' ? '84% 50%' : '50% 50%';
  if (v === 'plaza') {
    V.innerHTML = `<button data-b="340,470,545,580" class="soczona cart" id="socClan" aria-label="Clan"></button><button data-b="150,90,530,470" class="soczona" data-a="clan" aria-label="Clan"></button><button data-b="560,1155,760,1300" class="soczona cart gira${window.LANG === 'en' ? ' en' : ''}" id="socAmi" aria-label="Amigos"></button><button data-b="660,378,826,535" class="soczona" id="socNov" aria-label="Novedades"></button><button data-b="590,900,915,1160" class="soczona" data-a="amigos" aria-label="Amigos"></button>`;
    $('#socClan').onclick = () => { sfx.click(); socVe('clan'); }; $('#socNov').onclick = () => { sfx.click(); openNews(true); }; $('#socAmi').onclick = () => { sfx.click(); socVe('amigos'); }; V.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { sfx.click(); socVe(b.dataset.a); }); socAvisos();
    socBand(); if (sinClan) { $('#clPanel').classList.remove('hide'); $('#clPT').textContent = 'Clan'; openClub('info'); }
    socPon('plaza', paseantes().map(t => ({ t, tex: activeSkinTex(t) })));
  } else if (v === 'amigos') { V.innerHTML = ''; renderFriends(); probeFriends(); socAmigos(); }
  else {
    V.innerHTML = `<button data-b="315,245,550,525" class="soczona" id="socEst" aria-label="Estandarte del clan"><span id="socEsc"></span></button><button data-b="640,405,908,670" class="soczona" id="socTab" aria-label="Tablón del clan"><i class="socp o">Miembros</i></button><button data-b="440,690,900,1010" class="soczona" id="socMesa" aria-label="Guerra de clanes"><i class="socp o">Guerra de clanes</i></button>`;
    const panel = q => () => { sfx.click(); if (PROG.account && !PROG.clubName) q = 'info'; $('#clPanel').classList.remove('hide'); $('#clPT').textContent = !PROG.clubName ? 'Clan' : q === 'info' ? 'Estandarte' : 'Tablón'; openClub(q); };
    $('#socEst').onclick = panel('info'); $('#socTab').onclick = panel('gente');
    $('#socMesa').onclick = () => { if (!PROG.clubName) { sfx.no(); lobbyWarn('Primero necesitas un clan'); return panel('info')(); } sfx.click(); initAudio(); window.__guerra.abre(); };
    socClan(PROG.clubName ? { name: PROG.clubName, shield: PROG.clubShield } : null);
    if (!PROG.clubName) return socPon('clan', []);
    socPon('clan', []); let dentro = new Map(); const desde = Date.now();   // quien entra aparece y quien sale se va, sin volver a montar el salón
    const yo = () => { const f = autoFav() || TYPES.find(owns); return { n: PROG.name, fav: f, sk: f && activeSkin(f) ? PROG.skinOn[f] : '' }; };
    const pinta = L => { const A = window.__plaza && window.__plaza.act; if (!A || A.sitio !== 'clan') return; L = [yo(), ...L.filter(x => !same2(x.n, PROG.name))].slice(0, 10);
      const N = new Map(L.map(x => [x.n, x.fav + ':' + x.sk])), nuevos = L.filter(x => dentro.get(x.n) !== N.get(x.n)), primera = !dentro.size;
      for (const n of dentro.keys()) if (dentro.get(n) !== N.get(n)) A.saca(n); dentro = N;
      if (nuevos.length) A.entra(nuevos.map(x => { const t = CHARS[x.fav] ? x.fav : TYPES[x.n.length * 7 % TYPES.length]; return { t, n: x.n, tex: same2(x.n, PROG.name) ? activeSkinTex(t) : (skinOf(t, x.sk) || {}).tex || null, puerta: !primera }; })); };
    let fallos = 0; const gente = async () => { if (SOC.v !== 'clan' || SOC.g !== gente) return; const t0 = Date.now();
      if (!document.hidden && G.screen === 'friends') try { const y = yo(), L = (await api('clubAqui', { fav: y.fav, sk: y.sk })).list; if (SOC.v !== 'clan' || SOC.g !== gente) return; fallos = 0; pinta(L); } catch (e) { fallos++; if (!dentro.size) pinta([]); }
      if (SOC.v === 'clan' && SOC.g === gente) SOC.t = setTimeout(gente, Math.max(300, (fallos ? Math.min(20000, 2000 * fallos) : t0 - desde < 300000 ? 1500 : 4000) - (Date.now() - t0))); };   // cada segundo y medio; pasados 5 minutos, cada 4 s
    SOC.g = gente; gente(); clubBossPrize();
  }
}
// logo del clan SOLO en los 2 estandartes del césped, a los lados del castillo; lo demás del castillo se queda como está dibujado. [x, y, tamaño, giro, inclinación]
const BANDERAS = [[156, 446, 45, -3, -14], [604, 353, 37, 2, -10]];
function socBand() {
  const V = $('#socV'); if (SOC.v !== 'plaza') return; V.querySelectorAll('.socban').forEach(e => e.remove()); if (!PROG.clubName || !PROG.clubShield) return;
  V.insertAdjacentHTML('afterbegin', BANDERAS.map(([x, y, q, r, s]) => `<span class="socban" data-b="${x - q / 2},${y - q / 2},${x + q / 2},${y + q / 2}"><i style="transform:rotate(${r}deg) skewY(${s}deg)">${shieldSvg(PROG.clubShield, 64)}</i></span>`).join('')); const A = window.__plaza && window.__plaza.act; if (A && A.w) socSitios(A);
}
let SBOC = null;   // bocadillo del salón del clan: al tocar a alguien salen su nombre y «+ Añadir amigo» (el perfil se quitó el 27-12: petaba el juego) encima de su cabeza
function cierraSoc() { if (SBOC) { const A = window.__plaza && window.__plaza.act; if (A) A.quieto = null; SBOC.el.remove(); SBOC = null; } }
function abreSoc(P) {
  if (SBOC && SBOC.P === P) return cierraSoc(); cierraSoc(); const n = P.n, el = document.createElement('div'); el.className = 'plzop'; SBOC = { P, el }; $('#socV').appendChild(el);
  const pinta = () => { const ya = FR.friends.some(f => same2(f, n)), env = FR.sent.some(f => same2(f, n)); el.innerHTML = `<b class="o">${escH(n)}</b>${ya ? '<small>Ya sois amigos</small>' : `<button class="btn green" data-k="add"${env ? ' disabled' : ''}>${env ? 'Solicitud enviada' : '+ Añadir amigo'}</button>`}<i></i>`;
    const b = el.querySelector('[data-k=add]'); if (b) b.onclick = async () => { b.disabled = true; sfx.click(); try { const j = await api('invite', { to: n }); FR = { ...FR, ...j.me }; if (!FR.friends.some(f => same2(f, n)) && !FR.sent.some(f => same2(f, n))) FR.sent = [...FR.sent, n]; sfx.merge(); } catch (e) { sfx.no(); lobbyWarn(e.message); } if (el.isConnected) pinta(); }; };
  pinta(); const sigue = () => { if (!SBOC || SBOC.el !== el) return; const A = window.__plaza && window.__plaza.act; if (!A || SOC.v !== 'clan' || !A.P.includes(P)) return cierraSoc(); A.quieto = P; const [x, y] = A.sitioDe(P), w = el.offsetWidth, h = el.offsetHeight, X = Math.max(6, Math.min(A.w - w - 6, x - w / 2)), Y = Math.max(8, y - h - 12); el.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; el.lastChild.style.left = Math.max(16, Math.min(w - 16, x - X)) + 'px'; requestAnimationFrame(sigue); }; sigue();
}
function socClan(c) { const e = $('#socEsc'); if (e) e.innerHTML = c ? shieldSvg(c.shield, 100) : '<i class="socp o">Crear o unirse</i>'; }
const avisosOn = () => SET.avisos !== false, avClan = () => PROG.clubName ? (FR.clubReq || 0) : (FR.clubInv || []).length;   // clan: invitaciones que te han llegado o, si lo diriges, gente que pide entrar
function navAvisos() {   // círculo rojo en Social (amigos + clan) y verde en la Tienda si hay algo gratis sin recoger. Se quitan en Ajustes
  const S = document.querySelector('#nav [data-tab=friends]'), n = FR.requests.length + avClan(); S.dataset.n = n; S.classList.toggle('badge', avisosOn() && n > 0);
  const T = document.querySelector('#nav [data-tab=shop]'), g = tiendaGratis(); T.dataset.n = g; T.classList.toggle('badge', avisosOn() && g > 0); T.classList.add('verde'); socAvisos();
}
function tiendaGratis() { let n = dailyOffers().filter((x, i) => !x.price && !PROG.shop.bought.includes(i)).length; if (Date.now() < PROMO.until) n += PROMO.tiers.filter(([t]) => !(PROG.promos || []).includes(PROMO.tag + ':' + t)).length; if (testBoxPending() && !testBoxHas('recogido')) n++; return n; }
setInterval(() => { if (!document.hidden && !$('#nav').classList.contains('hide')) navAvisos(); }, 4000);
function socAvisos() { for (const [id, n] of [['#socAmi', FR.requests.length], ['#socClan', avClan()]]) { const b = $(id); if (!b) continue; b.classList.toggle('badge', avisosOn() && n > 0); b.dataset.n = n; } }   // en la plaza, además del número, el cartel se pone en rojo
function socAmigos() {   // el marco de piedra se adapta al alto del móvil: arriba y abajo no se deforman, los pilares se repiten
  if (SOC.v !== 'amigos') return; const w = $('#friends').clientWidth, h = $('#friends').clientHeight, k = Math.min(w / 566, h / 890), M = h / k - 887, n = Math.max(1, Math.round(M / 180)), F = $('#frScr'); F.style.setProperty('--k', k + 'px'); F.style.setProperty('--m', Math.max(0, M) / n * k + 'px');
}
addEventListener('resize', socAmigos);
$('#socBack').onclick = () => { sfx.click(); socVe('plaza'); }; const clCierra = () => { $('#clPanel').classList.add('hide'); if (SOC.v === 'plaza') $('#nav').classList.remove('hide'); }; $('#clPX').onclick = () => { sfx.click(); clCierra(); }; $('#clPanel').onclick = e => { if (e.target.id === 'clPanel') clCierra(); };
$('#frAddBtn').onclick = () => { sfx.click(); $('#frAdd').classList.remove('hide'); }; $('#frAddX').onclick = () => { sfx.click(); $('#frAdd').classList.add('hide'); }; $('#frAdd').onclick = e => { if (e.target.id === 'frAdd') $('#frAdd').classList.add('hide'); };
{ // coger a un personaje con el dedo y llevarlo hasta otro para que hablen (js/plaza.js); si solo se toca, salta
  const V = $('#socV'); let M = null, corta = 0; const xy = e => { const r = V.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, act = () => window.__plaza && window.__plaza.act;
  V.addEventListener('pointerdown', e => { const A = act(); if (!A || M || e.button > 0) return; const P = A.coge(...xy(e)); if (P) M = { P, id: e.pointerId, x: e.clientX, y: e.clientY, A, on: false }; }, true);
  addEventListener('pointermove', e => { if (!M || e.pointerId !== M.id) return; if (!M.on) { if (Math.hypot(e.clientX - M.x, e.clientY - M.y) < 9) return; M.on = true; sfx.click(); } if (act() === M.A) M.A.lleva(M.P, ...xy(e), e.pointerType !== 'mouse'); });
  const fin = e => { if (!M || e.pointerId !== M.id) return; if (M.on) { corta = performance.now(); if (act() === M.A) M.A.deja(); sfx.place(); } M = null; }; addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
  V.addEventListener('click', e => { if (performance.now() - corta < 350) { e.stopPropagation(); e.preventDefault(); return; } const A = act(); if (!A || e.target.closest('button')) return; const P = A.toca(...xy(e)); if (!P) { if (A.suelo(...xy(e))) sfx.place(); return cierraSoc(); } sfx.click(); if (SOC.v === 'clan' && P.n && !same2(P.n, PROG.name)) abreSoc(P); else cierraSoc(); }, true);
}
/* ---------- CLUBES: gratis; se crean, se une la gente o se invita a amigos; copas del club = suma de las de sus miembros ---------- */
const escH = t => String(t).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
// (el jefe diario del club se quitó el 25-12-2026: ahora hay guerra de clanes; solo se cobran los premios que quedaran)
const CLUB_PRIZES = [null, { box: null, txt: 'un sobre' }, { coins: 50, txt: '50 monedas' }, { box: null, txt: 'un sobre' }, { coins: 50, txt: '50 monedas' }, { box: 'min:azul', txt: 'un sobre mínimo azul' }];   // por cada quinto del jefe del club
let claiming = false;
async function clubBossPrize() {
  if (claiming) return; claiming = true;
  try {
    const got = ((await api('clubBossClaim')).steps || []).map(n => CLUB_PRIZES[n]).filter(Boolean);
    for (const P of got) { if (P.coins) PROG.coins += P.coins; else { PROG.packs = (PROG.packs || 0) + 1; if (P.box) PROG.packQ = [...(PROG.packQ || []), P.box]; } }
    if (got.length) { saveProg(); renderWallet(); precargarSobre(); sfx.merge(); lobbyWarn(`¡Jefe del clan derrotado!<small>Has ganado ${got.map(P => P.txt).join(' y ')}${got.some(P => !P.coins) ? ' (se abre en el inicio)' : ''}</small>`); }
  } catch (e) { } finally { claiming = false; }
}
async function openClub(parte = 'info') {   // parte: 'info' = estandarte (escudo, copas, ajustes del líder) · 'gente' = tablón (miembros y chat). Sin clan: crear o unirse
  const el = $('#clubsBox'); el.classList.add('clubbox'); const info0 = parte === 'info';
  if (!PROG.account) { el.innerHTML = '<p class="note snote">Primero elige tu nombre: los clanes necesitan cuenta.</p>'; return; }
  const esc = t => String(t).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  let clTab = 'mem';   // pestaña abierta: miembros o chat
  const shell = body => { el.innerHTML = `${body}<p class="note snote clmsg" id="clStatus"></p>`; };
  const msg = (t, bad) => { const m = el.querySelector('#clStatus'); if (m) { m.textContent = t; m.style.color = bad ? '#ff8a8a' : ''; } };
  const act = async (op, data, ok) => { try { const j = await api(op, data); if (ok) lobbyWarn(ok); await draw(); return j; } catch (e) { msg(e.message, true); sfx.no(); } };
  const clubRow = (x, join) => `<div class="frrow clrow"><b class="o">${shieldHtml(x.shield, 30)} ${esc(x.name)} <small><img class="cupi" src="assets/copa.webp" alt="">${x.total.toLocaleString('es')} · ${x.count} miembros</small></b>${join ? `<span><button class="btn green" data-join="${esc(x.name)}">${x.open ? 'Unirme' : 'Solicitar'}</button></span>` : ''}</div>`;
  const moreClubs = () => {   // estando en un club: ver los demás
    shell(`<button class="btn gray" id="clBack">⬅ Volver a mi clan</button><div class="mishead"><h3 class="o">Clanes</h3></div><div class="clnew"><input id="clQ" maxlength="16" placeholder="Buscar clan"><button class="btn blue" id="clFind">Buscar</button></div><div id="clList"><p class="note snote">Cargando…</p></div>`);
    const list = async () => { const box = el.querySelector('#clList'); try { const j = await api('clubList', { q: el.querySelector('#clQ').value }); if (box.isConnected) box.innerHTML = j.list.length ? j.list.map(x => clubRow(x, false)).join('') : '<p class="note snote">No se ha encontrado ningún clan</p>'; } catch (e) { box.innerHTML = `<p class="note snote">${esc(e.message)}</p>`; } };
    el.querySelector('#clBack').onclick = () => { sfx.click(); draw(openClub.last); draw(); }; el.querySelector('#clFind').onclick = () => { sfx.click(); list(); }; list();
  };
  const chatHtml = c => (c.chat || []).length ? c.chat.map(x => `<p class="${x.inv ? 'clinv' : ''}"><b>${esc(x.n)}</b> ${esc(x.m)}${x.inv && x.n.toLowerCase() !== (PROG.account.name || '').toLowerCase() ? ` <button class="btn green" data-join="${esc(x.inv)}">Unirme</button>` : ''}${x.n.toLowerCase() === (PROG.account.name || '').toLowerCase() ? ` <button class="clx" data-del="${x.t}" aria-label="Borrar">${ic('papelera')}</button>` : ''}</p>`).join('') : '<p class="note snote">Aún no hay mensajes. ¡Escribe el primero!</p>';
  const draw = async (cached) => {
    if (!cached && !el.querySelector('.clhead')) shell('<p class="note snote">Cargando…</p>');
    let me, info = cached;
    if (!cached) try { [me, info] = await Promise.all([api('me').then(j => j.me), api('clubInfo')]); FR = { ...FR, ...me, clubReq: ((info.club || {}).reqs || []).length }; openClub.last = info; navAvisos(); } catch (e) { shell(`<p class="note snote">${esc(e.message)}</p>`); return; }
    const c = info.club; PROG.clubName = c ? c.name : ''; PROG.clubShield = c ? c.shield : null; saveProg(); syncProfile(); socClan(c);
    if (!TUT.on && SOC.v === (c ? 'plaza' : 'clan')) return socVe('clan');   // acaba de entrar en un clan → al salón; acaba de salir → a buscar clan
    if (c) {
      const mine = c.owner.toLowerCase() === (PROG.account.name || '').toLowerCase();
      const isCo = m => !!c.co && m.name.toLowerCase() === c.co.toLowerCase();
      const inv = (FR.friends || []).filter(n => !c.members.some(m => m.name.toLowerCase() === n.toLowerCase()));
      shell(info0 ? `<div class="clhead">${shieldHtml(c.shield, 56)}<b class="o">${esc(c.name)}</b><span class="o"><img class="cupi" src="assets/copa.webp" alt="">${c.total.toLocaleString('es')}</span><small>${c.members.length} / ${c.max} miembros · ${c.open ? 'Abierto' : 'Por invitación'}</small>${mine ? '<button class="btn gold" id="clShBtn">Personalizar escudo</button><button class="btn gold" id="clNmBtn">Personalizar nombre</button>' : ''}</div>
        ${mine ? `<div class="clnew hide" id="clNm"><input id="clNmIn" maxlength="10" value="${esc(c.name)}" autocomplete="off"><button class="btn green" id="clNmSave">Guardar</button></div><div class="clshield hide" id="clSh"></div>` : ''}`
        + (mine ? `<div class="mishead"><h3 class="o">Entrada al clan ${iTip(c.open ? 'Cualquiera puede entrar pulsando «Unirme».' : 'Quien quiera entrar te envía una solicitud y tú la aceptas.')}</h3></div><div class="clopts clopen"><button data-open="1" class="${c.open ? 'on' : ''}">Abierto</button><button data-open="0" class="${c.open ? '' : 'on'}">Por invitación</button></div>` : '')
        + `<button class="btn blue" id="clMore" style="margin-top:12px">Mirar más clanes</button><button class="btn red" id="clLeave" style="margin-top:8px">Salir del clan</button>`
        : ((c.reqs || []).length ? `<div class="mishead"><h3 class="o">Solicitudes (${c.reqs.length})</h3></div>` + c.reqs.map(r => `<div class="frrow"><b class="o">${esc(r.name)}</b><span><button class="btn green" data-acc="${esc(r.name)}">Aceptar</button><button class="btn red" data-rej="${esc(r.name)}">✕</button></span></div>`).join('') : '')
        + `<div class="clopts cltabs" id="clTabs"><button data-tab="mem" class="${clTab === 'mem' ? 'on' : ''}">Miembros</button><button data-tab="chat" class="${clTab === 'chat' ? 'on' : ''}">Mensajes</button></div>`
        + `<div id="clPaneChat" class="${clTab === 'chat' ? '' : 'hide'}"><div class="clchat" id="clChat">${chatHtml(c)}</div><div class="clnew"><input id="clMsg" maxlength="140" placeholder="Escribe un mensaje" autocomplete="off"><button class="btn green" id="clSend">Enviar</button></div><button class="btn gold" id="clBattle" style="margin-top:8px">Invitar a un amistoso</button></div>`
        + `<div id="clPaneMem" class="${clTab === 'mem' ? '' : 'hide'}"><div class="mishead"><h3 class="o">Miembros${mine ? ' ' + iTip('Puedes elegir a <b>un</b> co-líder: puede aceptar solicitudes, pero no echar a nadie. Si te vas del clan, pasa a ser el líder. Si no hay co-líder, lo será quien más tiempo lleve en el clan.') : ''}</h3></div>` + c.members.map((m, i) => { const isMe = m.name.toLowerCase() === (PROG.account.name || '').toLowerCase(), isFr = (FR.friends || []).some(f => f.toLowerCase() === m.name.toLowerCase()); return `<div class="rkrow"><b class="rkpos o">${i + 1}</b><span class="rkava">${avatarHtml(m.avatar, m.frame)}</span><span class="rknm">${m.name.toLowerCase() === c.owner.toLowerCase() ? ic('corona') + ' ' : ''}${esc(m.name)}${isCo(m) ? ' <small class="clco">Co-líder</small>' : ''}</span><b class="rkval o"><img class="cupi" src="assets/copa.webp" alt="">${m.trophies}</b>${isMe ? '' : `<span class="clmact"><button class="btn blue" data-see="${esc(m.name)}">Perfil</button>${isFr ? '' : (FR.sent || []).some(f => same2(f, m.name)) ? '<button class="btn gray" disabled>✓ Enviada</button>' : `<button class="btn green" data-add="${esc(m.name)}">Amigo</button>`}</span>`}${mine && !isMe ? `<span class="clmact"><button class="btn ${isCo(m) ? 'gray' : 'gold'}" data-co="${esc(m.name)}" data-on="${isCo(m) ? '' : 1}">${isCo(m) ? 'Quitar co-líder' : 'Hacer co-líder'}</button><button class="btn red" data-kick="${esc(m.name)}">Echar</button></span>` : ''}</div>`; }).join('') +
        `<div class="mishead"><h3 class="o">Invitar amigos</h3></div>` + (inv.length ? inv.map(n => `<div class="frrow"><b class="o">${esc(n)}</b><span>${(FR.clubSent || []).some(f => same2(f, n)) ? '<button class="btn gray" disabled>✓ Enviada</button>' : `<button class="btn green" data-inv="${esc(n)}">Invitar</button>`}</span></div>`).join('') : '<p class="note snote">No tienes amigos sin clan para invitar.</p>') +
        '</div>');
      if (info0) el.querySelector('#clMore').onclick = () => { sfx.click(); moreClubs(); };
      else { const ch = el.querySelector('#clChat'), pane = t => { clTab = t; el.querySelectorAll('#clTabs button').forEach(x => x.classList.toggle('on', x.dataset.tab === t)); el.querySelector('#clPaneChat').classList.toggle('hide', t !== 'chat'); el.querySelector('#clPaneMem').classList.toggle('hide', t !== 'mem'); if (t === 'chat' && ch) ch.scrollTop = ch.scrollHeight; };
        el.querySelectorAll('#clTabs button').forEach(b => b.onclick = () => { sfx.click(); pane(b.dataset.tab); }); pane(clTab);
        const send = () => { const t = el.querySelector('#clMsg').value.trim(); if (t) { sfx.click(); act('clubChat', { text: t }); } }; el.querySelector('#clSend').onclick = send; el.querySelector('#clMsg').onkeydown = e => { if (e.key === 'Enter') send(); };
        const chatOn = () => {
          el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { sfx.click(); act('clubChatDel', { t: +b.dataset.del }); });
          el.querySelectorAll('#clChat [data-join]').forEach(b => b.onclick = async () => {   // antes de entrar se mira si quien lo mandó sigue esperando
            initAudio(); sfx.click(); b.disabled = true; let ok = true; try { ok = await chatNew(b.dataset.join); } catch (e) { }
            if (!ok) return msg('Ese amistoso ya no está disponible', true); setMode('amistoso'); openModes('amistoso'); friendlyJoin(b.dataset.join); });
        };
        const chatNew = async inv => { const j = await api('clubInfo'); if (!j.club) return false; openClub.last = j; if (ch.isConnected) { const end = ch.scrollHeight - ch.scrollTop - ch.clientHeight < 40, h = chatHtml(j.club); if (h !== ch._h) { ch.innerHTML = ch._h = h; chatOn(); if (end) ch.scrollTop = ch.scrollHeight; } } return !inv || (j.club.chat || []).some(x => x.inv === inv); };
        ch._h = chatHtml(c); chatOn();
        clearInterval(openClub.tm); openClub.tm = setInterval(() => { if (!ch.isConnected) return clearInterval(openClub.tm); if (clTab === 'chat' && ch.offsetParent && !document.hidden) chatNew().catch(() => { }); }, 15000);   // el chat se refresca solo mientras lo miras
        el.querySelector('#clBattle').onclick = async () => {   // crea una sala de amistoso y manda el código al chat: el primero que pulse «Unirme» juega contra ti
          if (!deckFull(PROG.decks[PROG.deck])) { sfx.no(); return msg('Tu mazo tiene que tener 6 personajes', true); }
          sfx.click(); setMode('amistoso'); openModes('amistoso'); const code = await friendlyCreate(); if (!code) return;
          CINV = code; try { await api('clubChat', { text: '¡Quién se atreve a un amistoso!', inv: code }); if (CINV !== code) { CINV = code; clubInvSet(-1); return; } } catch (e) { CINV = null; return modesMsg('No se pudo mandar al chat del clan: ' + escH(e.message), true); }   // si has cancelado mientras se mandaba, se borra
          $('#mdRoom p').textContent = 'Invitación enviada al chat del clan. Esperando a que alguien se una… Si entras en otra partida o sales del juego, se quita.';
        };
        el.querySelectorAll('[data-see]').forEach(b => b.onclick = async () => { sfx.click(); try { const j = await api('profile', { of: b.dataset.see }); openProfile(j.user); } catch (e) { msg(e.message, true); sfx.no(); } });
        el.querySelectorAll('[data-add]').forEach(b => b.onclick = async () => { sfx.click(); try { const j = await api('invite', { to: b.dataset.add }); FR = { ...FR, ...j.me }; msg(j.msg || 'Solicitud enviada a ' + b.dataset.add); b.disabled = true; b.textContent = '✓ Enviada'; } catch (e) { msg(e.message, true); sfx.no(); } }); }
      el.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { sfx.click(); act('clubOpen', { open: b.dataset.open === '1' }); });
      el.querySelectorAll('[data-acc]').forEach(b => b.onclick = () => { sfx.click(); act('clubReq', { who: b.dataset.acc, accept: true }, '¡Aceptado!'); });
      el.querySelectorAll('[data-rej]').forEach(b => b.onclick = () => { sfx.click(); act('clubReq', { who: b.dataset.rej, accept: false }); });
      if (mine && info0) {   // editor del escudo (solo el creador): todas las formas y dibujos a la vista + 3 colores; se guarda con «Guardar»
        const box = el.querySelector('#clSh'), E = cleanSh(c.shield), CL = [['fc', 'Color del marco'], ['pc', 'Color principal'], ['sc', 'Color secundario']];
        el.querySelector('#clShBtn').onclick = () => { sfx.click(); box.classList.toggle('hide'); };
        el.querySelector('#clNmBtn').onclick = () => { sfx.click(); el.querySelector('#clNm').classList.toggle('hide'); };
        el.querySelector('#clNmSave').onclick = () => { const v = el.querySelector('#clNmIn').value.trim(); if (v && v !== c.name) { sfx.click(); act('clubRename', { club: v }, 'Nombre cambiado'); } };
        const ed = () => {
          const same = JSON.stringify(E) === JSON.stringify(cleanSh(c.shield));
          box.innerHTML = `<div class="shed">${shieldSvg(E, 110)}</div>`
            + `<small class="shlab">Forma del marco</small><div class="shgrid">${SH_FRAMES.map(f => `<button data-a="f" data-v="${f}" class="${E.f === f ? 'on' : ''}">${shieldSvg({ ...E, f }, 46)}</button>`).join('')}</div>`
            + `<small class="shlab">Símbolo</small><div class="shgrid">${SH_DRAWS.map(d => `<button data-a="d" data-v="${d}" class="${E.d === d ? 'on' : ''}">${shieldSvg({ ...E, d }, 46)}</button>`).join('')}</div>`
            + CL.map(([k, t]) => `<small class="shlab">${t}</small><div class="clopts shcols">${SH_COLORS.map(x => `<button data-k="${k}" data-v="${x}" class="${E[k] === x ? 'on' : ''}"><i class="clsw" style="background:${x}"></i></button>`).join('')}</div>`).join('')
            + `<button class="btn green" id="shSave" ${same ? 'disabled' : ''}>Guardar escudo</button>`;
          box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { sfx.click(); E[b.dataset.a] = b.dataset.v; ed(); });
          box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { sfx.click(); E[b.dataset.k] = b.dataset.v; ed(); });
          box.querySelector('#shSave').onclick = () => { sfx.click(); act('clubShield', { shield: E }, 'Escudo guardado'); };
        };
        ed();
      }
      el.querySelectorAll('[data-inv]').forEach(b => b.onclick = () => { sfx.click(); act('clubInvite', { friend: b.dataset.inv }, 'Invitación enviada<small>' + esc(b.dataset.inv) + ' la verá en su menú Clan</small>'); });
      if (info0) el.querySelector('#clLeave').onclick = () => { if (confirm(tr('¿Salir del clan?') + (mine && c.next ? '\n' + tr('El nuevo líder será') + ' ' + c.next : ''))) act('clubLeave', {}); };
      el.querySelectorAll('[data-co]').forEach(b => b.onclick = () => { sfx.click(); const n = b.dataset.co, on = !!b.dataset.on; if (on && c.co && !confirm(tr('Solo puede haber un co-líder. ¿Cambiar?') + '\n' + c.co + ' → ' + n)) return; act('clubCo', { who: on ? n : '' }, on ? esc(n) + '<small>Ahora es co-líder</small>' : 'Co-líder quitado'); });
      el.querySelectorAll('[data-kick]').forEach(b => b.onclick = () => { sfx.click(); const n = b.dataset.kick; if (confirm(tr('¿Echar del clan a este jugador?') + '\n' + n)) act('clubKick', { who: n }, esc(n) + '<small>Ya no está en el clan</small>'); });
      return;
    }
    const invs = FR.clubInv || [];
    shell(`<div class="mishead"><h3 class="o">Crear un clan (gratis)</h3></div><div class="clnew"><input id="clName" maxlength="10" placeholder="Nombre (máx. 10 letras)" autocomplete="off"><button class="btn green" id="clMake">Crear</button></div><div class="clopts clopen" id="clOpenNew"><button data-o="1" class="on">Abierto</button><button data-o="0">Por invitación</button></div>` +
      (invs.length ? `<div class="mishead"><h3 class="o">Invitaciones</h3></div>` + invs.map(i => `<div class="frrow"><b class="o">${esc(i.club)} <small>de ${esc(i.from)}</small></b><span><button class="btn green" data-yes="${esc(i.club)}">Unirme</button><button class="btn red" data-no="${esc(i.club)}">✕</button></span></div>`).join('') : '') +
      `<div class="mishead"><h3 class="o">Clanes</h3></div><div class="clnew"><input id="clQ" maxlength="16" placeholder="Buscar clan"><button class="btn blue" id="clFind">Buscar</button></div><div id="clList"><p class="note snote">Cargando…</p></div>`);
    el.querySelectorAll('#clOpenNew button').forEach(b => b.onclick = () => { sfx.click(); el.querySelectorAll('#clOpenNew button').forEach(x => x.classList.toggle('on', x === b)); });
    el.querySelector('#clMake').onclick = () => { sfx.click(); act('clubCreate', { club: el.querySelector('#clName').value, open: el.querySelector('#clOpenNew .on').dataset.o === '1' }, '¡Clan creado!'); };
    el.querySelectorAll('[data-yes]').forEach(b => b.onclick = () => { sfx.click(); act('clubJoin', { club: b.dataset.yes }).then(j => { if (j) lobbyWarn(j.pending ? 'Solicitud enviada<small>El líder o el co-líder tienen que aceptarla</small>' : '¡Te has unido!'); }); });
    el.querySelectorAll('[data-no]').forEach(b => b.onclick = () => { sfx.click(); act('clubInvNo', { club: b.dataset.no }); });
    const list = async () => { const box = el.querySelector('#clList'); try { const j = await api('clubList', { q: el.querySelector('#clQ').value }); box.innerHTML = j.list.length ? j.list.map(x => clubRow(x, true)).join('') : '<p class="note snote">No hay clanes todavía. ¡Crea el primero!</p>'; box.querySelectorAll('[data-join]').forEach(b => b.onclick = async () => { sfx.click(); const j = await act('clubJoin', { club: b.dataset.join }); if (j) lobbyWarn(j.pending ? 'Solicitud enviada<small>El líder o el co-líder tienen que aceptarla</small>' : '¡Te has unido!'); }); } catch (e) { box.innerHTML = `<p class="note snote">${esc(e.message)}</p>`; } };
    el.querySelector('#clFind').onclick = () => { sfx.click(); list(); }; list();
  };
  if (openClub.last && openClub.last.club) draw(openClub.last);   // lo último visto, al momento; se actualiza solo
  draw();
}
$('#homeMis').onclick = () => { initAudio(); openMissions(); };
/* ---------- APP INSTALABLE (PWA): service worker + botón «Instalar» en Ajustes ---------- */
let installEvt = window.__instEvt || null;   // el navegador puede avisar antes de que cargue este archivo: lo guarda un script de index.html
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === '127.0.0.1')) { try { navigator.serviceWorker.register('sw.js').catch(() => { }); } catch (e) { } }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
addEventListener('appinstalled', () => { installEvt = null; if (G.screen === 'settings') renderInstall(true); });
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function renderInstall(done) {   // el botón sale siempre; si el navegador no deja instalar con un toque, explica los pasos
  const box = $('#appBox'); if (!box) return;
  if (done || isStandalone()) { box.innerHTML = `<div class="setrow"><div class="stxt"><b>GREVOS</b><small>${done ? '✓ Instalado: búscalo en tu pantalla de inicio' : '✓ Ya lo estás usando como app'}</small></div></div>`; return; }
  box.innerHTML = '<button class="btn green instbtn" id="appInst">Instalar GREVOS</button>';
  $('#appInst').onclick = async () => {
    sfx.click(); const ev = installEvt; if (!ev) return installHelp();
    installEvt = window.__instEvt = null; try { await ev.prompt(); await ev.userChoice; } catch (e) { installHelp(); }
  };
}
function installHelp() {
  const ua = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1), dentro = /instagram|fban|fbav|tiktok|musical_ly|bytedance|; wv\)/i.test(ua);
  const L = dentro ? ['Estás dentro de otra aplicación y desde aquí no se puede instalar', ios ? 'Abre el juego en Safari' : 'Abre el juego en Chrome', 'Vuelve a Ajustes y toca «Instalar GREVOS»']
    : ios ? ['Toca el botón Compartir (el cuadrado con una flecha hacia arriba)', 'Baja y elige «Añadir a pantalla de inicio»', 'Toca «Añadir»']
    : ['Abre el menú del navegador (los tres puntos)', 'Elige «Instalar aplicación» o «Añadir a pantalla de inicio»', 'Confirma con «Instalar»'];
  const el = document.createElement('div'); el.className = 'overlay misbox bugbox';
  el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">Instalar GREVOS</h2>${L.map((t, i) => `<div class="inststep"><b class="o">${i + 1}</b><span>${t}</span></div>`).join('')}<button class="btn green" id="instOk">Entendido</button></div>`;
  el.querySelector('.mdx').onclick = el.querySelector('#instOk').onclick = () => { sfx.click(); el.remove(); }; document.body.appendChild(el);
}
/* ---------- NOVEDADES: al entrar tras una actualización, una ventana con lo nuevo (una vez por versión) ---------- */
const NEWS = { v: 'n16', title: '¡Novedades en GREVOS!', items: [
  [ic('llave'), 'Colecciones sin monedas', 'Las llaves ya no dan monedas: ahora es más fácil que te toque el estadio. Y lo que ya tienes deja de salir.'],
  [ic('cartas'), 'Draft más barato', 'Entrar cuesta ahora 100 monedas.'],
  [ic('frase'), 'Más emojis para todos', 'Ya puedes usar los de contento, triste y enfadado.'],
  [ic('huella'), 'La plaza se mueve', 'Los personajes juegan, bailan, compran y comentan las novedades.'],
] };
function openNews(force) {
  if (!force && (PROG.tut || PROG.news === NEWS.v)) return; PROG.news = NEWS.v; saveProg();
  const el = document.createElement('div'); el.className = 'overlay newsbox';
  el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">${NEWS.title}</h2>${NEWS.items.map(([i, t, d]) => `<div class="newsrow"><span class="newsic">${i}</span><div><b class="o">${t}</b><small>${d}</small></div></div>`).join('')}<button class="btn green newsok">¡Vamos!</button></div>`;
  const close = () => { sfx.click(); el.remove(); }; el.querySelector('.mdx').onclick = close; el.querySelector('.newsok').onclick = close; el.onclick = e => { if (e.target === el) close(); };
  document.body.appendChild(el);
}
const myTm = () => NET.on && !NET.host ? 'e' : 'p';   // en el amistoso, el invitado ve la simulación al revés

/* ---------- ESTADÍSTICAS DE LA PARTIDA (solo cuentas de desarrollo): daño, curación recibida y bajas de cada personaje ---------- */
function statOf(u) { G.st = G.st || {}; return G.st[u.id] || (G.st[u.id] = { type: u.type, team: u.team, lv: u.level, dmg: 0, heal: 0, kills: 0 }); }
function showDevStats() {
  const box = $('#endStats'); if (!box) return; box.innerHTML = ''; box.classList.add('hide'); { const sb = $('#endStatBtn'); if (sb) sb.classList.add('hide'); }
  if (!G.st) return;
  const me = myTm(), rows = Object.values(G.st).filter(x => CHARS[x.type]).sort((a, b) => (a.team !== b.team ? (a.team === me ? -1 : 1) : b.dmg - a.dmg));
  if (!rows.length) return;
  box.innerHTML = '<table><tr><th></th><th>Daño</th><th>Curación</th><th>Bajas</th></tr>' + rows.map(x => `<tr class="${x.team === me ? 'p' : 'e'}"><td><img src="assets/ava/${x.type}.webp${vq(x.type)}" alt="">${CHARS[x.type].name} ${'★'.repeat(x.lv)}</td><td>${Math.round(x.dmg)}</td><td>${Math.round(x.heal)}</td><td>${x.kills}</td></tr>`).join('') + '</table><small>Solo lo ven las cuentas de desarrollo</small>';
  const sb = $('#endStatBtn'); if (sb) { sb.classList.remove('hide'); sb.onclick = () => { sfx.click(); box.classList.toggle('hide'); }; }   // la tabla solo se abre al pulsar «Stats»
}

/* ---------- EMOJIS en partida: tú eliges uno y sale encima de tu foto (en el amistoso también lo ve tu amigo; los bots a veces contestan) ---------- */
const EMOJIS = ['¡Hola!', '¡Buena!', '¡Uf!', '¡GG!', '¡Revancha!', '¡Suerte!'];
function showEmoji(side, e) {
  const host = $(side === 'p' ? '#avaP' : '#avaE'); if (!host) return;
  host.querySelectorAll('.emob').forEach(x => x.remove());
  const sk = skinEmo(e), gift = !!sk || e.startsWith('gift:'), b = document.createElement('span'); b.className = 'emob ' + side + (gift ? ' gift' : ' txt o'); if (gift) b.innerHTML = `<img src="assets/emo/${sk ? 'skin/' + sk : e.slice(5)}_anim.webp?t=${Date.now()}" alt="" style="width:58px;height:58px;display:block">`; else b.textContent = fraseTx(e); host.appendChild(b); setTimeout(() => b.remove(), gift ? 4000 : 2400);
}
const DEV_EMOS = ['mano', 'trofeo', 'antifaz', 'nota', 'regalo', 'luna', 'estrella', 'galleta', 'volcan', 'rayo', 'contento', 'enfadado', 'triste'];   // emojis animados, solo cuentas de desarrollo
const skinEmo = e => { const [p, t, id] = String(e).split(':'); return p === 'skin' && skinOf(t, id) ? t + '_' + id : null; };   // emoji de skin «skin:tipo:id»
const fraseTx = e => { const k = String(e).startsWith('frase:') && e.slice(6); return k && LLAVES[k] ? LLAVES[k].frase : e; };   // frases de las colecciones «frase:llave»
const isEmo = e => EMOJIS.includes(e) || Object.keys(LLAVES).some(k => e === 'frase:' + k) || DEV_EMOS.some(n => e === 'gift:' + n) || !!skinEmo(e);
function sendEmoji(e) {
  if (!isEmo(e)) return; $('#emoBar').classList.add('hide'); sfx.click(); showEmoji('p', e);
  if (NET.on) netSend({ t: 'emo', e });
  else if (Math.random() < .35) setTimeout(() => { if (G.screen === 'battle') showEmoji('e', EMOJIS[Math.floor(Math.random() * EMOJIS.length)]); }, 900 + Math.random() * 900);   // fuera del azar de la partida
}
$('#emoBtn').onclick = e => { e.stopPropagation(); sfx.click(); buildEmoBar(); $('#emoBar').classList.toggle('hide'); };
const EMO_MAX = 9, emoImg = e => e.startsWith('gift:') ? `assets/emo/${e === 'gift:regalo' ? 'regalo' : e.slice(5) + '_emo'}.webp` : e.startsWith('skin:') ? `assets/emo/skin/${skinEmo(e)}.webp` : null;
const EMO_TODOS = ['contento', 'triste', 'enfadado'];   // los tienen todos desde el principio
const emoMios = () => [...new Set([...EMO_TODOS.map(n => 'gift:' + n), ...EMOJIS, ...(isDevAcc() ? Object.keys(LLAVES) : PROG.frases || []).map(k => 'frase:' + k), ...(isDevAcc() ? DEV_EMOS : PROG.emos || []).map(n => 'gift:' + n), ...mySkins('semo').map(k => `skin:${k.t}:${k.id}`)])].filter(isEmo);   // todos los que tienes: frases, emojis y los de tus skins
const emoSel = () => { const M = emoMios(); return (Array.isArray(PROG.emoSel) ? PROG.emoSel : M).filter(e => M.includes(e)).slice(0, EMO_MAX); };   // los 9 que llevas a la partida
const emoBtn = (e, x = '') => { const im = emoImg(e); return `<button data-e="${e}" class="${im ? 'face' : 'frase o'} ${x}">${im ? `<img src="${im}" alt="">` : fraseTx(e)}</button>`; };
function buildEmoBar() {   // en la partida salen los que has elegido en Personajes
  $('#emoBar').innerHTML = emoSel().map(e => emoBtn(e)).join('');
  $('#emoBar').querySelectorAll('button').forEach(b => b.onclick = ev => { ev.stopPropagation(); sendEmoji(b.dataset.e); });
}
function renderEmoSel() {   // Bestiario: un botón que abre tus 9 emojis
  const box = $('#emoSel'); if (!box) return;
  box.innerHTML = '<button class="btn blue emopers">Personalizar emojis</button>'; box.firstChild.onclick = () => { sfx.click(); openEmoSel(); };
}
function openEmoSel() {
  const el = document.createElement('div'); el.className = 'overlay emoovl'; let L = emoSel();
  const pinta = () => { el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">Tus emojis</h2><p class="note"><b>${L.length}/${EMO_MAX}</b> <span>Toca los que quieras llevar a la partida</span></p><div class="emogrid">${emoMios().map(e => emoBtn(e, L.includes(e) ? 'on' : '')).join('')}</div><button class="btn green">Listo</button></div>`;
    el.querySelector('.mdx').onclick = el.querySelector('.btn').onclick = () => { sfx.click(); el.remove(); };
    el.querySelectorAll('.emogrid button').forEach(b => b.onclick = () => { const e = b.dataset.e; if (L.includes(e)) L = L.filter(x => x !== e); else if (L.length < EMO_MAX) L = [...L, e]; else { sfx.no(); el.querySelector('.note').innerHTML = '<b class="bad">Ya tienes 9: quita uno primero</b>'; return; } sfx.click(); PROG.emoSel = L; saveProg(); const y = el.querySelector('.emogrid').scrollTop; pinta(); el.querySelector('.emogrid').scrollTop = y; renderEmoSel(); buildEmoBar(); }); };
  pinta(); el.onclick = e => { if (e.target === el) el.remove(); }; document.body.appendChild(el);
}
buildEmoBar();

/* ---------- JEFE DEL DÍA: un personaje distinto cada día (al azar, sin repetir hasta que salgan todos), a nivel de carta 300, más grande y con aura.
   Tienes 30 de elíxir, una sola pelea y puedes repetir personajes. Premio según el % de vida que le quites (solo el tramo más alto;
   cada tramo se cobra una vez por semana, puedes reintentar las veces que quieras). ---------- */
const BOSS_LV = 300, BOSS_HP_X = 1, BOSS_ELIXIR = 50, BOSS_PLAN = 60, BOSS_MAX_UNITS = 10, BOSS_SCALE = 1.7;
const bossT = () => G.story && G.story.boss ? G.story.boss : bossType(), bossL = () => G.story && G.story.lv || BOSS_LV, bossE = () => G.story && G.story.elixir || BOSS_ELIXIR;   // el modo historia cambia el jefe, su nivel y el elíxir
const BOSS_TIERS = [   // de mayor a menor: solo te llevas el más alto que alcances
  { at: 100, kind: 'cofre', box: 'dorada', txt: '¡Jefe derrotado! Caja dorada' },
  { at: 75, kind: 'monedas', n: 150, txt: '+150 monedas' },
  { at: 50, kind: 'cofre', box: null, txt: 'Una caja' },
  { at: 25, kind: 'monedas', n: 50, txt: '+50 monedas' },
];
// un jefe distinto cada día, al azar pero sin repetir hasta que hayan salido todos los personajes (mismo orden para todos los jugadores)
const dayNum = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const bossOrder = c => { const a = TYPES.filter(k => CHARS[k].cost > 0).sort(), r = seeded('jefe' + c); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const bossPin = (() => { try { return JSON.parse(localStorage.getItem('grevos_jefe')) || {}; } catch (e) { return {}; } })();   // jefe del día fijado por el servidor (igual para todos)
const bossLocal = () => { const d = dayNum(), n = bossOrder(0).length, c = Math.floor(d / n), a = bossOrder(c); if (c > 0 && a[0] === bossOrder(c - 1)[n - 1]) [a[0], a[1]] = [a[1], a[0]]; return a[d % n]; };   // el 1.º de la vuelta nueva nunca es el último de la anterior
const bossType = () => { const d = dayNum(); return bossPin.d === d && CHARS[bossPin.t] && CHARS[bossPin.t].cost > 0 ? bossPin.t : bossLocal(); };
async function bossSync() {
  try {
    const d = dayNum(); if (bossPin.d === d) return;
    const j = await (await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'boss', day: d, type: bossLocal() }) })).json();
    if (j && j.ok && CHARS[j.type]) { const ch = bossPin.t !== j.type || bossPin.d !== d; bossPin.d = d; bossPin.t = j.type; try { localStorage.setItem('grevos_jefe', JSON.stringify(bossPin)); } catch (e) { } if (ch) { try { modeSubs(); if (G.mode === 'jefe') renderBoss(); } catch (e) { } } }
  } catch (e) { }
}
bossSync(); setInterval(bossSync, 300000);
function bossWeek() { const w = dayKey(); if (!PROG.boss || PROG.boss.wk !== w) { PROG.boss = { wk: w, best: 0, tier: -1, tries: 0 }; saveProg(); } return PROG.boss; }   // el registro se renueva cada día (se llama «week» por compatibilidad)
const bossUsedToday = () => false;   // intentos infinitos
const bossTierOf = pct => BOSS_TIERS.findIndex(t => pct >= t.at);   // índice (0 = el mejor) o -1
/* ---------- MODO HISTORIA: motor de combates (los textos, diálogos y minijuegos están en js/historia.js) ---------- */
function storyFight(spec) {
  G.draft = 0; G.tor = 0; G.tut = null; G.rule = ''; G.sandbox = null; G.boss = !!spec.boss; closeModes(); show('battle'); G.story = spec;
  if (spec.boss && !spec.club) spec.fl = histF(histK()); if (spec.puz) spec.pzF = spec.puz.map((_, i) => histF(histK(i)));
  newMatch();
}
function storyRetry() { const sp = G.story; if (sp) { stopMatch(); storyFight(sp); } }
/* AYUDA POR INTENTOS (historia): los fallos de cada nivel se guardan en el dispositivo. Puzles: +1 estrella por fallo. Jefes: 10 % menos de vida y daño por fallo (como mucho, la mitad) */
const histF = k => { try { return JSON.parse(localStorage.getItem('bdb_hist_fallos') || '{}')[k] || 0; } catch (e) { return 0; } };
const histFmas = (k, n) => { try { const o = JSON.parse(localStorage.getItem('bdb_hist_fallos') || '{}'); if (n) o[k] = n; else delete o[k]; localStorage.setItem('bdb_hist_fallos', JSON.stringify(o)); } catch (e) { } };
const histK = i => G.story.st + '|' + G.story.lvIdx + (i == null ? '' : '|' + i);
const jefeK = () => 1 - .1 * Math.min(5, G.story.fl || 0);
function jefeFlojo(b) { if (!G.story || G.story.club || !G.story.boss) return; const k = jefeK() * (G.story.k || 1); b.hp = b.maxHp = Math.round(b.maxHp * k); b.atk = Math.round(b.atk * k); }
function storyEnd(w) {
  const sp = G.story; G.state = 'end'; closeInfo(); if (sp.guerra) return window.__guerra.fin(w, sp); sfx[w === 'p' ? 'win' : 'lose']();
  if (sp.boss) histFmas(histK(), w === 'p' ? 0 : (sp.fl || 0) + 1);
  if (w === 'p') {
    stopMatch(); show('home'); if (window.__story) window.__story.won(sp); return;
  }
  $('#endTitle').textContent = sp.boss ? 'No ha sido suficiente' : 'DERROTA'; $('#endTitle').style.color = '#ff9a9a';
  $('#endScore').style.fontSize = sp.boss ? '18px' : ''; $('#endScore').textContent = sp.boss ? ((sp.fl || 0) < 5 ? 'En el próximo intento, el jefe tendrá un 10 % menos de vida y daño' : 'El jefe ya está a la mitad de fuerzas') : `${G.score.p} - ${G.score.e}`; $('#end').classList.remove('hide'); $('#endPack').classList.add('hide');
  $('#again').classList.remove('hide'); $('#again').textContent = 'Reintentar'; $('#endRep').classList.add('hide');
}
/* PUZLES de la historia (niveles de un solo personaje): el rival se ve desde el principio y tienes N copias que colocar, sin tienda, y unas estrellas para repartir entre ellas (Z.es). Cada vez que fallas ganas una estrella más y, cuando ya no caben, nivel: así siempre se acaba ganando.
   Mismo sitio = mismo resultado siempre (semilla fija y unidades creadas en orden). Las soluciones se cuentan con tools/puzles.js */
const PUZ = () => G.story && G.story.puz ? G.story.puz[Math.min(G.score.p, G.story.puz.length - 1)] : null;
function puzFoes(Z) { for (const [t, c, r, lv] of Z.foes) { const u = createUnit(t, 'e', c, r, lv || 1, { cardLv: Z.el || 8, tex: null }); u.hidPlan = false; u.rig.root.visible = true; } }
const puzF = () => (G.story.pzF || [])[G.score.p] || 0, puzCabe = Z => Z.n * (3 - (Z.s || 1));   // fallos en este puzle · estrellas que caben en total
const puzNv = Z => G.story.myLv + 3 * Math.max(0, (Z.es || 0) + puzF() - puzCabe(Z));
const puzEst = () => { const Z = PUZ(); return Math.min(puzCabe(Z), (Z.es || 0) + puzF()) - team('p').filter(u => !u.summon).reduce((a, u) => a + u.level - (Z.s || 1), 0); };   // estrellas que quedan por repartir
const puzMine = (Z, c, r, lv) => createUnit(G.story.me, 'p', c, r, lv || Z.s || 1, { cardLv: puzNv(Z) });
function puzRound() {   // prepara el puzle; si lo repites, tus personajes siguen donde los dejaste
  const Z = PUZ(); for (const u of units.filter(u => u.team === 'e' || G.puzK !== G.score.p)) removeUnit(u); G.puzK = G.score.p; puzFoes(Z);
  for (const u of team('p')) if (u.cardLv !== undefined && u.cardLv !== puzNv(Z)) { u.cardLv = puzNv(Z); stats(u); u.hp = u.maxHp; }
}
const puzShop = () => { const Z = PUZ(), k = Math.max(0, Z.n - team('p').length) || Math.max(0, puzEst()); return [0, 1, 2].map(i => i < k ? G.story.me : null); };   // primero los que faltan por poner; con todos puestos, las estrellas
function puzReady(pos) {   // antes de luchar: todos creados de nuevo y en el mismo orden, con la semilla del puzle
  const Z = PUZ(), P = (pos || team('p').map(u => [u.hc, u.hr, u.level])).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  for (const u of units.slice()) removeUnit(u); puzFoes(Z); for (const [c, r, lv] of P) puzMine(Z, c, r, lv); for (const u of units) u.pop = 0;
  G.rseed = Z.seed || 7; simRng = mulberry(G.rseed); G.ownRng = true;
}
function puzTry(spec, pos) {   // para tools/puzles.js: resuelve una colocación sin dibujar; devuelve quién gana, segundos y vida que queda
  parts = []; fxs = []; timers = []; G.ff = true;
  G.story = spec; G.boss = false; G.score = { p: 0, e: 0 }; G.round = 1; let w = null; spec.probe = x => { w = x; G.state = 'result'; }; puzReady(pos); G.state = 'prefight'; beginCombat(); G.state = 'fight'; let k = 0; while (!w && k++ < 9000) { withSimRng(() => combatStep(STEP)); for (const u of units) updateUnitVisual(u, STEP); } G.ff = false;   // igual que en la partida: el combate mira también las animaciones
  const f = tm => { const T = units.filter(u => u.team === tm && !u.summon); return T.reduce((a, u) => a + (u.alive ? Math.max(0, u.hp) : 0), 0) / Math.max(1, T.reduce((a, u) => a + u.maxHp, 0)); }; return [w, +sim.t.toFixed(1), +f(w === 'p' ? 'p' : 'e').toFixed(2)];
}
function jefeTry(spec, P) {   // para tools/dificultad_historia.js: pelea contra un jefe sin dibujar, con tu equipo ya puesto [tipo, columna, fila, estrellas]; devuelve [vida que le queda, segundos]
  parts = []; fxs = []; timers = []; G.ff = true; for (const u of units.slice()) removeUnit(u); let w = null;
  G.story = spec; G.boss = true; G.score = { p: 0, e: 0 }; G.round = 1; G.state = 'plan'; spec.probe = x => { w = x; G.state = 'result'; };
  const b = createUnit(bossT(), 'e', 2, 6, 3, { cardLv: bossL() }); b.boss = true; stats(b); b.hp = b.maxHp; jefeFlojo(b); mecPlace(b); for (const [t, c, r, l] of P) createUnit(t, 'p', c, r, l, { cardLv: spec.myLv }); for (const u of units) u.pop = 0;
  G.state = 'prefight'; beginCombat(); G.state = 'fight'; let k = 0; while (!w && k++ < 9000) { withSimRng(() => combatStep(STEP)); for (const u of units) updateUnitVisual(u, STEP); } G.ff = false; return [+(Math.max(0, b.hp) / b.maxHp).toFixed(3), +sim.t.toFixed(1)];
}
function oleadasTry(spec, P) {   // para tools/dificultad_historia.js: último nivel (3 oleadas) sin dibujar; P = casillas de tus 3 personajes; devuelve [oleadas ganadas, vida que queda 0-1]
  parts = []; fxs = []; timers = []; G.ff = true; for (const u of units.slice()) removeUnit(u); G.story = spec; G.boss = false; G.score = { p: 0, e: 0 }; let g = 0;
  for (let r = 1; r <= spec.winRounds; r++) {
    let w = null; spec.probe = x => { w = x; G.state = 'result'; }; G.round = r; G.state = 'plan'; if (r > 1) resetBoard(); storyWave(); if (r === 1) team('p').forEach((u, i) => { [u.hc, u.hr] = P[i]; [u.c, u.r] = P[i]; }); for (const u of units) u.pop = 0;
    G.state = 'prefight'; beginCombat(); G.state = 'fight'; let k = 0; while (!w && k++ < 12000) { withSimRng(() => combatStep(STEP)); for (const u of units) updateUnitVisual(u, STEP); } if (w !== 'p') break; g++;
  }
  const T = team('p').filter(u => !u.summon); G.ff = false; return [g, +(T.reduce((a, u) => a + (u.alive ? Math.max(0, u.hp) / u.maxHp : 0), 0) / 3).toFixed(2)];
}
function rivalInfo(u) {   // ficha corta de los rivales de la historia (no están en el bestiario)
  const d = u.def, q = (a, b) => `<div class="fchip"><b>${fmtN(a)}</b><small>${b}</small></div>`;
  $('#sheet').innerHTML = `<div class="ihead short"><div><div class="iname">${d.name}</div><div class="itags"><span style="background:${d.color};color:#fff">${d.role}</span></div></div></div><div class="fwrap"><div class="fbox"><p>${d.info || (u.range > 1 ? 'Ataca desde lejos' : 'Se acerca y pega cuerpo a cuerpo')}</p><div class="fchips">${q(u.maxHp, 'Vida')}${d.heal ? q(d.heal, 'Cura') : q(u.atk, 'Daño')}</div><div class="fchips">${q(+(u.baseAs ?? u.as).toFixed(2) + ' s', 'Recarga')}${q(u.range === 1 ? 'Pegado' : u.range + ' casillas', 'Alcance')}</div></div></div><div class="ibtns"><button class="btn gray" id="iClose">Cerrar</button></div>`;
  $('#info').classList.remove('hide'); $('#iClose').onclick = closeInfo;
}
function storyGang() {   // historia (nivel 1): la pandilla del matón; cada ronda vienen más (2, 4, 5) y siempre con su jefe
  for (const u of units.filter(u => u.team === 'e')) removeUnit(u);
  const n = G.story.gang[Math.min(G.round, G.story.gang.length) - 1];
  if (Array.isArray(n)) return n.forEach(([t, c, r]) => createUnit(t, 'e', c, r));   // historia de las Nieves: cada ronda con su lista de rivales [tipo, columna, fila]
  if (G.story.gangT) return [[2, 5], [0, 5], [4, 5], [1, 5], [3, 5], [2, 6], [0, 6], [4, 6], [1, 6], [3, 6], [2, 7], [0, 7], [4, 7], [1, 7], [3, 7]].slice(0, n).forEach(([c, r]) => createUnit(G.story.gangT, 'e', c, r));   // enjambre
  [[2, 4], [1, 4], [3, 4], [0, 5], [4, 5]].slice(0, n).forEach(([c, r], i) => createUnit(i ? 'maton' : 'matonJefe', 'e', c, r));
}
function storyWave() {   // nivel de oleadas: tus 3 jefes (nivel 100, ★3) contra un campo lleno de esqueletos; tu vida no se reinicia; cada ronda los esqueletos suben de estrella (solo vida y daño)
  const S = G.story, k = G.round - 1;
  for (const u of units.filter(u => u.team === 'e')) removeUnit(u);
  if (G.round === 1) {
    for (const t of S.mine || []) { const tl = autoTile('p', t); if (tl) { const m = createUnit(t, 'p', tl.c, tl.r, 3, { cardLv: S.myLv }); m.hc = tl.c; m.hr = tl.r; } }
    G.elixir.p = 0;
  }
  for (let r = 4; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const T = [].concat(S.waveT || 'esqueleto'), d = createUnit(T[(r - 4) % T.length], 'e', c, r, 1, { cardLv: S.botLv }); d.summon = true; d.waveK = k; stats(d); d.hp = d.maxHp; }
  if (S.waveJ && k >= S.winRounds - 1) { const o = units.find(u => u.team === 'e' && u.hc === 2 && u.hr === 5); if (o) removeUnit(o); const j = createUnit(S.waveJ, 'e', 2, 5, 1, { cardLv: S.botLv }); j.summon = true; j.waveK = k; stats(j); j.hp = j.maxHp; }   // en la última oleada viene su jefe
  G.elixir.p = 0;
  hint(`Oleada ${G.round} de ${S.winRounds}: ¡aguanta! Coloca a tus jefes y pulsa Luchar. Tu vida no se recupera entre rondas`);
}
/* JEFES DE LA HISTORIA: cada uno tiene unas piezas (`p`) en las casillas `at` que le protegen. Mientras quede una en pie recibe solo el 20 % del daño;
   al romper la última queda aturdido 2,5 s y recibe un 25 % más. Además cada jefe hace una cosa distinta (`k`) cada `every` segundos. `hp`: vida de cada pieza (parte de la del jefe) */
const MEC = {
  ayew: { p: ['lanzabalones'], at: [[0, 5], [2, 4], [4, 5]], k: 'balon', every: 1.6, hp: .13, tx: 'Rompe las 3 máquinas de saques. Marcan una casilla y cae un balonazo.' },
  paira: { p: ['trofeo'], at: [[0, 6], [4, 6], [2, 4]], k: 'furia', every: 1, hp: .13, tx: 'Rompe los 3 trofeos. Por cada uno en pie, Paira pega un 30 % más.' },
  istian: { p: ['aro'], at: [[1, 5], [3, 5]], k: 'escudo', every: 3, hp: .18, tx: 'Rompe las 2 canastas. Cada vez que encestan, Intian gana un escudo.' },
  batisko: { p: ['valvula'], at: [[0, 5], [4, 5], [2, 4]], k: 'agua', every: 2.6, hp: .13, tx: 'Rompe las 3 tuberías. Inundan la zona donde estéis más juntos.' },
  jaspe: { p: ['geoda'], at: [[1, 5], [3, 5], [1, 7], [3, 7]], k: 'cura', every: 1.5, hp: .1, tx: 'Rompe las 4 geodas. Le van curando.' },
  barny: { p: ['nido'], at: [[0, 5], [4, 5], [2, 4]], k: 'nido', every: 2.2, hp: .13, tx: 'Rompe los 3 nidos. No paran de salir murciélagos.' },
  glacius: { p: ['obelisco'], at: [[1, 5], [3, 5], [2, 4]], k: 'hielo', every: 2.2, hp: .13, tx: 'Rompe los 3 obeliscos. Congelan al que tengan más cerca.' },
  yuki: { p: ['tronco'], at: [[0, 4], [4, 4], [2, 5]], k: 'cambio', every: 2.6, hp: .13, tx: 'Rompe los 3 troncos. Yuki se cambia de sitio con ellos.' },
  cryo: { p: ['deposito'], at: [[1, 5], [3, 5], [2, 7]], k: 'bomba', every: 9, hp: .13, tx: 'Rompe los 3 depósitos. Al explotar le quitan vida, ¡pero no te quedes pegado!' },
  syle: { p: ['peon', 'torre', 'alfil'], at: [[1, 5], [2, 4], [3, 5]], k: 'orden', every: 3, hp: .13, tx: 'Rompe las 3 fichas. Solo recibe daño la que brilla, y va cambiando.' },
  carl: { p: ['dadog'], at: [[1, 5], [3, 5]], k: 'dado', every: 3, hp: .18, tx: 'Rompe los 2 dados gigantes. El número que salga es el de dados que os caen encima.' },
  barwinn: { p: ['arofuego'], at: [[1, 5], [3, 5], [2, 4]], k: 'fila', every: 2.8, hp: .13, tx: 'Rompe los 3 aros de fuego. Queman una fila entera: mira las casillas marcadas.' },
  willson: { p: ['horno'], at: [[0, 5], [4, 5], [2, 4]], k: 'cura', every: 1.5, hp: .13, tx: 'Rompe los 3 hornos. No paran de sacar galletas que le curan.' },
  peipo: { p: ['barrilb'], at: [[0, 5], [2, 4], [4, 5]], k: 'balon', prop: 'peipo_bomba', lados: true, every: 2, hp: .13, tx: 'Rompe los 3 barriles. Lanzan bombas que también salpican a los lados.' },
  jess: { p: ['canonj'], at: [[1, 5], [3, 5]], k: 'columna', every: 2.4, hp: .18, tx: 'Rompe los 2 cañones. Disparan a una columna entera: mira las casillas marcadas.' },
  artur: { p: ['estand'], at: [[0, 6], [4, 6], [2, 4]], k: 'escudo', di: '¡Por el reino!', every: 2.8, hp: .13, tx: 'Rompe los 3 estandartes. Le dan ánimos y cada poco gana un escudo.' },
};
const mecOf = () => G.story && G.story.boss && !G.story.club ? MEC[G.story.boss] || null : null;
const mecPz = () => units.filter(u => u.alive && u.def.pza);
function mecPlace(b) { const M = mecOf(); if (!M) return; M.at.forEach(([c, r], i) => { const t = M.p[i % M.p.length], u = createUnit(t, 'e', c, r, 1); u.def = { ...u.def, hp: Math.round(b.maxHp * M.hp) }; stats(u); u.hp = u.maxHp; }); }
function mecMark(c, r, dur) { sim.marks.push({ c, r, t0: sim.t, dur }); }
function mecDrop(prop, size, c, r, dur, fn) {   // algo que cae del cielo en una casilla marcada
  mecMark(c, r, dur + .55); schedule(.55, () => { const m = createProp(prop, size); B3.scene.add(m);
    shoot({ gx: c + .5, gy: r + .5, team: 'e', id: 0 }, { gx: c + .5, gy: r + .5, alive: true }, { size: .1, color: '#fff', arc: 0, dur, mesh: m, mtick(p) { const k = Math.min(1, p.p); m.position.copy(W3(c + .5, r + .5, 5 * (1 - k * k) + size)); m.rotation.x = k * 7; m.rotation.z = k * 5; }, onHit() { fn(); } }); });
}
function mecTick(dt) {
  const M = mecOf(); if (!M || G.watch) return; const b = units.find(u => u.boss); if (!b) return;
  if (!b.alive) { if (!sim.mecFin) { sim.mecFin = 1; for (const v of units) if (v !== b && v.alive && v.team === b.team) die(v); } return; }   // sin jefe, cae todo lo suyo
  const P = mecPz(), foes = units.filter(u => u.alive && u.team !== b.team);
  if (!sim.mec) sim.mec = { t: 1.2, i: 0, n: P.length, atk: b.atk, lit: null }; const Q = sim.mec;
  if (P.length < Q.n) { Q.n = P.length; if (M.k === 'bomba') b.hp = Math.max(1, b.hp - Math.round(b.maxHp * .08)); if (P.length) floatText(b, `¡Quedan ${P.length}!`, 'sup'); }
  b.mecArm = P.length > 0;
  if (!P.length) { if (!b.mecOpen) { b.mecOpen = true; b.atk = Q.atk; b.stun = Math.max(b.stun || 0, 2.5); b.stunKind = 'daze'; b.move = null; floatText(b, '¡Al descubierto!', 'big'); banner('¡Punto débil!', 'win'); sfx.super(); burstAt(b.gx, b.gy, .8, '#ffd84a', 40, { glow: true, spd: 2.6, up: 2.4 }); } return; }
  if (M.k === 'furia') { const n = Math.round(Q.atk * (1 + .3 * P.length)); if (b.atk !== n) b.atk = n; }
  Q.t -= dt; if (Q.t > 0 || !foes.length) return; Q.t += M.every; const u = P[Q.i++ % P.length], any = a => a[Math.floor(RND() * a.length)];
  if (M.k !== 'bomba' && M.k !== 'furia') u.rig.play('attack');
  if (M.k === 'balon') { const q = cellOf(any(foes)); if (M.lados) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (q.c + x >= 0 && q.c + x < COLS && q.r + y >= 0 && q.r + y < ROWS) mecMark(q.c + x, q.r + y, .95);
    mecDrop(M.prop || 'ayew_pelota', .3, q.c, q.r, .4, () => { sfx.boom(); burstAt(q.c + .5, q.r + .5, .2, '#ffe0a0', 20, { spd: 2.4, up: 1.6 }); for (const v of enemiesOf(b)) { const w = cellOf(v), d = Math.abs(w.c - q.c) + Math.abs(w.r - q.r); if (d <= (M.lados ? 1 : 0)) damage(v, Q.atk * (d ? .4 : .8), b, 'big', true); } }); }
  if (M.k === 'fila' || M.k === 'columna') {   // la fila (o columna) donde haya más de los tuyos
    const col = M.k === 'columna', n = new Map(); for (const v of foes) { const q = cellOf(v), k = col ? q.c : q.r; n.set(k, (n.get(k) || 0) + 1); } const k = [...n].sort((x, y) => y[1] - x[1] || x[0] - y[0])[0][0], L = Array.from({ length: col ? ROWS : COLS }, (_, i) => col ? [k, i] : [i, k]); for (const [c, r] of L) mecMark(c, r, 1);
    schedule(1, () => { sfx.boom(); for (const [c, r] of L) burstAt(c + .5, r + .5, .2, col ? '#ffe0a0' : '#ff8a2a', 10, { glow: !col, spd: 1.2, up: 1.8 }); for (const v of enemiesOf(b)) { const q = cellOf(v); if (v.alive && (col ? q.c : q.r) === k) damage(v, Q.atk * .5, b, 'big', true); } });
  }
  if (M.k === 'escudo') { const n = Math.round(b.maxHp * .03); if (b.shield < b.maxHp * .12) { b.shield += n; floatText(b, (M.di || '¡Canasta!') + ' +' + n, 'sup'); burstAt(u.gx, u.gy, 1, '#ff8a2a', 16, { glow: true, spd: 1.6, up: 1.4 }); sfx.place(); } }
  if (M.k === 'cura' && b.hp < b.maxHp) { const n = Math.round(b.maxHp * .012); b.hp = Math.min(b.maxHp, b.hp + n); floatText(b, '+' + n, 'heal'); burstAt(u.gx, u.gy, .8, '#c98aff', 12, { glow: true, spd: 1, up: 2 }); }
  if (M.k === 'hielo') { const v = foes.filter(v => !(v.stun > 0)).sort((x, y) => manh(u, x) - manh(u, y))[0]; if (v) { v.stun = Math.max(v.stun || 0, 1.3); v.stunKind = 'ice'; floatText(v, '¡Congelado!', 'sup'); iceShards(v.gx, v.gy, .3, 8, .08); fxDecal('fx_suelo_hielo', v.gx, v.gy, 1.1, .8, { hold: .4 }); } }
  if (M.k === 'nido' && units.filter(v => v.alive && v.type === 'murci').length < 5) {
    const q = [[0, -1], [1, 0], [-1, 0], [0, 1], [1, -1], [-1, -1]].map(([x, y]) => ({ c: u.c + x, r: u.r + y })).find(q => q.c >= 0 && q.c < COLS && q.r >= 0 && q.r < ROWS && !occ.has(key(q.c, q.r)));
    if (q) { const m = createUnit('murci', 'e', q.c, q.r, 1); m.summon = true; setOcc(m, q.c, q.r); m.cd = .5; burstAt(u.gx, u.gy, .8, '#7a5aa0', 14, { spd: 1.6, up: 1.4 }); }
  }
  if (M.k === 'cambio' && !b.move && !(b.stun > 0)) { const x = cellOf(b), y = cellOf(u); for (const [v, f, q] of [[b, x, y], [u, y, x]]) { v.lock = null; v.prevStep = null; v.move = null; setOcc(v, q.c, q.r); v.c = q.c; v.r = q.r; v.gx = q.c + .5; v.gy = q.r + .5; burstAt(f.c + .5, f.r + .5, .5, '#e8f4ff', 22, { spd: 1.6, up: 1.4, size: .11 }); } for (const v of foes) if (v.lock === b) v.lock = null; floatText(b, '¡Cambio!', 'sup'); sfx.place(); }
  if (M.k === 'agua') {   // 2×2 donde haya más
    let B = null, bn = 0; for (let c = 0; c < COLS - 1; c++) for (let r = 0; r < ROWS - 1; r++) { const n = foes.filter(v => { const q = cellOf(v); return q.c >= c && q.c <= c + 1 && q.r >= r && q.r <= r + 1; }).length; if (n > bn) { bn = n; B = [c, r]; } }
    if (B) { for (const x of [0, 1]) for (const y of [0, 1]) mecMark(B[0] + x, B[1] + y, 1); schedule(1, () => { sfx.boom(); burstAt(B[0] + 1, B[1] + 1, .2, '#7fe0ff', 46, { glow: true, spd: 3, up: 3 }); fxDecal('fx_lago', B[0] + 1, B[1] + 1, 2.1, .9, { hold: .5 }); for (const v of enemiesOf(b)) { const q = cellOf(v); if (v.alive && q.c >= B[0] && q.c <= B[0] + 1 && q.r >= B[1] && q.r <= B[1] + 1) { v.slow = Math.max(v.slow || 0, 2); damage(v, Q.atk * .55, b, 'big', true); } } }); }
  }
  if (M.k === 'dado') {
    const n = 1 + Math.floor(RND() * 6), T = foes.slice().sort((x, y) => x.id - y.id); for (let i = T.length - 1; i > 0; i--) { const j = Math.floor(RND() * (i + 1)); [T[i], T[j]] = [T[j], T[i]]; } floatText(u, '🎲 ' + n, 'big');
    T.slice(0, n).forEach((v, i) => { const q = cellOf(v); mecDrop('carl_dado', .3, q.c, q.r, .4 + i * .07, () => { sfx.hit(); burstAt(q.c + .5, q.r + .5, .2, '#ff8a8a', 14, { spd: 2, up: 1.4 }); for (const w of enemiesOf(b)) { const z = cellOf(w); if (z.c === q.c && z.r === q.r) damage(w, Q.atk * .7, b, 'big', true); } }); });
  }
  if (M.k === 'orden') Q.lit = u;
}
function mecBoom(t) {   // depósito de Cryo al romperse
  sfx.boom(); burstAt(t.gx, t.gy, .4, '#9af0ff', 50, { glow: true, spd: 3.4, up: 2.4 }); burstAt(t.gx, t.gy, .4, '#ffffff', 24, { spd: 2.6, up: 2 }); iceShards(t.gx, t.gy, .4, 14, .1);
  const b = units.find(u => u.boss); if (b && b.alive) floatText(b, '¡BUM!', 'big'); for (const v of units) if (v.alive && v.team !== t.team && cheb(v, t) <= 1) { damage(v, (sim.mec ? sim.mec.atk : 60) * .9, b, 'big', true); v.slow = Math.max(v.slow || 0, 1.5); }
}
function mecIntro() {   // cartel del principio: qué protege al jefe
  const M = mecOf(); if (!M || G.story.mecVisto || G.ff) return; G.story.mecVisto = 1; const el = document.createElement('div'); el.className = 'overlay labinfo mecinfo';
  el.innerHTML = `<div class="mdbox"><h2 class="o">Punto débil</h2><div class="mecpz">${M.p.map(p => `<img src="assets/historia/${p}.webp?27" alt="">`).join('')}</div><p class="note"><b>${M.tx}</b></p><p class="note">Mientras quede una en pie, ${CHARS[G.story.boss].name} casi no recibe daño. Al romperlas todas se queda aturdido y recibe más.</p><button class="btn green">¡Vamos!</button></div>`;
  el.querySelector('.btn').onclick = () => { sfx.click(); el.remove(); }; document.body.appendChild(el);
}
function bossEnd(boss) {
  if (G.story && G.story.club) return window.__guerra.finJefe(boss, G.story);
  if (G.story) return storyEnd(boss && boss.hp <= 0 ? 'p' : 'e');
  const pct = boss ? clamp(Math.floor((1 - Math.max(0, Math.min(boss.hp, boss.low ?? boss.hp)) / boss.maxHp) * 100), 0, 100) : 0, B = bossWeek(), ti = bossTierOf(pct);
  B.tries++; B.best = Math.max(B.best, pct); if (B.dk !== dayKey()) { B.dk = dayKey(); B.today = 0; } B.today = Math.max(B.today, pct);
  let txt = '';
  B.claimed = B.claimed || [];   // tramos ya cobrados hoy: llegar al 50 % da el del 25 y el del 50; luego, al 75 %, solo el del 75
  const news = BOSS_TIERS.filter(T => pct >= T.at && !B.claimed.includes(T.at)).reverse();
  if (news.length) {
    let box = false;
    for (const T of news) {
      B.claimed.push(T.at);
      if (T.kind === 'monedas') PROG.coins += T.n;
      else { PROG.packs = (PROG.packs || 0) + 1; if (T.box) PROG.packQ = [...(PROG.packQ || []), T.box]; box = true; }
    }
    if (news.some(T => T.kind === 'monedas')) renderWallet();
    if (box) precargarSobre();
    txt = `<img src="${box ? 'assets/sobre.png' : 'assets/moneda.webp'}" alt=""><span>${news.map(T => T.txt).join(' + ')}<small>Por quitarle el ${pct}% al jefe${box ? ' · las cajas se abren al volver al menú' : ''}</small></span>`;
  } else if (ti >= 0) txt = `<span>Ya cobraste estos premios hoy<small>Supera tu mejor tramo de hoy para llevarte el siguiente</small></span>`;
  else txt = `<span>Sin premio<small>Quítale al menos un 25% para ganar algo</small></span>`;
  missionEvent('boss', 1); saveProg(); syncProfile();
  G.state = 'end'; $('#endTitle').textContent = pct >= 100 ? '¡JEFE DERROTADO!' : `${pct}% DE DAÑO`; $('#endTitle').style.color = pct >= 100 ? '#ffd84a' : '#ffb86a';
  $('#endScore').style.fontSize = ''; $('#endScore').textContent = `Tu mejor marca esta semana: ${B.best}%`; $('#end').classList.remove('hide');
  $('#endPack').classList.remove('hide'); $('#endPack').innerHTML = txt;
  $('#again').classList.toggle('hide', bossUsedToday()); $('#again').textContent = 'Reintentar';   // un intento al día (dev: sin límite)
  showDevStats();
}
function renderBoss() {
  const b = $('#modes .mdopt[data-m="jefe"] small'); if (!b) return;
  const B = bossWeek(), d = new Date(), nx = new Date(d); nx.setHours(24, 0, 0, 0);
  const m = nx - d, h = Math.floor(m / 36e5), mi = Math.floor(m / 6e4) % 60;
  b.textContent = `${CHARS[bossType()].name} nivel ${BOSS_LV} · intentos ilimitados · tu mejor de hoy: ${B.best}% · nuevo jefe en ${h} h ${mi} min`;
}
/* ---------- Ventana de modos de juego ---------- */
const MODE_NAME = { entreno: 'Entrenamiento', torneo: 'Torneo diario', jefe: 'Jefe del día', draft: 'Draft', online: 'Clasificatoria', amistoso: 'Amistoso', historia: 'Modo historia', mapas: 'Creación de mapas' };
const RULES = { '': ['Partida normal', 'Sin cambios'], cuerpo: ['Cuerpo a cuerpo', 'Todos con alcance 1'], tirador: ['Francotiradores', 'Todos con +2 de alcance'], supercarga: ['Súper cargada', 'Todos empiezan cada ronda con la súper lista'], gigantes: ['Gigantes', 'Todos con el doble de vida'] };
function openModes(m) {
  $('#modes').classList.remove('hide'); modesMsg('');
  document.querySelectorAll('#modes .mdtile').forEach(b => b.classList.toggle('on', b.dataset.m === (G.mode || 'entreno')));
  if (m) showModeInfo(m); else showModeGrid();
}
function showModeGrid() { modeSubs(); $('#mdGrid').classList.remove('hide'); $('#mdInfo').classList.add('hide'); $('#mdTitle').textContent = 'Modos de juego'; $('#mdFriend').classList.add('hide'); modesMsg(''); }
// línea de información de cada modo en la lista (filas rectangulares)
function modeSub(m) {
  if (m === 'entreno') return 'Practica contra bots · sin premios';
  if (m === 'torneo') { const f = torFase(), out = torOut(), won = Math.min(5, f - 1); return f > 5 ? '¡Completado! 5 de 5 fases' : `Fase ${Math.min(5, f)} de 5 · ${won} ganada${won === 1 ? '' : 's'} · ${out ? 'sin vidas' : '1 vida'}`; }
  if (m === 'jefe') { const B = bossWeek(); return `${CHARS[bossType()].name} · tu mejor de hoy: ${B.best} % · intentos ilimitados`; }
  if (m === 'draft') { const d = PROG.draft; return d ? ((d.deck || []).length < 6 ? `En curso · eligiendo cartas ${(d.deck || []).length}/6` : `En curso · partida ${Math.min(DRAFT_MAX, d.w + 1)} de ${DRAFT_MAX} · ${d.w} victorias · ${d.out ? 'sin vida' : '1 vida'}`) : `Sin empezar · entrada ${DRAFT_COST} <img class="pcoin" src="assets/moneda.webp" alt="">`; }
  if (m === 'online') { const tr = PROG.trophies || 0, c = leagueOf(tr), L = LEAGUES[c], N = LEAGUES[c + 1]; return `${L.ic} ${L.n} · <img class="cupi" src="assets/copa.webp" alt="">${tr}${N ? ` · te faltan ${N.t - tr} para ${N.n}` : ' · liga máxima'}`; }
  if (m === 'amistoso') return 'Juega con un amigo por código';
  if (m === 'historia') return 'La historia de cada trío';
  return 'Monta tu propio combate de prueba';
}
function modeSubs() { { const jt = document.querySelector('#mdGrid .mdtile[data-m=jefe] span'); if (jt) jt.innerHTML = `<img class="mdjefe" src="assets/emo/${bossType()}.webp?v=${IMGV[bossType()] || 2}" alt="">`; const mp = $('#mdMapas'); if (mp) mp.classList.toggle('hide', !isDevAcc()); if (!isDevAcc() && G.mode === 'mapas') setMode('entreno'); } document.querySelectorAll('#mdGrid .mdtile').forEach(b => { const e = b.querySelector('.mdsub'); if (e) e.innerHTML = modeSub(b.dataset.m); }); }
function showModeInfo(m) {   // solo el amistoso
  $('#mdGrid').classList.add('hide'); $('#mdInfo').classList.remove('hide'); $('#mdTitle').textContent = MODE_NAME[m];
  $('#mdInfoBody').innerHTML = '<p class="mdtx">Juega con un amigo. Crea una sala con las reglas que quieras y pásale el código, o únete con el suyo.</p>';
  setMode('amistoso'); $('#mdFriend').classList.remove('hide'); renderModesOnline(); probeFriends();
}
function closeModes() { $('#modes').classList.add('hide'); }
// en la clasificatoria los avisos van en su propia ventana: no se abre la de amistoso
function modesMsg(t, err) { const r = $('#mdRoom'); if (!r || MM.on || NET.on) return;   /* en plena partida, los avisos de la sala no abren la pantalla de modos */ r.innerHTML = t ? `<p class="${err ? 'warn' : ''}">${t}</p>` : ''; if (err) { $('#modes').classList.remove('hide'); $('#mdFriend').classList.remove('hide'); } }
function setMode(m) {
  G.mode = m; try { localStorage.setItem('grevos_modo', m); } catch (e) { }
  $('#goModes').innerHTML = `<span>${m === 'jefe' ? `<img class="mdjefe" src="assets/emo/${bossType()}.webp?v=${IMGV[bossType()] || 2}" alt="">` : m === 'online' ? '<img class="cupi" src="assets/copa.webp" alt="">' : `<img src="assets/ui/m_${['amistoso', 'torneo', 'draft'].includes(m) ? m : 'entreno'}.webp" alt="">`}</span>`;
  document.querySelectorAll('#modes .mdtile').forEach(b => b.classList.toggle('on', b.dataset.m === m));
}
$('#goModes').onclick = () => { initAudio(); sfx.click(); openModes(); };
$('#mdClose').onclick = () => { sfx.click(); closeModes(); };
document.querySelectorAll('#modes .mdtile').forEach(b => b.onclick = () => { initAudio(); sfx.click(); goMode(b.dataset.m); });
$('#mdBack').onclick = () => { sfx.click(); showModeGrid(); };
// tocar un modo lleva directo a él (sin pantalla intermedia); el amistoso abre su sala, que hace falta para poner el código
function goMode(m) {
  if (m === 'amistoso') return showModeInfo(m);
  closeModes(); if (m === 'historia') return openStoryList(); if (m === 'mapas') return openMapEditor();
  setMode(m); if (m === 'draft') openDraft(); else openPrebattle();
}
$('#mdRule').innerHTML = Object.entries(RULES).map(([k, [n, d]]) => `<option value="${k}">${n} — ${d}</option>`).join('');
$('#mdCreate').onclick = () => { sfx.click(); friendlyCreate(); };
$('#mdJoin').onclick = () => { sfx.click(); friendlyJoin($('#mdCode').value); };
$('#mdCode').addEventListener('keydown', e => { if (e.key === 'Enter') friendlyJoin(e.target.value); });
setMode((() => { try { const m = localStorage.getItem('grevos_modo'); return ['amistoso', 'torneo', 'jefe', 'online', 'draft'].includes(m) ? m : 'entreno'; } catch (e) { return 'entreno'; } })());

// TIEMPO DE PREPARACIÓN: 20 s por ronda (barra amarilla encima de las cartas). Al acabar empieza la pelea;
// en la ronda 1, si no has colocado a nadie, se compra solo el personaje más caro que puedas pagar.
const PLAN_TIME = 20;
function planTick(dt) {
  if (NET.on && G.state === 'waiting' && G.planT != null) {   // la barra sigue bajando a la vista mientras esperas (con «Cancelar» disponible)
    G.planT = Math.max(0, G.planT - dt); const bar = $('#planBar'); bar.classList.remove('hide');
    bar.firstElementChild.style.transform = `scaleX(${G.planT / (G.planMax || PLAN_TIME)})`; bar.classList.toggle('low', G.planT <= 5); return;
  }   // online: el tiempo sigue corriendo mientras esperas al rival; si cancelas, vuelves con lo que quedaba (partida justa)
  const bar = $('#planBar'), on = G.state === 'plan' && G.planT != null;
  bar.classList.toggle('hide', !on); if (!on) return;
  if (TUT.on && TUT.s && !TUT.s.free) return;   // el tutorial está explicando: el tiempo no corre
  G.planT = Math.max(0, G.planT - dt);
  bar.firstElementChild.style.transform = `scaleX(${G.planT / (G.planMax || PLAN_TIME)})`; bar.classList.toggle('low', G.planT <= 5);
  if (G.planT > 0) return;
  G.planT = null;
  if (drag && drag.u) drag.u.dragging = false; drag = null; hl = null; $('#ghost').style.display = 'none'; showSell(null); closeInfo();
  if (G.round === 1 && !team('p').length) {
    let best = -1, bp = -1;
    G.shop.forEach((t, i) => { if (!t) return; const pr = priceFor(t, null); if (pr <= G.elixir.p && pr > bp) { bp = pr; best = i; } });
    if (best < 0) { const i = G.shop.findIndex(t => t); if (i >= 0) { G.elixir.p = Math.max(G.elixir.p, priceFor(G.shop[i], null)); best = i; } }
    if (best >= 0) buy(best);
  }
  startFight();
  if (NET.on && G.state === 'plan') { G.state = 'prefight'; pvpReady(); }   // online nunca se queda parado: si no hay nada que poner, se envía tal cual
}
function startFight() {
  if (G.state !== 'plan') return;
  if (G.round === 1 && !team('p').length) { sfx.no(); hint('Coloca al menos un personaje para poder luchar'); return; }
  if (PUZ() && team('p').length < PUZ().n) { sfx.no(); hint('Tienes que colocarlos a todos'); return; }
  closeInfo(); G.state = 'prefight'; (G.used = G.used || new Set()); team('p').forEach(u => { if (!u.summon) G.used.add(u.type); }); umbraCount('p'); if (NET.on) return pvpReady(); if (!G.boss && !(G.story && (G.story.waves || G.story.fijo || G.story.puz))) { aiPlan(); aiArrange(G.seenP || []); } umbraCount('e'); if (PUZ()) puzReady(); showEnemies();
  G.seenP = team('p').map(u => ({ type: u.type, level: u.level, hc: u.hc, hr: u.hr }));   // lo que verá el rival en la ronda siguiente
  G.lastE = team('e').filter(u => !u.summon).map(u => ({ type: u.type, level: u.level, hc: u.hc, hr: u.hr }));   // botón 👁: lo que hizo el rival
  renderHud();
  banner('¡A luchar!'); sfx.round(); hint('Combate automático: ¡mira cómo luchan tus criaturas!');
  later(1000, beginCombat);
}
function beginCombat() {
  if (!simRng) { G.rseed = (RND() * 2147483647) | 0; simRng = mulberry(G.rseed); G.ownRng = true; }   // cada ronda con su semilla: así se puede repetir igual
  for (const u of units) if (u.cardLv == null && CHARS[u.type]) u.cardLv = cardLvOf(u);   // nivel de carta FIJO antes de luchar: si no, lo que se invoca o copia miraría la colección de cada móvil
  const snap = { round: G.round, seed: G.rseed, mirror: MIRROR, units: units.filter(u => !u.summon && CHARS[u.type]).map(u => ({ t: u.type, tm: u.team, l: u.level, c: u.hc, r: u.hr, cl: u.cardLv, hp: u.maxHp, atk: u.atk, tex: u.tex || null, b: u.boss ? 1 : 0, um: u.um || 0, uc: u.uc || 0, mk: u.mKills || 0, sm: u.samples || 0 })) };
  if (G.story && G.story.club && !G.watch) { const b = units.find(u => u.boss); if (b) { if (G.story.hp != null) b.hp = Math.min(b.maxHp, G.story.hp); G.story.start = b.low = b.hp; } }
  if (!G.watch) { (G.rec = G.rec || []).push(snap); if (NET.on && NET.host) specSend({ t: 'specRound', ...snap, mirror: false }); }
  return withSimRng(beginCombat0);
}
function umbraCount(tm) { for (const u of team(tm)) if (u.type === 'umbra' && !u.summon && !u.opp) u.uc = (u.uc || 0) + 1; }
function showEnemies() { for (const u of units) if (u.hidPlan) { u.hidPlan = false; u.rig.root.visible = true; } }
function beginCombat0() {
  occ.clear(); dropAllMeshes(); sim = newSim(); for (const u of units.filter(u => u.summon && u.waveK == null)) removeUnit(u);   // (los esqueletos de las oleadas de la historia SÍ se quedan)
  showEnemies();
  seqN = 0; for (const u of units) u.seq = ++seqN;
  for (const u of units) { if (u.lvB) lvRevert(u); Object.assign(u, { gx: u.hc + .5, gy: u.hr + .5, lunge: 0, dying: 0, cursed: null, knifeIn: null, mShots: 0, axeN: 0, markT: 0, markK: 0, goldNext: 0, lvB: null, cwT: 0, gs: 1, chase: null, c: u.hc, r: u.hr, aim: null, alive: true, hp: G.story && G.story.keepHp && u.team === 'p' ? Math.min(u.hp, u.maxHp) : u.maxHp, energy: 0, shield: 0, domeT: 0, domeAmt: 0, stun: 0, stunKind: null, zipN: null, tigerT: 0, dirkT: 0, balT: 0, ingT: .3, potT: 0, inkT: 0, pres: 0, presFx: null, wetT: 0, diveT: 0, diveV: 0, moltT: 0, molted: false, puppetT: 0, puppetBy: null, spring: null, dashT: 0, boostT: 0, boostN: 0, saltT: 0, saltB: 0, potato: false, pepper: false, sneeze: false, pendHit: null, slow: 0, inv: 0, root: 0, air: 0, anyDir: false, slid: false, hold: 0, bone: false, dash: null, rage: 0, glow: false, fury: false, lungeAmp: 0, move: null, faceT: null, cd: rand(.3, .8), occKey: null, lock: null, punchN: 0, charged: false, camp: 0, flip: 0, prevStep: null, stepRest: 0, blockT: 0, rx: null, roared: 0, burn: null, throned: false, bearers: false, kingN: 0 }); u.rig.tint && u.rig.tint(1, 1, 1); u.rig.bearersOff && u.rig.bearersOff(false); u.rig.setPot && u.rig.setPot(false); u.rig.carReset && u.rig.carReset(); setOcc(u, u.c, u.r); }
  for (const u of units) {
    const L = u.level;
    if (u.type === 'glop') glopRange(u);   // vuelve a tener el cuchillo
    if (u.type === 'bolab') {
      if (L >= 3) { u.shield = Math.round(u.maxHp * .1); burstAt(u.gx, u.gy, .4, '#ff8a2a', 12, { glow: true, spd: 1, up: 1.5 }); }
      u.hold = 1; schedule(.12, () => placaje(u));
    } else if (u.type === 'rogue' && L >= 2) { u.shield = Math.round(u.maxHp * .1); burstAt(u.gx, u.gy, .4, skinId(u) === 'lava' ? '#ff4628' : '#45f5cf', 12, { glow: true, spd: 1, up: 1.5 }); }
    else if (u.type === 'barwinn') createProp((unitSkin(u) || {}).leon || 'barwinn_tigre', .1, false).userData.dispose();   // precarga el tigre
    else if (u.type === 'tanko') { u.hold = .7; schedule(.2, () => iceCube(u)); }
    else if (u.type === 'denton') { u.hold = .8; schedule(.15, () => windShark(u)); }
    else if (u.type === 'bushi' && L >= 3) { u.hold = .7; schedule(.15, () => jadeWave(u)); }
    else if (u.type === 'ayew') { u.setNext = true; u.hold = .6; schedule(.15, () => serveBalls(u)); }
    else if (u.type === 'umbra' && u.uc > 1) umbraShadows(u);
    else if (u.type === 'barny') { u.rig.play('super'); barnyBats(u, 0); if (L >= 2) schedule(5, () => u.alive && barnyBats(u, 1)); if (L >= 3) schedule(10, () => u.alive && barnyBats(u, 2)); }   // u.uc cuenta también la ronda actual: sombras = rondas ya luchadas
    else if (u.type === 'serafo') { u.hold = 1; u.rig.play('super'); schedule(.55, () => serafoOpen(u, L)); }
    else if (u.type === 'paira') { u.batAs = (L >= 3 ? PAIRA_MIN : u.def.as) * PACE; u.as = u.batAs; u.batSide = -1; u.hold = .3; schedule(.1, () => paireSlide(u)); }
  }
  if (G.rule === 'supercarga') for (const u of units) u.energy = 100;
  for (const u of units) if (u.type === 'umbra') u.ubonus = 0;
  G.state = 'fight'; closeInfo(); renderHud();   // empieza la ronda: fuera la ficha para ver la partida
}
// se mueven SOLO en vertical y horizontal, de casilla en casilla (nunca en diagonal)
const DIRS_P = [[0, 1], [-1, 0], [1, 0], [0, -1]], DIRS_E = DIRS_P.map(([c, r]) => [c, -r]);
const STEP_REST = .12;
const manh = (a, b) => Math.abs(a.c - b.c) + Math.abs(a.r - b.r);
// casilla «real» de una unidad: si está a medio paso cuenta ya la casilla a la que va (así nadie ataca a una casilla que ya dejó, que parecía diagonal)
const cellOf = v => v.move && v.move.t >= .5 ? { c: v.move.c, r: v.move.r } : { c: v.c, r: v.r };
// NADIE ataca en diagonal (salvo que el usuario lo diga): solo en vertical u horizontal
const inRange = (u, v, c = u.c, r = u.r) => {
  const p = cellOf(v), dc = Math.abs(p.c - c), dr = Math.abs(p.r - r);
  if (v.ingr) return dc === 0 && dr === 0;   // ingrediente de Feirón: se recoge pisando su casilla
  if (v.balloon) {   // globo de Dirk: solo en vertical u horizontal (también desde su misma casilla)…
    if (u.def.aura || u.type === 'jaspe' || u.type === 'barwinn') return Math.max(dc, dr) <= 1;   // …salvo los de daño en área (Barny, Jaspe, el látigo de Barwinn): si está en su área, cuenta
    return (dc === 0 || dr === 0) && dc + dr <= Math.max(1, u.range);
  }
  if (u.def.aura) return Math.max(dc, dr) === 1;   // Barny: las 8 casillas de alrededor (también en diagonal)
  if (u.def.tri) return kogiDirOf(u, p.c - c, p.r - r) >= 0;   // Kogi: 2 diagonales y 2 casillas rectas hacia delante… o hacia un lado o hacia atrás si ahí no hay nadie
  if (dc && dr) return false;   // nunca en diagonal
  if (u.def.front3) return u.slid ? dc + dr === 1 : dc === 0 && (p.r - r) * fwd(u) === 1;   // la de enfrente; tras la deslizada, cualquiera pegado a su lado (no en diagonal)
  if (u.def.cone) return (dc === 0 && dr >= 1 && dr <= u.range) || (dr === 0 && dc >= 1 && dc <= u.range);   // los perdigones se abren 3 de ancho; también dispara hacia los lados
  if (u.def.fwd) return dc === 0 && dr >= 1 && dr <= u.range && ((p.r - r) * fwd(u) > 0 || u.anyDir);   // hacia delante en línea recta
  return dc + dr <= u.range && dc + dr > 0;
};
function nextStep(u, only = null) {
  const en = only ? [only] : enemiesOf(u); if (!en.length) return null;
  const start = key(u.c, u.r), prev = new Map([[start, null]]), q = [[u.c, u.r]], dirs = u.team === 'p' ? DIRS_P : DIRS_E;
  for (let h = 0; h < q.length; h++) {
    const [c, r] = q[h], k = key(c, r);
    if (k !== start && en.some(v => inRange(u, v, c, r))) {
      let cur = k; while (prev.get(cur) !== start) cur = prev.get(cur);
      const [sc, sr] = cur.split(',').map(Number); return { c: sc, r: sr };
    }
    for (const [dc, dr] of dirs) {
      const nc = c + dc, nr = r + dr; if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
      const nk = key(nc, nr); if (prev.has(nk) || occ.has(nk) || sim.blocks.has(nk)) continue; prev.set(nk, k); q.push([nc, nr]);
    }
  }
  return null;
}
// Cada personaje va a por el rival más cercano (en pasos: vertical + horizontal); si hay varios igual de cerca, al que tenga menos vida
function nearestEnemy(u) {
  let best = null, bd = 1e18;
  for (const v of enemiesOf(u)) { if (v.diveT > 0 || v.moltT > 0) continue; const d = manh(u, v) * 1e6 + v.hp * 10 + v.seq * 1e-3; if (d < bd) { bd = d; best = v; } }
  // no cambiar de objetivo por un empate: se mantiene el que ya perseguía hasta que otro esté claramente más cerca o muera
  const cur = u.chase;
  if (cur && cur.alive && !(cur.diveT > 0 || cur.moltT > 0) && cur.team !== u.team && best && best !== cur && manh(u, cur) <= manh(u, best) + 1) best = cur;   // solo cambia si otro está claramente más cerca
  u.chase = best;
  return best;
}
function anyInRange(u) {   // el rival a tiro más cercano (y con menos vida)
  let best = null, bd = 1e18;
  for (const v of enemiesOf(u)) { if (v.diveT > 0 || v.moltT > 0) continue; const d = manh(u, v) * 1e6 + v.hp * 10 + v.seq * 1e-3; if (inRange(u, v) && d < bd) { bd = d; best = v; } }
  return best;
}
function targetInRange(u) { const n = nearestEnemy(u); return n && inRange(u, n) ? n : null; }
function updateUnit(u, dt) {
  if (u.domeT > 0) { u.domeT -= dt; if (u.domeT <= 0) { u.shield = Math.max(0, u.shield - u.domeAmt); u.domeAmt = 0; } }
  if (u.inv > 0) u.inv -= dt;
  if (u.type === 'jaspe' && u.level >= 2) {
    const fury = u.hp < u.maxHp * .4;
    if (fury !== !!u.fury) { u.fury = fury; u.as = fury ? .7 * PACE : u.baseAs; u.rig.eyes && u.rig.eyes(fury); if (fury) { floatText(u, '¡Furia de amatista!', 'sup'); burstAt(u.gx, u.gy, .7, skinId(u) === 'navidad' ? '#6fe0ff' : '#c77dff', 20, { spd: 1.6, up: 2.2, glow: true }); } }
  }
  if (u.potT > 0) { u.potT -= dt; if (u.potT <= 0) feironOut(u); return; }
  if (u.moltT > 0) { if (u.move) { u.move.t += dt / (u.move.dur || .3); if (u.move.t >= 1) { u.c = u.move.c; u.r = u.move.r; u.move = null; } } return; }   // Sise mudando la piel: ni ataca ni se mueve (solo retrocede un paso)   // Feirón dentro de su olla: ni se mueve ni ataca
  if (u.inkT > 0) u.inkT -= dt;
  if (u.saltT > 0) u.saltT -= dt;
  if (u.root > 0) u.root -= dt;
  if (u.tigerT > 0) u.tigerT -= dt;
  if (u.markT > 0) u.markT -= dt;   // marca del hacha de Artur
  if (u.cwT > 0) u.cwT -= dt;
  if (u.lvB && (u.lvB.t -= dt) <= 0) lvRevert(u);
  if (u.stun > 0) { u.stun -= dt; if (u.ist) u.ist.t = null; return; }   // aturdido: Intian elige objetivo de nuevo
  if (u.puppetT > 0) { u.puppetT -= dt; return puppetAct(u, dt); }   // atado por los hilos de Dollix: pega a sus aliados
  if (u.goo > 0) { u.goo -= dt; return; }   // pegado en el charco de Peipo: ni se mueve ni ataca
  if (u.roared > 0) u.roared -= dt;
  if (u.slow > 0) { u.slow -= dt; dt *= .5; }
  if (u.hold > 0) { u.hold -= dt; return; }
  if (u.bone) return;
  u.cd -= dt;
  if (u.def.heal) return nvTotem(u);
  if (u.type === 'rix') return rixUpdate(u, dt);
  if (u.type === 'istian' && !u.gray) return istianUpdate(u, dt);
  if (u.type === 'umbra') umbraSpeed(u);
  if (u.type === 'clomny') clomnyTick(u, dt);
  if (u.move) { u.move.t += dt / (u.move.dur || u.ms) * (u.inkT > 0 && !u.move.dur ? .7 : 1) * (u.wetT > 0 && !u.move.dur ? .6 : 1); if (u.move.t >= 1) { u.c = u.move.c; u.r = u.move.r; u.stepRest = u.move.dur ? 0 : STEP_REST; u.move = null; } return; }
  // súpers que no necesitan tener al rival a tiro: salen en cuanto se llena la barra, haya o no un rival cerca
  if (u.energy >= 99.9 && superYa(u)) { const t = nearestEnemy(u) || enemiesOf(u)[0], F = u.type === 'gabriel' ? enemiesOf(u).filter(v => inRange(u, v) || cellOf(v).c === cellOf(u).c || cellOf(v).r === cellOf(u).r).sort((a, b) => manh(u, a) - manh(u, b) || a.seq - b.seq)[0] : null; u.energy = 0; u.cd = u.as; u.lock = null; doSuper(u, F || t); return; }
  if (u.type === 'maxer' && u.energy >= 99.9 && u.cd <= .3 && !(u.dashT > 0)) { const col = maxerColumn(u); if (col.length) { u.energy = 0; u.cd = u.as; u.lock = null; doSuper(u, col[col.length - 1]); return; } }
  const resting = u.stepRest > 0; if (resting) u.stepRest -= dt;   // como en Clash Mini: paso a paso, con una pausa breve en cada casilla (puede atacar mientras)
  if (u.camp > 0) u.camp -= dt;
  const melee = u.range <= 1, still = u.root > 0 || u.camp > 0 || u.throned || u.def.fixed || resting;
  const bal = dirkBalloonFor(u);   // globo de Dirk (★3): sus aliados van a por él
  if (bal) {
    if (inRange(u, bal)) { u.faceT = bal; if (u.cd <= 0) popBalloonBy(u, bal); return; }
    if (!still && !anyInRange(u)) { const s2 = nextStep(u, bal); if (s2) { u.prevStep = { c: u.c, r: u.r }; setOcc(u, s2.c, s2.r); u.move = { fc: u.c, fr: u.r, c: s2.c, r: s2.r, t: 0 }; u.faceT = bal; return; } }
  }
  const ing = !still && feironIngFor(u);   // ingrediente de Feirón (★3): sus aliados van a recogerlo si no tienen un rival más cerca
  if (ing) {
    const ne = nearestEnemy(u);
    if (!ne || manh(u, ing) < manh(u, ne)) { const s2 = nextStep(u, ing); if (s2) { u.prevStep = { c: u.c, r: u.r }; setOcc(u, s2.c, s2.r); u.move = { fc: u.c, fr: u.r, c: s2.c, r: s2.r, t: 0 }; u.faceT = ing; return; } }
  }
  let t = null, s = null;
  // cuerpo a cuerpo: si ya está golpeando a alguien, no cambia de objetivo hasta acabar con él (si se aleja, lo persigue)
  if (melee && u.lock && u.lock.alive && !(u.lock.diveT > 0 || u.lock.moltT > 0) && u.lock.team !== u.team) {
    if (inRange(u, u.lock)) t = u.lock;
    else if (!still) { s = nextStep(u, u.lock); if (!s) u.lock = null; }
  } else u.lock = null;
  if (!t && !s) {
    const near = nearestEnemy(u);
    if (near && inRange(u, near)) t = near;
    if (!t) t = anyInRange(u);   // con alcance: dispara al más cercano que tenga a tiro (y cambia si se le acerca otro)
    if (!t && !still) s = (u.type === 'maxer' && u.energy >= 99.9 && maxerAlign(u)) || (near && nextStep(u, near)) || nextStep(u);
  }
  if (t && u.type === 'maxer' && u.energy >= 99.9 && !still) { const a = maxerAlign(u); if (a) { t = null; s = a; u.mxAlign = 1; } }   // súper cargado: primero se pone en la línea del rival más cercano
  if (t) {
    u.faceT = t; if (melee) u.lock = t; u.flip = 0;
    if (u.type === 'clomny') { if (u.cd <= 0) clomnyThrow(u, t); }
    else if (u.cd <= 0) { u.cd = u.as + (u.roared > 0 ? 1 : 0); if (u.def.abil === 'super' && u.energy >= 99.9 && u.type !== 'maxer') { u.energy = 0; doSuper(u, t); } else attack(u, t); if (window.__atkHook) window.__atkHook(u, t); }
  } else {
    if (!s && u.def.fwd && !(u.root > 0)) u.anyDir = true;   // nadie delante: puede disparar hacia atrás
    // nada de pasos raros: no se aleja de su objetivo ni vuelve atrás sin ganar nada; si está bloqueado espera un poco (después sí puede rodear)
    const goal = (melee && u.lock && u.lock.alive) ? u.lock : u.chase;
    if (s && goal && !u.mxAlign) {
      const d0 = manh(u, goal), d1 = Math.abs(goal.c - s.c) + Math.abs(goal.r - s.r), back = u.prevStep && u.prevStep.c === s.c && u.prevStep.r === s.r;
      if ((d1 > d0 || (back && d1 >= d0)) && (u.blockT || 0) < 1.2) { s = null; u.stepRest = STEP_REST; }
    }
    u.mxAlign = 0;
    if (s) u.blockT = 0; else if (!t) u.blockT = (u.blockT || 0) + dt;
    if (s) {
      // evita los bailes de ida y vuelta (izquierda-derecha sin llegar a pelear): si vuelve a la casilla de la que venía, a la segunda cede y espera
      const back = u.prevStep && u.prevStep.c === s.c && u.prevStep.r === s.r;
      u.flip = back ? (u.flip || 0) + 1 : 0;
      if (u.flip >= 2) { u.flip = 0; u.camp = u.team === 'p' ? 1.1 : 1.8; s = null; }
    }
    if (s) { u.prevStep = { c: u.c, r: u.r }; setOcc(u, s.c, s.r); u.move = { fc: u.c, fr: u.r, c: s.c, r: s.r, t: 0 }; if (u.type === 'maxer' && u.energy >= 99.9) u.move.dur = u.ms * .55; }
    const en = enemiesOf(u); if (en.length) u.faceT = en.reduce((a, b) => manh(u, a) <= manh(u, b) ? a : b);
  }
}
function dropMesh(p) { if (p.hoop) { B3.scene.remove(p.hoop); p.hoop.userData.dispose && p.hoop.userData.dispose(); p.hoop = null; } if (p.mesh) { B3.scene.remove(p.mesh); p.mesh.userData.dispose && p.mesh.userData.dispose(); p.mesh = null; } }
const dropAllMeshes = () => sim.proj.forEach(dropMesh);
function shoot(u, t, o) { sim.proj.push({ gx: u.gx, gy: u.gy, t, tgx: t.gx, tgy: t.gy, p: 0, dur: Math.max(.2, Math.hypot(t.gx - u.gx, t.gy - u.gy) / (o.speed || 6)), ...o }); }
function updateProjectiles(dt) {
  for (const p of sim.proj) {
    if (p.free) { p.upd(p, dt); if (!p.quiet && RND() < (p.mesh ? .25 : .7)) burstAt(p.x, p.y, p.h, p.color, 1, { spd: .15, up: .1, life: .35, size: p.size * .7, g: 0, glow: true }); else if (p.azar) RND(); continue; }
    p.p += dt / p.dur; if (p.t.alive) { p.tgx = p.t.gx; p.tgy = p.t.gy; }
    const k = Math.min(1, p.p); p.x = p.gx + (p.tgx - p.gx) * k; p.y = p.gy + (p.tgy - p.gy) * k; p.h = (p.low ? .06 : .75) + Math.sin(Math.PI * k) * (p.arc ?? .6);
    // azar: proyectil con dibujo propio de una skin; gasta la misma tirada que el normal (si no, quien ve la skin y quien no la ve acaban con combates distintos)
    if (p.mtick) { if (p.azar) RND(); p.mtick(p, dt); } else if (RND() < .7) burstAt(p.x, p.y, p.h, p.color, 1, { spd: .15, up: .1, life: .35, size: p.size * .7, g: 0, glow: true });
    if (p.p >= 1) { p.done = true; p.onHit(p); dropMesh(p); }
  }
  sim.proj = sim.proj.filter(p => !p.done);
}
function drawProjectiles() {
  for (const p of sim.proj) {
    if (p.x == null || p.mesh) continue;
    const [x, y0] = gridToScreen(p.x, p.y), tw = tileW(p.y), y = y0 - p.h * tw * .72, r = p.size * tw;
    const [tx] = gridToScreen(p.tgx, p.tgy), [sx0] = gridToScreen(p.gx, p.gy), dir = tx >= sx0 ? 1 : -1;
    fx.save(); fx.translate(x, y);
    const glow = (rad, col) => { fx.globalCompositeOperation = 'lighter'; const g = fx.createRadialGradient(0, 0, 0, 0, 0, rad); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); fx.fillStyle = g; fx.beginPath(); fx.arc(0, 0, rad, 0, Math.PI * 2); fx.fill(); fx.globalCompositeOperation = 'source-over'; };
    if (p.kind === 'bone') {
      glow(r * 2.4, 'rgba(93,255,184,.55)'); fx.rotate(sim.t * 18); fx.fillStyle = '#efe4d2'; fx.strokeStyle = '#3a3040'; fx.lineWidth = 1.5;
      fx.beginPath(); fx.roundRect(-r * 1.2, -r * .28, r * 2.4, r * .56, r * .2); fx.fill(); fx.stroke();
      for (const [ex, ey] of [[-1.25, -.3], [-1.25, .3], [1.25, -.3], [1.25, .3]]) { fx.beginPath(); fx.arc(ex * r, ey * r, r * .36, 0, Math.PI * 2); fx.fill(); fx.stroke(); }
    } else if (p.kind === 'fskull') {   // calavera de fuego de Báltor
      glow(r * 2.8, p.ice ? 'rgba(40,140,255,.7)' : 'rgba(255,90,20,.6)'); fx.rotate(Math.sin(sim.t * 14) * .2);
      if (p.ice) { const fg = fx.createLinearGradient(-r * 2.4 * dir, 0, -r * .6 * dir, 0); fg.addColorStop(0, '#0b3dff'); fg.addColorStop(.55, '#27b4ff'); fg.addColorStop(1, '#d8fbff'); fx.fillStyle = fg; } else fx.fillStyle = '#ffb43a';
      fx.beginPath(); fx.moveTo(-r * 1.1 * dir, -r * .5); fx.quadraticCurveTo(-r * 2.4 * dir, -r * .1, -r * 2.2 * dir, r * .6); fx.quadraticCurveTo(-r * 1.4 * dir, r * .2, -r * .8 * dir, r * .5); fx.fill();
      fx.fillStyle = p.ice ? '#dff3ff' : '#f3ead8'; fx.strokeStyle = p.ice ? '#0a3a8a' : '#5a1a0a'; fx.lineWidth = 1.4; fx.beginPath(); fx.arc(0, -r * .1, r * .85, 0, Math.PI * 2); fx.fill(); fx.stroke();
      fx.beginPath(); fx.roundRect(-r * .45, r * .45, r * .9, r * .5, r * .15); fx.fill(); fx.stroke();
      fx.fillStyle = p.ice ? '#0a7aff' : '#ff3a10'; for (const ex of [-.33, .33]) { fx.beginPath(); fx.arc(ex * r, -r * .1, r * .22, 0, Math.PI * 2); fx.fill(); }
    } else if (p.kind === 'fball') {   // bola de fuego de Cerbi
      glow(r * 2.6, 'rgba(255,90,20,.6)'); fx.fillStyle = '#ff6a1a'; fx.beginPath(); fx.arc(0, 0, r * .9, 0, Math.PI * 2); fx.fill();
      fx.fillStyle = '#ffd23a'; fx.beginPath(); fx.arc(r * .1 * dir, -r * .1, r * .5, 0, Math.PI * 2); fx.fill();
      fx.fillStyle = '#ffb43a'; fx.beginPath(); fx.moveTo(-r * .8 * dir, -r * .4); fx.quadraticCurveTo(-r * 2.4 * dir, 0, -r * 2 * dir, r * .5); fx.quadraticCurveTo(-r * 1.3 * dir, r * .2, -r * .7 * dir, r * .5); fx.fill();
    } else if (p.kind === 'ball') {
      glow(r * 2, 'rgba(255,170,60,.45)'); fx.fillStyle = '#23222c'; fx.beginPath(); fx.arc(0, 0, r, 0, Math.PI * 2); fx.fill();
      fx.fillStyle = 'rgba(255,255,255,.45)'; fx.beginPath(); fx.arc(-r * .3, -r * .35, r * .3, 0, Math.PI * 2); fx.fill();
    } else if (p.kind === 'apple') {
      glow(r * 2.4, 'rgba(255,190,70,.55)'); fx.rotate(sim.t * 9); fx.fillStyle = '#b9a9a6'; fx.strokeStyle = '#ffd36a'; fx.lineWidth = 1.5;
      fx.beginPath(); fx.arc(-r * .32, 0, r * .8, 0, Math.PI * 2); fx.arc(r * .32, 0, r * .8, 0, Math.PI * 2); fx.fill(); fx.stroke();
      fx.fillStyle = '#b9a9a6'; fx.beginPath(); fx.arc(0, r * .08, r * .8, 0, Math.PI * 2); fx.fill();
      fx.fillStyle = 'rgba(255,255,255,.4)'; fx.beginPath(); fx.arc(-r * .4, -r * .3, r * .25, 0, Math.PI * 2); fx.fill();
      fx.fillStyle = '#f0b63c'; fx.beginPath(); fx.ellipse(r * .35, -r * 1.05, r * .5, r * .22, -.6, 0, Math.PI * 2); fx.fill();
      fx.strokeStyle = '#8a6a2a'; fx.lineWidth = 2; fx.beginPath(); fx.moveTo(0, -r * .7); fx.lineTo(r * .05, -r * 1.1); fx.stroke();
    } else if (p.kind === 'orb' && fxReady('bola')) {
      const im = FXIMG.bola, d = tw * 1.05; fx.globalCompositeOperation = 'lighter'; fx.rotate(sim.t * 5); fx.drawImage(im, -d / 2, -d / 2, d, d * im.naturalHeight / im.naturalWidth);
    } else if (p.kind === 'disc' && fxReady('disco')) {   // disco sagrado de Kairo: pequeño, plano y girando
      const d = tw * .92; fx.globalCompositeOperation = 'source-over'; fx.scale(1, .72); fx.rotate(sim.t * 14); fx.drawImage(kairoDisco(p.du), -d / 2, -d / 2, d, d);
    } else if (p.kind === 'cube') {
      glow(r * 2.6, 'rgba(120,200,255,.6)'); fx.rotate(sim.t * 5); fx.fillStyle = 'rgba(170,225,255,.92)'; fx.strokeStyle = '#fff'; fx.lineWidth = 2;
      fx.beginPath(); fx.rect(-r, -r, r * 2, r * 2); fx.fill(); fx.stroke(); fx.strokeStyle = 'rgba(255,255,255,.7)'; fx.beginPath(); fx.moveTo(-r * .5, -r * .5); fx.lineTo(r * .3, -r * .5); fx.stroke();
    } else if (p.kind === 'shark') {
      glow(r * 2, 'rgba(110,230,255,.35)'); fx.scale(dir, 1); fx.fillStyle = '#3f5199';
      fx.beginPath(); fx.ellipse(0, 0, r * 1.3, r * .75, 0, 0, Math.PI * 2); fx.fill();
      fx.beginPath(); fx.moveTo(-r * 1.1, 0); fx.lineTo(-r * 1.9, -r * .7); fx.lineTo(-r * 1.9, r * .7); fx.fill();
      fx.beginPath(); fx.moveTo(-r * .2, -r * .6); fx.lineTo(r * .1, -r * 1.4); fx.lineTo(r * .5, -r * .6); fx.fill();
      fx.fillStyle = '#fff'; fx.beginPath(); fx.moveTo(r * .3, r * .1); for (let i = 0; i < 4; i++) { fx.lineTo(r * (.42 + i * .22), r * .5); fx.lineTo(r * (.52 + i * .22), r * .1); } fx.fill();
      fx.beginPath(); fx.arc(r * .55, -r * .2, r * .16, 0, Math.PI * 2); fx.fill();
      fx.strokeStyle = '#ffcf3a'; fx.lineWidth = 2; fx.beginPath(); fx.arc(-r * .5, -r * 1.05, r * .28, 0, Math.PI * 2); fx.stroke();
    } else if (p.kind === 'shuri') {   // shuriken de hielo de Yuki
      glow(r * 2.4, 'rgba(120,225,255,.55)'); fx.rotate(sim.t * 20); fx.fillStyle = '#bdf1ff'; fx.strokeStyle = '#3a8fc8'; fx.lineWidth = 1.4; fx.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * .45 : r * 1.35; fx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } fx.closePath(); fx.fill(); fx.stroke();
      fx.fillStyle = '#fff'; fx.beginPath(); fx.arc(0, 0, r * .28, 0, Math.PI * 2); fx.fill();
    } else if (p.kind === 'ibullet') {   // bala helada de Cryo
      glow(r * 2.6, 'rgba(90,200,255,.6)'); fx.rotate(Math.atan2(p.tgy - p.gy, p.tgx - p.gx) * .35); fx.fillStyle = '#d8f6ff'; fx.beginPath(); fx.ellipse(0, 0, r * 1.5, r * .6, 0, 0, Math.PI * 2); fx.fill();
      fx.fillStyle = '#4ab4ff'; fx.beginPath(); fx.ellipse(r * .5, 0, r * .7, r * .4, 0, 0, Math.PI * 2); fx.fill();
    } else if (p.kind === 'bote') {   // bote de recarga de Cryo
      glow(r * 2.4, 'rgba(120,220,255,.5)'); fx.rotate(sim.t * 8); fx.fillStyle = '#7fd8ff'; fx.strokeStyle = '#1c5c8c'; fx.lineWidth = 1.6;
      fx.beginPath(); fx.roundRect(-r * .8, -r * 1.2, r * 1.6, r * 2.4, r * .35); fx.fill(); fx.stroke();
      fx.fillStyle = '#fff'; fx.fillRect(-r * .8, -r * .3, r * 1.6, r * .5);
    } else glow(r * 2.2, p.color), (fx.fillStyle = '#fff', fx.beginPath(), fx.arc(0, 0, r * .5, 0, Math.PI * 2), fx.fill());
    fx.restore();
  }
  fx.globalCompositeOperation = 'source-over';
}
function drawDeer(r, run) {
  fx.globalCompositeOperation = 'lighter'; fx.fillStyle = 'rgba(120,255,200,.85)'; fx.strokeStyle = 'rgba(150,255,215,.95)'; fx.lineWidth = Math.max(2, r * .22); fx.lineCap = 'round';
  fx.beginPath(); fx.ellipse(0, 0, r * 1.2, r * .55, 0, 0, Math.PI * 2); fx.fill();
  fx.beginPath(); fx.ellipse(r * 1.35, -r * .65, r * .45, r * .36, -.4, 0, Math.PI * 2); fx.fill();
  fx.beginPath(); for (const [lx, k] of [[-.8, 1], [-.4, -1], [.5, 1], [.9, -1]]) { fx.moveTo(lx * r, r * .3); fx.lineTo((lx + run * k * .6) * r, r * 1.25); }
  fx.moveTo(r * 1.3, -r); fx.lineTo(r * 1.1, -r * 1.8); fx.moveTo(r * 1.2, -r * 1.4); fx.lineTo(r * .8, -r * 1.7); fx.moveTo(r * 1.5, -r); fx.lineTo(r * 1.8, -r * 1.8); fx.moveTo(r * 1.65, -r * 1.4); fx.lineTo(r * 2.05, -r * 1.55); fx.stroke();
  fx.fillStyle = '#eafff5'; fx.beginPath(); fx.arc(r * 1.45, -r * .7, r * .09, 0, Math.PI * 2); fx.fill();
}
function drawSummons(time) {
  for (const u of units) {
    if (!u.summon || u.usrc || u.ghost || u.waveK != null || u.dying >= 1) continue;   // las sombras de Umbra y de Blob: sin el brillo verde de los renos
    const [x, y] = gridToScreen(u.gx + u.lx, u.gy + u.ly), tw = tileW(u.gy), r = tw * .2 * (u.pop > 0 ? Math.min(1, u.pop) : 1);
    const dir = u.faceT ? (gridToScreen(u.faceT.gx, u.faceT.gy)[0] >= x ? 1 : -1) : 1;
    fx.save(); fx.translate(x, y - tw * .3 + Math.sin(time * 5 + u.id) * tw * .03); fx.globalAlpha = u.dying > 0 ? 1 - u.dying : (u.flash > 0 ? 1 : .92);
    fx.globalCompositeOperation = 'lighter'; const g = fx.createRadialGradient(0, 0, 0, 0, 0, r * 2.6); g.addColorStop(0, 'rgba(60,255,170,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); fx.fillStyle = g; fx.beginPath(); fx.arc(0, 0, r * 2.6, 0, Math.PI * 2); fx.fill();
    fx.restore();
  }
  fx.globalAlpha = 1; fx.globalCompositeOperation = 'source-over';
}
// imágenes de efectos (rayo y bola láser de Ogul)
const FXIMG = {};
// efectos de los superhéroes (hojas de fotogramas de Blender): se cargan solo si hay uno en la partida
const HWORDS = { paira: ['zas', 'pum', 'bum'], bushi: ['chas', 'tajo', 'fium'], peipo: ['chac', 'zis', 'boom'], artur: ['clanc', 'crac', 'fuosh'] }, HFX = { paira: ['tajo_paira', 'golpe_paira', 'nube_paira'], bushi: ['tajo_bushi', 'golpe_bushi', 'giro_bushi', 'onda_bushi'], peipo: ['tajo_peipo', 'golpe_peipo'], artur: ['golpe_artur', 'giro_artur'] };
const heroImg = n => { let i = FXIMG['h_' + n]; if (!i) { i = FXIMG['h_' + n] = new Image(); i.src = `assets/fx/h_${n}.webp`; } return i; }, heroOf = u => (unitSkin(u) || {}).comic, heroLoad = u => { const h = heroOf(u); if (h) for (const n of [...HWORDS[h], ...HFX[h]]) heroImg(n); };
function heroHoja(n, k, d, cy = .5) { const im = heroImg(n); if (!im.complete || !im.naturalWidth) return; const z = im.naturalHeight, N = Math.round(im.naturalWidth / z), i = Math.min(N - 1, Math.floor(k * N)); fx.globalCompositeOperation = 'source-over'; fx.drawImage(im, i * z, 0, z, z, -d / 2, -d * cy, d, d); }
for (const n of ['laser', 'bola', 'explo', 'fuego', 'disco', 'disco_musica', 'aura', 'destello']) { const i = new Image(); i.src = `assets/fx/${n}.webp`; FXIMG[n] = i; }
const kairoDisco = u => (unitSkin(u) || {}).musica && fxReady('disco_musica') ? FXIMG.disco_musica : FXIMG.disco;
const fxReady = n => FXIMG[n] && FXIMG[n].complete && FXIMG[n].naturalWidth > 0;
function drawBeams(dt) {
  for (const b of sim.beams) {
    b.t += dt; const k = 1 - b.t / b.dur; if (k <= 0) continue;
    const [x0, y0] = gridToScreen(b.ax, b.ay), [x1, y1] = gridToScreen(b.bx, b.by), t0 = tileW(b.ay), t1 = tileW(b.by);
    if (b.img && fxReady(b.img)) {
      const im = FXIMG[b.img], ay = y0 - b.h * t0 * .72, by = y1 - b.h * t1 * .72, len = Math.hypot(x1 - x0, by - ay);
      const W = im.naturalWidth, H = im.naturalHeight, cw = W * .27, hh = t0 * (b.hh || .8) * (.55 + .45 * Math.min(1, b.t / .05));
      const cd = Math.min(hh * cw / H, len / 2.2);   // ancho de cada extremo en pantalla (conserva su forma)
      fx.save(); fx.translate(x0, ay); fx.rotate(Math.atan2(by - ay, x1 - x0)); fx.globalCompositeOperation = 'lighter'; fx.globalAlpha = Math.min(1, k * 1.5);
      fx.drawImage(im, 0, 0, cw, H, 0, -hh / 2, cd, hh);                                      // extremo de salida
      fx.drawImage(im, cw, 0, W - 2 * cw, H, cd, -hh / 2, Math.max(1, len - 2 * cd), hh);     // centro estirado
      fx.drawImage(im, W - cw, 0, cw, H, len - cd, -hh / 2, cd, hh);                          // extremo de impacto
      fx.restore(); continue;
    }
    fx.save(); fx.globalCompositeOperation = 'lighter'; fx.lineCap = 'round';
    for (const [w, a] of [[b.w * 3, .25], [b.w * 1.5, .6]]) { fx.strokeStyle = `rgba(${b.color},${a * k})`; fx.lineWidth = w * t0; fx.beginPath(); fx.moveTo(x0, y0 - b.h * t0 * .72); fx.lineTo(x1, y1 - b.h * t1 * .72); fx.stroke(); }
    fx.strokeStyle = `rgba(255,255,255,${k})`; fx.lineWidth = b.w * .5 * t0; fx.beginPath(); fx.moveTo(x0, y0 - b.h * t0 * .72); fx.lineTo(x1, y1 - b.h * t1 * .72); fx.stroke(); fx.restore();
  }
  sim.beams = sim.beams.filter(b => b.t < b.dur);
}
function drawZones(time) {
  for (const z of sim.zones) {
    if (z.kind === 'goo') continue;   // el charco se dibuja en el suelo (drawGoo)
    const [x, y] = gridToScreen(z.gx, z.gy), rx = Math.abs(gridToScreen(z.gx + z.rad, z.gy)[0] - x), ry = Math.abs(gridToScreen(z.gx, z.gy + z.rad)[1] - y);
    const a = Math.min(1, z.t / .25, (z.dur - z.t) / .4) * (.8 + Math.sin(time * 9) * .12);
    fx.save(); fx.globalCompositeOperation = 'lighter'; fx.translate(x, y); fx.scale(1, ry / rx);
    const g = fx.createRadialGradient(0, 0, rx * .1, 0, 0, rx); g.addColorStop(0, `rgba(255,190,70,${(z.fire ? .16 : .34) * a})`); g.addColorStop(.7, `rgba(255,100,30,${(z.fire ? .12 : .3) * a})`); g.addColorStop(1, 'rgba(255,60,20,0)');
    fx.fillStyle = g; fx.beginPath(); fx.arc(0, 0, rx, 0, Math.PI * 2); fx.fill();
    if (z.fireImg && fxReady('fuego')) { const d = rx * 2.1 * (1 + Math.sin(time * 7) * .025); fx.rotate(Math.sin(time * 1.7) * .08); fx.globalCompositeOperation = 'source-over'; fx.globalAlpha = Math.min(1, a) * .92; fx.drawImage(FXIMG.fuego, -d / 2, -d / 2, d, d); }
    fx.restore();
    if (RND() < (z.fire ? .12 : .8)) { const an = RND() * 6.283, d = Math.sqrt(RND()) * z.rad; burstAt(z.gx + Math.cos(an) * d, z.gy + Math.sin(an) * d, .05, pick(['#ff9a3c', '#ffd24a', '#ff5a2a']), 1, { spd: .2, up: 1.6, g: -1, life: .5, size: .06, glow: true }); }
  }
}
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',');
function drawVfx(dt, time) {
  for (const e of sim.vfx) {
    e.t += dt; const k = Math.min(1, e.t / e.dur), gx = e.u ? e.u.gx : e.gx, gy = e.u ? e.u.gy : e.gy;
    const [x, y] = gridToScreen(gx ?? e.ax, gy ?? e.ay), tw = tileW(gy ?? e.ay), C = a => `rgba(${e.color},${Math.max(0, a)})`;
    fx.save(); fx.globalCompositeOperation = 'lighter'; fx.lineCap = 'round';
    if (e.kind === 'portal') {
      const open = Math.min(1, k / .2) * Math.min(1, (1 - k) / .25), R = tw * .62 * (e.s || 1) * (open * (2 - open));
      // columna de luz
      const pg = fx.createLinearGradient(0, y, 0, y - tw * 2.2); pg.addColorStop(0, C(.55 * open)); pg.addColorStop(1, C(0));
      fx.fillStyle = pg; fx.beginPath(); fx.moveTo(x - R * .8, y); fx.lineTo(x - R * .45, y - tw * 2.2); fx.lineTo(x + R * .45, y - tw * 2.2); fx.lineTo(x + R * .8, y); fx.fill();
      fx.translate(x, y); fx.scale(1, .62);
      const g = fx.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, `rgba(10,30,10,${.0})`); g.addColorStop(.55, C(.35 * open)); g.addColorStop(.9, C(.9 * open)); g.addColorStop(1, C(0));
      fx.fillStyle = g; fx.beginPath(); fx.arc(0, 0, R, 0, Math.PI * 2); fx.fill();
      fx.strokeStyle = `rgba(255,255,255,${.85 * open})`; fx.lineWidth = Math.max(1.5, tw * .035);
      for (let i = 0; i < 3; i++) { fx.beginPath(); const a0 = time * 7 + i * 2.094; for (let j = 0; j <= 14; j++) { const a = a0 + j * .2, rr = R * (1 - j / 16); j ? fx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : fx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } fx.stroke(); }
      fx.strokeStyle = C(open); fx.lineWidth = Math.max(2, tw * .07); fx.beginPath(); fx.arc(0, 0, R * .96, 0, Math.PI * 2); fx.stroke();
    } else if (e.kind === 'healwave') {   // onda sanadora de Pomona
      const tGrow = e.dur - .45, g0 = Math.min(1, e.t / tGrow), Rt = e.r * (1 - Math.pow(1 - g0, 1.6)), fade = e.t < tGrow ? 1 : Math.max(0, 1 - (e.t - tGrow) / .45);
      const rx = Math.abs(gridToScreen(gx + Rt, gy)[0] - x), ry = rx * .66;
      if (rx > 1) {
        fx.translate(x, y); fx.scale(1, ry / rx);
        const g = fx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(${e.west ? '225,170,110' : '255,240,190'},${.05 * fade})`); g.addColorStop(.72, C(.14 * fade)); g.addColorStop(.93, C(.5 * fade)); g.addColorStop(1, C(0));
        fx.fillStyle = g; fx.beginPath(); fx.arc(0, 0, rx, 0, Math.PI * 2); fx.fill();
        for (const [w, a] of [[.22, .3], [.09, .75], [.03, 1]]) { fx.strokeStyle = w < .05 ? `rgba(${e.west ? '255,222,180' : '255,252,225'},${a * fade})` : C(a * fade); fx.lineWidth = tw * w; fx.beginPath(); fx.arc(0, 0, rx * .98, 0, Math.PI * 2); fx.stroke(); }
        // segunda onda más suave detrás
        const r2 = rx * .62; fx.strokeStyle = C(.45 * fade); fx.lineWidth = tw * .05; fx.beginPath(); fx.arc(0, 0, r2, 0, Math.PI * 2); fx.stroke();
        fx.setTransform(dpr, 0, 0, dpr, 0, 0); fx.globalCompositeOperation = 'lighter';
        if (e.t < tGrow) for (let i = 0; i < 3; i++) { const an = RND() * 6.283; burstAt(gx + Math.cos(an) * Rt, gy + Math.sin(an) * Rt, .05, pick(e.west ? ['#b8702c', '#e0a460', '#c23a30'] : ['#ffd36a', '#fff3c0', '#ffe9a8']), 1, { spd: .3, up: 1.6, g: -1, life: .6, size: .06, glow: true }); }
      }
    } else if (e.kind === 'storm') {   // torbellino de jade del Giro de Bushi
      const grow = Math.min(1, k / .2), fade = Math.min(1, (1 - k) / .25), R0 = tw * 1.45;
      fx.save(); fx.translate(x, y); fx.scale(1, .62);
      const g = fx.createRadialGradient(0, 0, 0, 0, 0, R0 * grow); g.addColorStop(0, C(.35 * fade)); g.addColorStop(.7, C(.18 * fade)); g.addColorStop(1, C(0));
      fx.fillStyle = g; fx.beginPath(); fx.arc(0, 0, R0 * grow, 0, Math.PI * 2); fx.fill();
      fx.strokeStyle = C(.9 * fade); fx.lineWidth = tw * .05; fx.beginPath(); fx.arc(0, 0, R0 * grow, 0, Math.PI * 2); fx.stroke();
      for (let i = 0; i < 12; i++) { const an = i * .5236 + k * 3; fx.beginPath(); fx.moveTo(Math.cos(an) * R0 * .3 * grow, Math.sin(an) * R0 * .3 * grow); fx.lineTo(Math.cos(an + .08) * R0 * .95 * grow, Math.sin(an + .08) * R0 * .95 * grow); fx.lineWidth = tw * .015; fx.strokeStyle = C(.5 * fade); fx.stroke(); }
      fx.restore();
      // tres cintas en espiral que suben girando
      for (let i = 0; i < 3; i++) for (const [w, a] of [[.13, .35], [.06, .8], [.022, 1]]) {
        fx.strokeStyle = w < .03 ? `rgba(230,255,240,${a * fade})` : C(a * fade); fx.lineWidth = tw * w; fx.beginPath();
        for (let j = 0; j <= 26; j++) {
          const q = j / 26, h = q * tw * 1.9 * grow, R = tw * (.75 - .25 * q) * grow, an = -time * 13 + i * 2.094 + q * 5.2;
          const px = x + Math.cos(an) * R, py = y - h + Math.sin(an) * R * .38;
          j ? fx.lineTo(px, py) : fx.moveTo(px, py);
        }
        fx.stroke();
      }
      if (RND() < .9 * fade) { const an = RND() * 6.283; burstAt(gx + Math.cos(an) * .5, gy + Math.sin(an) * .5, rand(.1, 1.2), pick(['#5dffb0', '#b6ffd8', '#2fe08a', '#ffffff']), 2, { spd: 2.6, up: 1.2, g: 1, life: .55, size: .07, glow: true }); }
      if (k > .7 && !e.boom) { e.boom = 1; fxs.push({ gx, gy, r: 1.9, color: '#5dffb0', t: 0, dur: .5 }); burstAt(gx, gy, .2, '#5dffb0', 26, { spd: 4, up: 1.2, glow: true, size: .08 }); }
    } else if (e.kind === 'slash' && e.hero) {   // tajo de cómic: la barriga de la media luna mira al rival
      const [x1, y1] = gridToScreen(e.tgt.gx, e.tgt.gy), a0 = Math.atan2(y1 - y, x1 - x); fx.translate((x + x1) / 2, (y + y1) / 2 - tw * .4); fx.rotate(a0 - Math.PI / 2); if (e.flip) fx.scale(-1, 1); heroHoja('tajo_' + e.hero, k, tw * 1.2);
    } else if (e.kind === 'slash') {   // estela del tajo
      const tg = e.tgt, [x1, y1] = gridToScreen(tg.gx, tg.gy), mx = (x + x1) / 2, my = (y + y1) / 2 - tw * .45, a0 = Math.atan2(y1 - y, x1 - x);
      const R = tw * .55, fade = 1 - k, sweep = Math.min(1, k / .45) * 2.4;
      fx.translate(mx, my); fx.rotate(a0 - Math.PI / 2); if (e.flip) fx.scale(-1, 1);
      for (const [w, a] of [[.2, .35], [.1, .8], [.035, 1]]) { fx.strokeStyle = w < .05 ? `rgba(240,255,245,${fade})` : C(a * fade); fx.lineWidth = tw * w; fx.beginPath(); fx.arc(0, 0, R, -1.9 + sweep - 1.1, -1.9 + sweep); fx.stroke(); }
    } else if (e.kind === 'comic') {   // onomatopeya de los superhéroes: sale de golpe, rebota y se va
      const [x1, y1] = gridToScreen(e.tgt.gx, e.tgt.gy), t1 = tileW(e.tgt.gy), s = (k < .22 ? .3 + k / .22 * .95 : 1.25 - Math.min(1, (k - .22) * 5) * .2) * (e.big || 1), h = heroOf(e.u) || 'paira';
      fx.globalAlpha = k > .75 ? (1 - k) / .25 : 1; fx.translate(x1 + [.4, -.4, .2][e.n] * t1, y1 - t1 * (.8 + .15 * k)); fx.rotate([-.1, .12, -.04][e.n] + .05 * Math.sin(k * 30) * (1 - k)); heroHoja(HWORDS[h][e.n], 0, t1 * .72 * s);
    } else if (e.kind === 'golpe') {   // impacto de cómic: fogonazo y humo
      const [x1, y1] = gridToScreen(e.tgt.gx, e.tgt.gy), t1 = tileW(e.tgt.gy); fx.translate(x1, y1 - t1 * .42); fx.rotate(e.rot || 0); heroHoja('golpe_' + e.p, k, t1 * .95 * (e.big || 1));
    } else if (e.kind === 'nube') { fx.translate(x, y - tw * .12); if (e.flip) fx.scale(-1, 1); heroHoja('nube_paira', k, tw * .5);
    } else if (e.kind === 'giro') { fx.translate(x, y); heroHoja('giro_' + e.p, k, tw * 2.6, .62);
    } else if (e.kind === 'vine') {
      const tg = e.tgt, ext = k < .42 ? 1 - Math.pow(1 - k / .42, 3) : k < .58 ? 1 : 1 - (k - .58) / .42;
      const [x1, y1] = gridToScreen(tg.gx, tg.gy), t1 = tileW(tg.gy), sx = x, sy = y - tw * .5, ex = sx + (x1 - sx) * ext, ey = sy + (y1 - t1 * .5 - sy) * ext;
      const nx = -(ey - sy), ny = ex - sx, nl = Math.hypot(nx, ny) || 1, wig = Math.sin(time * 14) * tw * .18;
      const cx1 = sx + (ex - sx) * .33 + nx / nl * wig, cy1 = sy + (ey - sy) * .33 + ny / nl * wig, cx2 = sx + (ex - sx) * .66 - nx / nl * wig, cy2 = sy + (ey - sy) * .66 - ny / nl * wig;
      const path = () => { fx.beginPath(); fx.moveTo(sx, sy); fx.bezierCurveTo(cx1, cy1, cx2, cy2, ex, ey); };
      if (e.glow) { fx.strokeStyle = 'rgba(182,255,46,.45)'; fx.lineWidth = tw * .28; path(); fx.stroke(); }
      fx.globalCompositeOperation = 'source-over';
      fx.strokeStyle = e.glow ? '#9cff3a' : '#3f6b22'; fx.lineWidth = tw * .11; path(); fx.stroke();
      fx.strokeStyle = e.glow ? '#eaffb0' : '#86b84a'; fx.lineWidth = tw * .045; path(); fx.stroke();
      // cabeza de planta carnívora
      const ang = Math.atan2(ey - cy2, ex - cx2), open = ext >= .98 ? Math.abs(Math.sin(k * 40)) * .5 : .6, R = tw * .2;
      fx.translate(ex, ey); fx.rotate(ang);
      if (e.glow) { fx.globalCompositeOperation = 'lighter'; fx.fillStyle = 'rgba(182,255,46,.5)'; fx.beginPath(); fx.arc(0, 0, R * 1.9, 0, Math.PI * 2); fx.fill(); fx.globalCompositeOperation = 'source-over'; }
      for (const sgn of [-1, 1]) {
        fx.save(); fx.rotate(sgn * open); fx.fillStyle = '#e8cf95'; fx.strokeStyle = '#3a2a3a'; fx.lineWidth = 1.5;
        fx.beginPath(); fx.ellipse(R * .2, 0, R, R * .55, 0, sgn < 0 ? Math.PI : 0, sgn < 0 ? Math.PI * 2 : Math.PI); fx.closePath(); fx.fill(); fx.stroke();
        fx.fillStyle = '#8e3aa8'; fx.beginPath(); fx.ellipse(R * .1, sgn * R * .3, R * .26, R * .14, .3, 0, Math.PI * 2); fx.fill();
        fx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { fx.beginPath(); const tx0 = -R * .45 + i * R * .38; fx.moveTo(tx0, 0); fx.lineTo(tx0 + R * .16, sgn * R * .22); fx.lineTo(tx0 + R * .32, 0); fx.fill(); }
        fx.restore();
      }
      fx.fillStyle = e.glow ? '#eaff7a' : '#c6ff4a'; fx.beginPath(); fx.arc(-R * .1, -R * .12, R * .1, 0, Math.PI * 2); fx.arc(R * .25, -R * .12, R * .1, 0, Math.PI * 2); fx.fill();
      if (ext >= .98 && k < .62) { fx.globalCompositeOperation = 'lighter'; fx.fillStyle = `rgba(${e.glow ? '200,255,80' : '220,255,150'},.7)`; for (let i = 0; i < 8; i++) { const an = i * .785; fx.beginPath(); fx.moveTo(R, 0); fx.lineTo(R + Math.cos(an) * R * 1.4, Math.sin(an) * R * 1.4); fx.lineTo(R + Math.cos(an + .2) * R * .5, Math.sin(an + .2) * R * .5); fx.fill(); } }
    } else if (e.kind === 'bolt') {   // rayo rojo de Duno entre dos rivales encadenados (en zigzag, cambia cada fotograma)
      const [x1, y1] = gridToScreen(e.bx, e.by), sy = y - tw * .45, ey = y1 - tileW(e.by) * .45, dx = x1 - x, dy = ey - sy, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, a = 1 - k * k;
      const pts = [[x, sy]]; for (let i = 1; i < 7; i++) { const f = i / 7, j = (RND() - .5) * tw * .32; pts.push([x + dx * f + nx * j, sy + dy * f + ny * j]); } pts.push([x1, ey]);
      fx.globalCompositeOperation = 'lighter'; fx.lineJoin = 'round';
      for (const [w, c] of [[.16, C(a * .35)], [.07, C(a * .95)], [.025, `rgba(255,235,225,${a})`]]) { fx.strokeStyle = c; fx.lineWidth = w * tw; fx.beginPath(); pts.forEach(([px, py], i) => i ? fx.lineTo(px, py) : fx.moveTo(px, py)); fx.stroke(); }
    } else if (e.kind === 'link') {
      const [x1, y1] = gridToScreen(e.bx, e.by), mx = (x + x1) / 2, my = Math.min(y, y1) - tw * 1.6;
      for (const [w, a] of [[.22, .25], [.1, .7], [.04, 1]]) { fx.strokeStyle = w < .05 ? `rgba(255,255,255,${1 - k})` : C(a * (1 - k)); fx.lineWidth = w * tw; fx.beginPath(); fx.moveTo(x, y - tw * .4); fx.quadraticCurveTo(mx, my, x1, y1 - tw * .4); fx.stroke(); }
    } else if (e.kind === 'pillar') {
      const a = Math.sin(k * Math.PI), R = tw * (.35 + k * .25), H = tw * (1.6 + k * .8);
      const pg = fx.createLinearGradient(0, y, 0, y - H); pg.addColorStop(0, C(.6 * a)); pg.addColorStop(1, C(0));
      fx.fillStyle = pg; fx.fillRect(x - R, y - H, R * 2, H);
      fx.strokeStyle = C(a); fx.lineWidth = Math.max(2, tw * .06); fx.beginPath(); fx.ellipse(x, y, tw * (.3 + k * .7), tw * (.3 + k * .7) * .66, 0, 0, Math.PI * 2); fx.stroke();
    } else if (e.kind === 'sonar') {   // ondas de eco de Barny: anillos que se abren hasta la casilla de alrededor
      fx.translate(x, y - tw * .3); fx.scale(1, .62);
      for (let i = 0; i < 3; i++) { const kk = k * 1.25 - i * .14; if (kk <= 0 || kk >= 1) continue; const R = tw * (.3 + kk * 1.25), a = (1 - kk) * .9;
        fx.strokeStyle = C(a); fx.lineWidth = tw * .09 * (1 - kk * .5); fx.beginPath(); fx.arc(0, 0, R, 0, Math.PI * 2); fx.stroke();
        fx.strokeStyle = `rgba(255,255,255,${a * .7})`; fx.lineWidth = tw * .025; fx.beginPath(); fx.arc(0, 0, R, 0, Math.PI * 2); fx.stroke(); }
    } else if (e.kind === 'spin') {
      const a1 = k * Math.PI * 4, R = tw * e.r, fade = Math.min(1, (1 - k) / .3);
      fx.translate(x, y - tw * .35); fx.scale(1, .66);
      for (let i = 0; i < 10; i++) { fx.strokeStyle = i ? C((1 - i / 10) * .75 * fade) : `rgba(255,255,255,${fade})`; fx.lineWidth = tw * (.2 - i * .015); fx.beginPath(); fx.arc(0, 0, R * (1 - i * .012), a1 - (i + 1) * .26, a1 - i * .26); fx.stroke(); }
      fx.fillStyle = C(.12 * fade); fx.beginPath(); fx.arc(0, 0, R, 0, Math.PI * 2); fx.fill();
    } else if (e.kind === 'wave' && e.hero) {   // corte a distancia de Bushi Superhéroe
      const yy = e.gy + (e.gy1 - e.gy) * k, [xc, yc] = gridToScreen(e.gx, yy), [, y2] = gridToScreen(e.gx, yy + e.f), t2 = tileW(yy), s = .55 + .45 * Math.min(1, k * 4); fx.globalAlpha = Math.min(1, (1 - k) / .2);
      fx.translate(xc, yc - t2 * .2); if (y2 < yc) fx.rotate(Math.PI); fx.scale(s, s * .85); heroHoja('onda_' + e.hero, (e.t * 2.6) % 1, t2 * 2.6, .55);
    } else if (e.kind === 'wave') {
      for (let i = 0; i < 5; i++) {
        const kk = Math.max(0, k - i * .07), yy = e.gy + (e.gy1 - e.gy) * kk, [xa, ya] = gridToScreen(e.gx - e.w, yy), [xb, yb] = gridToScreen(e.gx + e.w, yy), [, yc] = gridToScreen(e.gx, yy + e.f * .9), t2 = tileW(yy), fade = Math.min(1, (1 - k) / .25);
        fx.strokeStyle = i ? C((.6 - i * .12) * fade) : `rgba(255,255,255,${fade})`; fx.lineWidth = t2 * (i ? .26 - i * .04 : .1);
        fx.beginPath(); fx.moveTo(xa, ya - t2 * .3); fx.quadraticCurveTo((xa + xb) / 2, yc - t2 * .3, xb, yb - t2 * .3); fx.stroke();
      }
    } else if (e.kind === 'star') {
      const R = tw * e.r * (.3 + k * .7), a = 1 - k * k; fx.translate(x, y - (e.h || .5) * tw * .72); fx.rotate(k * .6);
      fx.fillStyle = C(a * .9); fx.beginPath(); for (let i = 0; i < 16; i++) { const an = i * Math.PI / 8, rr = i % 2 ? R * .38 : R; fx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } fx.closePath(); fx.fill();
      fx.fillStyle = `rgba(255,255,255,${a})`; fx.beginPath(); fx.arc(0, 0, R * .3, 0, Math.PI * 2); fx.fill();
    } else if (e.kind === 'aura') {   // aura amarilla de Kairo al abrir los ojos (imagen ajustada a su figura)
      if (fxReady('aura')) { const p = Math.min(1, k * 6, (1 - k) * 5), w = tw * 1.45 * (1 + Math.sin(e.t * 14) * .03), h = w * 1.5; fx.globalAlpha = p * .7; fx.drawImage(FXIMG.aura, x - w / 2, y - h + tw * .22, w, h); }
    } else if (e.kind === 'flash') {
      const R = tw * e.r * (.5 + k * .6); fx.translate(x, y); fx.scale(1, .66);
      const g = fx.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, `rgba(255,255,255,${.8 * (1 - k)})`); g.addColorStop(.5, C(.6 * (1 - k))); g.addColorStop(1, C(0));
      fx.fillStyle = g; fx.beginPath(); fx.arc(0, 0, R, 0, Math.PI * 2); fx.fill();
    } else if (e.kind === 'dome') {
      const grow = 1 - Math.pow(1 - Math.min(1, k / .25), 3), out = Math.min(1, (1 - k) / .2), rx = tw * e.r * grow, ry = rx * .82, cy = y + tw * .1;
      if (rx > 2 && e.r < 3) {
        fx.globalAlpha = out; fx.beginPath(); fx.ellipse(x, cy, rx, ry, 0, Math.PI, 0); fx.ellipse(x, cy, rx, rx * .3, 0, 0, Math.PI); fx.closePath();
        const g = fx.createRadialGradient(x, cy - ry * .3, rx * .1, x, cy, rx); g.addColorStop(0, C(.04)); g.addColorStop(.8, C(.18)); g.addColorStop(1, 'rgba(255,240,180,.6)'); fx.fillStyle = g; fx.fill();
        fx.strokeStyle = 'rgba(255,240,180,.95)'; fx.lineWidth = 2.5; fx.beginPath(); fx.ellipse(x, cy, rx, ry, 0, Math.PI, 0); fx.stroke();
        fx.strokeStyle = C(.8); fx.lineWidth = 3; fx.beginPath(); fx.ellipse(x, cy, rx, rx * .3, 0, 0, Math.PI * 2); fx.stroke();
        fx.strokeStyle = 'rgba(255,255,255,.7)'; fx.lineWidth = 2; fx.beginPath(); fx.ellipse(x, cy, rx * .78, ry * .8, 0, Math.PI * 1.15, Math.PI * 1.45); fx.stroke();
      } else if (e.r >= 3) {   // onda dorada que recorre todo el tablero
        fx.strokeStyle = C(.9 * (1 - k)); fx.lineWidth = tw * .12; fx.beginPath(); fx.ellipse(x, y, tw * e.r * k, tw * e.r * k * .66, 0, 0, Math.PI * 2); fx.stroke();
      }
    }
    fx.restore();
  }
  sim.vfx = sim.vfx.filter(e => e.t < e.dur);
}
// burbuja dorada de invencibilidad, hielo de ralentización y chispas de parálisis
function drawStatus(time) {
  for (const u of units) {
    if (!u.alive) continue;
    const h = u.sy - u.top, cx = u.sx, cy = u.sy - h * .5;
    if (u.inv > 0) {
      const rx = u.dw * .72, ry = h * .68, a = Math.min(1, u.inv / .2) * (.85 + Math.sin(time * 10) * .1);
      fx.save(); fx.globalCompositeOperation = 'lighter'; fx.globalAlpha = a;
      fx.beginPath(); fx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      const g = fx.createRadialGradient(cx - rx * .3, cy - ry * .4, rx * .1, cx, cy, Math.max(rx, ry)); g.addColorStop(0, 'rgba(255,250,210,.28)'); g.addColorStop(.75, 'rgba(255,200,80,.2)'); g.addColorStop(1, 'rgba(255,225,130,.75)');
      fx.fillStyle = g; fx.fill(); fx.save(); fx.clip();
      fx.strokeStyle = 'rgba(255,235,160,.45)'; fx.lineWidth = 1.2; const hs = u.dw * .2; fx.beginPath();
      for (let j = -5; j <= 5; j++) for (let i = -4; i <= 4; i++) { const hx = cx + (i + (j & 1) * .5) * hs * 1.73, hy = cy + j * hs * 1.5; for (let q = 0; q < 6; q++) { const an = Math.PI / 3 * q + Math.PI / 6, px = hx + Math.cos(an) * hs, py = hy + Math.sin(an) * hs; q ? fx.lineTo(px, py) : fx.moveTo(px, py); } fx.closePath(); }
      fx.stroke();
      const sw = ((time * 1.6) % 1) * 2 - .5; fx.fillStyle = 'rgba(255,255,255,.22)'; fx.beginPath(); fx.moveTo(cx - rx + rx * 2 * sw, cy - ry); fx.lineTo(cx - rx + rx * 2 * sw + rx * .35, cy - ry); fx.lineTo(cx - rx + rx * 2 * sw - rx * .2, cy + ry); fx.lineTo(cx - rx + rx * 2 * sw - rx * .55, cy + ry); fx.fill();
      fx.restore(); fx.strokeStyle = 'rgba(255,240,190,.95)'; fx.lineWidth = 2.5; fx.beginPath(); fx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); fx.stroke(); fx.restore();
    }
    if (u.rage > 0 || u.glow || u.fury) {   // furia morada de Jess / raíces radiantes de Sevora / furia de amatista de Jaspe
      const ks = skinId(u), c = u.glow ? '182,255,46' : ks === 'serif' ? '255,165,70' : ks === 'navidad' ? '110,220,255' : '190,110,255', pul = .75 + Math.sin(time * 8) * .2;
      fx.save(); fx.globalCompositeOperation = 'lighter';
      const g = fx.createRadialGradient(cx, cy, 0, cx, cy, u.dw * .8); g.addColorStop(0, `rgba(${c},${.28 * pul})`); g.addColorStop(1, `rgba(${c},0)`);
      fx.fillStyle = g; fx.beginPath(); fx.ellipse(cx, cy, u.dw * .8, h * .75, 0, 0, Math.PI * 2); fx.fill();
      fx.strokeStyle = `rgba(${c},${.9 * pul})`; fx.lineWidth = 2.5; fx.beginPath(); fx.ellipse(cx, u.sy, u.dw * .48, u.dw * .32, 0, 0, Math.PI * 2); fx.stroke(); fx.restore();
      if (RND() < .35) burstAt(u.gx + rand(-.3, .3), u.gy + rand(-.2, .2), rand(.1, .6), u.glow ? pick(['#b6ff2e', '#eaff7a']) : pick(ks === 'serif' ? ['#ff9a2a', '#ffd08a'] : ks === 'navidad' ? ['#5fd8ff', '#e6fbff'] : ['#b06bff', '#e0a8ff']), 1, { spd: .2, up: 1.4, g: -1.5, life: .55, size: .07, glow: true });
    }
    if (u.slow > 0 && !(u.stun > 0)) {
      fx.save(); fx.globalCompositeOperation = 'lighter'; fx.strokeStyle = 'rgba(150,215,255,.8)'; fx.lineWidth = 2.5;
      fx.beginPath(); fx.ellipse(cx, u.sy, u.dw * .5, u.dw * .33, 0, 0, Math.PI * 2); fx.stroke(); fx.fillStyle = 'rgba(150,215,255,.16)'; fx.fill();
      fx.fillStyle = 'rgba(225,245,255,.95)'; for (let i = 0; i < 5; i++) { const an = time * 1.5 + i * 1.256; fx.beginPath(); fx.arc(cx + Math.cos(an) * u.dw * .45, cy + Math.sin(an * 1.3 + i) * h * .35, 2.2, 0, Math.PI * 2); fx.fill(); }
      fx.restore();
    }
    if (u.stun > 0 && u.stunKind === 'daze') {
      fx.save(); for (let i = 0; i < 4; i++) { const an = time * 5 + i * 1.571, px = cx + Math.cos(an) * u.dw * .42, py = u.top + h * .08 + Math.sin(an) * h * .07, r = u.dw * .09;
        fx.fillStyle = i % 2 ? '#ffe46a' : '#d9a8ff'; fx.strokeStyle = '#2a1640'; fx.lineWidth = 1.5; fx.beginPath();
        for (let k = 0; k < 10; k++) { const a2 = k * Math.PI / 5 - Math.PI / 2, rr = k % 2 ? r * .45 : r; fx.lineTo(px + Math.cos(a2) * rr, py + Math.sin(a2) * rr); } fx.closePath(); fx.fill(); fx.stroke(); }
      fx.restore();
    }
    if (u.stun > 0 && (u.stunKind === 'para' || (u.stunKind === 'zap' && !u.stunFuego))) {
      fx.save(); fx.globalCompositeOperation = 'lighter'; fx.strokeStyle = u.stunKind === 'zap' ? 'rgba(255,70,50,.95)' : 'rgba(255,235,90,.95)'; fx.lineWidth = 2.5; fx.lineJoin = 'round';
      for (let i = 0; i < 3; i++) { const an = time * 6 + i * 2.094, px = cx + Math.cos(an) * u.dw * .42, py = u.top + h * .12 + Math.sin(an) * h * .08, z = u.dw * .12; fx.beginPath(); fx.moveTo(px - z, py - z); fx.lineTo(px + z * .2, py - z * .1); fx.lineTo(px - z * .2, py + z * .1); fx.lineTo(px + z, py + z); fx.stroke(); }
      fx.restore();
    }
  }
}
function drawFrozen() {
  for (const u of units) {
    if (!(u.stun > 0 && u.alive) || u.stunKind === 'para' || u.stunKind === 'zap' || u.stunKind === 'daze' || u.stunKind === 'air') continue;
    const h = u.sy - u.top, w = u.dw * .95;
    fx.save(); fx.globalAlpha = .55; fx.fillStyle = '#a8dcff'; fx.strokeStyle = '#fff'; fx.lineWidth = 2;
    fx.beginPath(); fx.roundRect(u.sx - w / 2, u.top + h * .08, w, h * .98, 8); fx.fill(); fx.globalAlpha = .9; fx.stroke(); fx.restore();
  }
}
const basicDmg = u => u.atk * (u.type === 'maxer' && u.boostT > 0 ? 1 + .12 * u.boostN : 1) * (u.type === 'batisko' ? 1 + .05 * (u.samples || 0) : 1) * (u.type === 'baltor' ? 1 + .1 * (u.kingN || 0) : 1) * (u.type === 'bolab' && u.level >= 2 ? 1.36 : u.type === 'gloop' && u.charged ? 1.2 : 1);   // Aly: el quinto puñetazo (nivel 2) pega un 20 % más (75 → 90)
// carga del súper por número de básicos / impactos
function charge(u, n = 1) {
  if (!u.def.charge || !u.alive || u.glow || u.cwT > 0) return;   // Crowan: durante su súper no carga más súper
  const d = u.def, need = (u.level >= 3 && d.charge3) || (u.level >= 2 && (d.charge3 ? 0 : d.charge2)) || (u.level >= 2 && d.charge2) || d.charge;
  if (sim.proj.some(p => p.gold && !p.done && p.lv >= 3 && p.team === u.team && p.tiles.some(q => q.c === u.c && q.r === u.r))) n *= 2;   // casilla dorada de Kogi ★3: carga el doble
  u.energy = Math.min(100, u.energy + 100 / need * n);
}
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, k = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(px - ax - dx * k, py - ay - dy * k);
}
function laser(u, t) {
  schedule(.17, () => {
    if (!u.alive) return;
    let bx = t.gx, by = t.gy, hits = [t];
    if (u.level >= 2) {   // atraviesa: golpea a todos los rivales de la línea
      const dx = t.gx - u.gx, dy = t.gy - u.gy, l = Math.hypot(dx, dy) || 1, L = Math.max(3, l) + .3;
      bx = u.gx + dx / l * L; by = u.gy + dy / l * L;
      hits = enemiesOf(u).filter(v => v === t || segDist(v.gx, v.gy, u.gx, u.gy, bx, by) < .45);
    }
    ogulLaser(u, t, bx, by); sfx.shoot(); if (hits.length >= 2) dia(u, 'ogul');
    let any = false;
    for (const v of hits) if (v.alive) { any = true; damage(v, u.atk, u); burstAt(v.gx, v.gy, .6, '#ff5a7a', 7, { glow: true, spd: 1.4 }); }
    if (any) charge(u);
  });
}
// rayo rojo en 3D que sale del ojo de Ogul (se tapa con la capucha y con los personajes como un objeto más)
// LÁSER 3D (piezas de tools/blender/fx_laser.py): haz con brillo + núcleo blanco + espiral de energía que gira,
// destello en la salida, y en el impacto destello, onda que se abre y chispas. o: { col, core, w, dur }
const _cq = new THREE.Quaternion(), _camQ = () => MIRROR ? _cq.copy(B3.camera.quaternion).premultiply(GIRO) : B3.camera.quaternion;   // de cara a la cámara, también con el tablero girado
const _tmpQ = new THREE.Quaternion();
function fxm(name, col, add = true, op = 1) { const m = createFx(name, add); m.material.color.set(col); m.material.opacity = op; return m; }
function laserBeam(A, B, o) {
  const L = Math.max(.05, A.distanceTo(B)), w = o.w || .06, dur = o.dur || .3, col = o.col, core = o.core || 0xffffff;
  const g = new THREE.Group(); g.position.copy(A); g.lookAt(B);
  const fxg = (n, c, add, op) => fxm(n, c, add && !o.gris, op);
  const glow = fxg('fx_laser_haz', col, true, .9), glow2 = fxg('fx_laser_haz', col, true, .55), nuc = fxg('fx_laser_nucleo', core, true, 1), esp = fxg('fx_laser_espiral', core, true, 1);
  glow2.rotation.z = .4; g.add(glow, glow2, nuc, esp);
  const rings = [0, 1, 2, 3].map(() => { const r = fxg('fx_anillo', core, true, .9); g.add(r); return r; });
  const fA = fxg('fx_destello', col, true, 1), fA2 = fxg('fx_destello', core, true, 1), fB = fxg('fx_destello', col, true, 1), fB2 = fxg('fx_destello', core, true, 1), ond = fxg('fx_onda', col, true, .9);
  fA.position.copy(A); fA2.position.copy(A); for (const f of [fA, fA2]) { f.material.depthTest = false; f.renderOrder = 5; } fB.position.copy(B); fB2.position.copy(B); ond.position.copy(B);
  const all = [glow, glow2, nuc, esp, ...rings, fA, fA2, fB, fB2, ond]; B3.scene.add(g, fA, fA2, fB, fB2, ond);
  const mesh = new THREE.Group(); mesh.userData.dispose = () => { for (const m of all) m.material.dispose(); B3.scene.remove(g, fA, fA2, fB, fB2, ond); };
  const sp = Math.random() * 6.28;
  sim.proj.push({ free: true, quiet: true, mesh, t: 0, upd(p, dt) {
    p.t += dt; const k = Math.min(1, p.t / dur), head = Math.min(1, p.t / .06), on = Math.min(1, p.t / .03), off = k < .55 ? 1 : Math.pow(1 - (k - .55) / .45, 1.5);
    const fl = 1 + Math.sin(p.t * 95) * .09 + Math.sin(p.t * 37) * .05, W = w * on * off, Lz = L * head, q = _camQ();
    glow.scale.set(W * 3.2 * fl, W * 3.2 * fl, Lz); glow2.scale.set(W * 5.5, W * 5.5, Lz); nuc.scale.set(W * .5, W * .5, Lz);
    esp.scale.set(W * 1.25, W * 1.25, Lz); esp.rotation.z = sp + p.t * 38;
    rings.forEach((r, i) => { const f = ((p.t * 3.6 + i / 4) % 1); r.position.z = Lz * f; r.scale.setScalar(W * (1.3 + Math.sin(f * Math.PI) * 1.1)); r.rotation.z = p.t * 20 + i; r.material.opacity = .9 * Math.sin(f * Math.PI) * off; });
    for (const f of [fA, fA2, fB, fB2, ond]) f.quaternion.copy(q);
    const pa = on * off; fA.scale.setScalar(w * 5.2 * fl * pa); fA2.scale.setScalar(w * 2.4 * pa); fA.rotateZ(p.t * 3); fA2.rotateZ(-p.t * 2);
    const hb = head >= 1 ? Math.min(1, (p.t - .06) / .03) : 0; fB.scale.setScalar(w * 7 * fl * hb * off); fB2.scale.setScalar(w * 3.2 * hb * off); fB.rotateZ(-p.t * 4);
    const ok = Math.max(0, (p.t - .06) / .25); ond.scale.setScalar(w * (2 + ok * 9)); ond.material.opacity = .9 * Math.max(0, 1 - ok) * hb;
    if (k >= 1) { p.done = true; dropMesh(p); }
  } });
  schedule(.06, () => laserSparks(B, col, o.sparks ?? 7, !o.gris));
}
// chispas del impacto: salen disparadas, caen un poco y se apagan
function laserSparks(B, col, n, add = true) {
  for (let i = 0; i < n; i++) {
    const pos = B.clone(), v = new THREE.Vector3(Math.random() - .5, Math.random() * .8 + .1, Math.random() - .5).normalize().multiplyScalar(vrand(1.6, 3.2)), look = new THREE.Vector3(), s = vrand(.06, .1);
    fx3('fx_chispa', { add, dur: vrand(.22, .34), tick(p, m, k, dt) {
      if (!p.c) { m.material.color.set(col); p.c = 1; }
      v.y -= 6 * dt; pos.addScaledVector(v, dt); m.position.copy(pos); m.lookAt(look.copy(pos).add(v));
      m.scale.set(s * .8, s * .8, s * (1 + v.length() * .5)); m.material.opacity = 1 - k * k;
    } });
  }
}
// GRANADA LÁSER del súper de Ogul: núcleo blanco-rosa, coraza de cristal de energía que gira, dos anillos con estela y halo; deja estela de brillos
function ogulGrenade(p) {
  const COL = 0xff1a3a, g = new THREE.Group(), nuc = fxm('fx_granada_nucleo', 0xffffff, false, 1), capa = fxm('fx_granada_capa', 0xe0102c, false, 1), capa2 = fxm('fx_granada_capa', 0xff7a8a, true, .6);
  const r1 = fxm('fx_anillo', COL, true, 1), r2 = fxm('fx_anillo', 0xff6a80, true, 1), halo = fxm('fx_destello', COL, true, .9), halo2 = fxm('fx_destello', 0xffd0d8, true, .8);
  const parts = [nuc, capa, capa2, r1, r2, halo, halo2]; g.add(...parts); nuc.material.transparent = false; nuc.material.depthWrite = true; B3.scene.add(g);
  nuc.scale.setScalar(.1); capa.scale.setScalar(.15); capa2.scale.setScalar(.19); r1.scale.setScalar(.27); r2.scale.setScalar(.23); r2.rotation.x = 1.2;
  g.userData.dispose = () => { for (const m of parts) m.material.dispose(); };
  let tr = 0;
  p.mtick = (p, dt) => {
    const T = sim.t, pos = W3(p.x, p.y, p.h); g.position.copy(pos); const pu = 1 + Math.sin(T * 30) * .08;
    capa.rotation.set(T * 2.1, T * 3.3, 0); capa2.rotation.set(-T * 1.4, T * 1.1, T); capa2.scale.setScalar(.19 * pu);
    r1.rotation.set(Math.PI / 2 + Math.sin(T * 3) * .5, 0, T * 9); r2.rotation.set(1.2, T * 2, -T * 11);
    halo.quaternion.copy(_camQ()); halo.rotateZ(T * 4); halo.scale.setScalar(.3 * pu); halo2.quaternion.copy(_camQ()); halo2.rotateZ(-T * 3); halo2.scale.setScalar(.12 * pu);
    if ((tr -= dt) <= 0) { tr = .028; const at = pos.clone(), sz = rand(.1, .16), rz = RND() * 6;   // estela de brillos que se apagan
      fx3('fx_destello', { add: true, dur: .32, tick(q, m, k) { if (!q.c) { m.material.color.set(RND() < .5 ? COL : 0xff7a90); q.c = 1; } m.position.copy(at); m.quaternion.copy(_camQ()); m.rotateZ(rz); m.scale.setScalar(sz * (1 - k * .7)); m.material.opacity = .8 * (1 - k); } }); }
  };
  return g;
}
// estallido de la granada: destello grande, onda de choque por el suelo y chispas rojas
function grenadePop(gx, gy) {
  const C = W3(gx, gy, .35);
  for (const [col, sz, d] of [[0xff1a3a, 1.6, .3], [0xffe0e6, .8, .22]]) fx3('fx_destello', { add: true, dur: d, tick(q, m, k) { if (!q.c) { m.material.color.set(col); q.c = 1; } m.position.copy(C); m.quaternion.copy(_camQ()); m.rotateZ(k * 2); m.scale.setScalar(sz * (.6 + k * .6)); m.material.opacity = 1 - k * k; } });
  fx3('fx_onda', { add: true, dur: .45, tick(q, m, k) { if (!q.c) { m.material.color.set(0xff3a4a); q.c = 1; } m.position.copy(W3(gx, gy, .05)); m.rotation.set(-Math.PI / 2, 0, 0); m.scale.setScalar(.4 + 1.9 * (1 - Math.pow(1 - k, 2.5))); m.material.opacity = .95 * (1 - k); } });
  laserSparks(C, 0xff2a40, 16);
}
function ogulLaser(u, t, bx, by) {
  const A = muzzleOf(u, t, .78), B = (bx === t.gx && by === t.gy) ? chestOf(t, .38) : W3(bx, by, .38);
  laserBeam(A, B, { col: 0xff1428, core: 0xfff0f2, w: .085, dur: .32 });
}
// explosión del súper de Ogul: marca de quemado en el suelo + llamas 3D que brotan y se apagan (fire > 0: se quedan ardiendo esos segundos)
function ogulBlast(gx, gy, fire) {
  fxDecal('fx_quemado', gx, gy, 1.2, 2.6 + fire, { hold: .6, grow: .1, alpha: .6, y: .011 });
  const n = fire ? 16 : 11;
  for (let i = 0; i < n; i++) {
    const an = Math.random() * 6.283, d = Math.sqrt(Math.random()) * (i < 4 ? .4 : 1.15), x = gx + Math.cos(an) * d, y = gy + Math.sin(an) * d, s = vrand(.11, .2) * (1 - d * .2), ph = Math.random() * 6, del = d * .07;
    const life = fire ? fire + vrand(-.3, .2) : vrand(.55, .85);
    fx3('fx_llama', { dur: life + del, tick(p, m, k) {
      const tt = Math.max(0, p.t - del), g = Math.min(1, tt / .12), out = Math.min(1, (life + del - p.t) / .3), f = 1 + Math.sin(p.t * 14 + ph) * .12;
      m.position.copy(W3(x, y, .01)); m.rotation.set(0, ph + p.t * .8, 0); m.scale.set(s * g * out, s * g * out * f * (fire ? 1 : 1.25), s * g * out); m.material.opacity = Math.min(1, out * 1.4);
    } });
  }
}
function bone(u, t) {
  const dc = Math.sign(t.c - u.c), dr = dc ? 0 : Math.sign(t.r - u.r);
  u.bone = true;   // no vuelve a lanzar hasta que el hueso regresa
  schedule(.15, () => {
    if (!u.alive) { u.bone = false; return; }
    sfx.shoot();
    const ox = u.gx, oy = u.gy, hit = [new Set(), new Set()];
    const fire = skinId(u) === 'fatuo', wc = fire ? '#ff6a1a' : '#5dffb8';
    const mesh = createProp(fire ? 'sk_wirex_hueso' : 'wyrex_hueso', .5); B3.scene.add(mesh);
    sim.proj.push({ free: true, kind: 'bone', mesh, color: wc, size: .1, gx: ox, gy: oy, tgx: ox + dc * 2, tgy: oy + dr * 2, p: 0, x: ox, y: oy, h: .6,
      upd(p, dt) {
        mesh.position.set(p.x - 2.5, .5, 4 - p.y); mesh.rotation.set(-1.0, 0, (p.spin = (p.spin || 0) + dt * 16)); deCara(mesh);
        p.p += dt / 1.05; const leg = p.p < .5 ? 0 : 1, k = Math.max(0, leg ? 2 - p.p * 2 : p.p * 2); p.x = ox + dc * 2 * k; p.y = oy + dr * 2 * k;
        for (const v of units) if (v.alive && v.team !== u.team && !hit[leg].has(v) && Math.hypot(v.gx - p.x, v.gy - p.y) < .5) {
          hit[leg].add(v); damage(v, u.atk, u); charge(u); sfx.hit(); burstAt(v.gx, v.gy, .5, wc, 6, { glow: true, spd: 1.2 });
          if (fire) burstAt(v.gx, v.gy, .6, '#ffc84a', 5, { spd: .4, up: 2.4, g: -2, life: .55, glow: true });
        }
        if (p.p >= 1) { p.done = true; u.bone = false; u.cd = .3; dropMesh(p); }
      } });
  });
}
// Bolab Chocolate: salpicón de chocolate (gotas que manchan el suelo y onzas). Solo dibujo: nada de RND
const CHOCO_COL = ['#5a2a12', '#8a4a22', '#e08a2a', '#ffd9a0', '#6e3616'];
const esChoco = u => !!(unitSkin(u) || {}).choco;
function chocoSplash(gx, gy, h, n, pow = 1) {
  for (let i = 0; i < 4; i++) burstAt(gx, gy, h, CHOCO_COL[i], 3, { spd: 1.6 * pow, up: 1.6, size: .06, g: 5, life: .6 });
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + vrand(-.4, .4), v = vrand(.5, 1) * pow; fxDrop('fx_choco_gota', W3(gx, gy, h), new THREE.Vector3(Math.cos(a) * v, vrand(1.6, 2.8), Math.sin(a) * v), vrand(.16, .26), 'fx_choco_charco', vrand(.18, .28)); }
  alyChuches(gx, gy, h, Math.ceil(n / 2), pow, false, ['choco_onza'], CHOCO_COL);
}
function placaje(u, o = { A: u.atk }) {
  if (!u.alive) return;
  const dir = u.team === 'p' ? 1 : -1; let n = 0;
  while (n < 3 && u.r + dir * (n + 1) >= 0 && u.r + dir * (n + 1) < ROWS) n++;
  if (!n) return;
  floatText(u, '¡Placaje!', 'sup'); u.dash = { t: 0, dur: .7, dy: dir * n }; u.rig.play('attack'); sfx.slash();
  const choco = esChoco(u); if (choco) { const c0 = u.c, r0 = u.r; for (let i = 0; i <= n; i++) schedule(.06 + i * .09, () => fxDecal('fx_choco_charco', c0 + .5, r0 + dir * i + .5, .85, 1.7, { hold: .65 })); }   // deja un rastro de chocolate
  schedule(.3, () => {
    if (!u.alive) return;
    const end = u.r + dir * n;
    const hit = enemiesOf(u).filter(v => v.c === u.c && (v.r - u.r) * dir >= 1 && (v.r - u.r) * dir <= n).sort((a, b) => (b.r - a.r) * dir);
    for (const v of hit) {
      const r = [end, end + dir, end + 2 * dir, end - dir, end - 2 * dir].filter(r => r >= 0 && r < ROWS && r !== u.r).find(r => { const o = occ.get(key(u.c, r)); return !o || o === v; });
      if (r != null) { v.move = null; setOcc(v, u.c, r); v.c = u.c; v.r = r; }
      damage(v, o.A * .75, u); if (choco) chocoSplash(v.gx, v.gy, .5, 6, 1.2); else burstAt(v.gx, v.gy, .4, '#ff8a2a', 10, { glow: true, spd: 1.8 });
    }
    if (hit.length >= 2) dia(u, 'bolab');
    if (hit.length) { sfx.boom(); shake = Math.max(shake, 5); }
  });
}
// skins cavernícolas: objetos de piedra y lascas al chocar (solo dibujo)
const esCueva = u => !!(unitSkin(u) || {}).cueva, esZombi = u => !!(unitSkin(u) || {}).zombi;
const lascas = (gx, gy, h, n = 8) => { burstAt(gx, gy, h, '#8f8296', n, { spd: 1.9, up: 1.7, size: .09 }); burstAt(gx, gy, h, '#c9bccf', Math.ceil(n / 2), { spd: 1.4, up: 1.3, size: .06 }); };
// Duno, inventor del fuego: llamas y hoguera de Blender (cueva_fx.py). Solo dibujo: usan vrand, no el azar del combate
const FUEGO = ['#ffd23a', '#ff8a1e', '#ff3d1a'];
function llama(gx, gy, h, size, dur, o = {}) {   // llama que baila; o: vx, vy, vh (vuela), sigue (unidad), wait
  const m = createProp('cav_llama', size, false), f0 = vrand(0, 6), an = vrand(0, 6), P = { free: true, kind: 'llama', mesh: m, quiet: true, color: '#ff7a1e', size: 0, gx, gy, tgx: gx, tgy: gy, x: gx, y: gy, h, p: 0 };
  m.visible = false; m.rotation.y = an; B3.scene.add(m);
  P.upd = (p, dt) => {
    p.p += dt; const t = p.p - (o.wait || 0); if (t < 0) return; const s = o.sigue;
    if (t >= dur || (s && (!s.alive || !(s.stun > 0)))) { p.done = true; dropMesh(p); return; }
    if (s) { p.x = s.gx + (o.dx || 0); p.y = s.gy + (o.dy || 0); } else { p.x += (o.vx || 0) * dt; p.y += (o.vy || 0) * dt; if (o.vh !== undefined) p.h = Math.max(0, h + o.vh * t - 4 * t * t); }
    const k = Math.min(1, t / .12, (dur - t) / .18), w = Math.sin(t * 17 + f0);
    m.visible = true; m.position.set(p.x - 2.5, p.h, 4 - p.y); m.scale.set(k * (1 - .1 * w), k * (1 + .18 * w), k * (1 - .1 * w)); m.rotation.set(0, an + Math.sin(t * 5 + f0) * .5, .1 * Math.sin(t * 9 + f0));
  };
  sim.proj.push(P);
}
function hoguera(v, dur) {   // el rival paralizado queda dentro de un corro de piedras ardiendo
  const m = createProp('cav_hoguera', .94, false), P = { free: true, kind: 'hoguera', mesh: m, quiet: true, color: '#ff7a1e', size: 0, gx: v.gx, gy: v.gy, tgx: v.gx, tgy: v.gy, x: v.gx, y: v.gy, h: .02, p: 0 }, g = vrand(0, 6);
  m.visible = false; m.rotation.y = g; B3.scene.add(m);
  P.upd = (p, dt) => {
    p.p += dt; if (p.p >= dur || !v.alive || !(v.stun > 0)) { p.done = true; dropMesh(p); return; }
    const k = Math.min(1, p.p / .16, (dur - p.p) / .16); p.x = v.gx; p.y = v.gy; m.visible = true; m.position.set(p.x - 2.5, .02, 4 - p.y); m.scale.setScalar(k * (1 + .12 * Math.sin(Math.PI * Math.min(1, p.p / .3))));
  };
  sim.proj.push(P);
  for (let i = 0; i < 6; i++) { const a = g + i / 6 * Math.PI * 2; llama(v.gx, v.gy, .04, vrand(.3, .42), dur, { sigue: v, dx: Math.cos(a) * .3, dy: Math.sin(a) * .3, wait: i * .03 }); }
}
function iceCube(u, o = { L: u.level, A: u.atk }) {
  if (!u.alive) return;
  const f = fwd(u), L = o.L; floatText(u, '¡Cubo de hielo!', 'sup'); u.rig.play('attack'); sfx.shoot();
  const mesh = esCueva(u) ? createProp('cav_hielo', .5) : null; if (mesh) { mesh.position.set(u.gx - 2.5, .5, 4 - u.gy); B3.scene.add(mesh); }
  sim.proj.push({ free: true, kind: 'cube', mesh, quiet: !!mesh, azar: !!mesh, color: '#8fd4ff', size: .14, gx: u.gx, gy: u.gy, tgx: u.gx, tgy: u.gy + f * 8, x: u.gx, y: u.gy, h: .6,
    upd(p, dt) {
      p.y += f * 7 * dt; if (mesh) { mesh.position.set(p.x - 2.5, .32 + Math.abs(Math.sin(p.y * 3)) * .2, 4 - p.y); mesh.rotation.x -= f * dt * 8; }
      const v = enemiesOf(u).find(v => Math.abs(v.gx - p.x) < .45 && Math.abs(v.gy - p.y) < .45);
      if (v) {
        p.done = true; if (mesh) dropMesh(p); damage(v, o.A * .15, u); v.slow = 2; if (L >= 2) { v.stun = 1; v.stunKind = 'ice'; floatText(v, '¡Congelado!', 'sup'); dia(u, 'tanko'); }
        if (L >= 3) for (const w of enemiesOf(u)) if (w !== v && cheb(w, v) <= 1) w.slow = Math.max(w.slow || 0, 2);
        vfx({ kind: 'flash', gx: v.gx, gy: v.gy, r: L >= 3 ? 1.5 : .8, color: '170,225,255', dur: .5 }); fxs.push({ gx: v.gx, gy: v.gy, r: L >= 3 ? 1.6 : 1, color: '#8fd4ff', t: 0, dur: .5 });
        burstAt(v.gx, v.gy, .4, '#cfeaff', 20, { spd: 2.6, up: 2, glow: true }); sfx.hit();
      } else if (p.y < -.2 || p.y > ROWS + .2) { p.done = true; if (mesh) dropMesh(p); }
    } });
}
const DENTON_ATK = [60, 78, 96], SHARK_DMG = [50, 80, 120];   // Lodon: mordisco y tiburón de cuerda por estrellas (a nivel de carta 1)
function windShark(u, o = { L: u.level, A: u.atk }) {
  if (!u.alive) return;
  const f = fwd(u), L = o.L, oy = u.gy, toro = (unitSkin(u) || {}).toro; floatText(u, toro ? '¡Toro de cuerda!' : '¡Tiburón de cuerda!', 'sup'); u.rig.play('attack'); sfx.shoot();
  const mesh = toro ? createProp(toro, .75, false) : null;
  if (mesh) { mesh.rotation.y = f > 0 ? Math.PI : 0; mesh.position.set(u.gx - 2.5, 0, 4 - u.gy); B3.scene.add(mesh); }
  sim.proj.push({ free: true, kind: 'shark', mesh, quiet: !!mesh, azar: !!mesh, color: '#6fe8ff', size: .13, gx: u.gx, gy: u.gy, tgx: u.gx + .01 * f, tgy: u.gy + f * 2, x: u.gx, y: u.gy, h: .25,
    upd(p, dt) {
      p.y += f * 4.5 * dt;
      if (p.mesh) p.mesh.position.set(p.x - 2.5, Math.abs(Math.sin(p.y * 9)) * .03, 4 - p.y);
      const v = enemiesOf(u).find(v => Math.abs(v.gx - p.x) < .45 && Math.abs(v.gy - p.y) < .45);
      if (v) {
        p.done = true; dropMesh(p);
        const ok = n => { const r = v.r + f * n; return r >= 0 && r < ROWS && !occ.has(key(v.c, r)); }, n = ok(1) ? (ok(2) ? 2 : 1) : 0;
        if (n) { v.move = null; setOcc(v, v.c, v.r + f * n); v.r += f * n; }
        const Li = clamp(L || 1, 1, 3) - 1; damage(v, SHARK_DMG[Li] * o.A / DENTON_ATK[Li], u, L >= 3 ? 'big' : '');   // escala con el nivel de carta (y con la copia de Sevora)
        if (L >= 3 && v.alive) { v.stun = 1; v.stunKind = 'para'; floatText(v, '¡Paralizado!', 'sup'); }
        vfx({ kind: 'star', gx: v.gx, gy: v.gy, h: .5, color: '110,230,255', r: .9, dur: .35 }); burstAt(v.gx, v.gy, .5, '#bff4ff', 16, { spd: 2.6, up: 1.6, glow: true }); sfx.hit(); shake = Math.max(shake, 4);
      } else if (Math.abs(p.y - oy) >= 2.3) { p.done = true; dropMesh(p); burstAt(p.x, p.y, .2, '#bff4ff', 6, { spd: 1, up: 1 }); }
    } });
}
const JADE_CUT = { 2: 50, 3: 60 };   // daño fijo del corte de jade por nivel (hoy solo existe a nivel 3)
const jade = u => heroOf(u) ? '#ff5a94' : '#5dffb0';
// golpe de un superhéroe: impacto y, si n no es null, su onomatopeya
function heroHit(u, v, n = null, big = 1) { const p = heroOf(u); if (!p) return; const tgt = { gx: v.gx, gy: v.gy }; vfx({ kind: 'golpe', u, p, tgt, big, rot: n ? .5 : -.4, dur: .4 * Math.sqrt(big) }); if (n !== null) vfx({ kind: 'comic', u, tgt, n, big, dur: .5 * Math.sqrt(big) }); }
function jadeWave(u) {
  if (!u.alive) return;
  const f = fwd(u), hit = new Set(); floatText(u, '¡Corte de jade!', 'sup'); u.rig.play('super'); sfx.slash();
  vfx({ kind: 'wave', gx: u.gx, gy: u.gy + f * .4, gy1: u.gy + f * 2.5, w: 1.5, f, color: '93,255,176', dur: heroOf(u) ? .55 : .45, hero: heroOf(u) });
  for (const [d, row] of [[.14, 1], [.3, 2]]) schedule(d, () => {
    for (const v of enemiesOf(u)) if (!hit.has(v) && Math.abs(v.c - u.c) <= 1 && v.r === u.r + f * row) { hit.add(v); damage(v, JADE_CUT[Math.min(u.level, 3)] || 60, u, 'big'); burstAt(v.gx, v.gy, .5, jade(u), 12, { glow: true, spd: 2 }); heroHit(u, v, 1); sfx.hit(); }
  });
}
// Jess: ráfaga de perdigones sobre la zona de delante (3 de ancho)
const jessDmg = u => u.atk * (1 + u.rage * (u.level >= 3 ? .15 : .10));
function pellets(u, t) {
  const side = t.r === u.r && t.c !== u.c, dir = side ? Math.sign(t.c - u.c) : Math.sign(t.r - u.r) || fwd(u), serif = skinId(u) === 'serif', col = serif ? (u.rage > 0 ? '#a8481c' : '#8a5426') : u.rage > 0 ? '#c77dff' : '#7ff6ff', rgb = serif ? '255,190,105' : u.rage > 0 ? '199,125,255' : '127,246,255';
  for (const w of [.16, .4, .64]) schedule(w, () => {   // 3 tandas seguidas
    if (!u.alive) return;
    u.lunge = .3; u.lungeAmp = -.12;
    sfx.boom(); vfx({ kind: 'star', gx: u.gx + (side ? dir * .35 : 0), gy: u.gy + (side ? 0 : dir * .35), h: .55, color: rgb, r: .55, dur: .22 });
    if (serif) burstAt(u.gx + (side ? dir * .4 : 0), u.gy + (side ? 0 : dir * .4), .5, '#b98a52', 8, { spd: 1.4, up: .8, g: 1, life: .5, size: .09 });   // polvo del disparo del oeste
    const ox = u.gx, oy = u.gy;
    // 9 perdigones: cada uno hace un poco de daño al primer rival que toca (según por dónde pase)
    const per = jessDmg(u);   // 15 por perdigón (más con el nivel, la carta y la furia)
    for (let i = 0; i < 9; i++) {   // 9 por tanda: 3 a la izquierda, 3 al centro y 3 a la derecha
      const spread = (Math.floor(i / 3) - 1) + rand(-.22, .22), reach = dir * rand(u.range * .7, u.range + .45);
      const tx = u.c + .5 + (side ? reach : spread), ty = u.r + .5 + (side ? spread : reach);
      const pr = { free: true, color: col, size: serif ? .065 : .05, gx: ox, gy: oy, tgx: tx, tgy: ty, x: ox, y: oy, h: .55, p: 0, hit: false,
        upd(p, dt) {
          p.p += dt / .2; const k = Math.min(1, p.p); p.x = ox + (tx - ox) * k; p.y = oy + (ty - oy) * k;
          if (!p.hit) for (const v of enemiesOf(u)) if (Math.hypot(v.gx - p.x, v.gy - p.y) < .42) { p.hit = true; p.done = true; damage(v, per, u); burstAt(v.gx, v.gy, .5, serif ? '#c8843c' : col, 3, { glow: true, spd: 1.2 }); sfx.hit(); break; }
          if (p.p >= 1) p.done = true;
        } };
      sim.proj.push(pr);
    }
  });
}
// Sevora: la planta del brazo se estira con su raíz y muerde
const COPY_START = { bolab: 1, tanko: 1, denton: 1 };
const copyable = v => !v.summon && v.type !== 'sevora' && (v.def.abil === 'super' || COPY_START[v.type]);
function vineBite(u, t) {
  const glow = u.glow;
  if (u.rig.vineTo) u.rig.vineTo(() => t.rig.root.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, .32, 0)));   // en el mundo: con el tablero girado (amistoso, invitado) también apunta bien
  else vfx({ kind: 'vine', u, tgt: t, glow, dur: .55 });
  schedule(.24, () => {
    if (!u.alive) return;
    if (t.alive) { damage(t, u.atk, u, glow ? 'big' : ''); burstAt(t.gx, t.gy, .55, glow ? '#c8ff4a' : '#9ccf4a', glow ? 16 : 7, { glow: true, spd: 1.6 }); sfx.hit(); }
    if (!glow) return charge(u);
    if (!copyable(t)) return;   // a quien no tiene súper no se le copia nada: sigue brillando
    const cp = { type: t.type, level: t.level, atk: t.atk, pow: u.level >= 3 ? 1.25 : 1.15 };
    vfx({ kind: 'link', ax: t.gx, ay: t.gy, bx: u.gx, by: u.gy, color: '182,255,46', dur: .35 });
    // en cuanto muerde y copia, lanza el súper copiado al instante (sin esperar)
    u.glow = false; u.rig.tint && u.rig.tint(1, 1, 1);
    const tg = t.alive ? t : enemiesOf(u).sort((a, b) => cheb(u, a) - cheb(u, b))[0];
    if (tg) { doSuper(u, tg, cp); dia(u, 'sevora', 1, cp.type); }
  });
}
// Jaspe: golpe al suelo; terremoto en las 8 casillas de alrededor
function quake(u, big, o = {}) {
  const A = o.A ?? u.atk, L = o.L ?? u.level;
  u.rig.play(big ? 'super' : 'attack');
  schedule(big ? .3 : .25, () => {
    if (!u.alive) return;
    const cx = u.c, cy = u.r;
    const ice = skinId(u) === 'navidad';
    sim.quakes.push({ gx: cx + .5, gy: cy + .5, t0: sim.t, t: 0, dur: big ? 1 : .75, big, ice });
    if (ice) {   // Jaspe navideño: salen pinchos y trozos de hielo, y cae nieve
      const n = big ? 12 : 6; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + vrand(-.2, .2), rr = vrand(.85, 1.3); iceSpike(cx + .5 + Math.cos(a) * rr, cy + .5 + Math.sin(a) * rr, big ? vrand(.6, .95) : vrand(.3, .5), big ? 1 : .7, vrand(0, .1)); }
      iceShards(cx + .5, cy + .5, .15, big ? 12 : 5, .1); burstAt(cx + .5, cy + .5, .9, '#ffffff', big ? 30 : 12, { spd: 2.6, up: .8, g: 2, life: 1, size: .05 });
    }
    shake = Math.max(shake, big ? 9 : 5); sfx.boom();
    burstAt(cx + .5, cy + .5, .05, ice ? '#7fe6ff' : '#b98cff', big ? 30 : 16, { spd: big ? 3.5 : 2.4, up: 1.8, glow: true });
    burstAt(cx + .5, cy + .5, .05, ice ? '#d8f4ff' : '#6a5a80', big ? 18 : 10, { spd: 2.6, up: 2.4, size: .08 });
    let hit = false;
    if (big && enemiesOf(u).filter(v => Math.max(Math.abs(v.c - cx), Math.abs(v.r - cy)) === 1).length >= 3) dia(u, 'jaspe');
    for (const v of enemiesOf(u)) {
      const dc = Math.abs(v.c - cx), dr = Math.abs(v.r - cy); if (Math.max(dc, dr) !== 1) continue;
      hit = true;
      if (big) { damage(v, A * (L >= 3 ? 2.5 : 1.875), u, 'big'); if (v.alive) { v.stun = 1.5 * (o.P || 1); v.stunKind = 'daze'; floatText(v, '¡Aturdido!', 'sup'); } }
      else damage(v, A * (dc && dr ? 1.375 : 1), u);
      v.lunge = .25; v.lungeAmp = -.12; v.faceT = v.faceT || u;
    }
    if (!big && hit) charge(u);
  });
}
// ---------- Ayew ----------
const BALL = 'ayew_pelota';
function ballProj(o) {   // balón 3D que vuela de (ox,oy) a (tx,ty) con una altura; al llegar llama a hit()
  const bush = o.bush, mesh = createProp(bush ? 'sk_ayew_arbusto' : BALL, (o.size || .3) * (bush ? 1.1 : 1)); B3.scene.add(mesh);
  const p = { free: true, kind: 'ball3d', mesh, color: bush ? '#c9a06a' : o.color || '#ffb347', size: .08, gx: o.ox, gy: o.oy, tgx: typeof o.tx === 'function' ? o.tx() : o.tx, tgy: typeof o.ty === 'function' ? o.ty() : o.ty, x: o.ox, y: o.oy, h: o.h0 || .7, p: 0,
    upd(p, dt) {
      p.p += dt / o.dur; const k = Math.min(1, p.p);
      const tx = typeof o.tx === 'function' ? o.tx() : o.tx, ty = typeof o.ty === 'function' ? o.ty() : o.ty;   // destino fijo o que sigue al objetivo
      p.x = o.ox + (tx - o.ox) * k; p.y = o.oy + (ty - o.oy) * k; p.h = (o.h0 || .7) + Math.sin(Math.PI * k) * (o.arc || 0) - k * ((o.h0 || .7) - (o.h1 ?? .4));
      mesh.position.set(p.x - 2.5, p.h, 4 - p.y);
      if (bush) { mesh.quaternion.copy(_camQ()); if (vrand(0, 1) < .6) burstAt(p.x, p.y, p.h - .1, vrand(0, 1) < .5 ? '#d9b47c' : '#8a5a2c', 1, { spd: .4, up: .3, g: 1, life: .45, size: .07 }); }   // nunca gira: así no se nota que es plano
      else mesh.rotation.set(p.p * 14, p.p * 9, 0);
      if (p.p >= 1) { p.done = true; dropMesh(p); o.hit && o.hit(); }
    } };
  sim.proj.push(p); return p;
}
function volley(u, t) {
  const L = u.level, bush = skinId(u) === 'remate', sc = bush ? '214,170,110' : '255,190,90', dust = bush ? '#d2a86c' : '#ffcf6a';
  if (u.setNext !== false) {   // toque de dedos: el balón sube y baja sobre su cabeza y se cura
    u.setNext = false; u.rig.play('set'); u.rig.hideFeet && u.rig.hideFeet(.7);
    const g = u.gx, gy = u.gy;
    ballProj({ bush, ox: g, oy: gy, tx: g, ty: gy, dur: .55, h0: 1.05, h1: 1.05, arc: .55, size: .22, color: '#9dffb0' });
    schedule(.3, () => {
      if (!u.alive) return;
      const h = Math.min(u.maxHp - u.hp, Math.round(u.maxHp * (L >= 2 ? .10 : .05)));
      if (h > 0) { u.hp += h; floatText(u, '+' + h, 'heal'); }
      burstAt(u.gx, u.gy, .9, '#9dffb0', 10, { glow: true, spd: .8, up: 1.6, g: -2 });
    });
    return;
  }
  u.setNext = true; u.rig.play('attack'); u.rig.hideFeet && u.rig.hideFeet(.6);   // remate
  const dc = Math.sign(t.c - u.c), dr = Math.sign(t.r - u.r);
  schedule(.25, () => {
    if (!u.alive) return;
    sfx.shoot();
    ballProj({ bush, ox: u.gx, oy: u.gy, tx: t.gx, ty: t.gy, dur: .14 + Math.hypot(t.gx - u.gx, t.gy - u.gy) * .05, h0: 1.05, h1: .45, size: .26, hit: () => {
      if (t.alive) { damage(t, u.atk, u, 'big'); vfx({ kind: 'star', gx: t.gx, gy: t.gy, h: .5, color: sc, r: .9, dur: .3 }); burstAt(t.gx, t.gy, .5, dust, 12, { glow: true, spd: 2 }); sfx.hit(); shake = Math.max(shake, 3); }
      if (L >= 2) {   // rebote hacia los que estén detrás en la misma línea
        const behind = enemiesOf(u).filter(v => v !== t && (dc ? v.r === t.r && Math.sign(v.c - t.c) === dc : v.c === t.c && Math.sign(v.r - t.r) === dr)).sort((a, b) => Math.abs(a.c - t.c) + Math.abs(a.r - t.r) - Math.abs(b.c - t.c) - Math.abs(b.r - t.r));
        let from = t, delay = 0;
        for (const v of behind) {
          const f = from; delay += .12;
          schedule(delay, () => ballProj({ bush, ox: f.gx, oy: f.gy, tx: v.gx, ty: v.gy, dur: .16, h0: .45, h1: .45, arc: .35, size: .22, hit: () => { if (v.alive) { damage(v, u.atk * .7, u); dia(u, 'ayew'); burstAt(v.gx, v.gy, .5, dust, 8, { glow: true, spd: 1.6 }); sfx.hit(); } } }));
          from = v;
        }
      }
    } });
  });
}
const AYEW_SERVE = { dmg: 150, dur: .5 };   // saque bombeado: daño fijo y segundos que tarda en caer
function serveBalls(u) {   // saque bombeado al rival (o a los 3 rivales) más alejados
  if (!u.alive) return;
  const L = u.level, n = L >= 3 ? 3 : 1, dmg = AYEW_SERVE.dmg;
  const tg = enemiesOf(u).filter(v => !v.summon).sort((a, b) => Math.hypot(b.gx - u.gx, b.gy - u.gy) - Math.hypot(a.gx - u.gx, a.gy - u.gy)).slice(0, n);
  if (!tg.length) return;
  floatText(u, '¡Saque bombeado!', 'sup'); u.rig.play('super'); u.rig.hideFeet && u.rig.hideFeet(.9); sfx.shoot();
  tg.forEach((v, i) => schedule(.28 + i * .12, () => {
    if (!u.alive) return;
    const c = v.c, r = v.r, bush = skinId(u) === 'remate';
    ballProj({ bush, ox: u.gx, oy: u.gy, tx: () => v.gx, ty: () => v.gy, dur: AYEW_SERVE.dur, h0: 1, h1: .3, arc: 1.6, size: .3, hit: () => {
      vfx({ kind: 'flash', gx: v.gx, gy: v.gy, r: .9, color: bush ? '214,170,110' : '255,190,90', dur: .35 }); burstAt(v.gx, v.gy, .2, bush ? '#d2a86c' : '#ffcf6a', 14, { spd: 2.2, up: 1.8, glow: true }); sfx.boom();
      if (bush) for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; burstAt(v.gx + Math.cos(a) * .25, v.gy + Math.sin(a) * .18, .05, i % 3 ? '#c9a06a' : '#8a5a2c', 2, { spd: 2.2, up: .6, g: 1, life: .8, size: .13 }); }   // nube de polvo
      if (v.alive) { damage(v, dmg, u, 'big'); shake = Math.max(shake, 5); }   // siempre acierta
    } });
  }));
}
// ---------- Orión ----------
// ráfaga: las rocas que flotan a su alrededor salen una tras otra (alternando las manos) hacia el objetivo
function orionRocks(u, t) {
  const n = u.level >= 2 ? 8 : 5, gap = Math.min(.07, u.as * .8 / n);
  for (let i = 0; i < n; i++) schedule(.05 + i * gap, () => {
    if (!u.alive) return;
    if (i === 0) sfx.shoot();
    const ox = u.gx, oy = u.gy, tx = t.gx, ty = t.gy, len = Math.hypot(tx - ox, ty - oy) || 1, side = (i % 2 ? 1 : -1) * .22;
    const px = -(ty - oy) / len * side, py = (tx - ox) / len * side, dur = .1 + len * .07;
    const lava = skinId(u) === 'lava', red = i % 2 === 0;
    const mesh = createProp(lava ? (red ? 'sk_orion_roca_roja' : 'sk_orion_roca_cafe') : 'orion_roca', lava ? .21 : .19); B3.scene.add(mesh); const spin = [rand(8, 16), rand(6, 12)];
    sim.proj.push({ free: true, kind: 'rock', mesh, color: lava ? (red ? '#ff5a14' : '#a8581e') : '#6b4a8a', size: lava ? .07 : .05, gx: ox, gy: oy, tgx: tx, tgy: ty, x: ox, y: oy, h: .6, p: 0,
      upd(p, dt) {
        p.p += dt / dur; const k = Math.min(1, p.p), w = 1 - k;
        p.x = ox + (tx - ox) * k + px * w; p.y = oy + (ty - oy) * k + py * w; p.h = .6 + Math.sin(Math.PI * k) * .15 - k * .15;
        mesh.position.set(p.x - 2.5, p.h, 4 - p.y); mesh.rotation.set(p.p * spin[0], p.p * spin[1], 0);
        if (p.p >= 1) {
          p.done = true; dropMesh(p);
          if (t.alive && Math.hypot(t.gx - tx, t.gy - ty) < .7) { damage(t, u.atk, u); charge(u); dia(u, 'orion'); burstAt(t.gx, t.gy, .5, lava ? (red ? '#ff6a1a' : '#ffb04a') : '#b78cff', lava ? 7 : 4, { glow: true, spd: 1.4 }); if (i % 2 === 0) sfx.hit(); }
          else burstAt(tx, ty, .3, lava ? '#6a2a10' : '#5a4470', 4, { spd: 1.2, up: 1 });
        }
      } });
  });
}
// súper: dardo morado que vuela 5 casillas en línea recta, atraviesa y paraliza
function orionDart(u, t, { A, L, P }) {
  let dc = Math.sign(t.c - u.c), dr = Math.sign(t.r - u.r);
  if (dc && dr) { if (Math.abs(t.c - u.c) > Math.abs(t.r - u.r)) dr = 0; else dc = 0; }
  if (!dc && !dr) dr = fwd(u);
  schedule(.3, () => {
    if (!u.alive) return; sfx.shoot();
    const ox = u.gx, oy = u.gy, tx = ox + dc * 5, ty = oy + dr * 5, dur = .45, hit = new Set();
    const lava = skinId(u) === 'lava', dc1 = lava ? '#ff5a14' : '#c58bff', dc3 = lava ? '255,110,30' : '197,139,255', dc4 = lava ? '#ffd27a' : '#e3c4ff';
    const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: lava ? 0xd8300a : 0xc58bff }), mat2 = new THREE.MeshBasicMaterial({ color: lava ? 0xffc04a : 0xf2dcff });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .42, 8), mat), tip = new THREE.Mesh(new THREE.ConeGeometry(.06, .16, 10), mat2), fin = new THREE.Mesh(new THREE.ConeGeometry(.07, .1, 4), mat);
    tip.position.y = .29; fin.position.y = -.2; fin.rotation.x = Math.PI; g.add(body, tip, fin);
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dc, 0, -dr).normalize());
    g.userData.dispose = () => { [body, tip, fin].forEach(m => m.geometry.dispose()); mat.dispose(); mat2.dispose(); };
    B3.scene.add(g);
    sim.proj.push({ free: true, kind: 'dart', mesh: g, color: dc1, size: .06, gx: ox, gy: oy, tgx: tx, tgy: ty, x: ox, y: oy, h: .6, p: 0,
      upd(p, dt) {
        p.p += dt / dur; const k = Math.min(1, p.p); p.x = ox + (tx - ox) * k; p.y = oy + (ty - oy) * k;
        g.position.set(p.x - 2.5, p.h, 4 - p.y);
        if (RND() < .6) burstAt(p.x, p.y, .6, dc1, 1, { glow: true, spd: .3, up: .3 });
        if (lava) burstAt(p.x, p.y, .55, vrand(0, 1) < .5 ? '#ff8a1a' : '#5a1a08', 1, { spd: .5, up: .8, life: .45 });
        for (const v of enemiesOf(u)) if (!hit.has(v) && Math.hypot(v.gx - p.x, v.gy - p.y) < .5) {
          hit.add(v); damage(v, A * 6, u, 'big');
          v.stun = Math.max(v.stun || 0, 1.5); v.stunKind = 'para'; floatText(v, '¡Paralizado!', 'sup');
          vfx({ kind: 'flash', gx: v.gx, gy: v.gy, r: .8, color: dc3, dur: .3 }); burstAt(v.gx, v.gy, .5, dc4, 10, { glow: true, spd: 2 }); sfx.hit();
        }
        if (p.p >= 1) { p.done = true; dropMesh(p); }
      } });
  });
}
// ---------- Crowan ----------
const cardLvOf = u => u.cardLv ?? (u.team === 'p' ? (COLLECTION[u.type] || {}).level : G.aiCardLv) ?? 1;
function lvBoost(v, k, dur) {   // sube k niveles de carta durante dur s (vida y daño)
  if (!v.alive) return;
  if (v.lvB) { v.lvB.t = Math.max(v.lvB.t, dur); return; }
  const cl = cardLvOf(v), r = cardMult(cl + k) / cardMult(cl);
  v.lvB = { t: dur, r, k, atk0: v.atk, max0: v.maxHp, as0: null };
  v.atk = Math.round(v.atk * r); v.maxHp = Math.round(v.maxHp * r); v.hp = Math.round(v.hp * r);
  floatText(v, '+' + k + (k === 1 ? ' nivel' : ' niveles'), 'sup'); burstAt(v.gx, v.gy, .5, '#ffd34a', 12, { glow: true, spd: 1.2, up: 2 });
}
function lvRevert(v) {
  const B = v.lvB; if (!B) return; v.lvB = null;
  v.atk = B.atk0; if (B.as0 != null) v.as = B.as0;
  if (v.alive) v.hp = Math.max(1, Math.min(B.max0, Math.round(v.hp / B.r))); v.maxHp = B.max0;
}
function cromwanSuper(u, L) {
  const k = L >= 3 ? 10 : L >= 2 ? 7 : 5, dur = L >= 3 ? 4.5 : 3, hp0 = u.hp;
  sfx.boom(); shake = Math.max(shake, 5); vfx({ kind: 'flash', gx: u.gx, gy: u.gy, r: 1.2, color: '255,210,90', dur: .4 });
  if ((unitSkin(u) || {}).rayo) rayoDorado(u);
  if (u.lvB) lvRevert(u);
  lvBoost(u, k, dur); u.cwT = dur;
  if (L >= 3) { u.lvB.as0 = u.as; u.as = 1.5 * PACE; }   // a ★3 su básico recarga cada 1,5 s mientras dura
  if (L >= 2) {
    u.shield += Math.round(hp0 * .1);
    for (const v of units) if (v !== u && v.alive && v.team === u.team && !v.summon && cheb(u, v) <= 1) { lvBoost(v, 1, 3); v.shield += Math.round(hp0 * .05); }
  }
}
// skin Crowan del Trueno: le cae un rayo (fx_rayo_dorado.glb, hecho en Blender) en el súper; solo se ve, no toca la partida
function rayoDorado(u) {
  const bolt = (dur, sc, rot, op) => fx3('fx_rayo_dorado', { add: false, dur, tick(p, m, k) {
    const drop = Math.min(1, p.t / .09), h = 5.5;
    m.position.copy(W3(u.gx, u.gy, h * (1 - drop))); m.rotation.y = rot + (Math.floor(p.t / .07) % 2) * 2.1;   // parpadea cambiando de forma
    m.scale.set(sc, h, sc); m.material.opacity = op * (k < .5 ? 1 : (1 - k) * 2) * (Math.floor(p.t / .05) % 3 === 2 ? .55 : 1);
  } });
  bolt(.6, 2.1, 0, 1); bolt(.45, 1.3, 1.6, .85);
  fxDecal('fx_rayo_suelo', u.gx, u.gy, 1.25, 1.1, { hold: .4 });
  burstAt(u.gx, u.gy, .15, '#ffe27a', 26, { glow: true, spd: 3, up: 2.4 });
  vfx({ kind: 'star', gx: u.gx, gy: u.gy, h: .3, color: '255,220,70', r: 1.3, dur: .4 }); shake = Math.max(shake, 8);
}
// ---------- Barwinn ----------
const frontTiles = (u, t) => {   // la de enfrente y sus dos lados (como la ráfaga de Rogue)
  const dr0 = t.r - u.r, dy = dr0 ? Math.sign(dr0) : 0, dx = dy ? 0 : Math.sign(t.c - u.c);
  return { dx, dy, tiles: [0, -1, 1].map(k => ({ c: u.c + dx + (dy ? k : 0), r: u.r + dy + (dx ? k : 0) })) };
};
function whipLash(u, t) {
  const { tiles } = frontTiles(u, t);
  u.faceT = t; u.lunge = .3; u.lungeAmp = .1; sfx.slash();
  schedule(.2, () => {
    if (!u.alive) return;
    if ((unitSkin(u) || {}).mazo) {   // skin Hercúleo: mazazo (onda dorada y polvo en las 3 casillas)
      for (const q of tiles) { vfx({ kind: 'star', gx: q.c + .5, gy: q.r + .5, h: .12, color: '255,200,60', r: .75, dur: .3 }); burstAt(q.c + .5, q.r + .5, .12, '#e8c48a', 7, { spd: 1.6, up: 1.1 }); }
      sfx.boom(); shake = Math.max(shake, 3);
    } else {
      vfx({ kind: 'slash', u, tgt: { gx: tiles[1].c + .5, gy: tiles[1].r + .5 }, color: '255,90,70', dur: .18 });
      vfx({ kind: 'slash', u, tgt: { gx: tiles[2].c + .5, gy: tiles[2].r + .5 }, color: '255,210,120', dur: .18, flip: 1 });
    }
    let n = 0;
    for (const v of enemiesOf(u)) { const p = cellOf(v); if (tiles.some(q => q.c === p.c && q.r === p.r)) { n++; damage(v, u.atk, u); burstAt(v.gx, v.gy, .55, '#ff5a46', 8, { glow: true, spd: 1.8 }); } }
    if (n) { sfx.hit(); charge(u, n); }   // cada impacto carga el súper
  });
}
function tigerHoop(u, t, L, P) {
  if (!t || !t.alive) return;
  const dur = L >= 2 ? 1.6 : 1.2, total = (L >= 2 ? 160 : 120) * P, inB = (c, r) => c >= 0 && c < COLS && r >= 0 && r < ROWS;
  const tc = cellOf(t), dc = Math.sign(tc.c - u.c), dr = dc && tc.r !== u.r ? 0 : Math.sign(tc.r - u.r) || (dc ? 0 : fwd(u)), bc = u.c - dc, br = u.r - dr;
  let spot, from;
  if (inB(bc, br) && !occ.has(key(bc, br)) && !sim.blocks.has(key(bc, br))) {   // retrocede y el tigre sale donde estaba
    spot = { c: u.c, r: u.r }; from = { gx: bc + .5, gy: br + .5 };
    setOcc(u, bc, br); u.move = { fc: u.c, fr: u.r, c: bc, r: br, t: 0, dur: .22 }; u.lock = null;
  } else {   // no puede retroceder: detrás del rival (o en otra casilla libre a su lado)
    const cand = [[dc, dr], [dr, dc], [-dr, -dc]].map(([a, b]) => ({ c: tc.c + a, r: tc.r + b })).filter(q => inB(q.c, q.r) && !occ.has(key(q.c, q.r)) && !sim.blocks.has(key(q.c, q.r)));
    spot = cand[0] || null; from = spot && { gx: spot.c + .5 + (spot.c - tc.c) * .8, gy: spot.r + .5 + (spot.r - tc.r) * .8 };
  }
  u.tigerT = dur + .25; u.cd = Math.max(u.cd, .3);
  if (u.move) schedule(.24, () => { if (u.alive && u.tigerT > 0) u.hold = u.tigerT; }); else u.hold = dur + .25;   // primero termina el paso atrás
  const bk = spot && key(spot.c, spot.r); if (bk) sim.blocks.set(bk, u.team);
  const sx = spot ? spot.c + .5 : t.gx, sy = spot ? spot.r + .5 : t.gy, f0 = from || { gx: sx, gy: sy };
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.32, .035, 8, 32), new THREE.MeshBasicMaterial({ color: 0xe8b84a, transparent: true }));
  ring.position.set(sx - 2.5, .5, 4 - sy); ring.rotation.y = Math.atan2(t.gx - f0.gx, -(t.gy - f0.gy)); B3.scene.add(ring);
  ring.userData.dispose = () => { ring.geometry.dispose(); ring.material.dispose(); };
  const tiger = createProp((unitSkin(u) || {}).leon || 'barwinn_tigre', .62, false); B3.scene.add(tiger);
  const ticks = Math.max(1, Math.round(dur / .2)); let ti = 0, tk = 0, gone = false, stunned = false;
  sim.proj.push({ free: true, quiet: true, kind: 'tigre', mesh: tiger, hoop: ring, color: '#ff9a3c', size: .1, gx: f0.gx, gy: f0.gy, x: sx, y: sy, h: 0, p: 0,
    upd(p, dt) {
      p.p += dt; const T = p.p, jump = .35;
      const yaw = Math.atan2(t.gx - sx, -(t.gy - sy)); tiger.rotation.y = yaw;
      if (T < jump) {   // salto a través del aro
        const k = T / jump; tiger.position.set(f0.gx + (sx - f0.gx) * k - 2.5, Math.sin(Math.PI * k) * .45, 4 - (f0.gy + (sy - f0.gy) * k)); tiger.scale.setScalar(.6 + .4 * k);
      } else {
        if (!stunned) { stunned = true; if (t.alive) { t.stun = Math.max(t.stun || 0, dur); t.stunKind = 'para'; t.move = null; floatText(t, '¡Paralizado!', 'sup'); if (!t.summon && enemiesOf(u).filter(e => !e.summon).length === 1) dia(u, 'barwinn'); } sfx.boom(); shake = Math.max(shake, 4); burstAt(sx, sy, .4, '#ffb347', 14, { spd: 2, up: 1.6, glow: true }); }
        const lt = T - jump, bite = Math.abs(Math.sin(lt * 9));
        tiger.position.set(sx + (t.gx - sx) * .18 * bite - 2.5, 0, 4 - (sy + (t.gy - sy) * .18 * bite)); tiger.scale.setScalar(1 + bite * .06);
        tk += dt; while (tk >= .2 && ti < ticks && !gone) { tk -= .2; ti++; if (t.alive) { damage(t, total / ticks, u); burstAt(t.gx, t.gy, .5, '#ff7a3c', 5, { spd: 1.5, glow: true }); } }
        ring.material.opacity = Math.max(0, 1 - lt * 2.5); ring.visible = ring.material.opacity > 0;
        if (!gone && (!t.alive || lt >= dur || !u.alive)) gone = true;
      }
      if (gone) {   // se va: encoge y desaparece
        p.out = (p.out || 0) + dt; tiger.scale.setScalar(Math.max(.01, 1 - p.out * 4));
        if (p.out >= .25) { p.done = true; dropMesh(p); if (bk && sim.blocks.get(bk) === u.team) sim.blocks.delete(bk); u.hold = Math.min(u.hold, 0); u.tigerT = 0; }
      }
    } });
}
// ---------- Paira ----------
function batSwing(u, t) {
  const cm = (unitSkin(u) || {}).comic, side = u.batSide = -(u.batSide || -1);   // alterna una esquina y la otra
  const fc = Math.sign(t.c - u.c), fr = Math.sign(t.r - u.r) || (fc ? 0 : fwd(u));
  const front = { c: u.c + fc, r: u.r + fr };
  // las dos casillas junto a la de enfrente que también tocan a Paira; ordenadas izquierda / derecha
  const cand = [];
  for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) { const c = u.c + dc, r = u.r + dr; if ((dc || dr) && !(c === front.c && r === front.r) && Math.max(Math.abs(c - front.c), Math.abs(r - front.r)) === 1) cand.push({ c, r, x: fc * dr - fr * dc }); }
  cand.sort((a, b) => b.x - a.x);
  const corner = side > 0 ? cand[0] : cand[cand.length - 1], tiles = [front, corner].filter(Boolean);
  u.faceT = t; u.rig.play(side > 0 ? 'attack' : 'attack2'); u.lunge = .3; u.lungeAmp = .12; sfx.slash();
  schedule(.14, () => {
    if (!u.alive) return;
    if (corner) vfx({ kind: 'slash', u, tgt: { gx: (front.c + corner.c) / 2 + .5, gy: (front.r + corner.r) / 2 + .5 }, color: '255,120,90', dur: cm ? .3 : .2, hero: cm, flip: side > 0 ? 0 : 1 });
    let hit = false;
    for (const v of enemiesOf(u)) if (tiles.some(q => q.c === v.c && q.r === v.r)) { hit = true; damage(v, u.atk * (u.level >= 3 ? .67 : 1), u); burstAt(v.gx, v.gy, .55, cm ? '#a45aff' : '#ff7a5a', 9, { glow: true, spd: 1.8 }); heroHit(u, v, side > 0 ? 0 : 1); }
    if (hit) sfx.hit();
    if (u.level < 3) { u.batAs = Math.max(PAIRA_MIN * PACE, u.batAs * .9); u.as = u.batAs; }   // tarda más en llegar al máximo
  });
}
function paireSlide(u) {   // deslizada de rodillas hasta el rival más lejano
  if (!u.alive) return;
  const far = enemiesOf(u).filter(v => !v.summon).sort((a, b) => Math.hypot(b.gx - u.gx, b.gy - u.gy) - Math.hypot(a.gx - u.gx, a.gy - u.gy))[0];
  if (!far) return;
  // casilla libre más cercana a ese rival, en su lado de llegada
  let dest = null, bd = 1e9;
  for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) {
    const c = far.c + dc, r = far.r + dr; if ((!dc && !dr) || c < 0 || c >= COLS || r < 0 || r >= ROWS) continue;
    const o = occ.get(key(c, r)); if (o && o !== u) continue;
    const d = Math.hypot(c - u.c, r - u.r); if (d < bd) { bd = d; dest = { c, r }; }
  }
  if (!dest || (dest.c === u.c && dest.r === u.r)) return;
  const ox = u.gx, oy = u.gy, tx = dest.c + .5, ty = dest.r + .5, len = Math.hypot(tx - ox, ty - oy), dur = .25 + len * .1;
  floatText(u, '¡Deslizada!', 'sup'); u.rig.play('slide'); sfx.slash();
  setOcc(u, dest.c, dest.r); u.move = { fc: u.c, fr: u.r, c: dest.c, r: dest.r, t: 0, dur }; u.faceT = far; u.slid = true; dia(u, 'paira', Math.round(len));
  sim.trails.push({ u, t0: sim.t, dur: dur + .35 });
  const L = u.level, done = new Set();
  for (const v of enemiesOf(u)) {
    const k = ((v.gx - ox) * (tx - ox) + (v.gy - oy) * (ty - oy)) / (len * len); if (k < 0 || k > 1.05) continue;
    const px = ox + (tx - ox) * k, py = oy + (ty - oy) * k; if (Math.hypot(v.gx - px, v.gy - py) > .62) continue;
    if (done.has(v)) continue; done.add(v);
    schedule(dur * Math.min(1, k), () => {
      if (!v.alive) return;
      v.air = .7; v.stun = Math.max(v.stun || 0, L >= 2 ? 1 : .7); v.stunKind = L >= 2 ? 'daze' : 'air';
      if (L >= 2) floatText(v, '¡Aturdido!', 'sup');
      burstAt(v.gx, v.gy, .2, '#ffffff', 10, { spd: 2.4, up: 2.6 }); burstAt(v.gx, v.gy, .2, '#ff7a5a', 8, { spd: 2, up: 2.2, glow: true }); heroHit(u, v, 2, 1.5); sfx.hit(); shake = Math.max(shake, 4);
    });
  }
}
function attack(u, t) {
  if (u.def.abil === 'super' && !u.def.charge) u.energy = Math.min(100, u.energy + 22);
  feironBasic(u, t);
  u.rig.play((u.type === 'umbra' && u.range > 1) || u.type === 'sombraT' ? 'cast' : 'attack');   // Umbra francotirador y sus clones: lanzan la bola
  if (u.type === 'barny') return barnyWave(u);
  if (u.type === 'duno') return dunoZip(u, t);
  if (u.type === 'kogi') return kogiRays(u, t);
  if (u.type === 'feiron') return feironInk(u, t);
  if (u.type === 'batisko') return batiskoTorpedo(u, t);
  if (u.type === 'sise') return siseBasic(u, t);
  if (u.type === 'maxer') return maxerDisc(u, t);
  if (u.type === 'dollix') return dollixPunch(u, t);
  if (u.type === 'willson') return willsonPlate(u, t);
  if (u.type === 'eiv') return eivBasic(u, t);
  if (u.type === 'caros') return carosSweep(u, t);
  if (u.type === 'yuki') return yukiStars(u, t);
  if (u.type === 'cryo') return cryoBurst(u, t);
  if (u.type === 'glacius') return glaciusShell(u, t);
  if (u.type === 'gabriel') return gabrielHug(u, t);
  if (u.type === 'joki') return jokiBall(u, t);
  if (u.type === 'treason') return treasonFan(u, t);
  if (u.type === 'syle') return syleMove(u, t);
  if (u.type === 'carl') return carlDice(u, t);
  if (u.type === 'egis') return egisPunch(u, t);
  if (u.type === 'serafo') return serafoNote(u, t);
  if (u.type === 'nimbo') return nimboPuff(u, t);
  if (u.type === 'baltor') return baltorSkull(u, t);
  if (u.type === 'lanzabolas') return nvBola(u, t);
  if (u.type === 'ballesta' || u.type === 'ninjaK' || u.type === 'aalfil') return nvDardo(u, t);
  if (u.type === 'cristal') return nvPulso(u);
  if (u.type === 'magoJ') return schedule(.17, () => { if (!u.alive || !t.alive) return; ogulLaser(u, t, t.gx, t.gy); sfx.shoot(); damage(t, u.atk, u); });   // Ogul en Los Sin Descanso: su láser
  if (u.type === 'cerbi') return cerbiBite(u, t);
  if (u.type === 'nelu') return neluLotus(u, t);
  if (u.type === 'dirk') return dirkVolley(u, t);
  if (u.type === 'glop') return glopAttack(u, t);
  if (u.type === 'artur') return arturAxe(u, t);
  if (u.type === 'mauna') return maunaRock(u, t);
  if (u.type === 'barwinn') return whipLash(u, t);
  if (u.type === 'ogul') return laser(u, t);
  if (u.type === 'jaspe') return quake(u, false);
  if (u.type === 'ayew') return volley(u, t);
  if (u.type === 'paira') return batSwing(u, t);
  if (u.type === 'orion') return orionRocks(u, t);
  if (u.type === 'jess') return pellets(u, t);
  if (u.type === 'sevora') return vineBite(u, t);
  if (u.type === 'osko') return bone(u, t);
  if (u.type === 'fix') return fixBasic(u, t, fixKind(u.level), u.atk);
  if (u.type === 'umbra') return umbraAtk(u, t);
  if (u.range <= 1 || u.def.melee) {
    u.lunge = .42; u.lungeAmp = 0;
    if (u.type === 'gloop') { u.punchN = (u.punchN || 0) + 1; u.charged = u.level >= 2 && u.punchN % 5 === 0; u.rig.side = u.punchN % 2; u.rig.charged = u.charged; u.rig.play(u.rig.side ? 'attack2' : 'attack'); if (u.charged) { floatText(u, '¡Puño cargado!', 'sup'); burstAt(u.gx, u.gy, .6, skinId(u) === 'dulce' ? '#ff6fc0' : '#b6ff2e', 10, { spd: 1.4, up: 1.6, glow: true }); } }
    if (u.type === 'peipo') { const h = heroOf(u); if (h) u.cutN = (u.cutN || 0) + 1; sfx.slash(); schedule(.08, () => u.alive && vfx({ kind: 'slash', u, tgt: t, color: '255,235,225', dur: h ? .2 : .14, hero: h })); schedule(.16, () => { if (!u.alive) return; vfx({ kind: 'slash', u, tgt: t, color: '255,120,100', dur: h ? .22 : .14, hero: h, flip: 1 }); if (h) heroHit(u, t, u.cutN % 3 ? null : u.cutN % 2); }); }   // en la skin, la palabra solo sale cada 3 golpes (pega muy rápido)
    if (u.type === 'cromwan') { sfx.slash(); schedule(.2, () => { if (!u.alive) return; vfx({ kind: 'slash', u, tgt: t, color: '255,200,80', dur: .2 });
      if ((unitSkin(u) || {}).rayo) { vfx({ kind: 'slash', u, tgt: t, color: '255,240,150', dur: .26, flip: 1 }); burstAt(t.gx, t.gy, .5, '#ffd23c', 14, { glow: true, spd: 2.2, up: 1.2 }); vfx({ kind: 'star', gx: t.gx, gy: t.gy, h: .5, color: '255,205,50', r: .7, dur: .28 }); } }); }
    if (u.type === 'bushi') { const h = heroOf(u); sfx.slash(); if (h) u.cutN = (u.cutN || 0) + 1; schedule(.15, () => { if (!u.alive) return; vfx({ kind: 'slash', u, tgt: t, color: '93,255,176', dur: h ? .32 : .24, hero: h, flip: h && u.cutN % 2 ? 1 : 0 }); if (h) heroHit(u, t, u.cutN % 2); }); }
    if (u.type === 'bolab' && u.level >= 2) { if (u.rig.tongueTo) schedule(.06, () => u.alive && u.rig.tongueTo(() => t.rig.root.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, .25, 0)))); else schedule(.1, () => u.alive && sim.beams.push({ ax: u.gx, ay: u.gy, bx: t.gx, by: t.gy, h: .42, color: '255,110,150', w: .16, t: 0, dur: .2 })); }
    schedule(.19, () => { if (u.alive) { damage(t, basicDmg(u), u); charge(u); dia(u, 'denton'); sfx.hit(); burstAt(t.gx, t.gy, .5, skinId(u) === 'lava' && u.type === 'rogue' ? '#ff4628' : skinId(u) === 'dulce' && u.type === 'gloop' ? '#ff6fc0' : esChoco(u) ? '#8a4a22' : heroOf(u) ? '#ff5a94' : HIT_COLOR[u.type] || '#ffffff', 6, { glow: !esChoco(u), spd: 1.2 }); if (esChoco(u)) chocoSplash(t.gx, t.gy, .5, 3, .7);
      if (u.type === 'gloop' && skinId(u) === 'dulce') alyChuches(t.gx, t.gy, .55, u.charged ? 9 : 5, u.charged ? 1.5 : 1, true); } });
  } else schedule(.17, () => {
    if (!u.alive) return;
    if (u.type === 'sombraT') { return schedule(.15, () => { if (!u.alive) return; sfx.shoot(); umbraBolt(u, t, .18, () => { if (t.alive) damage(t, u.atk, u); burstAt(t.gx, t.gy, .5, '#6a5cff', 6, { glow: true, spd: 1.2 }); }); }); }   // sale con el empujón de la animación de lanzar
    if (u.type === 'istian') return istBall(u, t, u.atk, false);   // el Intian gris lanza su balón a 2 casillas
    let P = PROJ[u.type] || { color: u.def.proj, size: .09, arc: .3 }; if ((unitSkin(u) || {}).musica) P = { ...P, color: '#c04aff', du: u };
    if (P.kind === 'ball') { sfx.boom(); burstAt(u.gx, u.gy, .6, '#c8c8d8', 6, { spd: .8, up: .8, g: 0, life: .5 }); } else sfx.shoot();
    shoot(u, t, { ...P, onHit: () => { if (t.alive) charge(u); damage(t, u.atk, u); if (P.kind) burstAt(t.gx, t.gy, .5, P.color, 6, { glow: true, spd: 1.2 }); if (P.back && u.alive) shoot(t, u, { ...P, onHit() { } }); } });
    if (u.type === 'tanko' && esCueva(u)) {   // Mory cavernícola: bala de roca que deja polvo y se rompe en lascas
      const pr = sim.proj[sim.proj.length - 1], mesh = createProp('cav_roca', .34); B3.scene.add(mesh); pr.mesh = mesh; pr.azar = true; pr.color = '#9d8fa4';
      pr.mtick = (p, dt) => { mesh.position.set(p.x - 2.5, p.h, 4 - p.y); mesh.rotation.x -= dt * 9; mesh.rotation.z += dt * 4; if (vrand(0, 1) < .4) burstAt(p.x, p.y, p.h, '#c4b4a4', 1, { spd: .15, up: .1, g: .5, life: .35, size: .06 }); };
      const hit = pr.onHit; pr.onHit = p => { hit(p); lascas(p.tgx, p.tgy, .5); };
    }
    if (skinId(u) === 'justiciera') {   // Pomona Justiciera: lanza su manzana de caramelo y salpica
      const pr = sim.proj[sim.proj.length - 1], mesh = createProp('sk_pomona_manzana', .3); B3.scene.add(mesh); pr.mesh = mesh; pr.azar = true; pr.color = '#b86a24';
      pr.mtick = (p, dt) => { mesh.position.set(p.x - 2.5, p.h, 4 - p.y); mesh.rotation.x -= dt * 7; mesh.rotation.z += dt * 3; if (vrand(0, 1) < .5) burstAt(p.x, p.y, p.h - .08, '#b87424', 1, { spd: .15, up: 0, g: 2, life: .4, size: .06 }); };
      const hit = pr.onHit; pr.onHit = p => { hit(p); burstAt(p.tgx, p.tgy, .5, '#e02a3c', 9, { spd: 1.8, up: 1.6, size: .08 }); burstAt(p.tgx, p.tgy, .4, '#c8822c', 7, { spd: 1.2, up: .8, size: .09 }); };
    }
  });
}
/* ---------- historia de las Nieves: armas de la fortaleza y kunáis ---------- */
function nvBola(u, t) {   // lanzabolas: bola en parábola; salpica la mitad a las casillas de alrededor
  schedule(.12, () => {
    if (!u.alive || !t.alive) return; sfx.boom(); const mesh = createProp('nv_bola', .3); B3.scene.add(mesh); burstAt(u.gx, u.gy, .8, '#ffffff', 12, { spd: 1.4, up: .8 });
    shoot(u, t, { size: .1, color: '#ffffff', arc: 1.5, speed: 5, mesh, mtick(p, dt) { mesh.position.copy(W3(p.x, p.y, p.h)); mesh.rotation.x += dt * 6; if (vrand(0, 1) < .4) burstAt(p.x, p.y, p.h, '#eaf6ff', 1, { spd: .15, up: 0, g: 2, life: .35, size: .06 }); },
      onHit(p) { const c = clamp(Math.floor(p.tgx), 0, COLS - 1), r = clamp(Math.floor(p.tgy), 0, ROWS - 1); sfx.hit(); burstAt(p.tgx, p.tgy, .4, '#ffffff', 18, { spd: 2.2, up: 1.8, size: .09 }); vfx({ kind: 'flash', gx: p.tgx, gy: p.tgy, r: 1.2, color: '220,240,255', dur: .35 });
        for (const v of enemiesOf(u)) { const q = cellOf(v), d = Math.max(Math.abs(q.c - c), Math.abs(q.r - r)); if (v.alive && d <= 1) damage(v, u.atk * (d ? .5 : 1), u); } } });
  });
}
function nvDardo(u, t) {   // ballesta (carámbano) y ninja (kunái): tiro recto
  const b = u.type === 'ballesta';
  schedule(b ? .1 : .2, () => {
    if (!u.alive || !t.alive) return; sfx.shoot(); const mesh = u.type === 'aalfil' ? new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 12), new THREE.MeshBasicMaterial({ color: 0x6ab8ff })) : createProp(b ? 'nv_caramb' : 'nv_kunai', b ? .75 : .4); B3.scene.add(mesh); const A = W3(u.gx, u.gy, .6);
    shoot(u, t, { size: .08, color: b ? '#9af0ff' : u.type === 'aalfil' ? '#4a8aff' : '#dfe8f6', arc: b ? .05 : .12, speed: b ? 9 : 7, mesh, mtick(p) { const P = W3(p.x, p.y, p.h * .75); mesh.lookAt(P.clone().multiplyScalar(2).sub(A)); mesh.position.copy(P); A.copy(P); if ((b || u.type === 'aalfil') && Math.random() < .5) burstAt(p.x, p.y, p.h * .75, b ? '#c8f6ff' : '#6a5aff', 1, { spd: .15, up: 0, life: .3, size: .05, g: 0, glow: true }); },
      onHit(p) { damage(t, u.atk, u); sfx.hit(); if (b) iceShards(p.tgx, p.tgy, .5, 8, .08); else burstAt(p.tgx, p.tgy, .5, '#ffffff', 6, { glow: true, spd: 1.2 }); } });
  });
}
function nvPulso(u) {   // cristal helador: onda a su alrededor; hiere poco y deja a todos a cámara lenta 1,5 s
  schedule(.2, () => {
    if (!u.alive) return; sfx.place && sfx.place(); fxDecal('fx_suelo_hielo', u.gx, u.gy, 2.6, .8, { hold: .3 }); burstAt(u.gx, u.gy, .8, '#9af0ff', 22, { glow: true, spd: 3, up: .6 });
    for (const v of enemiesOf(u)) if (v.alive && inRange(u, v)) { damage(v, u.atk, u); v.slow = Math.max(v.slow || 0, 1.5); iceShards(v.gx, v.gy, .2, 4, .06); }
  });
}
function nvTotem(u) {   // tótem reparador: cada 3 s repara el arma más dañada
  if (u.cd > 0) return; const w = units.filter(v => v.alive && v.team === u.team && v !== u && v.hp < v.maxHp).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if (!w) return;
  u.cd = u.as; u.rig.play('attack'); w.hp = Math.min(w.maxHp, w.hp + u.def.heal); floatText(w, '+' + u.def.heal, 'heal'); burstAt(w.gx, w.gy, .7, '#7dffb0', 14, { glow: true, spd: 1, up: 1.6 }); burstAt(u.gx, u.gy, 1.1, '#7dffb0', 8, { glow: true, spd: .8, up: 1 });
}
function aoe(source, c, r, rad, dmg) {
  for (const v of units) if (v.alive && v.team !== source.team && Math.max(Math.abs(v.c - c), Math.abs(v.r - r)) <= rad) damage(v, dmg, source, 'big');
}
// cp = súper copiado por Sevora: { type, level, atk, pow }
const INSTANT_SUPER = new Set(['batisko', 'gloop', 'feiron', 'nelu', 'pomona', 'cromwan', 'osko', 'sevora', 'kairo', 'mauna', 'carl', 'nimbo', 'willson', 'syle', 'eiv', 'baltor', 'glacius']);
// súpers que salen alrededor o en línea: no esperan al ataque, pero sí a que vayan a dar a alguien
const superVe = (u, f) => { const s = cellOf(u); return enemiesOf(u).some(v => { if (v.ingr || v.diveT > 0 || v.moltT > 0) return false; const q = cellOf(v); return f(q.c - s.c, q.r - s.r); }); };
const SUPER_SI = {
  cerbi: u => enemiesOf(u).some(v => !v.summon && !v.ingr && manh(u, v) <= 4),
  yuki: u => superVe(u, (c, r) => Math.max(Math.abs(c), Math.abs(r)) <= (u.level >= 3 ? 3 : 2)),
  treason: u => superVe(u, (c, r) => !c || !r || Math.abs(c) === Math.abs(r)),
  gabriel: u => superVe(u, (c, r) => !c || !r),
  joki: u => superVe(u, (c, r) => r && (u.level >= 3 || Math.abs(c) <= 1)),
};
const superYa = u => INSTANT_SUPER.has(u.type) ? enemiesOf(u).length > 0 : !!SUPER_SI[u.type] && SUPER_SI[u.type](u);
function doSuper(u, t, cp = null) {
  if (u.team === myTm()) missionEvent('super', 1); const __s = window.__supN || (window.__supN = {}); __s[cp ? cp.type : u.type] = (__s[cp ? cp.type : u.type] || 0) + 1;   // contador para el torneo
  const T = cp ? cp.type : u.type, L = cp ? cp.level : u.level, P = cp ? cp.pow : 1, A = (cp ? cp.atk : u.atk) * P, D = CHARS[T];
  floatText(u, (cp ? '¡Copia: ' : '¡') + D.abilName + '!', 'sup'); sfx.super(); shake = Math.max(shake, 4); u.rig.play('super');
  if (T !== 'pomona') vfx({ kind: 'pillar', u, color: hexRgb((unitSkin(u) || {}).fxc || D.color), dur: .7 });
  if (T === 'sevora') {   // Mordida radiante: brilla hasta el siguiente mordisco
    u.glow = true; u.rig.tint && u.rig.tint(.75, 1.55, .6); u.cd = Math.min(u.cd, .6);
    burstAt(u.gx, u.gy, .5, '#b6ff2e', 22, { spd: 2, up: 2, glow: true }); return;
  }
  if (T === 'feiron') return feironPot(u, L, A);
  if (T === 'batisko') return batiskoFlood(u, L, A);
  if (T === 'sise') return siseSuper(u, t, L, A);
  if (T === 'maxer') return maxerSuper(u, L, A);
  if (T === 'dollix') return dollixSuper(u, t, L);
  if (T === 'willson') return willsonCoffee(u, L);
  if (T === 'eiv') return eivSuper(u, t, L, A);
  if (T === 'caros') return carosSuper(u, t, L);
  if (T === 'yuki') return yukiBlizzard(u, L, A);
  if (T === 'cryo') return cryoStorm(u, t, L, A);
  if (T === 'glacius') return glaciusDecree(u, L, A);
  if (T === 'gabriel') return gabrielArrow(u, t, L, A);
  if (T === 'joki') return jokiMinis(u, L, A);
  if (T === 'treason') return treasonGold(u, L, A);
  if (T === 'syle') return syleMate(u, L, A);
  if (T === 'carl') return carlRoll(u, L, A);
  if (T === 'egis') return egisWall(u, t, L, A);
  if (T === 'baltor') return baltorGate(u, L, A);
  if (T === 'cerbi') return cerbiSuper(u, t, L, A);
  if (T === 'nimbo') return nimboFlop(u, t, L, A);
  if (T === 'nelu') return neluGarden(u, L, A);
  if (T === 'bolab') return placaje(u, { A });
  if (T === 'barwinn') return tigerHoop(u, t, L, P);
  if (T === 'cromwan') return cromwanSuper(u, L);
  if (T === 'fix') return fixSuper(u, t, fixKind(L), A);
  if (T === 'istian') return istianSuper(u, A, L);
  if (T === 'clomny') { for (let i = 0; i < 3; i++) schedule(.12 + i * .2, () => { if (u.alive && t.alive) hammerShot(u, t, 'o', A); }); return; }
  if (T === 'orion') return orionDart(u, t, { A, L, P });
  if (T === 'tanko') return iceCube(u, { L, A });
  if (T === 'denton') return windShark(u, { L, A });
  if (T === 'bushi') {
    const hero = heroOf(u); if (hero === 'bushi') vfx({ kind: 'giro', u, p: hero, dur: .9 }); else { vfx({ kind: 'spin', u, r: 1.5, color: '93,255,176', dur: .55 }); vfx({ kind: 'storm', u, color: '93,255,176', dur: .85 }); }
    schedule(.28, () => {
      if (!u.alive) return;
      if (hero === 'bushi') { for (const v of enemiesOf(u)) if (cheb(u, v) <= 1) heroHit(u, v); vfx({ kind: 'comic', u, tgt: { gx: u.gx, gy: u.gy - .6 }, n: 2, big: 1.45, dur: .75 }); }
      aoe(u, u.c, u.r, 1, A * 1.36); burstAt(u.gx, u.gy, .4, jade(u), 24, { spd: 3, up: .8, glow: true }); sfx.slash();
      if (L >= 2) for (const v of units) if (v.alive && v.team === u.team && cheb(u, v) <= 1 && v.hp < v.maxHp) {
        const h = Math.min(v.maxHp - v.hp, Math.round(v.maxHp * .15 * P)); v.hp += h; if (v !== u) dia(u, 'bushi', h); floatText(v, '+' + h, 'heal'); burstAt(v.gx, v.gy, .5, '#9dffb0', 10, { glow: true, spd: .8, up: 2.2, g: -2 });
      }
    });
  } else if (T === 'osko') {
    schedule(.3, () => {
      if (!u.alive) return;
      const free = [];
      for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) { const c = u.c + dc, r = u.r + dr; if ((dc || dr) && c >= 0 && c < COLS && r >= 0 && r < ROWS && !occ.has(key(c, r))) free.push({ c, r }); }
      free.sort((a, b) => Math.hypot(a.c - t.c, a.r - t.r) - Math.hypot(b.c - t.c, b.r - t.r));
      for (const s of free.slice(0, L >= 3 ? 2 : 1)) {
        const d = createUnit('reno', u.team, s.c, s.r, L, { tex: u.tex || null }); d.summon = true; d.hp = d.maxHp; d.atk = Math.round(d.atk * P); d.cd = .3; d.root = 0; setOcc(d, s.c, s.r); dia(u, 'osko');   // P: copiado por Sevora, más fuerte
        const fr = skinId(u) === 'fatuo'; vfx({ kind: 'portal', gx: d.gx, gy: d.gy, color: fr ? '255,110,30' : '93,255,184', dur: .8, s: .75 }); burstAt(d.gx, d.gy, .4, fr ? '#ff6a1a' : '#5dffb8', 20, { spd: 2.4, up: 2, glow: true });
      }
      sfx.boom();
    });
  } else if (T === 'gloop') {
    // Abducción, paso a paso: (1) se abre un portal 3D a sus pies y Aly se hunde en él; (2) a los 0,35 s sale por otro portal
    // junto al rival con menos vida; (3) marca un halo verde de 1 casilla de radio que a los 0,5 s hace daño.
    const v = enemiesOf(u).sort((a, b) => a.hp - b.hp || a.seq - b.seq)[0] || t; if (!v) return; dia(u, 'gloop');
    const inb = (c, r) => c >= 0 && c < COLS && r >= 0 && r < ROWS;
    const around = (c, r) => { const o = []; for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) if ((dc || dr) && inb(c + dc, r + dr)) o.push({ c: c + dc, r: r + dr }); return o; };
    const place = (w, c, r) => { w.move = null; setOcc(w, c, r); w.c = c; w.r = r; w.gx = c + .5; w.gy = r + .5; w.pop = .0001; };
    const vc = v.c, vr = v.r, WARP = .35;
    let dest = null;
    if (cheb(u, v) > 1) {   // si ya está pegada al rival, no se mueve
      const nb = around(vc, vr), dist = o => Math.max(Math.abs(o.c - u.c), Math.abs(o.r - u.r));
      dest = nb.filter(o => !occ.has(key(o.c, o.r))).sort((a, b) => dist(a) - dist(b))[0];
      if (!dest) {   // ninguna libre: aparece en una de las de alrededor y empuja a quien esté allí a un lado o hacia atrás
        for (const o of nb.filter(o => occ.get(key(o.c, o.r)) !== u).sort((a, b) => dist(a) - dist(b))) {
          const w = occ.get(key(o.c, o.r)); if (!w) continue;
          const away = around(o.c, o.r).filter(q => !occ.has(key(q.c, q.r)) && (q.c !== vc || q.r !== vr)).sort((a, b) => Math.max(Math.abs(b.c - vc), Math.abs(b.r - vr)) - Math.max(Math.abs(a.c - vc), Math.abs(a.r - vr)))[0];
          if (away) { place(w, away.c, away.r); floatText(w, '¡Empujado!', 'sup'); dest = o; break; }
        }
      }
    }
    const dul = u.type === 'gloop' && skinId(u) === 'dulce', PF = dul ? 'aly_portal_dulce' : 'aly_portal', RG = dul ? '255,111,192' : '182,255,46', HX = dul ? '#ff6fc0' : '#b6ff2e';
    alyPortal(u.gx, u.gy, dest ? .62 : .9, .95, PF);   // portal de salida (si no se mueve, es el de llegada)
    if (dest) {
      const ox = u.gx, oy = u.gy; u.move = null; setOcc(u, dest.c, dest.r); u.c = dest.c; u.r = dest.r;   // la casilla ya es suya
      u.warp = { t: 0, at: WARP, ox, oy }; u.root = Math.max(u.root || 0, WARP + .3); u.cd = Math.max(u.cd, WARP + .2);
      schedule(WARP - .08, () => { if (u.alive) alyPortal(dest.c + .5, dest.r + .5, .62, .95, PF); });
      vfx({ kind: 'link', gx: ox, gy: oy, bx: dest.c + .5, by: dest.r + .5, color: RG, dur: WARP });
    }
    const t0 = dest ? WARP : .1;
    schedule(t0, () => {
      if (!u.alive) return;
      u.faceT = v; u.lunge = .5; u.lungeAmp = .1;
      vfx({ kind: 'portal', gx: vc + .5, gy: vr + .5, color: RG, dur: .8, s: 1.7 });   // halo de luz verde: se va marcando
      burstAt(vc + .5, vr + .5, .5, HX, 18, { spd: 2.2, up: 1.5, glow: true });
    });
    const dmg = 60 * A / 75;
    schedule(t0 + .5, () => {
      if (!u.alive) return;
      let any = false;
      for (const w of enemiesOf(u)) if (Math.max(Math.abs(w.c - vc), Math.abs(w.r - vr)) <= 1) { damage(w, dmg, u, 'big'); any = true; burstAt(w.gx, w.gy, .5, HX, 12, { spd: 2.2, up: 1.8, glow: true }); }
      if (dul) { alyChuches(vc + .5, vr + .5, .3, 16, 2.1, true); }
      if (any) { vfx({ kind: 'star', gx: vc + .5, gy: vr + .5, h: .3, color: RG, r: 1.6, dur: .4 }); sfx.boom(); shake = Math.max(shake, 6); }
      if (L >= 3 && v.alive) fixBurn(u, v, 15, 0, 4);   // nivel 3: quema 4 s, 30 de daño por segundo (15 cada 0,5 s)
    });
  } else if (T === 'pomona') {
    // onda sanadora dorada que sale de ella; cada aliado dentro del radio recibe el escudo cuando la onda le llega
    schedule(.22, () => {
      if (!u.alive) return;
      const who = units.filter(v => v.alive && v.team === u.team && (v === u || L >= 3 || (L >= 2 && cheb(u, v) <= 1)));
      if (who.length > 5) dia(u, 'pomona');
      const ox = u.gx, oy = u.gy, SPD = 5.5, reach = Math.max(.75, ...who.map(v => Math.hypot(v.gx - ox, v.gy - oy) + .55));
      const west = skinId(u) === 'justiciera';
      vfx({ kind: 'healwave', gx: ox, gy: oy, r: reach, color: west ? '190,112,52' : '255,205,90', dur: reach / SPD + .45, west });
      if (west) for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; burstAt(ox + Math.cos(a) * .8, oy + Math.sin(a) * .8, .05, i % 2 ? '#8a5428' : '#d0934c', 2, { spd: 1.6, up: .7, g: 1, life: .9, size: .12 }); }   // polvareda del oeste
      u.root = 1; sfx.boom();
      for (const v of who) schedule(Math.hypot(v.gx - ox, v.gy - oy) / SPD, () => { if (!v.alive) return; v.inv = P; v.invW = west; burstAt(v.gx, v.gy, .5, west ? '#d8904a' : '#ffe9a8', 12, { spd: 1.2, up: 1.8, glow: true }); });
    });
  } else if (T === 'rogue') {
    const dr0 = t.r - u.r, dy = dr0 ? Math.sign(dr0) : 0, dx = dy ? 0 : Math.sign(t.c - u.c), tiles = [-1, 0, 1].map(k => ({ c: u.c + dx + (dy ? k : 0), r: u.r + dy + (dx ? k : 0) }));
    if (L >= 3) u.shield += Math.round(u.hp * .25 * P);
    u.lunge = .7; u.lungeAmp = .3;
    const stc = (unitSkin(u) || {}).star || '70,245,207', sth = '#' + stc.split(',').map(x => (+x).toString(16).padStart(2, '0')).join('');   // skin Rogue de lava: estrellitas rojas
    for (let i = 0; i < 6; i++) schedule(.14 + i * .07, () => { if (!u.alive) return; const q = tiles[i % 3]; vfx({ kind: 'star', gx: q.c + .5 + rand(-.2, .2), gy: q.r + .5 + rand(-.2, .2), h: rand(.35, .8), color: stc, r: .7, dur: .28 }); sfx.hit(); });
    schedule(.3, () => {
      if (!u.alive) return;
      if (enemiesOf(u).filter(v => tiles.some(q => q.c === v.c && q.r === v.r)).length >= 3) dia(u, 'rogue');
      for (const v of enemiesOf(u)) if (tiles.some(q => q.c === v.c && q.r === v.r)) { damage(v, A * 1.36, u, 'big'); burstAt(v.gx, v.gy, .5, sth, 14, { spd: 2.5, up: 1.6, glow: true }); }
      sfx.boom(); shake = Math.max(shake, 6);
    });
  } else if (T === 'jaspe') {
    quake(u, true, { A, L, P });
  } else if (T === 'peipo') {
    // postre estrella: bomba 3D en bombeo hasta la casilla del objetivo; explota en cruz y deja un charco pringoso
    const tc = t.c, tr = t.r, ox = u.gx, oy = u.gy, tx = tc + .5, ty = tr + .5, flight = .55 + Math.hypot(tx - ox, ty - oy) * .06;
    u.rig.hideProp && u.rig.hideProp(.3, flight + .9);
    schedule(.3, () => {
      if (!u.alive) return; sfx.shoot();
      const hero = heroOf(u) === 'peipo', mesh = createProp(hero ? 'sk_peipo_heroe_bomba' : 'peipo_bomba', .38); B3.scene.add(mesh);
      sim.proj.push({ free: true, kind: 'bomb', mesh, color: '#ffb347', size: .1, gx: ox, gy: oy, tgx: tx, tgy: ty, x: ox, y: oy, h: .7, p: 0,
        upd(p, dt) {
          p.p += dt / flight; const k = Math.min(1, p.p); p.x = ox + (tx - ox) * k; p.y = oy + (ty - oy) * k; p.h = .7 + Math.sin(Math.PI * k) * 1.4 - k * .55;
          mesh.position.set(p.x - 2.5, p.h, 4 - p.y); mesh.rotation.set(k * 9, k * 4, 0);
          if (p.p >= 1) {
            p.done = true; dropMesh(p);
            const tiles = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => ({ c: tc + a, r: tr + b })).filter(q => q.c >= 0 && q.c < COLS && q.r >= 0 && q.r < ROWS);
            if (enemiesOf(u).filter(v => tiles.some(q => q.c === v.c && q.r === v.r)).length >= 3) dia(u, 'peipo');
            for (const v of enemiesOf(u)) if (tiles.some(q => q.c === v.c && q.r === v.r)) damage(v, 70 * P, u, 'big');   // súper: 70 de daño
            if (hero) heroHit(u, { gx: tx, gy: ty }, 2, 1.6); vfx({ kind: 'flash', gx: tx, gy: ty, r: 1.8, color: hero ? '255,90,180' : '255,170,70', dur: .45 }); fxs.push({ gx: tx, gy: ty, r: 1.6, color: '#ffb347', t: 0, dur: .5 });
            burstAt(tx, ty, .3, hero ? '#ff2f9a' : '#ff9a3c', 26, { spd: 3.5, up: 2.4, glow: true }); burstAt(tx, ty, .3, '#7a3a14', 14, { spd: 2.6, up: 2, size: .09 }); burstAt(tx, ty, .3, '#ff6fa8', 10, { spd: 3, up: 2.6, size: .06 });
            sfx.boom(); shake = Math.max(shake, 7);
            sim.zones.push({ kind: 'goo', tiles, team: u.team, src: u, t: 0, dur: 1.5 * P, tick: .75, dmg: L >= 3 ? A * .75 : 0, seed: RND() * 1000 });
          }
        } });
    });
  } else if (T === 'rix') {
    // Rugido de Rexy: los rivales cercanos tardan 1 s más en recargar sus básicos durante 3 s
    const rad = L >= 3 ? 2 : 1; sfx.boom(); shake = Math.max(shake, 5);
    fxs.push({ gx: u.gx, gy: u.gy, r: rad + .5, color: '#c9a8ff', t: 0, dur: .6 }); fxs.push({ gx: u.gx, gy: u.gy, r: rad + .2, color: '#ffffff', t: 0, dur: .45 });
    rixFangs(u, rad + .5);
    for (const v of enemiesOf(u)) if (Math.max(Math.abs(v.c - u.c), Math.abs(v.r - u.r)) <= rad) { v.roared = 3 * P; v.cd += 1; floatText(v, '¡Lento!', 'sup'); burstAt(v.gx, v.gy, .5, '#c9a8ff', 8, { spd: 1, up: 1.5 }); }
  } else if (T === 'mauna') {
    const v = t && t.alive ? t : enemiesOf(u).sort((a, b) => Math.hypot(a.gx - u.gx, a.gy - u.gy) - Math.hypot(b.gx - u.gx, b.gy - u.gy))[0];
    if (v) schedule(.45, () => u.alive && meteorRain(u, v.c, v.r, A / 60));
  } else if (T === 'artur') {
    const v = t && t.alive ? t : enemiesOf(u).sort((a, b) => Math.hypot(a.gx - u.gx, a.gy - u.gy) - Math.hypot(b.gx - u.gx, b.gy - u.gy))[0];
    if (v) { const cx = clamp(Math.round(v.gx), 1, COLS - 1), cy = clamp(Math.round(v.gy), 1, ROWS - 1); schedule(.4, () => u.alive && swordWhirl(u, cx, cy, A * 40 / 50)); }
  } else if (T === 'kairo') {
    // Puño del templo: abre los ojos con un aura amarilla; bajo el rival más cercano (a cualquier distancia) sale el círculo sagrado
    if (u.rig.altFor) u.rig.altFor(1.25);
    kairoAura(u, 1.25);   // aura en 3D, detrás de él (se le ve dentro)
    const v = enemiesOf(u).sort((a, b) => Math.hypot(a.gx - u.gx, a.gy - u.gy) - Math.hypot(b.gx - u.gx, b.gy - u.gy))[0];
    // el área es un bloque de 2×2 casillas: su centro es la esquina entre casillas más cercana al rival
    if (v) { const cx = clamp(Math.round(v.gx), 1, COLS - 1), cy = clamp(Math.round(v.gy), 1, ROWS - 1); schedule(.25, () => templeFist(u, cx, cy, A * 150 / 58, L >= 2 ? 1.5 * P : 0)); }
  } else if (T === 'ogul') {
    schedule(.26, () => { if (!u.alive) return; shoot(u, t, { kind: 'orb', color: '#ff4a6a', size: .2, speed: 4.5, arc: .9, onHit: p => {
      for (const v of enemiesOf(u)) if (Math.hypot(v.gx - p.tgx, v.gy - p.tgy) <= 2.05) damage(v, 100 * P, u, 'big');   // súper: 100 de daño
      ogulBlast(p.tgx, p.tgy, L >= 3 ? 3 : 0); vfx({ kind: 'flash', gx: p.tgx, gy: p.tgy, r: 1.6, color: '255,150,70', dur: .35 });
      burstAt(p.tgx, p.tgy, .3, '#ff6a4a', 30, { spd: 4, up: 2.2, glow: true }); sfx.boom(); shake = Math.max(shake, 7);
      if (L >= 3) sim.zones.push({ gx: p.tgx, gy: p.tgy, rad: 2, t: 0, dur: 3, tick: 1, every: 1, team: u.team, dmg: 20, src: u, fire: 1 });   // fuego: 20 de daño cada segundo
      grenadePop(p.tgx, p.tgy);
    } }); const g = sim.proj[sim.proj.length - 1]; g.mesh = ogulGrenade(g); });
  }
}
// círculo sagrado que cubre 2×2 casillas, centrado en la esquina (cx, cy); a los 0,3 s sale el puño (modelo 3D) y golpea a los que sigan dentro
setTimeout(() => { try { createProp('kairo_puno', 1); createProp('joki_mini', 1); if (keysLive().includes('musica')) { createProp('kairo_altavoz', 1); for (const n of ['fx_vinilo_negra', 'fx_vinilo_roja', 'fx_vinilo_oro', 'fx_nota']) createFx(n); } } catch (e) { } }, 3000);   // precarga el puño (si no, el primer súper sale tarde o sin puño)
let _auraTex = null;
// UMBRA: sombras (clones grises) que salen al empezar cada ronda, una por cada ronda que lleva en la partida
function umbraShadows(u) {
  const front = u.team === 'p' ? [2, 3] : [4, 5], back = u.team === 'p' ? [0, 1] : [6, 7];
  const lm = LVL_MULT[u.level] || 1, kHp = u.maxHp / ((u.um ? 500 : 700) * lm), kAtk = u.atk / ((u.um ? 60 : 70) * lm);   // mejoran con el nivel de carta de Umbra, NO con sus estrellas
  for (let i = 0; i < u.uc - 1; i++) {
    const sniper = RND() < .5, rows = sniper ? back : front;
    let free = []; for (const r of rows) for (let c = 0; c < COLS; c++) if (!occ.has(key(c, r))) free.push({ c, r });
    if (!free.length) for (let r = 0; r < ROWS; r++) if (isZone(u.team, r)) for (let c = 0; c < COLS; c++) if (!occ.has(key(c, r))) free.push({ c, r });
    if (!free.length) break;
    const s = pick(free), sk = unitSkin(u) || {}, d = createUnit(sniper ? 'sombraT' : 'sombra', u.team, s.c, s.r, 1, sk.cristal ? { tex: u.tex } : {}); d.cris = !!sk.cristal; if (d.cris) cristalBrote(d.gx, d.gy, 6, .42, .5, .9);   // Umbra Caballero: sus sombras también llevan la armadura
    dia(u, 'umbra'); d.summon = true; d.usrc = u; d.lbl.st.style.display = 'none';   // sin estrellas encima
    d.maxHp = d.hp = Math.round(d.def.hp * kHp); d.atk = Math.round(d.def.atk * kAtk); d.cd = rand(.3, .8); setOcc(d, s.c, s.r);
    vfx({ kind: 'portal', gx: d.gx, gy: d.gy, color: '150,150,170', dur: .8, s: .7 }); burstAt(d.gx, d.gy, .4, '#8d8d9e', 16, { spd: 2, up: 1.8 });
  }
}
function umbraSpeed(u) {
  let n = 0; for (const v of units) if (v.usrc === u && v.alive) n++;
  const k = n < 1 ? 1 : u.level >= 2 ? n + 1 : 2;   // ★1: x2 con alguna sombra · ★2: x(sombras vivas + 1): 1→x2, 2→x3, 3→x4, 4→x5
  u.ms = u.def.ms * MOVE_PACE / k;
}
// UMBRA CABALLERO: cristales morados que brotan del suelo alrededor de un punto y esquirlas que saltan. Solo dibujo: nada de RND
const esCristal = u => !!u.cris || !!(unitSkin(u) || {}).cristal;
function cristalBrote(gx, gy, n, rad, size, dur) {
  const a0 = Math.random() * 6.283;
  for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283, x = gx + Math.cos(a) * rad, y = gy + Math.sin(a) * rad, s = size * vrand(.75, 1.15), l = vrand(.25, .5), d = i * .015;
    fx3('fx_cristal_morado', { solid: true, dur, tick(p, m) { const q = Math.max(0, p.t - d), up = Math.min(1, q / .1), out = Math.min(1, Math.max(0, (dur - p.t) / .2));
      m.position.copy(W3(x, y, s * (.45 * up * out - .3))); m.rotation.set(-Math.sin(a) * l, 0, -Math.cos(a) * l); m.scale.set(s * out, s * up * out + .001, s * out); m.material.opacity = out; } }); }
}
function cristalRoto(gx, gy, h, n, size) {
  vfx({ kind: 'star', gx, gy, h, color: '190,140,255', r: .6, dur: .26 });
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + vrand(-.3, .3), sp = vrand(.7, 1.5); fxDrop('fx_cristal_morado', W3(gx, gy, h), new THREE.Vector3(Math.cos(a) * sp, vrand(1.4, 2.8), Math.sin(a) * sp), vrand(.7, 1.1) * size, null, 0); }
}
function cristalLanza(size) {   // un cristal grande de punta y tres pequeños girando alrededor
  const g = new THREE.Group(), in_ = new THREE.Group(), ms = [0, 1, 2, 3].map(() => createFx('fx_cristal_morado', false, true)); g.add(in_);
  ms.forEach((m, i) => { m.rotation.x = Math.PI / 2; m.scale.setScalar(size * (i ? 1.1 : 3)); if (i) m.position.set(Math.cos(i * 2.094) * size * .95, Math.sin(i * 2.094) * size * .95, -size * .5); in_.add(m); });
  g.userData.tick = t => { in_.rotation.z = t * 9; }; g.userData.dispose = () => ms.forEach(m => m.material.dispose()); return g;
}
// BARNY: ondas de eco (básico) a las 8 casillas de alrededor: daño a los rivales y cura a los aliados (sale con el gesto de la animación, ~0,2 s)
// DUNO: lanza a Zip (la chispa de su mano izquierda). Cada 4 golpes al mismo rival: reacción en cadena roja que paraliza
// a ese rival y a todos los rivales encadenados por casillas vecinas (vertical/horizontal), todos a la vez.
function dunoZip(u, t) {
  u.rig.hideFeet && u.rig.hideFeet(.75);
  schedule(.2, () => {
    if (!u.alive || !t.alive) return; sfx.shoot();
    const ox = u.gx, oy = u.gy, dur = Math.max(.25, Math.hypot(t.gx - ox, t.gy - oy) / 7), cav = esCueva(u), mesh = createProp(cav ? 'sk_duno_bola' : 'duno_zip', cav ? .36 : .3); B3.scene.add(mesh); let est = 0;
    sim.proj.push({ free: true, kind: 'zip', mesh, color: '#ff3a2a', size: .06, gx: ox, gy: oy, tgx: t.gx, tgy: t.gy, x: ox, y: oy, h: .9, p: 0, quiet: true,
      upd(p, dt) {
        p.p += dt / dur; const k = Math.min(1, p.p);
        if (t.alive) { p.tgx = t.gx; p.tgy = t.gy; }
        p.x = ox + (p.tgx - ox) * k; p.y = oy + (p.tgy - oy) * k; p.h = .9 - .35 * k + Math.sin(Math.PI * k) * .35;
        mesh.position.set(p.x - 2.5, p.h, 4 - p.y);
        if (cav) { mesh.rotation.set(0, Math.sin(p.p * 9) * .35, Math.sin(p.p * 14) * .18); if ((est += dt) > .05) { est = 0; llama(p.x, p.y, p.h - .12, vrand(.14, .22), .26); } } else mesh.rotation.y += dt * 10;
        if (RND() < .7) burstAt(p.x, p.y, p.h, RND() < .5 ? (cav ? FUEGO[1] : '#ff3a2a') : cav ? FUEGO[0] : '#ffb0a0', 1, { spd: .3, up: .3, life: .3, size: .06, g: 0, glow: true });
        if (p.p < 1) return;
        p.done = true; dropMesh(p);
        if (!t.alive || Math.hypot(t.gx - p.tgx, t.gy - p.tgy) > .8) return;
        damage(t, u.atk, u); sfx.hit(); burstAt(t.gx, t.gy, .5, cav ? FUEGO[1] : '#ff4a3a', 8, { glow: true, spd: 1.4 });
        if (cav) for (let i = 0; i < 5; i++) { const a = i * 1.257 + vrand(0, .6); llama(t.gx, t.gy, .4, vrand(.16, .24), .42, { vx: Math.cos(a) * .8, vy: Math.sin(a) * .8, vh: 1.5 }); }
        const n = ((u.zipN || (u.zipN = {}))[t.id] || 0) + 1; u.zipN[t.id] = n % 5;
        if (n >= 5) dunoChain(u, t);
      } });
  });
}
// ALY: portal 3D de abducción (aly_portal.glb) tumbado en una casilla: se abre, gira y se cierra solo
function alyPortal(gx, gy, size = .62, life = .95, file = 'aly_portal') {
  const dul = file !== 'aly_portal', C1 = dul ? '#ff6fc0' : '#c6ff2e', C2 = dul ? '#fff0c0' : '#f2ffc0', mesh = createPortal(size, file); mesh.position.set(gx - 2.5, .02, 4 - gy); B3.scene.add(mesh);
  burstAt(gx, gy, .2, C1, 16, { spd: 1.6, up: 2.4, glow: true });
  sim.proj.push({ free: true, kind: 'alyPortal', mesh, color: C1, size: .05, x: gx, y: gy, h: .1, tt: 0, quiet: true,
    upd(p, dt) {
      p.tt += dt; const open = p.tt < .2 ? p.tt / .2 : p.tt > life - .25 ? Math.max(0, (life - p.tt) / .25) : 1;
      mesh.userData.tick(p.tt, open);
      if (RND() < .5) burstAt(gx + rand(-.3, .3), gy + rand(-.3, .3), .05, RND() < .5 ? C1 : C2, 1, { spd: .1, up: 1.6, g: 0, life: .5, size: .05 });
      if (p.tt >= life) { p.done = true; dropMesh(p); }
    } });
}
// ALY MONSTRUO DE CHUCHES: del golpe saltan golosinas en 3D (hechas en Blender: tools/blender/aly_golosinas.py) que rebotan en el suelo y desaparecen. Solo se ve: usa vrand, no el azar de la partida
const CHUCHES = ['aly_d_galleta', 'aly_d_caramelo', 'aly_d_piruleta', 'aly_d_gomita'], CHU_COL = ['#ff3f6e', '#ffc21a', '#35b8ff', '#5fd83a', '#fff4e6'];
function alyChuches(gx, gy, h0, n, pow = 1, star = false, lista = CHUCHES, cols = CHU_COL) {
  if (star) vfx({ kind: 'star', gx, gy, h: h0, color: '255,140,205', r: .55 * pow, dur: .28 });
  for (let i = 0; i < 5; i++) burstAt(gx, gy, h0, cols[i], 3, { spd: 1.7 * pow, up: 1.6, size: .055, g: 5, life: .7 });   // virutas
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + vrand(-.4, .4), v = vrand(.7, 1.25) * pow, mesh = createProp(lista[i % lista.length], vrand(.2, .27)), vx = Math.cos(a) * v, vy = Math.sin(a) * v; let vz = vrand(1.9, 3), x = gx, y = gy, h = h0, tt = 0; const sx = vrand(-9, 9), sy = vrand(-9, 9), life = vrand(.75, 1.05);
    mesh.position.set(gx - 2.5, h, 4 - gy); mesh.rotation.set(vrand(0, 6), vrand(0, 6), 0); B3.scene.add(mesh);
    sim.proj.push({ free: true, kind: 'chuche', mesh, color: '#ff6fc0', size: .04, x, y, h, quiet: true,
      upd(p, dt) { tt += dt; vz -= 9 * dt; h += vz * dt; if (h < .1 && vz < 0) { h = .1; vz *= -.45; } x += vx * dt; y += vy * dt; p.x = x; p.y = y; p.h = h;
        mesh.position.set(x - 2.5, h, 4 - y); mesh.rotation.x += sx * dt; mesh.rotation.y += sy * dt; mesh.scale.setScalar(Math.max(.01, Math.min(1, (life - tt) / .2)));
        if (tt >= life) { p.done = true; dropMesh(p); } } });
  }
}
// NELU: flor de loto que flota hasta el rival (65); al golpear, 4 pétalos a sus diagonales (1 casilla): 30 de daño a rivales / +30 a aliados.
// ★3: cada pétalo que choca con alguien suelta otros 4 en vertical y horizontal desde esa casilla.
function neluLotus(u, t) {
  schedule(.24, () => {
    if (!u.alive || !t.alive) return; sfx.shoot();
    const hot = skinId(u) === 'ardiente', ox = u.gx, oy = u.gy, dur = Math.max(.35, Math.hypot(t.gx - ox, t.gy - oy) / 4), mesh = createProp(hot ? 'sk_nelu_loto' : 'nelu_loto', .3); B3.scene.add(mesh); const ph = RND() * 6;
    sim.proj.push({ free: true, kind: 'loto', mesh, color: '#ff8fc8', size: .06, gx: ox, gy: oy, tgx: t.gx, tgy: t.gy, x: ox, y: oy, h: .75, p: 0, quiet: true,
      upd(p, dt) {
        p.p += dt / dur; const k = Math.min(1, p.p);
        if (t.alive) { p.tgx = t.gx; p.tgy = t.gy; }
        p.x = ox + (p.tgx - ox) * k; p.y = oy + (p.tgy - oy) * k; p.h = .75 - .25 * k + Math.sin(Math.PI * k) * .25 + Math.sin(sim.t * 7 + ph) * .04;   // flota
        mesh.position.set(p.x - 2.5, p.h, 4 - p.y); mesh.rotation.y += dt * 2.5;
        if (RND() < .35) burstAt(p.x, p.y, p.h, RND() < .5 ? (hot ? '#ff4a14' : '#ff8fc8') : (hot ? '#ffb04a' : '#ffe0f0'), 1, { spd: .2, up: .2, life: .45, size: .06, g: -.4 });
        if (hot) burstAt(p.x, p.y, p.h + .05, '#ffd060', vrand(0, 1) < .5 ? 1 : 0, { spd: .3, up: 1.2, g: -1, life: .5, size: .045, glow: true });   // chispas
        if (p.p < 1) return;
        p.done = true; dropMesh(p);
        if (!t.alive || Math.hypot(t.gx - p.tgx, t.gy - p.tgy) > .8) return;
        damage(t, u.atk, u); charge(u); sfx.hit(); burstAt(t.gx, t.gy, .5, hot ? '#ff4214' : '#ff6fb5', 10, { glow: true, spd: 1.4 });
        const c = t.c, r = t.r;
        for (const [dc, dr] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) neluPetal(u, c, r, dc, dr, true);
      } });
  });
}
function neluPetal(u, c, r, dc, dr, chain) {
  const k = u.atk / 75, dmg = 30 * k, heal = Math.round(30 * k), dur = .22 * Math.hypot(dc, dr);
  const hot = skinId(u) === 'ardiente', mesh = createProp(hot ? 'sk_nelu_petalo' : 'nelu_petalo', 3.6); mesh.rotation.y = Math.atan2(dc, -dr); B3.scene.add(mesh);   // pétalo del modelo, con la punta hacia donde vuela
  sim.proj.push({ free: true, kind: 'petal', mesh, color: '#ffb0d8', size: .04, x: c + .5, y: r + .5, h: .5, p: 0, quiet: true,
    upd(p, dt) {
      p.p += dt / dur; const q = Math.min(1, p.p);
      p.x = c + .5 + dc * q; p.y = r + .5 + dr * q; p.h = .5;   // recto, como una flecha
      mesh.position.set(p.x - 2.5, p.h, 4 - p.y);
      if (RND() < .5) burstAt(p.x - dc * .15, p.y - dr * .15, p.h, hot ? '#ff8a2a' : '#ffd0e8', 1, { spd: .1, up: .1, life: .25, size: .04, g: 0 });
      if (p.p < 1) return;
      p.done = true; dropMesh(p);
      const v = units.find(w => w.alive && w.c === c + dc && w.r === r + dr);
      burstAt(c + dc + .5, r + dr + .5, .4, hot ? '#ff6a1a' : '#ffb0d8', 5, { spd: .8, up: .8, g: -.5 });
      if (!v) return;
      if (v.team !== u.team) { damage(v, dmg, u); dia(u, 'nelu'); }
      else { const h = Math.min(v.maxHp - v.hp, heal); if (h > 0) { v.hp += h; floatText(v, '+' + h, 'heal'); } burstAt(v.gx, v.gy, .5, '#9dffb0', 6, { glow: true, spd: .8, up: 2, g: -2 }); }
      if (chain) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) neluPetal(u, v.c, v.r, a, b, false);
    } });
}
// súper: 2 (★2+: 3) flores de loto gigantes de 2×2 (★3: 2×3) al azar que explotan a los 0,2 s: 100 a rivales, +80 a aliados
function neluGarden(u, L, A) {
  const k = A / 75, n = L >= 2 ? 3 : 2, H = L >= 3 ? 3 : 2, sq = [];
  {   // la primera flor cae siempre donde haya más rivales juntos
    let best = null, bn = 0;
    for (let c = 0; c < COLS - 1; c++) for (let r = 0; r <= ROWS - H; r++) {
      const cnt = enemiesOf(u).filter(v => v.c >= c && v.c <= c + 1 && v.r >= r && v.r <= r + H - 1).length;
      if (cnt > bn || (cnt === bn && cnt > 0 && RND() < .3)) { bn = cnt; best = { c, r }; }
    }
    if (best) sq.push(best);
  }
  for (let tries = 0; sq.length < n && tries < 80; tries++) {
    const c = Math.floor(RND() * (COLS - 1)), r = Math.floor(RND() * (ROWS - H + 1));
    if (sq.some(q => Math.abs(q.c - c) < 2 && Math.abs(q.r - r) < H)) continue; sq.push({ c, r });
  }
  for (const q of sq) {
    const cx = q.c + 1, cy = q.r + H / 2, SX = 2 / .175, sc = (a) => mesh.scale.set(a, a * .45, a * H / 2);   // el modelo mide 0,175: ocupa 2 casillas de ancho y H de largo
    const hot = skinId(u) === 'ardiente', mesh = createProp(hot ? 'sk_nelu_loto' : 'nelu_loto', SX); mesh.position.set(cx - 2.5, .42, 4 - cy); sc(.01); B3.scene.add(mesh);
    const P = { free: true, kind: 'lotoXL', mesh, color: '#ff8fc8', size: .05, x: cx, y: cy, h: .3, tt: 0, quiet: true, boom: false,
      upd(p, dt) {
        p.tt += dt; if (!p.boom) sc(Math.min(1, p.tt / .12)); mesh.rotation.y = Math.sin(p.tt * 6) * .05;
        if (!p.boom && p.tt >= .2) {
          p.boom = true; sfx.boom(); shake = Math.max(shake, 3);
          for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; burstAt(cx + Math.cos(a) * .9, cy + Math.sin(a) * .45 * H, .3, i % 2 ? (hot ? '#ff3a0a' : '#ff6fb5') : (hot ? '#ffb04a' : '#ffe0f0'), 3, { spd: 1.8, up: 1.4, glow: true }); }
          if (hot) { for (let i = 0; i < 14; i++) burstAt(cx + vrand(-.8, .8), cy + vrand(-.4, .4) * H, .1, i % 2 ? '#7a2a0a' : '#ff7a1a', 1, { spd: .6, up: 2.8, g: 3, life: .9, size: .09 }); }
          for (const v of units) {
            if (!v.alive || v.c < q.c || v.c > q.c + 1 || v.r < q.r || v.r > q.r + H - 1) continue;
            if (v.team !== u.team) damage(v, 100 * k, u, 'big');
            else { const h = Math.min(v.maxHp - v.hp, Math.round(80 * k)); if (h > 0) { v.hp += h; floatText(v, '+' + h, 'heal'); } }
          }
        }
        if (p.boom) { const s = Math.max(0, 1 - (p.tt - .2) / .3); sc(1 + (1 - s) * .35); mesh.traverse(o => { if (o.material) { o.material.transparent = true; o.material.opacity = s; } }); if (s <= 0) { p.done = true; dropMesh(p); } }
      } };
    sim.proj.push(P);
  }
}
// DIRK: ráfaga de 3 dagas (0,12 s entre una y otra). La 3.ª puede ser especial; con el globo (★3) todas lo son durante 3 s.
const DIRK_FX = { burn: ['¡Quemado!', '#ff8a2a'], bleed: ['¡Desangre!', '#b0101c'], para: ['¡Paralizado!', '#ffe14a'], boom: ['¡Explosión!', '#ff5a2a'] };
let _knifeGeo = null;
// KOGI: 3 rayos azules (pinzas y monóculo) a las 2 diagonales de delante y hasta 2 casillas hacia delante; no atraviesan
// direcciones de Kogi: primero hacia delante, luego a los lados y por último hacia atrás. Devuelve el índice de la primera
// dirección cuyo dibujo (2 diagonales + 2 rectas) contiene la casilla (ox, oy) relativa a Kogi, o -1.
const kogiDirs = u => [[0, fwd(u)], [1, 0], [-1, 0], [0, -fwd(u)]];
function kogiDirOf(u, ox, oy) {
  const D = kogiDirs(u);
  for (let i = 0; i < 4; i++) { const [x, y] = D[i], px = y ? 1 : 0, py = x ? 1 : 0;
    if ((ox === x && oy === y) || (ox === 2 * x && oy === 2 * y) || (ox === x + px && oy === y + py) || (ox === x - px && oy === y - py)) return i; }
  return -1;
}
function kogiRays(u, t) {
  schedule(.22, () => {
    if (!u.alive) return; sfx.shoot();
    const at = (c, r) => enemiesOf(u).find(v => { const p = cellOf(v); return p.c === c && p.r === r; });
    const D = kogiDirs(u), tp = cellOf(t), hasAny = i => enemiesOf(u).some(v => { const p = cellOf(v); return kogiDirOf(u, p.c - u.c, p.r - u.r) === i; });
    let di = kogiDirOf(u, tp.c - u.c, tp.r - u.r); if (di < 0) di = [0, 1, 2, 3].find(hasAny) ?? 0;
    const [x, y] = D[di], px = y ? 1 : 0, py = x ? 1 : 0, f = y || x;
    const rays = [[at(u.c + x + px, u.r + y + py), u.c + x + px, u.r + y + py], [at(u.c + x - px, u.r + y - py), u.c + x - px, u.r + y - py]];
    const f1 = at(u.c + x, u.r + y); rays.push(f1 ? [f1] : [at(u.c + 2 * x, u.r + 2 * y), u.c + 2 * x, u.r + 2 * y]);
    for (const [v, c, r] of rays) {
      if (!v && (c < 0 || c >= COLS || r < 0 || r >= ROWS)) continue;
      const bx = v ? v.gx : c + .5, by = v ? v.gy : r + .5;
      const sd = Math.sign(bx - u.gx), A = di > 0 ? W3(u.gx + (bx - u.gx) * .18, u.gy + (by - u.gy) * .18, .6) : sd ? W3(u.gx + sd * .24, u.gy + f * .16, .5) : W3(u.gx + .07, u.gy + f * .2, .8);   // pinzas a los lados; el del centro sale del monóculo
      const humo = !!(unitSkin(u) || {}).humo, B = v ? chestOf(v, .4) : W3(bx, by, .4);   // skin Lunar: rayos de humo
      laserBeam(A, B, { col: humo ? 0x7d828e : 0x1f9dff, core: humo ? 0xd5d8df : 0xeafcff, gris: humo, w: .07, dur: .28, sparks: v ? 6 : 0 });
      if (v && v.alive) { damage(v, u.atk, u); burstAt(v.gx, v.gy, .6, humo ? '#8d929e' : '#5ac8ff', 7, { glow: !humo, spd: 1.4 }); }
    }
  });
}
// casillas de la skin Lunar: losas 3D en el suelo (Blender); las tuyas son un sol dorado y las rivales una luna plateada
function losas(p, tiles) {
  const g = new THREE.Group(), L = tiles.map(q => { const m = createFx(p.mine ? 'fx_losa_sol' : 'fx_losa_luna'); g.add(m); return m; });
  g.userData.dispose = () => L.forEach(m => m.userData.dispose()); B3.scene.add(g); p.mesh = g;
  p.pinta = () => L.forEach((m, i) => { const q = tiles[i], sp = p.split.has(key(q.c, q.r)), dx = sp ? (p.mine ? -.25 : .25) : 0;   // las dos en la misma: media cada una
    m.position.copy(W3(q.c + .5 + dx, q.r + .5, .014)); m.scale.set(sp ? .5 : 1, 1, 1); m.material.opacity = p.a * (.9 + .1 * Math.sin(sim.t * 4 + q.c + q.r)); });
}
// casillas doradas: cada 3,8 s (★2+: 2 casillas cada 3,5 s). Cada una dura 8 s (aunque caiga Kogi) y pueden coincidir varias.
// Rivales encima: 30/s (★3: 40/s); aliados: +20/s (★3: +30/s)
const GOLD_LIFE = 8;
function kogiTick(dt) {
  for (const u of units) {
    if (!u.alive || u.type !== 'kogi') continue;
    const per = u.level >= 2 ? 3.5 : 3.8;
    if (!u.goldNext) u.goldNext = sim.t + per;
    if (sim.t < u.goldNext) continue;
    u.goldNext += per;
    kogiGold(u, u.level >= 2 ? 2 : 1);
  }
}
function kogiGold(u, n) {
  const taken = new Set(); for (const p of sim.proj) if (p.gold && !p.done && p.team === u.team) for (const q of p.tiles) taken.add(key(q.c, q.r));   // solo se evitan las del propio equipo: las del otro pueden coincidir
  const free = []; for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) if (!sim.blocks.has(key(c, r)) && !taken.has(key(c, r))) free.push({ c, r });
  const tiles = []; while (tiles.length < n && free.length) tiles.push(free.splice(Math.floor(RND() * free.length), 1)[0]);
  if (!tiles.length) return; dia(u, 'kogi', tiles.length);
  const mine = u.team === myTm();   // las tuyas son doradas; las del otro equipo, plateadas
  const lv = u.level, k = u.atk / 68, dmg = (lv >= 3 ? 20 : 15) * k, heal = Math.round((lv >= 3 ? 15 : 10) * k);
  const gp = { free: true, gold: true, owner: u, team: u.team, lv, tiles, mine, a: 0, split: new Set(), color: '#ffd84a', quiet: true, tt: 0, tick: .5,
    upd(p, dt) {
      p.tt += dt; const a = p.tt < .25 ? p.tt * 4 : p.tt > GOLD_LIFE - .3 ? (GOLD_LIFE - p.tt) / .3 : 1;   // casilla pintada de dorado durante 8 s
      p.a = Math.max(0, a); p.split.clear();
      for (const q of tiles) if (sim.proj.some(o => o !== p && o.gold && !o.done && o.team !== p.team && o.tt > .1 && o.tiles.some(t => t.c === q.c && t.r === q.r))) p.split.add(key(q.c, q.r));   // las dos en la misma casilla: mitad y mitad
      if (p.tt >= GOLD_LIFE) { p.done = true; dropMesh(p); return; }
      if (p.pinta && p.mesh) p.pinta();
      p.tick -= dt; if (p.tick > 1e-6) return; p.tick += .5;
      for (const v of units) {
        if (!v.alive || !tiles.some(q => q.c === v.c && q.r === v.r)) continue;
        if (v.team !== p.team) damage(v, dmg, u);
        else { const h = Math.min(v.maxHp - v.hp, heal); if (h > 0) { v.hp += h; floatText(v, '+' + h, 'heal'); } }
      }
    } };
  sim.proj.push(gp);
  if ((unitSkin(u) || {}).losas) { losas(gp, tiles); gp.pinta(); }
}
// MAUNA: roca de lava que rebota de cabeza en rivales pegados (3 en total). Si toca a 3, los 3 se queman (★3: siempre, según cuántos toque)
function maunaRock(u, t) {
  const first = !u.mShots; u.mShots = (u.mShots || 0) + 1;
  const forced = first && u.level >= 2;   // ★2: la primera roca de la ronda rebota sí o sí en 3 rivales
  schedule(.3, () => {
    if (!u.alive || !t.alive) return; sfx.shoot && sfx.shoot();
    const hit = [t];
    maunaFly(t, u.gx, u.gy, 1.35, .6, 1.4, () => maunaHit(u, t, hit, forced, true), esGuit(u));
  });
}
const esGuit = u => !!(unitSkin(u) || {}).guitarra, GUIT_COL = ['#c04aff', '#ff7a2a', '#ffe05a'];   // Mauna musical: guitarra de lava y notas
function maunaFly(t, ox, oy, h0, dur, arc, done, guit = false) {
  const mesh = guit ? createProp('mauna_guitarra', .62) : createProp('mauna_roca', .38); B3.scene.add(mesh);
  const ax = new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize();
  sim.proj.push({ free: true, kind: 'rock', mesh, color: '#ff6a2a', size: .08, gx: ox, gy: oy, tgx: t.gx, tgy: t.gy, x: ox, y: oy, h: h0, p: 0, quiet: true,
    upd(p, dt) {
      p.p += dt / dur; const k = Math.min(1, p.p);
      if (t.alive) { p.tgx = t.gx; p.tgy = t.gy; }
      p.x = ox + (p.tgx - ox) * k; p.y = oy + (p.tgy - oy) * k; p.h = h0 + (1.05 - h0) * k + Math.sin(Math.PI * k) * arc;
      mesh.position.set(p.x - 2.5, p.h, 4 - p.y); mesh.rotateOnAxis(ax, dt * 8);
      if (RND() < .5) burstAt(p.x, p.y, p.h, RND() < .5 ? '#ff7a2a' : guit ? '#d06aff' : '#ffc23a', 1, { spd: .3, up: .3, life: .35, size: .06, g: 0, glow: true });
      if (p.p < 1) return;
      p.done = true; dropMesh(p); done();
    } });
}
function maunaHit(u, v, hit, forced, chg) {
  if (esGuit(u)) { for (let i = 0; i < 3; i++) fxNota(v.gx, v.gy, .9, GUIT_COL[i], i + hit.length, { size: .19, dur: .7, up: .7 }); fxs.push({ gx: v.gx, gy: v.gy, r: .7, color: '#c04aff', t: 0, dur: .3 }); }
  if (v.alive) {
    damage(v, u.atk, u); sfx.hit(); burstAt(v.gx, v.gy, 1.05, '#ff7a2a', 10, { glow: true, spd: 1.6, up: 2.2 }); burstAt(v.gx, v.gy, 1.05, '#3a2420', 6, { spd: 1.4, up: 1.6, size: .07 });
    if (chg && u.alive) charge(u);
  }
  const nx = hit.length >= 3 ? null : enemiesOf(u).filter(w => !hit.includes(w) && (forced || manh(v, w) <= 1)).sort((a, b) => Math.hypot(a.gx - v.gx, a.gy - v.gy) - Math.hypot(b.gx - v.gx, b.gy - v.gy) || a.seq - b.seq)[0];
  if (nx) { hit.push(nx); return maunaFly(nx, v.gx, v.gy, 1.05, forced ? .45 : .32, .7, () => maunaHit(u, nx, hit, forced, false), esGuit(u)); }
  // fin de la cadena: quemadura (3 s, cada 0,5 s)
  if (hit.length >= 3) dia(u, 'mauna');
  const n = hit.length, dps = u.level >= 3 ? (n >= 3 ? 30 : n === 2 ? 20 : 10) : n >= 3 ? 20 : 0;
  if (dps) for (const w of hit) if (w.alive) fixBurn(u, w, dps / 2 * u.atk / 60, 0, 3);
}
// súper: lluvia de meteoritos sobre la casilla (c, r): fuego de 1 casilla (120), luego 2×2 (80) y luego 3×3 (60); cada rival solo una vez
let _fireTex = null, _fireMus = null;
function meteorRain(u, c, r, k) {
  if (!_fireTex) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 4, 32, 32, 34);
    gr.addColorStop(0, 'rgba(255,210,90,.95)'); gr.addColorStop(.5, 'rgba(255,80,20,.85)'); gr.addColorStop(.85, 'rgba(170,25,5,.55)'); gr.addColorStop(1, 'rgba(120,10,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); _fireTex = new THREE.CanvasTexture(cv); }
  const guit = esGuit(u);
  if (guit && !_fireMus) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 4, 32, 32, 34);
    gr.addColorStop(0, 'rgba(255,190,90,.95)'); gr.addColorStop(.45, 'rgba(255,70,120,.85)'); gr.addColorStop(.8, 'rgba(150,40,230,.65)'); gr.addColorStop(1, 'rgba(90,10,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); _fireMus = new THREE.CanvasTexture(cv); }
  const c2 = Math.min(c, COLS - 2), r2 = Math.min(r, ROWS - 2);
  const phases = [
    { dmg: 120, tiles: [[c, r]] },
    { dmg: 80, tiles: [[c2, r2], [c2 + 1, r2], [c2, r2 + 1], [c2 + 1, r2 + 1]] },
    { dmg: 60, tiles: [] },
  ];
  for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) { const a = c + dc, b = r + dr; if (a >= 0 && a < COLS && b >= 0 && b < ROWS) phases[2].tiles.push([a, b]); }
  const grp = new THREE.Group(); B3.scene.add(grp); const tileM = new Map();
  grp.userData.dispose = () => grp.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  const hitSet = new Set(); let ph = -1;
  sim.proj.push({ free: true, kind: 'meteor', mesh: grp, color: '#ff6a2a', size: .08, x: c + .5, y: r + .5, h: .1, tt: 0,
    upd(p, dt) {
      p.tt += dt; const np = Math.min(2, Math.floor(p.tt));
      if (np !== ph && p.tt < 3) {
        ph = np; sfx.boom(); shake = Math.max(shake, 4);
        if (guit) for (const q of [0, .3, .6]) schedule(q, () => { fxs.push({ gx: c + .5, gy: r + .5, r: .7 + np * .45, color: q === .3 ? '#ff7a2a' : '#c04aff', t: 0, dur: .4 }); for (let i = 0; i < 3; i++) fxNota(c + .5, r + .5, .3, GUIT_COL[i], i + q * 9, { spd: .5 + np * .4, size: .24 }); });   // concierto: late al ritmo
        for (const [a, b] of phases[ph].tiles) { const key2 = a + ',' + b; if (tileM.has(key2)) continue;
          const m = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05), new THREE.MeshBasicMaterial({ map: guit ? _fireMus : _fireTex, transparent: true, depthWrite: false, depthTest: false, opacity: 0 }));
          m.renderOrder = 2; m.rotation.x = -Math.PI / 2; m.position.set(a + .5 - 2.5, .06, 4 - (b + .5)); grp.add(m); tileM.set(key2, m); }
      }
      const P = phases[ph], fade = p.tt > 2.8 ? Math.max(0, 1 - (p.tt - 2.8) / .3) : 1;
      for (const m of tileM.values()) m.material.opacity = Math.min(1, m.material.opacity + dt * 5) * fade * (.85 + Math.sin(p.tt * 18 + m.position.x * 3) * .15);
      if (p.tt < 3) {
        for (const e of enemiesOf(u)) if (!hitSet.has(e) && P.tiles.some(([a, b]) => e.c === a && e.r === b)) {
          hitSet.add(e); damage(e, P.dmg * k, u, 'big'); burstAt(e.gx, e.gy, .4, '#ff6a2a', 12, { spd: 2, up: 2.2, glow: true });
        }
        if (RND() < dt * (6 + ph * 5)) {   // meteorito: cae del cielo en una casilla del área
          const [a, b] = P.tiles[Math.floor(RND() * P.tiles.length)], x = a + rand(.2, .8), y = b + rand(.2, .8), rz = rand(.16, .26), rk = createProp(guit ? 'mauna_guitarra' : 'mauna_roca', guit ? rz * 1.9 : rz);
          B3.scene.add(rk); const st = { t: 0, tint: guit ? 1 : 0 };
          sim.proj.push({ free: true, kind: 'meteorite', mesh: rk, color: '#ff6a2a', size: .05, x, y, h: 4, p: 0, quiet: true,
            upd(q, dt2) { if (!st.tint) rk.traverse(o => { if (o.isMesh) { o.material.color.setRGB(1, .42, .28); st.tint = 1; } }); st.t += dt2 / .35; q.h = 4 * (1 - st.t); rk.position.set(x - 2.5 + (1 - st.t) * .8, Math.max(0, q.h), 4 - y); rk.rotation.x += dt2 * 9;
              if (RND() < .8) burstAt(q.x + (1 - st.t) * .8, q.y, q.h, '#ff8a3a', 1, { spd: .2, up: .2, life: .3, size: .07, g: 0, glow: true });
              if (st.t >= 1) { q.done = true; dropMesh(q); if (guit) fxNota(x, y, .15, '#ffe05a', x * 5, { size: .2, dur: .6, up: .6 }); burstAt(x, y, .1, '#ff6a2a', 8, { spd: 1.6, up: 1.8, glow: true }); burstAt(x, y, .1, '#3a2420', 4, { spd: 1.2, up: 1.4, size: .06 }); } } });
        }
      }
      if (p.tt >= 3.1) { p.done = true; dropMesh(p); }
    } });
}
// ARTUR: hacha a 3 casillas; cada 5 hachas la quinta se queda clavada y marca 3 s (+10/15/20 % de daño recibido)
const ARTUR_MARK = [.1, .15, .2];
let _axeGeo = null;
function axeMesh() {
  if (!_axeGeo) {
    const sh = new THREE.Shape(); sh.moveTo(0, .02); sh.quadraticCurveTo(.13, .1, .14, .2); sh.quadraticCurveTo(.07, .15, 0, .15); sh.lineTo(0, .02);
    const blade = new THREE.ExtrudeGeometry(sh, { depth: .02, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 1 }); blade.translate(.012, -.02, -.01);
    _axeGeo = { blade, handle: new THREE.CylinderGeometry(.014, .016, .32, 6), metal: new THREE.MeshStandardMaterial({ color: 0x9fd8ff, metalness: .7, roughness: .25, emissive: 0x2a7fd0, emissiveIntensity: .7 }), wood: new THREE.MeshStandardMaterial({ color: 0x5a3a24, roughness: .7 }) };
  }
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const h = new THREE.Mesh(_axeGeo.handle, _axeGeo.wood); h.position.y = 0; inner.add(h);
  const b = new THREE.Mesh(_axeGeo.blade, _axeGeo.metal); b.position.y = .08; inner.add(b);
  g.userData.inner = inner; g.scale.setScalar(1.5); return g;
}
const heroAxe = z => { const g = new THREE.Group(), inner = createProp('sk_artur_heroe_hacha', z); g.add(inner); g.userData.inner = inner; g.userData.dispose = inner.userData.dispose; return g; };   // el hacha del propio modelo
function arturAxe(u, t) {
  schedule(.24, () => {
    if (!u.alive || !t.alive) return; sfx.shoot();
    u.axeN = (u.axeN || 0) + 1; const big = u.axeN % 5 === 0;
    const ox = u.gx, oy = u.gy, len = Math.hypot(t.gx - ox, t.gy - oy) || 1, dur = .18 + len * .09, H = heroOf(u), C = H ? '#2fe05a' : '#4aa8ff', C2 = H ? '#b6ff8a' : '#9fd8ff', mesh = H ? heroAxe(.78) : axeMesh(); B3.scene.add(mesh);
    sim.proj.push({ free: true, kind: 'axe', mesh, color: C2, size: .05, gx: ox, gy: oy, tgx: t.gx, tgy: t.gy, x: ox, y: oy, h: .85, p: 0, quiet: true, stuck: 0,
      upd(p, dt) {
        if (p.stuck > 0) {   // clavada en el rival marcado
          p.stuck -= dt; if (p.stuck <= 0 || !t.alive || !(t.markT > 0)) { p.done = true; dropMesh(p); return; }
          mesh.position.set(t.gx - 2.5 + .14, .8, 4 - t.gy + .12); if (RND() < .25) burstAt(t.gx, t.gy, .9, C, 1, { spd: .4, up: .6, life: .4, size: .05, glow: true }); return;
        }
        p.p += dt / dur; const k = Math.min(1, p.p);
        if (t.alive) { p.tgx = t.gx; p.tgy = t.gy; }
        p.x = ox + (p.tgx - ox) * k; p.y = oy + (p.tgy - oy) * k; p.h = .85 - .15 * k + Math.sin(Math.PI * k) * .35;
        mesh.position.set(p.x - 2.5, p.h, 4 - p.y); mesh.rotation.y = Math.atan2(p.tgx - ox, p.tgy - oy) + Math.PI / 2; mesh.userData.inner.rotation.z -= dt * 18;
        if (p.p < 1) return;
        if (!t.alive) { p.done = true; dropMesh(p); return; }
        damage(t, u.atk, u); charge(u); sfx.hit(); if (H) heroHit(u, t, big ? 1 : u.axeN % 2 ? 0 : null, big ? 1.3 : 1); burstAt(t.gx, t.gy, .6, C2, 7, { spd: 1.5, up: 1.4, size: .05, glow: true });
        if (big && t.alive) {
          t.markT = 3; t.markK = ARTUR_MARK[(u.level || 1) - 1] || .1; floatText(t, '¡Marcado!', 'sup');
          burstAt(t.gx, t.gy, .8, C, 16, { spd: 1.4, up: 2, glow: true });
          p.stuck = 3; mesh.userData.inner.rotation.z = -.6; mesh.rotation.y = 0;
        } else { p.done = true; dropMesh(p); }
      } });
  });
}
// súper: torbellino de espadas que vuela hasta la esquina (cx, cy) y golpea el bloque de 2×2; manda a los rivales al fondo de su campo
function swordWhirl(u, cx, cy, dmg) {
  const H = heroOf(u), C = H ? '#2fe05a' : '#4aa8ff', g = new THREE.Group(), N = H ? 5 : 7;
  for (let i = 0; i < N; i++) { const k = H ? heroAxe(.8) : knifeMesh('#4aa8ff'); if (!H) k.scale.setScalar(2.4); const a = i / N * Math.PI * 2; k.position.set(Math.cos(a) * .55, .15 + (i % 3) * .18, Math.sin(a) * .55); k.rotation.set(Math.PI / 2, 0, -a); g.add(k); }
  B3.scene.add(g); sfx.slash && sfx.slash();
  const ox = u.gx, oy = u.gy, fly = .35; if (H) schedule(fly - .1, () => vfx({ kind: 'giro', gx: cx, gy: cy, p: 'artur', dur: .85 }));
  sim.proj.push({ free: true, kind: 'whirl', mesh: g, color: C, size: .08, x: ox, y: oy, h: .2, tt: 0, hit: false,
    upd(p, dt) {
      p.tt += dt; const k = Math.min(1, p.tt / fly);
      p.x = ox + (cx - ox) * k; p.y = oy + (cy - oy) * k; g.position.set(p.x - 2.5, .05, 4 - p.y); g.rotation.y += dt * 16;
      const s = p.tt < fly ? .6 + .4 * k : p.tt > fly + .5 ? Math.max(.001, 1 - (p.tt - fly - .5) / .2) : 1; g.scale.setScalar(s);
      if (RND() < .8) burstAt(p.x + rand(-.8, .8), p.y + rand(-.8, .8), .4, RND() < .5 ? C : (H ? '#d8ffb8' : '#dff2ff'), 1, { spd: .8, up: 1.2, life: .4, size: .05, glow: true });
      if (!p.hit && p.tt >= fly) {
        p.hit = true; sfx.boom(); shake = Math.max(shake, 6);
        fxs.push({ gx: cx, gy: cy, r: 1.3, color: C, t: 0, dur: .45 }); if (H) vfx({ kind: 'comic', u, tgt: { gx: cx, gy: cy - .5 }, n: 2, big: 1.5, dur: .75 }); vfx({ kind: 'flash', gx: cx, gy: cy, r: 1.5, color: H ? '90,255,130' : '120,190,255', dur: .4 });
        for (const e of enemiesOf(u)) if (Math.abs(e.gx - cx) < 1 && Math.abs(e.gy - cy) < 1) { damage(e, dmg, u, 'big'); heroHit(u, e); if (e.alive && pushToBack(e)) dia(u, 'artur'); }
      }
      if (p.tt >= fly + .7) { p.done = true; dropMesh(p); }
    } });
}
function pushToBack(v) {
  if (v.boss) return;
  const rows = v.team === 'p' ? [0, 1, 2, 3] : [7, 6, 5, 4];
  for (const r of rows) {
    if ((v.team === 'p' && r >= v.r) || (v.team !== 'p' && r <= v.r)) break;   // ya está al fondo
    const cols = [...Array(COLS).keys()].sort((a, b) => Math.abs(a - v.c) - Math.abs(b - v.c));
    for (const c of cols) if (!occ.has(key(c, r))) {
      setOcc(v, c, r); v.move = null; v.c = c; v.r = r; v.chase = null; v.lock = null; v.air = .7;   // sale volando (se desliza hasta la casilla)
      floatText(v, '¡Al fondo!', 'sup'); burstAt(v.gx, v.gy, .4, '#9fd8ff', 10, { spd: 2, up: 2, glow: true }); return true;
    }
  }
}
// BLOB: tenedor (pegado) o cuchillo (a 2 casillas). El cuchillo se queda clavado en el rival: Blob va a por él, lo recupera
// (al pinchar a ese rival) y mientras tanto solo usa el tenedor. Cada pinchazo de tenedor maldice; si un maldito muere, sale su sombra gris en tu equipo.
const GLOP_K = [.15, .25, .25];
function glopAttack(u, t) {
  if (manh(u, t) <= 1) {   // tenedor
    schedule(.18, () => {
      if (!u.alive || !t.alive) return; sfx.hit && sfx.hit();
      damage(t, u.atk, u); burstAt(t.gx, t.gy, .55, '#b9b9c8', 6, { spd: 1.2, up: 1.2, size: .05 });
      if (t.alive && !t.summon && t.cursed !== u) { t.cursed = u; floatText(t, '¡Maldito!', 'sup'); burstAt(t.gx, t.gy, .8, '#8a5cff', 14, { spd: 1.2, up: 2.2, glow: true }); }
      if (u.knifeIn === t) glopKnifeBack(u, true);
    });
    return;
  }
  if (u.knifeIn) return;   // sin cuchillo no puede lanzar
  u.rig.play('super'); u.cd = Math.max(u.cd, u.as * 1.6);
  schedule(.22, () => {
    if (!u.alive || !t.alive) return; sfx.shoot();
    const ox = u.gx, oy = u.gy, len = Math.hypot(t.gx - ox, t.gy - oy) || 1, dur = .14 + len * .08, mesh = (skinOf(u.type, ((SKINS[u.type] || []).find(k => k.tex === u.tex) || {}).id) || {}).proj === 'baston' ? createProp('glop_baston', .26, false) : knifeMesh(null); mesh.scale.setScalar(1.7); B3.scene.add(mesh);   // skin Blob Dulce: bastón de caramelo
    let lx = ox, ly = oy, lh = .9;
    u.knifeIn = t; glopRange(u);
    sim.proj.push({ free: true, kind: 'knife', mesh, color: '#e6e8f0', size: .05, gx: ox, gy: oy, tgx: t.gx, tgy: t.gy, x: ox, y: oy, h: .9, p: 0, quiet: true, stuck: false, owner: u,
      upd(p, dt) {
        if (p.stuck) {   // clavado: va con el rival hasta que Blob lo recupere
          if (u.knifeIn !== t || !t.alive || !u.alive) { p.done = true; dropMesh(p); if (u.knifeIn === t) glopKnifeBack(u, false); return; }
          mesh.position.set(t.gx - 2.5 + .12, .75, 4 - t.gy + .1); return;
        }
        p.p += dt / dur; const k = Math.min(1, p.p);
        if (t.alive) { p.tgx = t.gx; p.tgy = t.gy; }
        p.x = ox + (p.tgx - ox) * k; p.y = oy + (p.tgy - oy) * k; p.h = .9 - .2 * k + Math.sin(Math.PI * k) * .25;
        mesh.position.set(p.x - 2.5, p.h, 4 - p.y);
        _fixV.set(p.x - lx, p.h - lh, -(p.y - ly)); if (_fixV.lengthSq() > 1e-8) mesh.quaternion.setFromUnitVectors(_fixUp, _fixV.normalize());
        lx = p.x; ly = p.y; lh = p.h;
        if (p.p < 1) return;
        if (!t.alive) { p.done = true; dropMesh(p); glopKnifeBack(u, false); return; }
        damage(t, u.atk * 40 / 30, u); burstAt(t.gx, t.gy, .6, '#e6e8f0', 8, { spd: 1.5, up: 1.4, size: .05 });
        p.stuck = true;
      } });
  });
}
function glopRange(u) { u.range = u.knifeIn ? 1 : rangeOf(u.type, u.level); if (u.knifeIn) { u.lock = u.knifeIn; u.chase = u.knifeIn; } }
function glopKnifeBack(u, grabbed) {
  u.knifeIn = null; glopRange(u);
  if (grabbed) { floatText(u, '¡Mi cuchillo!', ''); burstAt(u.gx, u.gy, .8, '#e6e8f0', 6, { spd: 1, up: 1.2, size: .04 }); }
}
// sombra gris del rival maldito que ha muerto (para el equipo de Blob, hasta que acaba la ronda)
function glopShadow(dead) {
  const src = dead.cursed; if (!src || dead.summon || !CHARS[dead.type] || G.state !== 'fight') return;
  const L = src.level || 1, k = GLOP_K[L - 1] || .15, c0 = dead.c, r0 = dead.r, lvl = L >= 3 ? dead.level : 1, cl = dead.cardLv, team = src.team;
  schedule(.45, () => {
    if (G.state !== 'fight') return;
    let cell = !occ.has(key(c0, r0)) ? { c: c0, r: r0 } : null;
    for (let d = 1; !cell && d <= 3; d++) for (let dc = -d; dc <= d && !cell; dc++) for (let dr = -d; dr <= d && !cell; dr++) {
      const c = c0 + dc, r = r0 + dr; if (c >= 0 && c < COLS && r >= 0 && r < ROWS && !occ.has(key(c, r))) cell = { c, r };
    }
    if (!cell) return;
    const d = createUnit(dead.type, team, cell.c, cell.r, lvl, cl ? { cardLv: cl, tex: null } : { tex: null });
    Object.assign(d, { lvB: null, cwT: 0, gs: 1, energy: 0, shield: 0, domeT: 0, domeAmt: 0, stun: 0, stunKind: null, zipN: null, tigerT: 0, dirkT: 0, balT: 0, ingT: 7, potT: 0, inkT: 0, pres: 0, presFx: null, wetT: 0, diveT: 0, diveV: 0, moltT: 0, molted: false, dashT: 0, boostT: 0, boostN: 0, saltT: 0, saltB: 0, potato: false, pepper: false, sneeze: false, pendHit: null, slow: 0, inv: 0, root: 0, air: 0, anyDir: false, slid: false, hold: 0, bone: false, dash: null, rage: 0, glow: false, fury: false, lungeAmp: 0, punchN: 0, charged: false, camp: 0, flip: 0, stepRest: 0, blockT: 0, rx: null, roared: 0, burn: null });   // lo que cada ronda se pone a cero
    d.summon = true; d.ghost = true; d.pink = (unitSkin(src) || {}).sombra === 'rosa'; d.dmgK = k; d.maxHp = d.hp = Math.max(1, Math.round(d.maxHp * k)); d.cd = rand(.3, .7); setOcc(d, cell.c, cell.r);
    dia(src, 'glop', 1, dead.type);
    if (L < 3) d.lbl.st.style.display = 'none';   // sin estrellas (★3: con las del rival)
    floatText(d, '¡Sombra!', 'sup'); vfx({ kind: 'portal', gx: d.gx, gy: d.gy, color: d.pink ? '255,184,220' : '130,110,170', dur: .8, s: .7 }); burstAt(d.gx, d.gy, .5, d.pink ? '#ffb8dc' : '#6f6a80', 18, { spd: 2, up: 2 });
  });
}
// tiñe de gris un personaje (la sombra): sin color, un poco azulado. El modelo carga aparte: se repite hasta que tiene mallas
function greyRig(u) {
  let n = 0;
  u.rig.root.traverse(o => {
    if (!o.material) return; n++;
    for (const m of [].concat(o.material)) {
      if (m.userData.grey) continue; m.userData.grey = 1;
      const tint = u.pink ? 'min(vec3(1.), vec3(1., .6, .78) * (.55 + .5 * l))' : 'vec3(l) * vec3(.78, .78, .88)';   // skin Blob Dulce: sombras rosa muy clarito
      m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n  float l = dot(diffuseColor.rgb, vec3(.3, .59, .11));\n  diffuseColor.rgb = ' + tint + ';'); };
      m.customProgramCacheKey = () => u.pink ? 'pinkghost' : 'grey'; m.needsUpdate = true;
    }
  });
  return n;
}
function knifeMesh(col) {
  if (!_knifeGeo) {
    const blade = new THREE.ConeGeometry(.032, .2, 4); blade.translate(0, .14, 0);
    const hilt = new THREE.CylinderGeometry(.018, .018, .08, 6); const guard = new THREE.BoxGeometry(.09, .016, .03); guard.translate(0, .04, 0);
    _knifeGeo = { blade, hilt, guard, steel: new THREE.MeshStandardMaterial({ color: 0xd8dce6, metalness: .8, roughness: .25 }), grip: new THREE.MeshStandardMaterial({ color: 0x5a1018, roughness: .6 }), gold: new THREE.MeshStandardMaterial({ color: 0xd4a640, metalness: .7, roughness: .3 }) };
  }
  const G = _knifeGeo, g = new THREE.Group();
  const bm = col ? new THREE.MeshStandardMaterial({ color: 0xd8dce6, metalness: .6, roughness: .3, emissive: new THREE.Color(col), emissiveIntensity: .9 }) : G.steel;
  g.add(new THREE.Mesh(G.blade, bm), new THREE.Mesh(G.hilt, G.grip), new THREE.Mesh(G.guard, G.gold));
  g.userData.dispose = () => { if (bm !== G.steel) bm.dispose(); };
  return g;
}
function dirkPick(u) {
  const L = u.level || 1;
  return pick(L >= 2 ? ['burn', 'bleed', 'para', 'boom'] : ['burn', 'bleed', 'para', 'boom', null]);
}
function dirkVolley(u, t) {
  for (let i = 0; i < 3; i++) schedule(.2 + i * .12, () => {
    if (!u.alive || !t.alive) return;
    const sp = u.dirkT > 0 ? pick(['burn', 'bleed', 'para', 'boom']) : i === 2 ? dirkPick(u) : null;
    dirkKnife(u, t, sp);
  });
}
function dirkKnife(u, t, sp) {
  sfx.shoot();
  const ox = u.gx, oy = u.gy, len = Math.hypot(t.gx - ox, t.gy - oy) || 1, dur = .12 + len * .08, col = sp ? DIRK_FX[sp][1] : null;
  const bandit = skinId(u) === 'bandido';
  let mesh;
  if (bandit) { mesh = new THREE.Group(); const k = createProp('sk_dirk_cuchillo', .32); k.rotation.z = Math.PI; mesh.add(k); mesh.userData.dispose = () => k.userData.dispose(); }
  else mesh = knifeMesh(col);
  B3.scene.add(mesh);
  let lx = ox, ly = oy, lh = .85;
  sim.proj.push({ free: true, kind: 'knife', mesh, color: col || (bandit ? '#d8262e' : '#e6e8f0'), size: .05, gx: ox, gy: oy, tgx: t.gx, tgy: t.gy, x: ox, y: oy, h: .85, p: 0, quiet: !sp,
    upd(p, dt) {
      p.p += dt / dur; const k = Math.min(1, p.p);
      if (t.alive) { p.tgx = t.gx; p.tgy = t.gy; }
      p.x = ox + (p.tgx - ox) * k; p.y = oy + (p.tgy - oy) * k; p.h = .85 - .3 * k + Math.sin(Math.PI * k) * .15;
      mesh.position.set(p.x - 2.5, p.h, 4 - p.y);
      _fixV.set(p.x - lx, p.h - lh, -(p.y - ly)); if (_fixV.lengthSq() > 1e-8) mesh.quaternion.setFromUnitVectors(_fixUp, _fixV.normalize());
      lx = p.x; ly = p.y; lh = p.h;
      if (p.p < 1) return;
      p.done = true; dropMesh(p);
      if (!t.alive || Math.hypot(t.gx - p.tgx, t.gy - p.tgy) > .8) return;
      dirkHit(u, t, sp);
    } });
}
function dirkHit(u, t, sp) {
  const A = u.atk, k = A / CHARS.dirk.atk;
  if (skinId(u) === 'bandido') { burstAt(t.gx, t.gy, .55, '#d8262e', 6, { spd: 1.5, up: 1.4, size: .08 }); vfx({ kind: 'star', gx: t.gx, gy: t.gy, h: .55, color: '255,200,70', r: .45, dur: .22 }); }   // estrella de sheriff y pañuelo rojo
  if (!sp) { damage(t, A, u); sfx.hit(); burstAt(t.gx, t.gy, .5, '#e6e8f0', 5, { glow: true, spd: 1.1 }); return; }
  const [txt, col] = DIRK_FX[sp];
  { if (!u.dfx || u.dfx.r !== G.round) u.dfx = { r: G.round, s: new Set() }; if (!u.dfx.s.has(sp)) { u.dfx.s.add(sp); if (u.dfx.s.size === 4) dia(u, 'dirk'); } }
  if (sp === 'bleed') { damage(t, A * 2, u, 'big'); floatText(t, txt, 'sup'); burstAt(t.gx, t.gy, .5, col, 14, { spd: 1.6, up: 1.2 }); sfx.hit(); return; }
  damage(t, A, u); sfx.hit(); burstAt(t.gx, t.gy, .5, col, 8, { glow: true, spd: 1.3 });
  if (sp === 'burn') { if (t.alive) fixBurn(u, t, 10 * k, 0, 2); return; }
  if (sp === 'para') { if (t.alive) { t.stun = Math.max(t.stun || 0, 1.5); t.stunKind = 'para'; t.move = null; floatText(t, txt, 'sup'); } return; }
  if (sp === 'boom') {
    sfx.boom(); shake = Math.max(shake, 3); fxs.push({ gx: t.gx, gy: t.gy, r: 1.3, color: col, t: 0, dur: .4 }); burstAt(t.gx, t.gy, .5, '#ffcf3a', 14, { glow: true, spd: 2, up: 1.6 });
    const c = cellOf(t);
    for (const w of enemiesOf(u)) { if (w === t) continue; const q = cellOf(w); if (Math.max(Math.abs(q.c - c.c), Math.abs(q.r - c.r)) <= 1) { damage(w, 20 * k, u, 'big'); burstAt(w.gx, w.gy, .5, col, 8, { glow: true, spd: 1.5 }); } }
  }
}
// ── EFECTOS 3D (modelos de Blender en assets/models/fx): van en la escena 3D, así se tapan bien con los personajes
const W3 = (gx, gy, h = 0) => new THREE.Vector3(gx - 2.5, h, 4 - gy);
/* =========================================================
   BATISKO (científico de cuevas en su robot acuático). Todo el aspecto viene de piezas 3D hechas en Blender
   (tools/blender/fx_batisko.py): fx_burbuja (burbuja de jabón de cara a la cámara), fx_torpedo, fx_lago, fx_corona y fx_cristal.
   Básico: torpedo de burbuja (55, 2 casillas) que deja 1 punto de presión; con 3 (★2: 2) el rival implosiona (60 y frenado 1 s).
   Súper: inundación (lago 3×3, ★2 4×4, 4 s): los rivales dentro van un 40 % más lentos y ganan 1 de presión por segundo;
   Batisko se sumerge 1,5 s al entrar en su lago (no le pueden atacar). Habilidad: muestra recogida (+5 % de daño por rival
   eliminado, máx. 3, toda la partida). ★3: la implosión suelta esquirlas de cristal (30) a los rivales pegados.
   ========================================================= */
const BAT_IMPL = 60, BAT_SHARD = 30;
const presCap = src => (src && src.level >= 2 ? 2 : 3);
function batBubble(pos, size, o = {}) {   // burbuja suelta: sube, se mece y se desvanece (estelas, espuma)
  const P = pos.clone(), v = o.vel || new THREE.Vector3(vrand(-.15, .15), vrand(.35, .7), vrand(-.15, .15)), ph = Math.random() * 6.283;
  return fx3('fx_burbuja', { dur: o.dur || vrand(.45, .8), tick(p, m, k, dt) {
    if (!p.c) { m.material.color.set(o.col || 0xbff4ff); p.c = 1; }
    P.addScaledVector(v, dt); m.position.set(P.x + Math.sin(p.t * 9 + ph) * .012, P.y, P.z); m.quaternion.copy(_camQ());
    m.scale.setScalar(size * (.6 + .4 * Math.min(1, k * 5)) * (1 + k * .25)); m.material.opacity = k < .75 ? 1 : 1 - (k - .75) / .25;
  } });
}
function batSplash(C, s = 1, col = 0xbff4ff) {   // la burbuja revienta: corona de agua, destello, gotas y burbujitas
  fx3('fx_corona', { dur: .42, tick(p, m, k) { if (!p.c) { m.material.color.set(col); p.c = 1; } m.position.set(C.x, Math.max(.02, C.y - .18 * s), C.z); m.rotation.set(0, k * .6, 0); const e = 1 - Math.pow(1 - k, 2.2); m.scale.set(s * (.35 + .55 * e), s * (.5 + .9 * e) * (1 - k * .5), s * (.35 + .55 * e)); m.material.opacity = 1 - k * k; } });
  fx3('fx_destello', { add: true, dur: .2, tick(p, m, k) { if (!p.c) { m.material.color.set(0xa8f2ff); p.c = 1; } m.position.copy(C); m.quaternion.copy(_camQ()); m.scale.setScalar(s * .55 * (1 - k * .5)); m.material.opacity = 1 - k; } });
  for (let i = 0; i < Math.round(7 * s); i++) { const an = Math.random() * 6.283, sp = vrand(.6, 1.4) * s; fxDrop('fx_gota', C, new THREE.Vector3(Math.cos(an) * sp, vrand(1.2, 2.2) * s, Math.sin(an) * sp), vrand(.018, .03), i < 3 ? 'fx_charco' : null, vrand(.05, .08)); }
  for (let i = 0; i < 5; i++) batBubble(C.clone().add(new THREE.Vector3(vrand(-.12, .12), vrand(-.05, .1), vrand(-.12, .12))), vrand(.035, .06) * s);
}
function batiskoTorpedo(u, t) {
  schedule(.18, () => {
    if (!u.alive || !t.alive) return; sfx.shoot();
    const A = muzzleOf(u, t, .32), B = chestOf(t, .36), dur = Math.max(.22, (W3(u.gx, u.gy, .36).distanceTo(B) - .2) / 4.6)   /* la duración decide cuándo pega: solo con posiciones de la partida, nunca con huesos del modelo */, dir = B.clone().sub(A).normalize();
    burstAt(u.gx, u.gy, .35, '#bff4ff', 4, { spd: .8, up: .5, life: .3 });
    const snow = skinId(u) === 'nieve', S = 'fx_torpedo'; let trail = 0; const pos = new THREE.Vector3();
    const ball = snow ? snowBall() : null; if (ball) B3.scene.add(ball);
    // el torpedo va dentro de la burbuja; la burbuja es otra pieza que lo sigue
    const bub = fx3('fx_burbuja', { dur: dur, tick(p, m, k) { if (!p.c) { m.material.color.set(snow ? 0x7ccaff : 0xc9f6ff); p.c = 1; } m.position.copy(pos); m.quaternion.copy(_camQ()); const w = 1 + Math.sin(p.t * 30) * .06; m.scale.set(.3 * w, .3 / w, .3); } });
    fx3(S, { dur, tick(p, m, k, dt) {
      const e = k; pos.copy(A).lerp(B, e); pos.y += Math.sin(e * Math.PI) * .18;   // arco suave
      m.position.copy(pos); m.lookAt(B.x, pos.y, B.z); m.rotateZ(p.t * 14); m.scale.setScalar(.36);
      if (ball) { m.visible = false; ball.position.copy(pos); ball.rotation.set(p.t * 11, p.t * 7, 0); }
      trail += dt; while (trail > .028) { trail -= .028; batBubble(pos.clone().addScaledVector(dir, -.08), vrand(.025, .045), { dur: vrand(.35, .6), col: snow ? 0x9fdcff : 0xbff4ff }); }
      if (snow && vrand(0, 1) < .5) burstAt(pos.x + 2.5, 4 - pos.z, pos.y, '#ffffff', 1, { spd: .3, up: .2, g: .8, life: .5, size: .045 });
    }, end() {
      bub.kill = true; batSplash(B, .8, snow ? 0x9fdcff : 0xbff4ff);
      if (ball) { B3.scene.remove(ball); ball.userData.dispose(); iceShards(B.x + 2.5, 4 - B.z, B.y, 5, .07); burstAt(B.x + 2.5, 4 - B.z, B.y, '#ffffff', 14, { spd: 1.8, up: 1.4, g: 3, size: .09 }); }
      if (!t.alive) return;
      damage(t, basicDmg(u), u); charge(u); sfx.hit();
      if (t.alive) addPressure(t, u, 1);
    } });
  });
}
// presión: burbujitas que giran encima del rival; al llenarse, implosiona
function addPressure(v, src, n) {
  if (!v.alive || n <= 0) return;
  v.pres = (v.pres || 0) + n; v.presSrc = src; const cap = presCap(src);
  for (let i = 0; i < 3; i++) if (!v.presFx || !v.presFx[i] || v.presFx[i].done) { if (i < Math.min(v.pres, cap)) presBubble(v, i); }
  if (v.pres >= cap) { v.pres = 0; schedule(.12, () => implode(v, src)); }
}
function presBubble(v, i) {
  v.presFx = v.presFx || []; const cap0 = presCap(v.presSrc);
  v.presFx[i] = fx3('fx_burbuja', { dur: 600, tick(p, m, k, dt) {
    if (!v.alive || (v.pres || 0) <= i || G.state !== 'fight') { p.kill = true; return; }
    if (!p.c) { m.material.color.set(skinId(v.presSrc) === 'nieve' ? 0x8ccfff : 0x8fe8ff); p.c = 1; p.g = 0; }
    p.g = Math.min(1, p.g + dt * 6); const cap = presCap(v.presSrc), an = sim.t * 3.2 + i * 6.283 / cap;
    m.position.copy(W3(v.gx + Math.cos(an) * .3, v.gy + Math.sin(an) * .3, .85 + Math.sin(sim.t * 5 + i) * .04)); m.quaternion.copy(_camQ());
    m.scale.setScalar(.13 * (1 - Math.pow(1 - p.g, 3)) * (1 + .08 * Math.sin(sim.t * 11 + i)));
  } });
}
function implode(v, src) {
  if (!v.alive) return;
  const C = chestOf(v, .5), k = src ? (1 + .05 * (src.samples || 0)) * (src.atk / CHARS.batisko.atk) : 1;
  // las burbujas de presión se aplastan hacia el centro y todo revienta hacia dentro y luego hacia fuera
  for (let i = 0; i < 3; i++) { const an = i * 2.094, O = W3(v.gx + Math.cos(an) * .3, v.gy + Math.sin(an) * .3, .85);
    fx3('fx_burbuja', { dur: .14, tick(p, m, kk) { if (!p.c) { m.material.color.set(0x8fe8ff); p.c = 1; } m.position.copy(O).lerp(C, kk * kk); m.quaternion.copy(_camQ()); m.scale.setScalar(.09 * (1 - kk * .7)); } }); }
  fx3('fx_onda', { add: true, dur: .16, tick(p, m, kk) { if (!p.c) { m.material.color.set(skinId(src) === 'nieve' ? 0xa8d8ff : 0x7fe6ff); p.c = 1; } m.position.copy(C); m.quaternion.copy(_camQ()); m.scale.setScalar(1.1 * (1 - kk) + .05); m.material.opacity = .4 + kk * .6; } });
  schedule(.15, () => {
    sfx.boom(); shake = Math.max(shake, 3); const snow = skinId(src) === 'nieve'; batSplash(C, 1.35, snow ? 0xa6e0ff : 0xd6f8ff);
    if (snow) { iceShards(v.gx, v.gy, .5, 9, .09); burstAt(v.gx, v.gy, .7, '#ffffff', 22, { spd: 2.4, up: 1.4, g: 2.5, size: .08 }); }
    fx3('fx_onda', { add: true, dur: .4, tick(p, m, kk) { if (!p.c) { m.material.color.set(0x4fd0ff); p.c = 1; } m.position.copy(W3(v.gx, v.gy, .04)); m.rotation.set(-Math.PI / 2, 0, 0); m.scale.setScalar(.3 + 1.5 * (1 - Math.pow(1 - kk, 2.5))); m.material.opacity = 1 - kk; } });
    fxDecal('fx_charco', v.gx, v.gy, .5, 1.2, { hold: .4 });
    if (!v.alive) return;
    floatText(v, '¡Implosión!', 'sup'); damage(v, BAT_IMPL * k, src, 'big'); v.wetT = Math.max(v.wetT || 0, 1);
    if (src && src.level >= 3) for (const w of units) if (w.alive && w.team !== v.team && w !== v && cheb(w, v) <= 1) crystalShard(v, w, src, BAT_SHARD * k);
  });
}
function crystalShard(from, to, src, dmg) {   // ★3: esquirla de amatista que sale disparada del que implosiona
  const A = chestOf(from, .5), B = chestOf(to, .35), sp = rand(-.4, .4);
  fx3('fx_cristal', { dur: .26, tick(p, m, k) {
    m.position.copy(A).lerp(B, k); m.position.y += Math.sin(k * Math.PI) * .35; m.lookAt(B); m.rotateX(Math.PI / 2); m.rotateY(p.t * 18 + sp); m.scale.setScalar(.16);
  }, end() { if (to.alive) { damage(to, dmg, src); burstAt(to.gx, to.gy, .4, '#c77dff', 8, { glow: true, spd: 1.4 }); } } });
}
// súper: inundación. Elige el cuadro (3×3, ★2 4×4) con más rivales dentro.
function batiskoFlood(u, L, A) {
  const N = L >= 2 ? 4 : 3, foes = enemiesOf(u);
  let best = null, bn = -1;
  for (let c0 = 0; c0 <= COLS - N; c0++) for (let r0 = 0; r0 <= ROWS - N; r0++) {
    let n = 0, d = 0; for (const v of foes) if (v.c >= c0 && v.c < c0 + N && v.r >= r0 && v.r < r0 + N) n++;
    for (const v of foes) d += Math.hypot(v.c - (c0 + N / 2 - .5), v.r - (r0 + N / 2 - .5));
    const sc = n * 1000 - d; if (sc > bn) { bn = sc; best = [c0, r0]; }
  }
  if (!best) return;
  const lk = { c0: best[0], r0: best[1], N, team: u.team, src: u, k: A / CHARS.batisko.atk, t: 0, dur: 4.35, tickP: 0, dived: new Set() };
  (sim.lakes || (sim.lakes = [])).push(lk); dia(u, 'batisko');
  const cx = lk.c0 + N / 2, cy = lk.r0 + N / 2;
  const snow = skinId(u) === 'nieve';
  schedule(.3, () => { sfx.boom(); shake = Math.max(shake, 4); batSplash(W3(cx, cy, .25), 2.2, snow ? 0x9fdcff : 0xbff4ff); if (snow) { iceShards(cx, cy, .3, 14, .1); burstAt(cx, cy, 1, '#ffffff', 34, { spd: 3, up: .8, g: 1.5, life: 1.2, size: .05 }); } });
  if (snow) iceLake(lk, cx, cy);
  else fx3('fx_lago', { dur: lk.dur, tick(p, m, k) {
    const e = Math.min(1, p.t / .35), out = p.t > lk.dur - .4 ? (lk.dur - p.t) / .4 : 1;
    m.position.copy(W3(cx, cy, .025 + Math.sin(p.t * 2.2) * .004)); m.rotation.set(0, Math.sin(p.t * .7) * .015, 0);
    m.scale.set(N * (.55 + .45 * (1 - Math.pow(1 - e, 3))) * .98, 1 + Math.sin(p.t * 3) * .3, N * (.55 + .45 * (1 - Math.pow(1 - e, 3))) * .98);
    m.material.opacity = Math.max(0, out) * (.92 + .08 * Math.sin(p.t * 4));
    // ondas y burbujas que suben del fondo del lago
    if (vrand(0, 1) < .25) { const x = lk.c0 + vrand(.3, N - .3), y = lk.r0 + vrand(.3, N - .3);
      fx3('fx_onda', { add: true, dur: .7, tick(q, mm, kk) { if (!q.c) { mm.material.color.set(0x9ff0ff); q.c = 1; } mm.position.copy(W3(x, y, .04)); mm.rotation.set(-Math.PI / 2, 0, 0); mm.scale.setScalar(.08 + .3 * kk); mm.material.opacity = (1 - kk) * .5 * Math.max(0, out); } }); }
    if (vrand(0, 1) < .3) batBubble(W3(lk.c0 + vrand(.3, N - .3), lk.r0 + vrand(.3, N - .3), .05), vrand(.03, .06), { vel: new THREE.Vector3(0, vrand(.4, .8), 0) });
  } });
}
// Batisko de nieve: su bola de nieve y su lago helado (un cuadrado que tapa exactamente sus casillas)
function snowBall() {
  const g = new THREE.Group(), geo = new THREE.IcosahedronGeometry(.11, 1), mat = new THREE.MeshBasicMaterial({ color: 0xf4fbff }), mat2 = new THREE.MeshBasicMaterial({ color: 0xa9d8ff, wireframe: true });
  const out = new THREE.Mesh(geo, mat2); out.scale.setScalar(1.04); g.add(new THREE.Mesh(geo, mat), out);
  g.userData.dispose = () => { geo.dispose(); mat.dispose(); mat2.dispose(); }; return g;
}
let _lakeTex = null;
function lakeTexture() {   // el lago helado y la burbuja salen de la imagen que pasó el usuario
  if (!_lakeTex) { _lakeTex = new THREE.TextureLoader().load('assets/lago_hielo.webp'); _lakeTex.colorSpace = THREE.SRGBColorSpace; }
  return _lakeTex;
}
let _iceBubTex = null;
function iceBubble(x, y) {
  if (!_iceBubTex) { _iceBubTex = new THREE.TextureLoader().load('assets/burbuja_hielo.webp'); _iceBubTex.colorSpace = THREE.SRGBColorSpace; }
  const mat = new THREE.SpriteMaterial({ map: _iceBubTex, transparent: true, depthWrite: false }), sp = new THREE.Sprite(mat), s = vrand(.1, .2), up = vrand(.35, .7);
  sp.position.copy(W3(x, y, .08)); sp.scale.setScalar(s); sp.userData.dispose = () => mat.dispose(); B3.scene.add(sp);
  sim.proj.push({ free: true, quiet: true, mesh: sp, t: 0, upd(p, dt) { p.t += dt; sp.position.y += up * dt; mat.opacity = .9 * Math.max(0, 1 - p.t / 1.1); if (p.t >= 1.1) { p.done = true; dropMesh(p); } } });
}
function iceLake(lk, cx, cy) {
  const geo = new THREE.PlaneGeometry(1, 1), mat = new THREE.MeshBasicMaterial({ map: lakeTexture(), transparent: true, depthWrite: false }), mesh = new THREE.Mesh(geo, mat);
  geo.rotateX(-Math.PI / 2); mesh.position.copy(W3(cx, cy, .022)); mesh.userData.dispose = () => { geo.dispose(); mat.dispose(); }; B3.scene.add(mesh);
  sim.proj.push({ free: true, quiet: true, mesh, t: 0, upd(p, dt) {
    p.t += dt; const e = 1 - Math.pow(1 - Math.min(1, p.t / .35), 3), out = p.t > lk.dur - .4 ? Math.max(0, (lk.dur - p.t) / .4) : 1;
    mesh.scale.setScalar(lk.N * (.55 + .45 * e)); mat.opacity = .93 * out;
    if (vrand(0, 1) < dt * 14) burstAt(lk.c0 + vrand(.2, lk.N - .2), lk.r0 + vrand(.2, lk.N - .2), vrand(.6, 1.2), '#ffffff', 1, { spd: .15, up: 0, g: .9, life: 1, size: .045 });   // nieva sobre el lago
    if (vrand(0, 1) < dt * 7 && p.t < lk.dur - .8) iceBubble(lk.c0 + vrand(.3, lk.N - .3), lk.r0 + vrand(.3, lk.N - .3));
    if (p.t >= lk.dur) { p.done = true; dropMesh(p); }
  } });
}
function inLake(lk, v) { return v.c >= lk.c0 && v.c < lk.c0 + lk.N && v.r >= lk.r0 && v.r < lk.r0 + lk.N; }
function batiskoTick(dt) {
  for (const u of units) {
    if (u.wetT > 0) u.wetT -= dt;
    if (u.diveT > 0) u.diveT -= dt;
    const want = u.diveT > 0 ? 1 : 0; u.diveV = (u.diveV || 0) + (want - (u.diveV || 0)) * Math.min(1, dt * 7);
  }
  if (!sim.lakes) return;
  for (const lk of sim.lakes) {
    lk.t += dt; if (lk.t < .3 || lk.t > lk.dur - .3) continue;
    lk.tickP += dt; const pulse = lk.tickP >= 1; if (pulse) lk.tickP -= 1;
    for (const v of units) {
      if (!v.alive || !inLake(lk, v)) continue;
      if (v.team !== lk.team) { if (vuela(v)) continue; v.wetT = Math.max(v.wetT || 0, .15); if (pulse) addPressure(v, lk.src, 1); }
      else if (v === lk.src && v.type === 'batisko' && !lk.dived.has(v)) {   // se sumerge en su lago: 1,5 s sin que le puedan atacar
        lk.dived.add(v); v.diveT = 1.5; floatText(v, '¡Inmersión!', 'sup'); batSplash(chestOf(v, .3), 1.2);
      }
    }
  }
  sim.lakes = sim.lakes.filter(l => l.t < l.dur);
}
function batiskoSample(u) {   // muestra recogida: +5 % de daño por rival eliminado (máx. 3), toda la partida
  if ((u.samples || 0) >= 3) return;
  u.samples = (u.samples || 0) + 1; floatText(u, '¡Muestra ' + u.samples + '/3!', 'sup');
  const C = chestOf(u, .9);
  fx3('fx_cristal', { dur: .7, tick(p, m, k) { m.position.copy(C); m.position.y += k * .35; m.rotation.set(0, p.t * 6, 0); m.scale.setScalar(.2 * Math.sin(Math.min(1, k * 1.4) * Math.PI / 2) * (k > .8 ? (1 - k) / .2 : 1)); } });
  burstAt(u.gx, u.gy, .8, '#c77dff', 12, { glow: true, spd: 1.2, up: 1.6 });
}
/* E.I.V. (Los Visitantes, coste 5): comandante alien en su ovni. Básico «Rayo tractor»: rayo rojo desde la torreta a 3 casillas
   en línea recta; cada golpe seguido al mismo rival pega un 10 % más (hasta +30 %). Súper «Formación de ataque»: alerta roja sobre el
   rival con más vida, bajan 2 ovnis a sus lados (★3: un 3.º detrás) y disparan a la vez con E.I.V. → daño ×3 (★2 los ovnis ×1,2).
   Piezas 3D: tools/blender/eiv_fx.py (eiv_ovni, fx_eiv_alerta, fx_eiv_mira, fx_eiv_haz, fx_eiv_hex, fx_eiv_carga). */
const EIV_ROJO = 0xff1a2a, EIV_CLARO = 0xffe6e8, EIV_MUS = 0xb02cff, esMus = u => !!(unitSkin(u) || {}).musica;   // E.I.V. musical: rayo sonoro morado, notas y altavoces en vez de ovnis
const eivHidden = t => !t || !t.alive || t.diveT > 0 || t.moltT > 0;
// rayo tractor en 3D: haz con pulsos en V, núcleo blanco, aros hexagonales que viajan hasta el rival, carga en la salida e impacto
function eivBeam(A, B, o = {}) {
  const L = Math.max(.05, A.distanceTo(B)), w = o.w || .075, dur = o.dur || .34, EIV_RED = o.mus ? EIV_MUS : EIV_ROJO, EIV_CORE = o.mus ? 0xffe6ff : EIV_CLARO;
  const g = new THREE.Group(); g.position.copy(A); g.lookAt(B);
  const h1 = fxm('fx_eiv_haz', EIV_RED, true, .95), h2 = fxm('fx_eiv_haz', EIV_RED, true, .5), nuc = fxm('fx_laser_nucleo', EIV_CORE, true, 1);
  h2.rotation.z = .4; g.add(h1, h2, nuc);
  const hex = [0, 1, 2, 3, 4].map(() => { const r = fxm(o.mus ? 'fx_anillo' : 'fx_eiv_hex', o.mus ? 0xff6cf4 : 0xff5060, true, .9); g.add(r); return r; });
  const ch = fxm('fx_eiv_carga', o.mus ? 0xc850ff : 0xff3848, true, 1), fA = fxm('fx_destello', EIV_RED, true, 1), fB = fxm('fx_destello', EIV_RED, true, 1), fB2 = fxm('fx_destello', EIV_CORE, true, 1), ond = fxm('fx_onda', EIV_RED, true, .9);
  for (const f of [ch, fA]) { f.position.copy(A); f.material.depthTest = false; f.renderOrder = 5; } for (const f of [fB, fB2, ond]) f.position.copy(B);
  const all = [h1, h2, nuc, ...hex, ch, fA, fB, fB2, ond]; B3.scene.add(g, ch, fA, fB, fB2, ond);
  const mesh = new THREE.Group(); mesh.userData.dispose = () => { for (const m of all) m.material.dispose(); B3.scene.remove(g, ch, fA, fB, fB2, ond); };
  sim.proj.push({ free: true, quiet: true, mesh, t: 0, upd(p, dt) {
    p.t += dt; const k = Math.min(1, p.t / dur), head = Math.min(1, p.t / .07), on = Math.min(1, p.t / .04), off = k < .6 ? 1 : Math.pow(1 - (k - .6) / .4, 1.5);
    const fl = 1 + Math.sin(p.t * 90) * .1 + Math.sin(p.t * 31) * .06, W = w * on * off, Lz = L * head, q = _camQ();
    h1.scale.set(W * 3.4 * fl, W * 3.4 * fl, Lz); h2.scale.set(W * 5.6, W * 5.6, Lz); nuc.scale.set(W * .55, W * .55, Lz); h1.rotation.z = p.t * 6;
    hex.forEach((r, i) => { const f = (p.t * 3.2 + i / 5) % 1; r.position.z = Lz * f; r.scale.setScalar(W * (2.2 - f * .9)); r.rotation.z = p.t * 7 + i * .5; r.material.opacity = .95 * Math.sin(f * Math.PI) * off; });
    for (const f of [ch, fA, fB, fB2, ond]) f.quaternion.copy(q);
    ch.rotateZ(p.t * 14); ch.scale.setScalar(w * (2.8 + Math.sin(p.t * 60) * .5) * on * off); fA.scale.setScalar(w * 5 * fl * on * off); fA.rotateZ(p.t * 3);
    const hb = head >= 1 ? Math.min(1, (p.t - .07) / .03) : 0; fB.scale.setScalar(w * 7.5 * fl * hb * off); fB2.scale.setScalar(w * 3.4 * hb * off); fB.rotateZ(-p.t * 4);
    const ok = Math.max(0, (p.t - .07) / .25); ond.scale.setScalar(w * (2 + ok * 10)); ond.material.opacity = .9 * Math.max(0, 1 - ok) * hb;
    if (k >= 1) { p.done = true; dropMesh(p); }
  } });
  schedule(.07, () => laserSparks(B, EIV_RED, o.sparks ?? 8));
  if (o.mus) schedule(.07, () => { for (let i = 0; i < (o.sparks > 8 ? 6 : 3); i++) fxNota(B.x + 2.5, 4 - B.z, B.y, ['#c04aff', '#ff5cf0', '#7fe8ff'][i % 3], i + (B.x * 3 | 0), { size: .2, dur: .7, up: .7, spd: .5 }); });
}
function eivBasic(u, t) {
  schedule(.18, () => {
    if (!u.alive || eivHidden(t)) return;
    u.eivN = u.eivT === t ? Math.min(3, (u.eivN || 0) + 1) : 0; u.eivT = t;   // fija el blanco: +10 % por golpe seguido (máx. +30 %)
    eivBeam(muzzleOf(u, t, .4), chestOf(t, .4), { w: .06 + u.eivN * .008, mus: esMus(u) }); sfx.shoot();
    damage(t, basicDmg(u) * (1 + .1 * u.eivN), u); charge(u);
    burstAt(t.gx, t.gy, .5, esMus(u) ? '#c04aff' : '#ff3a4a', 6 + u.eivN * 2, { glow: true, spd: 1.4 });
  });
}
// súper: alerta + mira sobre el rival, bajan los ovnis a sus lados y disparan todos a la vez (a los 0,75 s, como la animación)
function eivSuper(u, t, L, A) {
  const foes = enemiesOf(u).filter(v => !eivHidden(v) && !v.summon);
  let tg = foes.sort((a, b) => b.hp - a.hp)[0] || (eivHidden(t) ? null : t); if (!tg) return;
  const mus = esMus(u), EIV_RED = mus ? EIV_MUS : EIV_ROJO; floatText(tg, mus ? '¡Sube el bajo!' : '¡ALERTA!', 'sup');
  // triángulo de alerta que parpadea encima del rival y mira roja en el suelo
  fx3(mus ? 'fx_nota' : 'fx_eiv_alerta', { dur: .85, tick(p, m, k) { const [x, y] = sPos(tg); m.position.copy(W3(x, y, 1.55 + Math.sin(p.t * 9) * .05)); m.quaternion.copy(_camQ()); if (mus) m.material.color.set('#d06aff');
    const pop = Math.min(1, p.t / .12), s = .5 * (pop < 1 ? pop * 1.25 : 1 + Math.sin(p.t * 28) * .06); m.scale.setScalar(s * (k > .85 ? (1 - k) / .15 : 1));
    m.material.opacity = (Math.floor(p.t * 10) % 2 ? .55 : 1); } });
  fx3('fx_eiv_mira', { add: true, dur: 1, tick(p, m, k) { if (!p.c) { m.material.color.set(EIV_RED); p.c = 1; } const [x, y] = sPos(tg); m.position.copy(W3(x, y, .03)); m.rotation.set(-Math.PI / 2, 0, p.t * 2.5);
    m.scale.setScalar(.95 - .35 * Math.min(1, p.t / .7) + Math.sin(p.t * 20) * .02); m.material.opacity = (k < .8 ? 1 : (1 - k) / .2) * (.75 + .25 * Math.sin(p.t * 25)); } });
  for (let i = 0; i < 3; i++) schedule(i * .2, () => { sfxCat = 'chars'; tone(mus ? [110, 147, 196][i] : 1250, mus ? .16 : .1, mus ? 'sawtooth' : 'square', .035, .8); });   // pitido de alarma
  // ovnis: 2 a los lados (perpendicular a la línea E.I.V. → rival) y a ★3 uno detrás
  const [ux, uy] = sPos(u), [x0, y0] = sPos(tg), dx = x0 - ux, dy = y0 - uy, dl = Math.hypot(dx, dy) || 1, nx = dx / dl, ny = dy / dl;
  const spots = [[-ny, nx], [ny, -nx]]; if (L >= 3) spots.push([nx, ny]);
  const grp = new THREE.Group(); B3.scene.add(grp); const S = .62, ovs = [];
  for (const [ox, oy] of spots) {
    const m = mus ? createProp('kairo_altavoz', S * .95) : createProp('eiv_ovni', S), glow = fxm('fx_destello', EIV_RED, true, .8); glow.position.y = -.12; m.add(glow);
    grp.add(m); ovs.push({ m, glow, ox: ox * 1.15, oy: oy * 1.15, ph: RND() * 6 });
  }
  const mul = L >= 2 ? 1.2 : 1;
  grp.userData.dispose = () => { for (const o of ovs) { o.m.userData.dispose && o.m.userData.dispose(); o.glow.material.dispose(); } };
  const tip = new THREE.Vector3(), aim = new THREE.Vector3();
  const p = { free: true, quiet: true, mesh: grp, t: 0, fired: false, upd(p, dt) {
    p.t += dt; const [x, y] = eivHidden(tg) ? [x0, y0] : sPos(tg), q = _camQ();
    for (const o of ovs) {
      const inK = 1 - Math.pow(1 - Math.min(1, p.t / .5), 3), outK = Math.max(0, (p.t - 1.05) / .45);
      const h = .62 + (1 - inK) * 3 + outK * outK * 3.5 + Math.sin(p.t * 5 + o.ph) * .04;
      o.m.position.copy(W3(x + o.ox, y + o.oy, h)); aim.copy(W3(x, y, h)); o.m.lookAt(aim); o.m.rotateY(p.t < .5 ? (1 - inK) * 6 : 0);
      o.m.rotateZ(Math.sin(p.t * 4 + o.ph) * .08); o.m.scale.setScalar((outK > 0 ? Math.max(.01, 1 - outK) : 1) * (mus ? 1 + .12 * Math.pow(1 - (p.t % .15) / .15, 2) : 1));
      o.glow.quaternion.copy(o.m.quaternion).invert().multiply(q); o.glow.scale.setScalar(.9 + Math.sin(p.t * 18 + o.ph) * .15 + (p.fired && p.t < 1 ? .6 : 0));
    }
    if (!p.fired && p.t >= .75) {
      p.fired = true; let v = tg; if (eivHidden(v)) v = enemiesOf(u).filter(e => !eivHidden(e)).sort((a, b) => b.hp - a.hp)[0];
      if (v) {
        const B = chestOf(v, .4);
        for (const o of ovs) { o.m.updateWorldMatrix(true, false); o.m.localToWorld(tip.set(0, -.06 * S, .62 * S)); eivBeam(alTablero(tip.clone()), B, { w: .055, dur: .32, sparks: 5, mus }); }
        if (u.alive) eivBeam(muzzleOf(u, v, .4), B, { w: .085, dur: .38, sparks: 10, mus });
        const tot = (u.alive ? 1 : 0) + ovs.length * mul;
        schedule(.07, () => { if (!eivHidden(v)) { damage(v, A * tot, u, '', true); burstAt(v.gx, v.gy, .6, mus ? '#d04aff' : '#ff2a3a', 18, { glow: true, spd: 2.2, up: 1.6 }); shake = Math.max(shake, 6); sfx.boom(); } });
      }
    }
    if (p.t >= 1.5) { p.done = true; dropMesh(p); }
  } };
  sim.proj.push(p); p.upd(p, 0);
}
/* WILLSON (Brigada del Fogón, coste 2): camarero de galleta. Básico: plato volador (2 casillas). Súper: café al aliado con menos vida
   (cura 25 % y +25 % de velocidad de ataque 3 s; ★3 a 2 aliados). Galleta rota (★2): al caer deja 3 migas que curan un 10 % al aliado que las pise. */
const WILLSON_HEAL = .25;
function willsonPlate(u, t) {
  schedule(.2, () => {
    if (!u.alive || !t.alive) return; sfx.shoot(); const cav = esCueva(u);
    const mesh = createProp(cav ? 'cav_plato' : 'willson_plato', cav ? .36 : .3); B3.scene.add(mesh);
    const [x0, y0] = sPos(u), d = Math.max(1, manh(u, cellOf(t)));
    const p = { free: true, quiet: true, mesh, t: 0, dur: Math.max(.22, d / 7), upd(p, dt) {
      p.t += dt; const k = Math.min(1, p.t / p.dur), [tx, ty] = sPos(t);
      mesh.position.copy(W3(x0 + (tx - x0) * k, y0 + (ty - y0) * k, .55 + Math.sin(k * Math.PI) * .2)); mesh.rotation.set(.3, p.t * 22, 0);
      if (k >= 1) {
        p.done = true; dropMesh(p);
        if (t.alive && !(t.diveT > 0 || t.moltT > 0)) { damage(t, basicDmg(u), u); charge(u); sfx.hit(); if (cav) lascas(t.gx, t.gy, .5, 9); else { burstAt(t.gx, t.gy, .5, '#fff4e6', 9, { spd: 1.5, up: 1.4 }); burstAt(t.gx, t.gy, .5, '#8a1420', 4, { spd: 1.2, up: 1 }); } }
      }
    } };
    sim.proj.push(p); p.upd(p, 0);
  });
}
function willsonCoffee(u, L) {
  const mates = units.filter(v => v.alive && v.team === u.team && !v.ingr && v.maxHp > 0).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp).slice(0, L >= 3 ? 2 : 1);
  floatText(u, '¡Marchando!', 'sup');
  for (const v of mates) {
    const mesh = createProp(esCueva(u) ? 'cav_cafe' : 'willson_cafe', esCueva(u) ? .42 : .32); B3.scene.add(mesh);
    const [x0, y0] = sPos(u);
    const p = { free: true, quiet: true, mesh, t: 0, dur: .55, upd(p, dt) {
      p.t += dt; const k = Math.min(1, p.t / p.dur), [tx, ty] = sPos(v);
      mesh.position.copy(W3(x0 + (tx - x0) * k, y0 + (ty - y0) * k, .7 + Math.sin(k * Math.PI) * .9)); mesh.rotation.set(0, p.t * 4, 0);
      if (RND() < .35) burstAt(x0 + (tx - x0) * k, y0 + (ty - y0) * k, .9, '#f4efe8', 1, { spd: .1, up: .5, life: .4, g: -1 });
      if (k >= 1) {
        p.done = true; dropMesh(p); if (!v.alive) return; dia(u, 'willson');
        const h = Math.min(v.maxHp - v.hp, Math.round(v.maxHp * WILLSON_HEAL)); if (h > 0) { v.hp += h; floatText(v, '+' + h, 'heal'); }
        const d = v.as - v.as / 1.25; v.as -= d; schedule(3, () => { v.as += d; });
        floatText(v, '☕ ¡Café!', 'sup'); sfx.merge();
        burstAt(v.gx, v.gy, .6, '#9dffb0', 12, { glow: true, spd: .9, up: 2.2, g: -2 }); burstAt(v.gx, v.gy, .9, '#c8864a', 8, { spd: .8, up: 1.6 });
      }
    } };
    sim.proj.push(p); p.upd(p, 0);
  }
}
function willsonCrumbs(t) {
  const c0 = cellOf(t), free = [];
  for (let rr = 1; rr <= 2 && free.length < 3; rr++)
    for (let c = c0.c - rr; c <= c0.c + rr; c++) for (let r = c0.r - rr; r <= c0.r + rr; r++)
      if (c >= 0 && c < COLS && r >= 0 && r < ROWS && Math.max(Math.abs(c - c0.c), Math.abs(r - c0.r)) === rr && !occ.has(key(c, r)) && !sim.blocks.has(key(c, r)) && !sim.proj.some(p => p.miga && !p.done && p.c === c && p.r === r)) free.push([c, r]);
  const cav = esCueva(t); if (cav) lascas(t.gx, t.gy, .6, 20); else { burstAt(t.gx, t.gy, .6, '#c8742a', 22, { spd: 2, up: 2.2 }); burstAt(t.gx, t.gy, .7, '#fff4e6', 10, { spd: 1.6, up: 2 }); }
  for (const [c, r] of shuffle(free).slice(0, 3)) {
    const mesh = createProp(cav ? 'cav_carne' : 'willson_miga', cav ? .4 : .22); B3.scene.add(mesh);
    const b = { free: true, quiet: true, miga: true, team: t.team, mesh, c, r, gx: c + .5, gy: r + .5, t0: sim.t,
      upd(p) { mesh.position.copy(W3(p.gx, p.gy, .1 + Math.abs(Math.sin((sim.t - p.t0) * 3)) * .05)); mesh.rotation.set(0, (sim.t - p.t0) * 1.5, 0); } };
    b.upd(b); sim.proj.push(b);
  }
}
function willsonTick() {
  for (const p of sim.proj) {
    if (!p.miga || p.done) continue;
    const w = units.find(v => v.alive && v.team === p.team && cellOf(v).c === p.c && cellOf(v).r === p.r);
    if (!w) continue;
    p.done = true; dropMesh(p);
    const h = Math.min(w.maxHp - w.hp, Math.round(w.maxHp * .1)); if (h > 0) { w.hp += h; floatText(w, '+' + h, 'heal'); }
    burstAt(p.gx, p.gy, .3, '#c8742a', 10, { spd: 1.2, up: 1.6 }); burstAt(w.gx, w.gy, .5, '#9dffb0', 8, { glow: true, spd: .8, up: 2, g: -2 });
  }
}
/* DOLLIX (Circuito Prime, coste 2): muñeca robot. Básico: puño de muelle (2 casillas). Súper: hilos de marioneta (controla al rival).
   Juguete roto (★2): al caer, aturde 1 s a los rivales pegados. */
function dollixPunch(u, t) {
  u.spring = { t, life: .32 };
  schedule(.16, () => {
    if (!u.alive || !t.alive) return;
    damage(t, basicDmg(u), u); charge(u); sfx.hit(); burstAt(t.gx, t.gy, .45, '#ff3fa4', 8, { glow: true, spd: 1.3 });
  });
}
function dollixSuper(u, t, L) {
  if (!t || !t.alive) t = nearestEnemy(u); if (!t) return;
  const d = 3 * (t.boss ? .5 : 1);
  t.puppetT = d; t.puppetS = .42;   // puppetS: lo que se ven los hilos; al dar se sueltan y el control sigue
  t.puppetBy = u; if (!t.summon) dia(u, 'dollix', 1, t.type); t.puppetK = L >= 3 ? 1.25 : 1; t.lock = null;
  floatText(t, '¡Títere!', 'sup'); burstAt(t.gx, t.gy, .9, '#ff7ac8', 16, { glow: true, spd: 1.2, up: 1.6 });
}
// el rival controlado lucha para el equipo de Dollix: va a por el más cercano de los suyos y, en cuanto lo tiene a tiro, le pega (golpe directo con su daño básico)
function puppetAct(u, dt) {
  u.cd -= dt;
  if (u.move) { u.move.t += dt / (u.move.dur || u.ms); if (u.move.t >= 1) { u.c = u.move.c; u.r = u.move.r; u.stepRest = u.move.dur ? 0 : STEP_REST; u.move = null; } return; }   // acaba el paso que estaba dando
  if (u.stepRest > 0) u.stepRest -= dt;
  const mates = units.filter(v => v !== u && v.alive && v.team === u.team && !(v.diveT > 0 || v.moltT > 0)); if (!mates.length) return;
  const cerca = l => l.reduce((a, b) => manh(u, a) <= manh(u, b) ? a : b), v = cerca(mates), w = mates.filter(m => inRange(u, m));
  if (!w.length) {
    if (u.root > 0 || u.throned || u.def.fixed || u.boss || u.stepRest > 0) return;
    const s = nextStep(u, v); if (s) { u.prevStep = null; setOcc(u, s.c, s.r); u.move = { fc: u.c, fr: u.r, c: s.c, r: s.r, t: 0 }; } u.faceT = v; return;
  }
  const x = cerca(w); u.faceT = x; if (u.cd > 0) return;
  u.cd = u.as; u.rig.play('attack');
  schedule(.15, () => { if (!u.alive || !x.alive || !(u.puppetT > 0)) return; damage(x, basicDmg(u) * (u.puppetK || 1), u); sfx.hit(); burstAt(x.gx, x.gy, .5, '#ff7ac8', 8, { glow: true, spd: 1.2 }); });
}
function dollixBreak(t) {
  burstAt(t.gx, t.gy, .8, '#ff3fa4', 26, { glow: true, spd: 2.4, up: 2.6 }); burstAt(t.gx, t.gy, .8, '#ffe14a', 14, { glow: true, spd: 2, up: 2.2 }); shake = Math.max(shake, 5);
  for (const v of units) if (v.alive && v.team !== t.team && Math.abs(v.c - t.c) + Math.abs(v.r - t.r) === 1) { v.stun = Math.max(v.stun || 0, 1); v.stunKind = 'daze'; floatText(v, '¡Aturdido!', 'sup'); }
}
// hilos y muelle (se pintan encima del tablero)
const _skSpr = {}; const skinSprite = f => _skSpr[f] || (_skSpr[f] = Object.assign(new Image(), { src: f }));
function drawDollix(time) {
  if (G.state !== 'fight') { for (const u of units) if (u.puppetT || u.spring) { u.puppetT = 0; u.puppetBy = null; u.spring = null; } return; }   // fuera del combate no quedan hilos ni muelles colgando
  for (const u of units) {
    if (u.spring && u.spring.life > 0 && u.alive && u.spring.t) {
      const t = u.spring.t, k = 1 - u.spring.life / .32, e = k < .5 ? k * 2 : 2 - k * 2;   // sale y vuelve
      const x0 = u.sx, y0 = u.top + (u.sy - u.top) * .55, x1 = t.sx, y1 = t.top + (t.sy - t.top) * .55, X = x0 + (x1 - x0) * e, Y = y0 + (y1 - y0) * e;
      const n = 10, dx = X - x0, dy = Y - y0, L = Math.hypot(dx, dy) || 1, px = -dy / L * 5, py = dx / L * 5;
      fx.strokeStyle = '#c9c9d6'; fx.lineWidth = 2.5; fx.beginPath(); fx.moveTo(x0, y0);
      for (let i = 1; i <= n; i++) { const f = i / n, s = i === n ? 0 : (i % 2 ? 1 : -1); fx.lineTo(x0 + dx * f + px * s, y0 + dy * f + py * s); }
      fx.stroke();
      const mk = (unitSkin(u) || {}).muelle, im = mk && skinSprite(mk);
      if (im && im.complete && im.naturalWidth) { fx.save(); fx.translate(X, Y); fx.rotate(Math.sin(time * 9) * .25); fx.drawImage(im, -12, -12, 24, 24); fx.restore(); }   // skin Dollix Helado: galleta tipo Oreo (Blender)
      else { fx.fillStyle = '#3a1630'; fx.beginPath(); fx.arc(X, Y, 7, 0, Math.PI * 2); fx.fill(); fx.strokeStyle = '#ff3fa4'; fx.lineWidth = 2; fx.stroke(); }
      u.spring.life -= 1 / 60;
    }
    if (u.puppetT > 0 && u.alive && u.puppetS > 0 && u.puppetBy && u.puppetBy.alive) {
      u.puppetS -= 1 / 60; const go = Math.min(1, (.42 - u.puppetS) / .2), b = u.puppetBy, x0 = b.sx, y0 = b.top + (b.sy - b.top) * .45, x1 = x0 + (u.sx - x0) * go, y1 = y0 + (u.top - y0) * go; fx.globalAlpha = Math.max(0, Math.min(1, u.puppetS / .16));
      const path = i => { fx.beginPath(); fx.moveTo(x0 + i * 6, y0); fx.quadraticCurveTo((x0 + x1) / 2 + i * 10, Math.min(y0, y1) - 30 + Math.sin(time * 6 + i) * 6, x1 + i * 8, y1 + 4); };
      if ((unitSkin(b) || {}).hilos === 'regaliz') {   // skin Dollix Helado: tirabuzones de regaliz rojo (borde oscuro, cuerpo rojo y vetas claras en diagonal que giran)
        fx.lineCap = 'round';
        for (let i = -1; i <= 1; i++) {
          path(i); fx.setLineDash([]); fx.strokeStyle = '#5a0710'; fx.lineWidth = 6.5; fx.stroke();
          fx.strokeStyle = '#d4142c'; fx.lineWidth = 4.5; fx.stroke();
          fx.lineCap = 'butt'; fx.setLineDash([2.2, 4.2]); fx.lineDashOffset = -time * 22 + i * 3; fx.strokeStyle = '#ff7a86'; fx.lineWidth = 4.5; fx.stroke();
          fx.setLineDash([1.2, 5.2]); fx.lineDashOffset = -time * 22 + i * 3 - 3; fx.strokeStyle = '#8e0a1c'; fx.stroke(); fx.lineCap = 'round';
        }
        fx.setLineDash([]); fx.lineDashOffset = 0; fx.lineCap = 'butt';
      } else {
        fx.globalAlpha *= .85; fx.strokeStyle = '#ffd1ec'; fx.lineWidth = 1.4;
        for (let i = -1; i <= 1; i++) { path(i); fx.stroke(); }
      }
      fx.globalAlpha = 1;
    }
  }
}
/* MAXER 2.0 (Circuito Prime): piloto robot que lanza los discos de sus brazos y en el súper se transforma en coche. */
const MAXER_SUPER = 130, MAXER_DIST = [1, 1, 1.2, 1.45], MAXER_SPEED = 12;
// línea del súper: se mira al rival más cercano. Si está más lejos en horizontal que en vertical, la línea es su fila (horizontal);
// si no (o si empata), su columna (vertical). Devuelve { v, list, goal } con los rivales de esa línea, del más cercano al más lejano
// (hacia el lado donde está el más cercano de esa línea), y el rival que marca la dirección.
const maxerFoes = u => enemiesOf(u).filter(v => v.alive && !(v.diveT > 0 || v.moltT > 0));
function maxerNearest(u) {
  let g = null, gd = 1e9, gx = 1e9;
  for (const v of maxerFoes(u)) { const p = cellOf(v), dc = Math.abs(p.c - u.c), dr = Math.abs(p.r - u.r), d = dc + dr; if (d < gd || (d === gd && dc < gx)) { g = v; gd = d; gx = dc; } }
  return g;
}
function maxerLine(u) {   // si hay alguien en su columna, vertical; si no, y hay alguien en su fila, horizontal. Objetivo: el más lejano de esa línea
  const en = maxerFoes(u), g = maxerNearest(u);
  for (const vert of [true, false]) {
    const al = v => vert ? cellOf(v).r - u.r : cellOf(v).c - u.c, ac = v => vert ? cellOf(v).c - u.c : cellOf(v).r - u.r;
    const inl = en.filter(v => !ac(v) && al(v)); if (!inl.length) continue;
    const a = inl.filter(v => al(v) > 0), b = inl.filter(v => al(v) < 0), far = l => Math.max(0, ...l.map(v => Math.abs(al(v))));
    const side = a.length !== b.length ? (a.length > b.length ? a : b) : (far(a) >= far(b) ? a : b);   // el lado con más rivales (a igualdad, el que llega más lejos)
    return { v: vert, list: side.sort((x, y) => Math.abs(al(x)) - Math.abs(al(y))), goal: g };
  }
  return { v: !g || Math.abs(cellOf(g).c - u.c) <= Math.abs(cellOf(g).r - u.r), list: [], goal: g };
}
const maxerColumn = u => maxerLine(u).list;
function maxerAlign(u) {   // súper cargado y nadie en la línea que toca: se pone en la fila o columna del rival más cercano
  const L = maxerLine(u), g = L.goal; if (!g || L.list.length) return null;
  const p = cellOf(g), st = L.v ? [[Math.sign(p.c - u.c), 0]] : [[0, Math.sign(p.r - u.r)]];
  const alt = L.v ? [[st[0][0], fwd(u)], [st[0][0], -fwd(u)], [0, fwd(u)]] : [[1, st[0][1]], [-1, st[0][1]], [1, 0], [-1, 0]];
  for (const [dc, dr] of [...st, ...alt]) {
    const c = u.c + dc, r = u.r + dr;
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS || (c === u.c && r === u.r)) continue;
    const k = key(c, r); if (!occ.has(k) && !sim.blocks.has(k)) return { c, r };
  }
  return null;
}
function maxerDisc(u, t) {
  const side = (u.discN = (u.discN || 0) + 1) % 2 ? 1 : -1;
  u.rig.play(side > 0 ? 'attack' : 'attack2');   // lanza con un brazo y luego con el otro
  if (u.boostT > 0) u.cd /= 1 + .12 * u.boostN;   // ★3: más velocidad de ataque mientras dura el acelerón
  schedule(.18, () => {
    if (!u.alive || !t.alive) return; sfx.shoot();
    const d = Math.max(1, Math.min(3, manh(u, cellOf(t)))), mult = u.level >= 2 ? MAXER_DIST[d] : 1;
    const mesh = createProp('maxer_disco', .34); B3.scene.add(mesh);
    const [x0, y0] = sPos(u);
    const p = { free: true, quiet: true, mesh, t: 0, dur: Math.max(.22, d / 8), upd(p, dt) {
      p.t += dt; const k = Math.min(1, p.t / p.dur), [tx, ty] = sPos(t);
      const x = x0 + (tx - x0) * k + side * Math.sin(k * Math.PI) * .35, y = y0 + (ty - y0) * k;   // barrido de brazo: sale un poco curvado
      mesh.position.copy(W3(x, y, .5)); mesh.rotation.set(.25 * side, p.t * 28, 0);
      if (RND() < .3) burstAt(x, y, .5, '#5ff2ff', 1, { spd: .15, up: .1, life: .2, g: 0, glow: true });
      if (k >= 1) {
        p.done = true; dropMesh(p);
        if (t.alive && !(t.diveT > 0 || t.moltT > 0)) {
          damage(t, basicDmg(u) * mult, u); charge(u); sfx.hit();
          burstAt(t.gx, t.gy, .5, '#5ff2ff', mult > 1.3 ? 12 : 7, { glow: true, spd: 1.3 });
          if (mult > 1.3) floatText(t, '¡Disco lejano!', 'sup');
        }
      }
    } };
    sim.proj.push(p); p.upd(p, 0);
  });
}
function maxerSuper(u, L, A) {
  const { v: vert, list: col } = maxerLine(u); if (!col.length) return;
  const last = col[col.length - 1], lp = cellOf(last);
  // coordenadas a lo largo de la línea (a) y de lado (b) -> casilla
  const C = (a, b) => vert ? [u.c + b, a] : [a, u.r + b], la = vert ? lp.r : lp.c, ua = vert ? u.r : u.c, dir = Math.sign(la - ua);
  const free = ([cc, r]) => cc >= 0 && cc < COLS && r >= 0 && r < ROWS && !sim.blocks.has(key(cc, r)) && (!occ.has(key(cc, r)) || occ.get(key(cc, r)) === u);
  // termina detrás del último rival; si no cabe, a un lado; si tampoco, lo más lejos posible por delante de él
  let end = [C(la + dir, 0), C(la, -1), C(la, 1), C(la + dir, -1), C(la + dir, 1)].find(free);
  if (!end) for (let a = la - dir; a !== ua; a -= dir) if (free(C(a, 0))) { end = C(a, 0); break; }
  if (!end) end = [u.c, u.r];
  const ea = vert ? end[1] : end[0], alongOf = v => vert ? cellOf(v).r : cellOf(v).c;
  const hits = col.filter(v => (alongOf(v) - ua) * dir <= (ea - ua) * dir || v === last);
  const dist = Math.abs(end[1] - u.r) + Math.abs(end[0] - u.c), dur = Math.max(.12, dist / MAXER_SPEED), wait = .3;
  floatText(u, '¡Transformación!', 'sup'); u.hold = wait + dur + .05; u.dashT = wait + dur + .05; u.lock = null; u.faceT = last;
  if (u.rig.carMode) u.rig.carMode(true, 3);   // el robot se reconstruye en el coche (montaje rápido)
  schedule(wait + dur + .05, () => { if (u.rig.carMode) u.rig.carMode(false, 3); burstAt(u.gx, u.gy, .5, '#5ff2ff', 12, { spd: 1.2, up: 1.4, glow: true }); });
  burstAt(u.gx, u.gy, .5, '#5ff2ff', 18, { spd: 1.6, up: 1.8, glow: true });
  schedule(wait, () => {
    if (!u.alive) return;
    setOcc(u, end[0], end[1]); u.move = { fc: u.c, fr: u.r, c: end[0], r: end[1], t: 0, dur }; u.hold = 0; sfx.boom(); shake = Math.max(shake, 4);
    if (u.rig.carDrive) u.rig.carDrive();
    const [x0, y0] = sPos(u);
    sim.proj.push({ free: true, quiet: true, t: 0, upd(p, dt) {   // estela de velocidad
      p.t += dt; const [x, y] = sPos(u); for (let i = 0; i < 2; i++) burstAt(x + (RND() - .5) * .3, y, .15, i ? '#5ff2ff' : '#ffffff', 1, { spd: .2, up: .2, life: .3, g: 0, glow: true });
      if (p.t >= dur || !u.alive) p.done = true;
    } });
    let n = 0;
    for (const v of hits) {
      const k = Math.min(1, Math.abs(alongOf(v) - ua) / Math.max(1, dist));
      schedule(dur * k, () => {
        if (!v.alive || !u.alive) return;
        damage(v, MAXER_SUPER * A / CHARS.maxer.atk, u, 'big'); n++; dia(u, 'maxer'); sfx.hit(); shake = Math.max(shake, 5);
        burstAt(v.gx, v.gy, .4, '#5ff2ff', 14, { glow: true, spd: 2.2, up: 1.6 }); burstAt(v.gx, v.gy, .3, '#ffffff', 8, { spd: 2, up: 1.4 });
        if (L >= 3) { u.boostN = Math.min(4, n); u.boostT = 4; floatText(u, '+' + 12 * u.boostN + ' %', 'sup'); }
      });
    }
  });
}
function maxerTick(dt) {
  for (const u of units) {
    if (u.type !== 'maxer') continue;
    if (u.dashT > 0) u.dashT -= dt;
    if (u.boostT > 0 && (u.boostT -= dt) <= 0) u.boostN = 0;
  }
}
/* SISE (Los Visitantes): serpiente (brazo derecho) y plumas de sinsajo (ala izquierda).
   Piezas: sise_serpiente (cabeza en +Z), sise_pluma_blanca y sise_pluma_negra (largo 1, a lo largo de Z). */
const SISE_W = 35, SISE_B = 52, SISE_SW = 50, SISE_SB = 75;
// posición lógica (no depende de que se dibuje la escena: vale también en simulaciones)
const sPos = v => v.move ? [v.move.fc + (v.move.c - v.move.fc) * Math.min(1, v.move.t) + .5, v.move.fr + (v.move.r - v.move.fr) * Math.min(1, v.move.t) + .5] : [v.c + .5, v.r + .5];
function siseDir(u, t) {   // dirección recta (fila o columna) hacia el objetivo y su lateral
  const dc = t ? t.c - u.c : 0, dr = t ? t.r - u.r : 0;
  const f = !dc && !dr ? [0, u.team === 'p' ? 1 : -1] : Math.abs(dr) >= Math.abs(dc) ? [0, Math.sign(dr)] : [Math.sign(dc), 0];
  return { f, l: [Math.abs(f[1]), Math.abs(f[0])] };
}
// proyectil que recorre una lista de puntos (coordenadas de casilla) y toca lo que encuentra
const SISE_CAV = { sise_serpiente: ['cav_serpiente', '#e8d2b4', 1.12], sise_pluma_blanca: ['cav_pluma_blanca', '#f4e4cf', 1.25], sise_pluma_negra: ['cav_pluma_negra', '#b8243c', 1.25] };   // chamán del Paleolítico: serpiente fósil y dardos de sílex y obsidiana (cueva_fx.py)
function siseShot(u, o) {
  const cav = esCueva(u) ? SISE_CAV[o.file] : null; if (cav) { const foe = o.foe; o = { ...o, file: cav[0], trail: cav[1], size: o.size * cav[2], foe(v) { foe(v); lascas(v.gx, v.gy, .45, 6); } }; }   // solo dibujo
  const pts = o.pts.map(q => ({ x: q[0], y: q[1] })), seg = [];
  let tot = 0; for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); seg.push(L); tot += L; }
  const mesh = createProp(o.file, o.size); B3.scene.add(mesh);
  const hit = new Set(), P = new THREE.Vector3(), N = new THREE.Vector3(), h = o.h ?? .45;
  const at = d => { d = Math.max(0, Math.min(tot, d)); let i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; } const a = pts[i], b = pts[i + 1], k = seg[i] ? d / seg[i] : 1; return [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k]; };
  const p = { free: true, quiet: true, mesh, d: 0, t: 0, upd(p, dt) {
    p.t += dt; p.d += dt * o.speed; const [x, y] = at(p.d), [nx, ny] = at(p.d + .05);
    const grow = Math.min(1, p.t / .08);
    mesh.position.copy(W3(x, y, h)); mesh.lookAt(N.copy(W3(nx, ny, h)).add(P.set(0, 0, 0)));
    if (o.wiggle) { mesh.rotateY(Math.sin(p.t * 24) * .35); mesh.position.x += Math.sin(p.t * 24 + 1) * .04; }
    if (o.flap) mesh.rotateZ(Math.sin(p.t * 18) * .45);
    mesh.scale.setScalar(grow);
    if (o.trail && vrand(0, 1) < .18) burstAt(x, y, h, o.trail, 1, { spd: .15, up: .1, life: .18, g: 0 });
    for (const v of units) {
      if (!v.alive || v === u || hit.has(v) || v.diveT > 0 || v.moltT > 0) continue; const [vx, vy] = sPos(v); if (Math.hypot(vx - x, vy - y) > .42) continue;
      if (v.team !== u.team) { hit.add(v); o.foe(v); if (!o.pierce) { p.d = tot; p.stop = true; break; } }
      else if (o.ally) { hit.add(v); if (o.ally(v)) { p.d = tot; p.stop = true; break; } }
    }
    if (p.d >= tot) { p.done = true; dropMesh(p); burstAt(x, y, h, o.trail || '#ffffff', 4, { glow: true, spd: .8, life: .3 }); }
  } };
  sim.proj.push(p); p.upd(p, 0); return p;
}
function siseHeal(v, src) {
  const hv = Math.min(v.maxHp - v.hp, Math.round(v.maxHp * .1)); if (hv > 0) { v.hp += hv; floatText(v, '+' + hv, 'heal'); dia(src, 'sise', hv); }
  burstAt(v.gx, v.gy, .5, '#ffffff', 8, { glow: true, spd: .8, up: 2.2, g: -2 }); burstAt(v.gx, v.gy, .5, '#9dffb0', 6, { glow: true, spd: .8, up: 2, g: -2 });
}
function siseBasic(u, t) {
  schedule(.2, () => {
    if (!u.alive) return; sfx.shoot();
    const { f, l } = siseDir(u, t), k = u.atk / CHARS.sise.atk, [x0, y0] = sPos(u); let hitAny = false;
    const got = () => { if (!hitAny) { hitAny = true; charge(u); } };
    const P = (a, b) => [x0 + f[0] * a + l[0] * b, y0 + f[1] * a + l[1] * b];
    // serpiente: recta hasta 3 casillas, muerde al primero
    siseShot(u, { file: 'sise_serpiente', size: 1, speed: 7, h: .4, wiggle: true, trail: '#7dff5a', pts: [P(.3, 0), P(3, 0)],
      foe(v) { damage(v, basicDmg(u), u); got(); sfx.hit(); burstAt(v.gx, v.gy, .45, '#7dff5a', 7, { glow: true, spd: 1.2 }); } });
    // plumas: salen de las esquinas delanteras y se cruzan cada 2 casillas (alcance 4)
    const s = RND() < .5 ? 1 : -1;
    for (const [col, side] of [['w', s], ['b', -s]]) {
      const white = col === 'w';
      siseShot(u, { file: white ? 'sise_pluma_blanca' : 'sise_pluma_negra', size: .6, speed: 6.5, h: .55, flap: true, trail: white ? '#ffffff' : '#3a2a4a',
        pts: [P(.4, side * .5), P(1, side), P(2, 0), P(3, -side), P(4, 0)],
        foe(v) { damage(v, (white ? SISE_W : SISE_B) * k, u); got(); sfx.hit(); burstAt(v.gx, v.gy, .5, white ? '#ffffff' : '#6a3a8a', 7, { glow: true, spd: 1.2 }); },
        ally: white ? v => { siseHeal(v, u); return true; } : null });
    }
  });
}
function siseSuper(u, t, L, A) {
  const { f, l } = siseDir(u, t), k = A / CHARS.sise.atk, [x0, y0] = sPos(u);
  const P = (a, b) => [x0 + f[0] * a + l[0] * b, y0 + f[1] * a + l[1] * b];
  schedule(.22, () => {
    if (!u.alive) return; sfx.shoot();
    // la serpiente va una casilla por delante: aturde 2 s al primero y desaparece
    siseShot(u, { file: 'sise_serpiente', size: 1.1, speed: 8, h: .4, wiggle: true, trail: '#7dff5a', pts: [P(.3, 0), P(3, 0)],
      foe(v) { v.stun = Math.max(v.stun || 0, 2); v.stunKind = 'daze'; floatText(v, '¡Aturdido!', 'sup'); sfx.hit(); burstAt(v.gx, v.gy, .5, '#7dff5a', 12, { glow: true, spd: 1.6, up: 1.4 }); } });
    const feather = (white, pts) => siseShot(u, { file: white ? 'sise_pluma_blanca' : 'sise_pluma_negra', size: .65, speed: 8, h: .55, flap: true, pierce: true, trail: white ? '#ffffff' : '#3a2a4a', pts,
      foe(v) { damage(v, (white ? SISE_SW : SISE_SB) * k, u, 'big'); sfx.hit(); burstAt(v.gx, v.gy, .5, white ? '#ffffff' : '#6a3a8a', 9, { glow: true, spd: 1.4 }); },
      ally: white ? v => { siseHeal(v, u); return false; } : null });
    schedule(1 / 8, () => {   // las plumas salen cuando la serpiente ya va una casilla por delante
      if (!u.alive) return;
      feather(true, [P(.3, .14), P(3, .14)]); feather(false, [P(.3, -.14), P(3, -.14)]);
      if (L >= 3) { const s = RND() < .5 ? 1 : -1; feather(true, [P(.3, s * .3), P(3, s * 3)]); feather(false, [P(.3, -s * .3), P(3, -s * 3)]); }
    });
  });
}
// pasiva «Muda de piel»: una vez por ronda, al bajar del 30 %, deja una copia gris de sí misma como señuelo 1,5 s y retrocede una casilla
function siseMolt(u) {
  u.molted = true; u.moltT = 1.5; u.lock = null; u.move = null;
  const need = u.level >= 2 ? Math.max(u.maxHp * .1, u.maxHp * .5 - u.hp) : u.maxHp * .1;
  u.moltRate = need / 1.5; u.moltAcc = 0;
  floatText(u, '¡Muda de piel!', 'sup'); sfx.super && sfx.super();
  const cav = esCueva(u); burstAt(u.gx, u.gy, .6, cav ? '#d98a4a' : '#c8ccd6', 16, { glow: !cav, spd: 1.4, up: 1.8 });   // el chamán deja una pintura rupestre de ocre
  for (const v of units) if (v.alive && v.team !== u.team) { if (v.lock === u) v.lock = null; if (v.faceT === u) v.faceT = null; }
  // la copia gris se queda donde estaba y Sise retrocede hacia su lado del campo
  const gx0 = u.gx, gy0 = u.gy, face0 = u.face, dir = u.team === 'p' ? 1 : -1;
  for (const [dc, dr] of [[0, -dir], [-1, -dir], [1, -dir], [-1, 0], [1, 0]]) {
    const c = u.c + dc, r = u.r + dr;
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS || occ.has(key(c, r)) || sim.blocks.has(key(c, r))) continue;
    u.move = { fc: u.c, fr: u.r, c, r, t: 0, dur: .3 }; setOcc(u, c, r); break;
  }
  const ghost = createCharacter('sise', u.tex), gm = [];
  const grayOut = () => ghost.root.traverse(o => { if (o.isMesh && o.material && !o.userData.gray) {   // el modelo se carga después de crearlo: se pasa a gris en cuanto aparece
    o.userData.gray = 1; const m = o.material = o.material.clone(); m.transparent = true; m.depthWrite = false;
    m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n ' + (cav ? 'float oc = dot(diffuseColor.rgb, vec3(.299, .587, .114)); diffuseColor.rgb = mix(vec3(.26, .05, .02), vec3(.95, .42, .14), smoothstep(.01, .4, oc));' : 'diffuseColor.rgb = vec3(dot(diffuseColor.rgb, vec3(.299, .587, .114)) * .85 + .1) * vec3(.82, .86, .95);')); };
    m.customProgramCacheKey = () => cav ? 'sise-ocre' : 'sise-gris'; gm.push(m);
  } });
  ghost.root.userData.dispose = () => gm.forEach(m => m.dispose());
  ghost.root.position.set(gx0 - 2.5, 0, 4 - gy0); ghost.root.rotation.y = face0 * Math.PI / 180; ghost.root.scale.setScalar(LVL_SCALE[u.level] || 1);
  B3.scene.add(ghost.root);
  sim.proj.push({ free: true, quiet: true, mesh: ghost.root, t: 0, upd(p, dt) {
    p.t += dt; const k = p.t / 1.6, a = .88 * Math.min(1, p.t / .12) * (k > .8 ? Math.max(0, (1 - k) / .2) : 1);
    grayOut(); gm.forEach(m => m.opacity = a); ghost.update(dt, {});
    if (k >= 1 || G.state !== 'fight') { p.done = true; dropMesh(p); }
  } });
}
function siseTick(dt) {
  for (const u of units) {
    if (!(u.moltT > 0)) continue;
    if (!u.alive) { u.moltT = 0; continue; }
    u.moltT -= dt; u.moltAcc += Math.min(u.maxHp - u.hp, u.moltRate * dt);
    const add = Math.floor(u.moltAcc); if (add > 0) { u.hp += add; u.moltAcc -= add; }
    if (RND() < dt * 10) burstAt(u.gx, u.gy, .5, '#9dffb0', 1, { glow: true, spd: .5, up: 1.5, g: -2 });
    if (u.moltT <= 0) { u.moltT = 0; const tot = Math.round(u.moltRate * 1.5); floatText(u, '+' + tot, 'heal'); }
  }
}
function fx3(name, o) {   // o.tick(p, mesh, k, dt) cada frame; k = 0..1 del tiempo de vida (o.dur)
  const mesh = createFx(name, o.add, o.solid); B3.scene.add(mesh);
  const p = { free: true, quiet: true, mesh, t: 0, fx3: true, upd(p, dt) { p.t += dt; const k = Math.min(1, p.t / o.dur); if (p.mesh) o.tick(p, p.mesh, k, dt); if (k >= 1 || p.kill) { p.done = true; dropMesh(p); if (o.end) o.end(p); } } };
  sim.proj.push(p); o.tick(p, mesh, 0, 0); return p;
}
// mancha en el suelo que aparece de golpe y se desvanece
function fxDecal(name, gx, gy, size, dur, o = {}) {
  const rot = o.rot ?? Math.random() * 6.283, hold = o.hold ?? .35, y = o.y ?? (.012 + Math.random() * .004);
  return fx3(name, { dur, tick(p, m, k) {
    const g = Math.min(1, p.t / (o.grow ?? .08)); m.position.copy(W3(gx, gy, y)); m.rotation.set(0, rot, 0);
    m.scale.setScalar(size * (.55 + .45 * (1 - Math.pow(1 - g, 3))));
    m.material.opacity = (o.alpha ?? 1) * (k < hold ? 1 : 1 - (k - hold) / (1 - hold));
  } });
}
// gota que vuela en parábola con la punta hacia atrás; al tocar el suelo deja una manchita
function fxDrop(name, from, vel, size, splat, splatSize) {
  const pos = from.clone(), v = vel.clone(), look = new THREE.Vector3();
  return fx3(name, { dur: 2, tick(p, m, k, dt) {
    v.y -= 9.5 * dt; pos.addScaledVector(v, dt);
    m.position.copy(pos); m.lookAt(look.copy(pos).add(v)); const st = Math.min(1.6, 1 + v.length() * .08); m.scale.set(size, size, size * st);
    if (pos.y <= .02 && p.t > .02) { p.kill = true; if (splat) fxDecal(splat, pos.x + 2.5, 4 - pos.z, splatSize, .5, { hold: .3 }); }
  } });
}
// punto de salida del ataque (ojo de Ogul, boca de Feirón) en la escena; si el modelo aún no tiene, a media altura delante de él
// ¡OJO! sale de un hueso del modelo: SOLO para dibujar (nunca para tiempos, daño ni azar del combate; en cada móvil da un valor distinto)
function muzzleOf(u, t, h = .55) {
  const v = new THREE.Vector3(); if (u.rig.muzzle) return alTablero(u.rig.muzzle(v));
  const d = t ? Math.atan2(t.gx - u.gx, t.gy - u.gy) : 0; return W3(u.gx + Math.sin(d) * .25, u.gy + Math.cos(d) * .25, h);
}
// pecho del objetivo (en la escena)
function chestOf(v, h = .35) { return W3(v.gx, v.gy, h); }
// FEIRÓN: chorro de tinta (70, alcance 3) que frena el movimiento del rival un 30 % durante 2 s.
function feironInk(u, t) {
  schedule(.2, () => {
    if (!u.alive || !t.alive) return; sfx.shoot();
    const A = muzzleOf(u, t, .5), B = chestOf(t, .32), dir = B.clone().sub(A), L = dir.length(); dir.normalize();
    const T1 = .11, T2 = .26;   // la cabeza del chorro llega a los 0,11 s; luego la cola se despega y se recoge
    let hit = false;
    const agua = (unitSkin(u) || {}).agua, gota = agua ? 'fx_gota' : 'fx_gota_tinta', mancha = agua ? 'fx_charco' : 'fx_mancha_tinta';   // skin Kraken: agua azul
    fx3(agua ? 'fx_chorro_agua' : 'fx_chorro_tinta', { dur: T2, tick(p, m, k) {
      const tt = p.t, head = Math.min(1, tt / T1), tail = tt < T1 ? 0 : Math.min(1, (tt - T1) / (T2 - T1));
      const s0 = L * Math.pow(tail, 1.4), s1 = L * (1 - Math.pow(1 - head, 2)), len = Math.max(.02, s1 - s0);
      m.position.copy(A).addScaledVector(dir, s0); m.lookAt(B); const w = .15 * (1 - tail * .45);
      m.scale.set(w, w, len); m.material.opacity = 1;
      if (!hit && tt >= T1) {
        hit = true;
        if (!t.alive) return;
        damage(t, basicDmg(u), u); charge(u); sfx.hit(); t.inkT = 2;
        fxDecal(mancha, t.gx + rand(-.08, .08), t.gy + rand(-.08, .08), .26, 1.1, { hold: .45 });
        for (let i = 0; i < 7; i++) { const an = RND() * 6.283, sp = rand(.8, 1.7); fxDrop(gota, B, new THREE.Vector3(Math.cos(an) * sp - dir.x * .6, rand(1.2, 2.4), Math.sin(an) * sp - dir.z * .6), rand(.022, .035), i < 4 ? mancha : null, rand(.05, .08)); }
      }
    } });
    for (let i = 0; i < 3; i++) schedule(i * .03, () => fxDrop(gota, A, dir.clone().multiplyScalar(rand(3.5, 5)).add(new THREE.Vector3(rand(-.4, .4), rand(.2, .9), rand(-.4, .4))), rand(.018, .026), null, 0));
  });
}
// súper: se esconde en su olla 3 s (no se mueve ni ataca). Si sigue vivo: se cura 100 (★2: 150), sale y salpica agua hirviendo
// hasta a 2 casillas alrededor (5×5): quemadura de 3 s a 25 por segundo.
function feironPot(u, L, A) {
  u.potT = 2.3; u.potK = A / 80; u.potL = L; u.move = null; u.lock = null;
  schedule(.3, () => { if (u.alive && u.potT > 0) { u.rig.setPot && u.rig.setPot(true); sfx.hit(); burstAt(u.gx, u.gy, .6, '#e8e8f0', 12, { spd: 1, up: 1.4, g: -1 }); } });
}
function feironOut(u) {
  u.potT = 0; u.rig.setPot && u.rig.setPot(false); u.rig.play('emerge'); u.cd = Math.max(u.cd, .4);
  const k = u.potK || 1, h = Math.min(u.maxHp - u.hp, Math.round((u.potL >= 2 ? 150 : 100) * k));
  if (h > 0) { u.hp += h; floatText(u, '+' + h, 'heal'); }
  sfx.boom(); shake = Math.max(shake, 3);
  const O = W3(u.gx, u.gy, .62);
  for (let i = 0; i < 40; i++) { const an = i / 40 * 6.283 + rand(-.12, .12), sp = rand(1.1, 4.4); fxDrop('fx_gota', O, new THREE.Vector3(Math.cos(an) * sp, rand(2.2, 3.6), Math.sin(an) * sp), rand(.028, .045), 'fx_charco', rand(.07, .12)); }
  for (let i = 0; i < 16; i++) { const an = i / 16 * 6.283, d = i % 2 ? rand(1.7, 2.05) : rand(.75, 1.05); fxDecal('fx_charco', u.gx + Math.cos(an) * d, u.gy + Math.sin(an) * d, rand(.16, .22), .6, { hold: .35 }); }
  burstAt(u.gx, u.gy, .7, '#ffffff', 10, { spd: .8, up: 1.6, g: -1.5, life: .6 });   // vapor
  for (const v of enemiesOf(u)) if (cheb(u, v) <= 2) { fixBurn(u, v, 15 * k, 0, 3); burstAt(v.gx, v.gy, .5, '#8fd6ff', 8, { spd: 1.2, up: 1.6 }); }
}
// ★3: cada 7 s aparece un ingrediente (sal, patata o pimentón) en una casilla libre al azar; solo uno a la vez.
const INGR = { sal: '¡Sal! +10 % daño', patata: '¡Patata!', pimenton: '¡Pimentón!' };
function feironTick(dt) {
  for (const u of units) {
    if (u.type === 'feiron' && u.alive && u.level >= 3) {
      u.ingT -= dt; if (u.ingT > 0) continue; u.ingT = 7;
      const old = sim.proj.find(p => p.ingr && p.owner === u && !p.done), free = [];
      for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) if (isZone(u.team, r) && !occ.has(key(c, r)) && !sim.blocks.has(key(c, r)) && !(old && old.c === c && old.r === r)) free.push([c, r]);
      if (old) { old.done = true; dropMesh(old); burstAt(old.gx, old.gy, .3, '#ffffff', 6, { spd: .8, up: 1 }); }
      if (free.length) feironIngr(u, ...pick(free), pick(Object.keys(INGR)));
    }
  }
  for (const p of sim.proj) {   // se recoge al pisar su casilla (cualquier personaje del equipo de Feirón)
    if (!p.ingr || p.done) continue;
    const w = units.find(v => v.alive && v.team === p.team && !v.summon && cellOf(v).c === p.c && cellOf(v).r === p.r);
    if (!w) continue;
    p.done = true; dropMesh(p); sfx.hit(); dia(p.owner, 'feiron');
    burstAt(p.gx, p.gy, .4, p.kind === 'sal' ? '#ffffff' : p.kind === 'patata' ? '#e0b060' : '#e8402e', 14, { spd: 1.4, up: 1.8, glow: true });
    if (p.kind === 'sal') w.saltT = 3; else if (p.kind === 'patata') w.potato = true; else w.pepper = true;
    floatText(w, INGR[p.kind], 'sup');
  }
  for (const v of units) if (v.alive && v.inkT > 0 && RND() < dt * 6) burstAt(v.gx + rand(-.15, .15), v.gy, rand(.1, .4), '#1a1424', 1, { spd: .1, up: 0, g: 2, life: .4, size: .05 });
}
function feironIngr(u, c, r, kind) {
  const g = new THREE.Group(), M = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: .5, ...o }), add = (geo, m, x, y, z) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); g.add(me); return me; };
  if (kind === 'sal') {   // bote de sal: cristal blanco, tapa plateada con agujeros
    add(new THREE.CylinderGeometry(.1, .11, .26, 18), M(0xf4f4f8), 0, .13, 0);
    add(new THREE.CylinderGeometry(.105, .105, .06, 18), M(0xb8bcc6, { metalness: .6, roughness: .3 }), 0, .29, 0);
    for (let i = 0; i < 5; i++) add(new THREE.CircleGeometry(.012, 6), new THREE.MeshBasicMaterial({ color: 0x333333 }), Math.cos(i * 1.26) * .05, .321, Math.sin(i * 1.26) * .05).rotation.x = -Math.PI / 2;
    add(new THREE.BoxGeometry(.13, .08, .01), new THREE.MeshBasicMaterial({ color: 0x2a6fd6 }), 0, .14, .108);
  } else if (kind === 'patata') {   // patata: bola marrón chafada con ojitos
    const m = add(new THREE.SphereGeometry(.15, 16, 12), M(0xc8964e, { roughness: .9 }), 0, .12, 0); m.scale.set(1.25, .8, .9);
    for (let i = 0; i < 6; i++) add(new THREE.SphereGeometry(.014, 6, 5), M(0x6e4a22), Math.cos(i * 2.1) * .15, .12 + Math.sin(i * 3.3) * .05, Math.sin(i * 2.1) * .11);
  } else {   // bote de pimentón: lata roja con tapa dorada
    add(new THREE.CylinderGeometry(.1, .1, .24, 18), M(0xd8262a, { metalness: .3 }), 0, .12, 0);
    add(new THREE.CylinderGeometry(.103, .103, .04, 18), M(0xe8b830, { metalness: .7, roughness: .3 }), 0, .26, 0);
    add(new THREE.BoxGeometry(.14, .1, .01), new THREE.MeshBasicMaterial({ color: 0xf2d27a }), 0, .12, .1);
  }
  const sh = new THREE.Mesh(new THREE.CircleGeometry(.2, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .4, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = .012;
  const root = new THREE.Group(); root.add(g, sh); B3.scene.add(root);
  root.userData.dispose = () => root.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose && o.material.dispose(); });
  const b = { free: true, ingr: true, kind, owner: u, team: u.team, mesh: root, c, r, gx: c + .5, gy: r + .5, x: c + .5, y: r + .5, h: .3, quiet: true, color: '#ffffff', size: .04, t0: sim.t,
    upd(p) { root.position.set(p.gx - 2.5, 0, 4 - p.gy); g.position.y = .03 + Math.abs(Math.sin((sim.t - p.t0) * 3)) * .06; g.rotation.y = (sim.t - p.t0) * 1.2; } };
  b.upd(b); sim.proj.push(b);
  burstAt(b.gx, b.gy, .4, '#ffe9a8', 10, { glow: true, spd: 1, up: 1.2 });
}
function feironIngFor(u) {
  if (!sim.proj.length) return null;
  for (const p of sim.proj) if (p.ingr && !p.done && p.team === u.team) return p;
  return null;
}
// al lanzar un básico con un ingrediente: sal (+10 % durante 3 s), patata o pimentón (marcan el siguiente golpe a ese rival)
function feironBasic(u, t) {
  if (u.sneeze) { u.sneeze = false; u.cd += .5; floatText(u, '¡Achís!', 'sup'); }   // estornudo del pimentón: esta recarga tarda 0,5 s más
  if (u.saltT > 0) u.saltB = sim.t + 1.5;
  if (t && (u.potato || u.pepper)) { t.pendHit = { src: u, potato: u.potato, pepper: u.pepper, until: sim.t + 2 }; u.potato = u.pepper = false; }
}
function feironHitFx(t) {
  const h = t.pendHit; t.pendHit = null; if (h.until < sim.t) return;
  if (h.potato) { t.stun = Math.max(t.stun || 0, 2); t.stunKind = 'para'; floatText(t, '¡Paralizado!', 'sup'); burstAt(t.gx, t.gy, .6, '#e0b060', 10, { spd: 1.2, up: 1.4 }); }
  if (h.pepper) { t.sneeze = true; burstAt(t.gx, t.gy, .8, '#e8402e', 10, { spd: 1, up: 1, g: 1 }); }
}
// globo de Dirk ★3: flota sobre una casilla al azar (no la ocupa). Es un «proyectil libre» que no se mueve: se limpia solo al acabar la ronda.
function dirkTick(dt) {
  for (const u of units) {
    if (!u.alive || u.type !== 'dirk') continue;
    if (u.dirkT > 0) { u.dirkT -= dt; if (RND() < dt * 10) burstAt(u.gx, u.gy, rand(.4, 1), pick(['#ff5a2a', '#ffe14a', '#b0101c']), 1, { spd: .3, up: 1, g: -1, life: .4, glow: true }); }
    if (u.level < 3) continue;
    u.balT -= dt; if (u.balT > 0) continue;
    u.balT = 8;
    if (!sim.proj.some(p => p.balloon && p.owner === u && !p.done)) dirkBalloon(u);
  }
}
function dirkBalloon(u) {
  const c = randInt(0, COLS - 1), r = randInt(0, ROWS - 1), g = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.17, 18, 14), new THREE.MeshStandardMaterial({ color: 0xe8402e, roughness: .35, metalness: .1, emissive: 0x3a0806 }));
  ball.scale.set(1, 1.18, 1); const knot = new THREE.Mesh(new THREE.ConeGeometry(.035, .05, 8), ball.material); knot.position.y = -.21; knot.rotation.x = Math.PI;
  const str = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .55, 4), new THREE.MeshBasicMaterial({ color: 0xf2f2f2 })); str.position.y = -.5;
  const star = new THREE.Mesh(new THREE.CircleGeometry(.05, 5), new THREE.MeshBasicMaterial({ color: 0xffd84a })); star.position.set(0, .02, .171);
  const gb = new THREE.Group(); gb.add(ball, knot, str, star); gb.scale.setScalar(1.45);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(.3, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .5, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = .015; sh.scale.set(1, .8, 1);   // sombra en el suelo de su casilla
  g.add(gb, sh); B3.scene.add(g);
  g.userData.dispose = () => g.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose && o.material.dispose(); });
  const b = { free: true, balloon: true, owner: u, team: u.team, mesh: g, c, r, gx: c + .5, gy: r + .5, x: c + .5, y: r + .5, h: 1.35, p: 0, quiet: true, color: '#e8402e', size: .05, t0: sim.t,
    upd(p) { p.h = 1.35 + Math.sin((sim.t - p.t0) * 2.4) * .07; g.position.set(p.gx - 2.5, 0, 4 - p.gy); gb.position.y = p.h; gb.rotation.y = Math.sin((sim.t - p.t0) * 1.3) * .4; const k = 1 - (p.h - 1.35) * 2; sh.scale.set(k, .8 * k, 1); } };
  b.upd(b); sim.proj.push(b);
  burstAt(b.gx, b.gy, 1.7, '#ffd84a', 10, { glow: true, spd: 1, up: .5, g: 0 });
}
function dirkBalloonFor(u) {
  if (!sim.proj.length) return null;
  for (const p of sim.proj) if (p.balloon && !p.done && p.team === u.team && !(p.claim > sim.t)) return p;
  return null;
}
function popBalloonBy(u, b) {
  u.cd = u.as; b.claim = sim.t + 1; u.rig.play(u.type === 'umbra' && u.range > 1 ? 'cast' : 'attack');
  schedule(.2, () => {
    if (b.done) return;
    if (!u.alive) { b.claim = 0; return; }
    const pop = () => {
      if (b.done) return; b.done = true; dropMesh(b); sfx.boom();
      burstAt(b.gx, b.gy, b.h, '#e8402e', 14, { spd: 2, up: 1, glow: true }); burstAt(b.gx, b.gy, b.h, '#ffd84a', 12, { spd: 2.2, up: 1.4, g: 2 });
      const o = b.owner;
      if (o.alive) { o.dirkT = 3; floatText(o, '¡Dagas de la suerte!', 'sup'); burstAt(o.gx, o.gy, .8, '#ffe14a', 16, { glow: true, spd: 1.4, up: 2 }); sfx.super(); }
    };
    if (u.range <= 1) return pop();
    const ox = u.gx, oy = u.gy, dur = .12 + Math.hypot(b.gx - ox, b.gy - oy) * .07;
    sim.proj.push({ free: true, kind: 'spark', color: '#ffe9a8', size: .05, gx: ox, gy: oy, tgx: b.gx, tgy: b.gy, x: ox, y: oy, h: .8, p: 0,
      upd(p, dt) { p.p += dt / dur; const k = Math.min(1, p.p); p.x = ox + (b.gx - ox) * k; p.y = oy + (b.gy - oy) * k; p.h = .8 + (b.h - .8) * k; if (p.p >= 1) { p.done = true; pop(); } } });
  });
}
function dunoChain(u, t) {
  const cav = esCueva(u), dur = u.level >= 2 ? 2 : .8, chain = [t], links = [], seen = new Set([t]);
  for (let i = 0; i < chain.length; i++) {   // se va encadenando de uno a otro mientras haya rivales pegados (vertical u horizontal)
    const a = chain[i], pa = cellOf(a);
    for (const v of enemiesOf(u)) { if (seen.has(v)) continue; const q = cellOf(v); if (Math.abs(q.c - pa.c) + Math.abs(q.r - pa.r) === 1) { seen.add(v); chain.push(v); links.push([a, v]); } }
  }
  if (chain.length >= 4) dia(u, 'duno');
  for (const v of chain) {   // todos a la vez
    v.stun = Math.max(v.stun || 0, dur); v.stunKind = 'zap'; v.stunFuego = cav; v.move = null; floatText(v, '¡Paralizado!', 'sup');
    if (u.level >= 3) fixBurn(u, v, 15, 0, dur);   // ★3: 30 de daño por segundo mientras dura la parálisis
    vfx({ kind: 'flash', gx: v.gx, gy: v.gy, r: .8, color: cav ? '255,150,40' : '255,60,40', dur: .3 }); burstAt(v.gx, v.gy, .5, cav ? FUEGO[0] : '#ff5a4a', 12, { glow: true, spd: 2 });
    if (cav) hoguera(v, dur);
  }
  if (cav) { for (const [a, b] of links) for (let i = 1; i < 6; i++) { const k = i / 6; llama(a.gx + (b.gx - a.gx) * k, a.gy + (b.gy - a.gy) * k, .03, .34 - .1 * Math.abs(k - .5), .75, { wait: i * .045 }); } }   // reguero de fuego de uno a otro
  else for (const [a, b] of links) vfx({ kind: 'bolt', gx: a.gx, gy: a.gy, bx: b.gx, by: b.gy, color: '255,50,40', dur: .6 });
  sfx.boom(); shake = Math.max(shake, links.length ? 5 : 3);
}
function barnyWave(u) {
  schedule(.18, () => {
    if (!u.alive) return; const p = cellOf(u), heal = Math.round(25 * u.atk / 45);
    const oro = (unitSkin(u) || {}).onda; vfx({ kind: 'sonar', gx: u.gx, gy: u.gy, color: oro || '176,110,255', dur: .5 }); sfx.shoot();
    for (const v of units) {
      if (!v.alive || v === u) continue; const q = cellOf(v); if (Math.max(Math.abs(q.c - p.c), Math.abs(q.r - p.r)) !== 1) continue;
      if (v.team !== u.team) { damage(v, u.atk, u); burstAt(v.gx, v.gy, .5, oro ? '#ffc93c' : '#b06eff', 6, { glow: true, spd: 1 }); }
      else { const h = Math.min(v.maxHp - v.hp, heal); if (h > 0) { v.hp += h; floatText(v, '+' + h, 'heal'); burstAt(v.gx, v.gy, .5, '#9dffb0', 6, { glow: true, spd: .8, up: 2, g: -2 }); } }
    }
  });
}
// tandas de murciélagos: 0 normales, 1 rojos (★2, a los 5 s), 2 morados (★3, a los 10 s). Uno por columna desde la última fila de su lado,
// siempre hacia delante; chocan con el primero (aliado o rival) cuya casilla cruzan por la mitad. Daño: +10 % por nivel de carta (no por estrellas)
const BAT_WAVES = [
  { spd: 1, spd2: 1.5, dmg: 60, cdr: .25, heal: .15, tint: null, col: '#b06eff' },
  { spd: .75, dmg: 80, cdr: .5, heal: 0, tint: [2.6, .5, .4], col: '#ff4a4a' },
  { spd: .5, dmg: 100, cdr: .75, heal: 0, tint: [1.9, 1.05, 3], col: '#c86bff' },
];
function batBuff(v, amt) {   // baja la recarga amt segundos durante 3 s
  const d = Math.min(amt * PACE, Math.max(0, v.as - .2 * PACE)); v.as -= d; v.batCdr = (v.batCdr || 0) + d;   // recarga mínima 0,2 s
  schedule(3, () => { v.as += d; v.batCdr -= d; });
}
function barnyBats(u, w) {
  const W = BAT_WAVES[w], f = fwd(u), lv = u.cardLv ?? (u.team === 'p' ? (COLLECTION[u.type] || {}).level : G.aiCardLv), dmg = Math.round(W.dmg * (1 + .1 * (Math.max(1, lv || 1) - 1)));
  const vuela = (unitSkin(u) || {}).vuela, col = vuela && w === 0 ? '#ffc93c' : W.col;
  const spd = w === 0 && u.level >= 2 ? W.spd2 : W.spd, y0 = u.team === 'p' ? 0 : ROWS;   // salen del borde del tablero: a los de la última fila se les ve chocar
  for (let c = 0; c < COLS; c++) {
    const mesh = createBat(vuela ? .6 : .42, W.tint, vuela); mesh.rotation.y = f > 0 ? Math.PI : 0; B3.scene.add(mesh); const ph = RND() * 6;
    burstAt(c + .5, y0, .5, col, 6, { glow: true, spd: 1, up: 1 });
    sim.proj.push({ free: true, quiet: true, kind: 'bat', mesh, color: col, size: .05, x: c + .5, y: y0, h: .55, gx: c + .5, gy: y0, py: y0 - f, p: 0,
      upd(p, dt) {
        p.py = p.y; p.y += f * spd * dt; p.h = .55 + Math.sin((sim.t + ph) * 5) * .06;
        mesh.position.set(p.x - 2.5, p.h, 4 - p.y); mesh.userData.tick(sim.t + ph);
        if (RND() < .25) burstAt(p.x, p.y, p.h, col, 1, { spd: .1, up: .1, life: .3, size: .04, g: 0, glow: true });
        let hit = null;
        for (const v of units) if (v.alive && Math.abs(v.gx - p.x) < .5 && (v.gy - p.y) * f <= 0 && (v.gy - p.py) * f >= 0) { hit = v; break; }   // cruza la mitad de su casilla
        if (hit) {
          dia(u, 'barny');
          if (hit.team !== u.team) { damage(hit, dmg, u, 'bat'); burstAt(hit.gx, hit.gy, .5, col, 10, { glow: true, spd: 1.3 }); }
          else {
            batBuff(hit, W.cdr); floatText(hit, '⚡-' + String(W.cdr).replace('.', ',') + 's', 'sup');
            if (W.heal) { const h = Math.min(hit.maxHp - hit.hp, Math.round(hit.maxHp * W.heal)); if (h > 0) { hit.hp += h; floatText(hit, '+' + h, 'heal'); } }
            burstAt(hit.gx, hit.gy, .5, '#9dffb0', 8, { glow: true, spd: .8, up: 2, g: -2 });
          }
          p.done = true; dropMesh(p); return;
        }
        if (p.y < -.01 || p.y > ROWS + .01) { p.done = true; dropMesh(p); }
      } });
  }
}
// bola de energía de sombra (umbra_bola.glb, hecha en Blender): vuela hasta el objetivo girando de cara a la cámara. Del francotirador de Umbra y de sus sombras francotiradoras
/* BÁLTOR (rey del inframundo, «Los Condenados»). Básico: calavera de fuego a 2 casillas que deja una brasa (10/s, 2 s).
   Súper: Puerta del infierno 3×3 (100 + 20/s durante 3 s, frena). ★2: al bajar del 40 % los 4 esqueletos sueltan el trono, salen desde
   sus esquinas a luchar y él se queda quieto (u.throned). ★3: cada aliado caído le da +10 % de daño y escudo del 10 % (máx. 3). */
function baltorSkull(u, t) {
  schedule(.3, () => {
    if (!u.alive || !t.alive) return; sfx.shoot();
    const ice = skinId(u) === 'nieve';
    shoot(u, t, { kind: 'fskull', ice, color: ice ? '#2f9bff' : '#ff6a1a', size: .11, arc: .3, speed: 6, onHit: p => {
      if (!t.alive) return; damage(t, basicDmg(u), u); charge(u); burstAt(t.gx, t.gy, .5, ice ? '#3fb4ff' : '#ff7a1a', 10, { glow: true, spd: 1.4, up: 1 });
      if (ice) { burstAt(t.gx, t.gy, .6, '#d8f6ff', 6, { glow: true, spd: .6, up: 2.2, g: -2, life: .55 }); iceShards(t.gx, t.gy, .4, 4, .07); }
      const c = cellOf(t); (sim.embers || (sim.embers = [])).push({ ice, c: c.c, r: c.r, t: 2, tick: .5, team: u.team, src: u, k: u.atk / CHARS.baltor.atk });
    } });
  });
}
function baltorGate(u, L, A) {
  const N = 3, foes = enemiesOf(u).filter(v => v.alive);
  let best = null, bn = -1e9;
  for (let c0 = 0; c0 <= COLS - N; c0++) for (let r0 = 0; r0 <= ROWS - N; r0++) {
    let n = 0, d = 0; for (const v of foes) { if (v.c >= c0 && v.c < c0 + N && v.r >= r0 && v.r < r0 + N) n++; d += Math.hypot(v.c - (c0 + 1), v.r - (r0 + 1)); }
    const sc = n * 1000 - d; if (sc > bn) { bn = sc; best = [c0, r0]; }
  }
  if (!best) return;
  const k = A / CHARS.baltor.atk * (1 + .1 * (u.kingN || 0)), g = { c0: best[0], r0: best[1], N, team: u.team, src: u, k, t: 0, dur: 3.55, tick: .5, on: false, ice: skinId(u) === 'nieve' };
  const cx = g.c0 + 1.5, cy = g.r0 + 1.5;
  schedule(.55, () => {
    if (!u.alive) return; g.on = true; (sim.gates || (sim.gates = [])).push(g); sfx.boom(); shake = Math.max(shake, 6);
    for (const v of enemiesOf(u)) if (v.alive && inGate(g, v)) { damage(v, 80 * k, u, 'big'); burstAt(v.gx, v.gy, .5, g.ice ? '#1f6aff' : '#ff3a10', 16, { glow: true, spd: 2.2, up: 2 }); }
    if (g.ice) for (let i = 0; i < 9; i++) { const x = g.c0 + .5 + i % 3, y = g.r0 + .5 + (i / 3 | 0); fxDecal('fx_suelo_hielo', x, y, 1.15, g.dur, { hold: .85, y: .05 }); iceSpike(x + vrand(-.3, .3), y + vrand(-.3, .3), vrand(.45, .8), 1, vrand(0, .2)); }   // grieta helada
    for (let i = 0; i < 26; i++) burstAt(g.c0 + rand(.1, 2.9), g.r0 + rand(.1, 2.9), .1, pick(g.ice ? ['#1f6aff', '#3fc0ff', '#d8fbff'] : ['#ff3a10', '#ff8a1a', '#ffd23a']), 2, { glow: true, spd: 1.6, up: 2.6 });
    fx3('fx_lago', { dur: g.dur, tick(p, m, kk) {
      if (!p.c) { m.material.color.set(g.ice ? 0x3a9cff : 0xff3a0a); p.c = 1; }
      const e = Math.min(1, p.t / .3), out = p.t > g.dur - .4 ? (g.dur - p.t) / .4 : 1;
      m.position.copy(W3(cx, cy, .03)); m.scale.set(N * (.4 + .6 * e) * .98, 1, N * (.4 + .6 * e) * .98); m.material.opacity = Math.max(0, out) * (.85 + .15 * Math.sin(p.t * 9));
    } });
  });
}
function inGate(g, v) { return v.c >= g.c0 && v.c < g.c0 + g.N && v.r >= g.r0 && v.r < g.r0 + g.N; }
function baltorTick(dt) {
  if (sim.embers) { for (const e of sim.embers) {
      e.t -= dt; e.tick -= dt; if (RND() < dt * 10) burstAt(e.c + .5 + rand(-.25, .25), e.r + .5 + rand(-.25, .25), .05, pick(e.ice ? ['#2f8aff', '#8fe4ff'] : ['#ff6a1a', '#ffb43a']), 1, { glow: true, spd: .3, up: 1.1, g: -1.5, life: .45 });
      if (e.tick <= 1e-6) { e.tick += .5; for (const v of units) if (v.alive && v.team !== e.team && !v.ingr && !vuela(v) && cellOf(v).c === e.c && cellOf(v).r === e.r) { if (e.did !== v) { e.did = v; dia(e.src, 'baltor'); } damage(v, 5 * e.k, e.src, '', true); } }
    } sim.embers = sim.embers.filter(e => e.t > 0); }
  if (sim.gates) { for (const g of sim.gates) {
      g.t += dt; g.tick -= dt; if (RND() < dt * 22) burstAt(g.c0 + rand(.1, 2.9), g.r0 + rand(.1, 2.9), .05, pick(g.ice ? ['#1f6aff', '#3fc0ff', '#d8fbff'] : ['#ff3a10', '#ff8a1a', '#ffd23a']), 1, { glow: true, spd: .4, up: 1.8, g: -1.5, life: .55 });
      for (const v of units) if (v.alive && v.team !== g.team && !vuela(v) && inGate(g, v)) v.slow = Math.max(v.slow || 0, .4);
      if (g.tick <= 1e-6) { g.tick += .5; for (const v of units) if (v.alive && v.team !== g.team && !v.ingr && !vuela(v) && inGate(g, v)) { g.did = g.did || new Set(); if (!g.did.has(v)) { g.did.add(v); dia(g.src, 'baltor'); } damage(v, 7.5 * g.k, g.src, '', true); } }
    } sim.gates = sim.gates.filter(g => g.t < g.dur); }
}
function baltorBearers(u) {   // ★2: los 4 porteadores sueltan el trono y salen desde su esquina; Báltor se queda quieto
  u.bearers = true; u.throned = true; u.move = null; u.rig.bearersOff && u.rig.bearersOff(true);
  floatText(u, '¡Los porteadores!', 'sup'); sfx.boom(); shake = Math.max(shake, 3);
  const f = u.team === 'p' ? -1 : 1, P = u.atk / CHARS.baltor.atk;   // f: hacia los rivales (fila)
  const corners = [[1, f], [-1, f], [1, -f], [-1, -f]];
  for (const [dc, dr] of corners) {
    let s = null; const want = { c: u.c + dc, r: u.r + dr };
    const cands = []; for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) if (!occ.has(key(c, r))) cands.push({ c, r });
    cands.sort((a, b) => Math.hypot(a.c - want.c, a.r - want.r) - Math.hypot(b.c - want.c, b.r - want.r)); s = cands[0]; if (!s) continue;
    const d = createUnit('esqueleto', u.team, s.c, s.r, u.level, { tex: u.tex || null }); d.summon = true; d.hp = d.maxHp; d.atk = Math.round(d.atk * P); d.cd = .5; d.root = 0; setOcc(d, s.c, s.r);
    d.gx = u.gx + dc * .3; d.gy = u.gy + dr * .3; d.move = { fc: s.c, fr: s.r, c: s.c, r: s.r, t: 0, dur: .35 };   // sale de su esquina del trono
    burstAt(d.gx, d.gy, .3, '#e8dcc8', 10, { spd: 1.6, up: 1.4 }); burstAt(d.gx, d.gy, .3, skinId(u) === 'nieve' ? '#2f9bff' : '#ff5a1a', 6, { glow: true, spd: 1.2, up: 1.4 });
  }
}
/* SOLDADOS DE LAS NIEVES (Yuki y Cryo). Sin pasivas: solo básico y súper.
   YUKI (ninja): básico = 2 shurikens seguidos (el 2.º rebota a un rival pegado al objetivo si hay). Súper = ventisca de cuchillas alrededor de ella (ralentiza; ★3 congela 1 s).
   CRYO (soldado): básico = ráfaga de 3 balas heladas (ralentizan 1 s). Súper = tormenta de hielo en línea (fila/columna hacia el rival, 5 casillas; ralentiza; ★3 congela 1 s). */
function snowFreeze(v, L) {
  if (!v.alive || v.summon) return; v.slow = Math.max(v.slow || 0, 2);
  if (L >= 3) { v.stun = Math.max(v.stun || 0, .7); v.stunKind = 'ice'; v.move = null; floatText(v, '¡Congelado!', 'sup'); burstAt(v.gx, v.gy, .5, '#dff6ff', 16, { glow: true, spd: 1.8, up: 1.6 }); }
}
// shuriken 3D (yuki_shuriken.glb, hecho en Blender): vuela girando, inclinado hacia la cámara, con estela de escarcha
function shuriMesh(size) {
  const w = new THREE.Group(), s = createProp('yuki_shuriken', size); w.add(s); w.rotation.x = -.95; deCara(w); w.userData.dispose = () => s.userData.dispose(); w.userData.spin = s; return w;
}
function flyShuriken(u, x0, y0, tx, ty, dur, size, onHit, h0 = .75, h1 = .6) {
  const mesh = shuriMesh(size); B3.scene.add(mesh); mesh.position.copy(W3(x0, y0, h0));
  const p = { free: true, quiet: true, mesh, t: 0, upd(p, dt) {
    p.t += dt; const k = Math.min(1, p.t / dur), x = x0 + (tx - x0) * k, y = y0 + (ty - y0) * k, h = h0 + (h1 - h0) * k + Math.sin(k * Math.PI) * .12;
    mesh.position.copy(W3(x, y, h)); mesh.userData.spin.rotation.z = p.t * 28;
    if (RND() < .8) burstAt(x, y, h, RND() < .5 ? '#bdf1ff' : '#ffffff', 1, { glow: true, spd: .15, up: .1, life: .3, size: .05, g: 0 });
    if (k >= 1) { p.done = true; dropMesh(p); onHit && onHit(); }
  } };
  sim.proj.push(p); p.upd(p, 0);
}
function yukiShuriken(u, t, chg = true) {
  sfx.shoot(); const [x0, y0] = sPos(u);
  flyShuriken(u, x0, y0, t.gx, t.gy, Math.max(.16, Math.hypot(t.gx - x0, t.gy - y0) / 11), .3, () => {
    if (!t.alive) return; damage(t, basicDmg(u), u); if (chg) charge(u);
    burstAt(t.gx, t.gy, .5, '#bdf1ff', 10, { glow: true, spd: 1.8, up: 1.4 }); burstAt(t.gx, t.gy, .5, '#ffffff', 4, { glow: true, spd: 1, up: 1 }); sfx.hit();
  });
}
function yukiStars(u, t) {
  schedule(.12, () => { if (u.alive && t.alive) yukiShuriken(u, t); });
  schedule(.3, () => {
    if (!u.alive) return;
    const next = enemiesOf(u).filter(v => v.alive && !v.summon && v !== t && manh(v, t) === 1).sort((a, b) => a.hp - b.hp)[0] || (t.alive ? t : null);
    if (next) yukiShuriken(u, next, false);
  });
}
function iceSpike(gx, gy, h, dur, delay = 0) {   // pincho de hielo (fx_pua.glb) que sale del suelo y se deshace
  const rot = Math.random() * 6.28, lean = (Math.random() - .5) * .35;
  schedule(delay, () => fx3('fx_pua', { dur, tick(p, m, k) {
    const up = Math.min(1, p.t / .12), e = 1 - Math.pow(1 - up, 3); m.position.copy(W3(gx, gy, 0)); m.rotation.set(lean, rot, lean * .6);
    m.scale.set(.55 * (1 - Math.max(0, k - .7) * 1.4), h * e * (1 - Math.max(0, k - .75) * 3), .55 * (1 - Math.max(0, k - .7) * 1.4)); m.material.opacity = k < .6 ? 1 : 1 - (k - .6) / .4;
  } }));
}
function yukiBlizzard(u, L, A) {
  const R = L >= 3 ? 3 : 2, mult = L >= 2 ? 2 : 1.5, gx = u.gx, gy = u.gy;
  // el remolino de nieve se abre por el suelo, con un aro de pinchos, y salen 8 shurikens hacia fuera
  schedule(.3, () => {
    if (!u.alive) return;
    fx3('fx_ventisca', { dur: .95, tick(p, m, k) { const e = 1 - Math.pow(1 - Math.min(1, p.t / .28), 3); m.position.copy(W3(gx, gy, .04)); m.rotation.set(0, p.t * 3, 0); m.scale.setScalar((R + .55) * (.2 + .8 * e)); m.material.opacity = k < .45 ? 1 : 1 - (k - .45) / .55; } });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; iceSpike(gx + Math.cos(a) * (R + .3), gy + Math.sin(a) * (R + .3), .75, .8, .06 + (i % 3) * .02); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .2; flyShuriken(u, gx, gy, gx + Math.cos(a) * (R + .4), gy + Math.sin(a) * (R + .4), .3, .32, null, .7, .45); }
    vfx({ kind: 'flash', gx, gy, r: R + .4, color: '170,235,255', dur: .5 });
  });
  schedule(.45, () => {
    if (!u.alive) return;
    sfx.boom(); shake = Math.max(shake, 5);
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; burstAt(gx + Math.cos(a) * .5, gy + Math.sin(a) * .5, .5 + RND() * .3, i % 2 ? '#bdf1ff' : '#ffffff', 3, { glow: true, spd: 2.6, up: .6 }); }
    if (enemiesOf(u).filter(v => cheb(v, u) <= R).length >= 4) dia(u, 'yuki');
    for (const v of enemiesOf(u)) if (v.alive && cheb(v, u) <= R) {
      damage(v, A * mult, u, 'big'); snowFreeze(v, L); burstAt(v.gx, v.gy, .5, '#dff6ff', 12, { glow: true, spd: 1.8, up: 1.8 }); iceSpike(v.gx, v.gy, .9, .7);
    }
  });
}
function cryoBullet(u, t, chg = true) {
  sfx.shoot(); const [x0, y0] = sPos(u), dur = Math.max(.12, Math.hypot(t.gx - x0, t.gy - y0) / 15), mesh = createProp('cryo_bala', .32); B3.scene.add(mesh);
  const hb = .62; burstAt(x0, y0, hb, '#d8f6ff', 4, { glow: true, spd: .9, up: .2 });
  const p = { free: true, quiet: true, mesh, t: 0, upd(p, dt) {
    p.t += dt; const k = Math.min(1, p.t / dur), x = x0 + (t.gx - x0) * k, y = y0 + (t.gy - y0) * k; mesh.position.copy(W3(x, y, hb)); mesh.lookAt(W3(t.gx, t.gy, hb));
    if (RND() < .9) burstAt(x, y, hb, '#bdf1ff', 1, { glow: true, spd: .1, up: .05, life: .25, size: .05, g: 0 });
    if (k >= 1) { p.done = true; dropMesh(p);
      if (!t.alive) return; damage(t, basicDmg(u), u); t.slow = Math.max(t.slow || 0, 1); if (chg) charge(u);
      burstAt(t.gx, t.gy, .55, '#d8f6ff', 7, { glow: true, spd: 1.5, up: 1.1 }); sfx.hit(); }
  } };
  sim.proj.push(p); p.upd(p, 0);
}
function cryoBurst(u, t) {
  for (let i = 0; i < 3; i++) schedule(.1 + i * .1, () => { if (u.alive && t.alive) cryoBullet(u, t, i === 0); });
}
function cryoStorm(u, t, L, A) {
  const tg = t && t.alive ? t : nearestEnemy(u); if (!tg) return;
  const horiz = Math.abs(tg.c - u.c) >= Math.abs(tg.r - u.r), sg = horiz ? (Math.sign(tg.c - u.c) || fwd(u)) : (Math.sign(tg.r - u.r) || fwd(u));
  const mult = L >= 2 ? 3.75 : 3, dc = horiz ? sg : 0, dr = horiz ? 0 : sg;
  schedule(.5, () => {
    if (!u.alive) return; sfx.boom(); shake = Math.max(shake, 6);
    const [x0, y0] = sPos(u), len = 5.4;
    // ráfaga de escarcha en cono (fx_tormenta.glb) por toda la línea, doble capa girando en sentido contrario
    for (const [sc, rz] of [[.8, 6], [1.15, -4]]) fx3('fx_tormenta', { dur: .75, tick(p, m, k) {
      const head = Math.min(1, p.t / .14), fade = k < .5 ? 1 : 1 - (k - .5) / .5; m.position.copy(W3(x0, y0, .5)); m.lookAt(W3(x0 + dc * 3, y0 + dr * 3, .5)); m.scale.set(sc * (1 + k * .25), sc * (1 + k * .25), len * head); m.rotateZ(p.t * rz); m.material.opacity = fade; } });
    burstAt(x0 + dc * .6, y0 + dr * .6, .55, '#ffffff', 14, { glow: true, spd: 2.2, up: .6 });
    for (let k = 1; k <= 5; k++) {
      const c = u.c + dc * k, r = u.r + dr * k; if (c < 0 || c >= COLS || r < 0 || r >= ROWS) break;
      iceSpike(c + .5 + (RND() - .5) * .3, r + .5 + (RND() - .5) * .3, .85, .8, k * .06);
      schedule(k * .05, () => burstAt(c + .5, r + .5, .5, k % 2 ? '#bdf1ff' : '#ffffff', 10, { glow: true, spd: 2.2, up: 1.4 }));
    }
    let tocados = 0;
    for (const v of enemiesOf(u)) {
      if (!v.alive || v.summon) continue; const q = cellOf(v), d = horiz ? (q.c - u.c) * sg : (q.r - u.r) * sg, off = horiz ? q.r - u.r : q.c - u.c;
      if (off !== 0 || d < 1 || d > 5) continue;
      if (++tocados === 3) dia(u, 'cryo');
      schedule(d * .06, () => { if (!v.alive) return; damage(v, A * mult, u, 'big'); snowFreeze(v, L); burstAt(v.gx, v.gy, .5, '#dff6ff', 16, { glow: true, spd: 2, up: 2 }); });
    }
  });
}
/* EGIS (guardián de Los celestiales). Básico = puñetazo + estallido de luz en la casilla de detrás del rival (28 a un rival, cura 25 a un aliado).
   Súper = escudos que paran los básicos que los crucen: ★1 tres delante 2,5 s · ★2 estallan al acabar (60 daño / 60 cura) · ★3 cuadrado de 1 casilla alrededor, 3,5 s. */
function egisDir(u, t) { const a = cellOf(u), b = t ? cellOf(t) : { c: a.c, r: a.r + fwd(u) }, dc = b.c - a.c, dr = b.r - a.r; return Math.abs(dc) > Math.abs(dr) ? [Math.sign(dc), 0] : [0, Math.sign(dr) || fwd(u)]; }
function egisHeal(v, n) { const h = Math.min(v.maxHp - v.hp, Math.round(n)); if (h > 0) { v.hp += h; floatText(v, '+' + h, 'heal'); } burstAt(v.gx, v.gy, .5, '#ffe9a0', 10, { glow: true, spd: .8, up: 2.2, g: -2 }); }
function egisLight(x, y, d, size = 1) {   // estallido de luz que sale hacia d
  const ry = Math.atan2(d[0], -d[1]);
  fx3('fx_egis_luz', { dur: .5, add: true, tick(p, m, k) { const g = 1 - Math.pow(1 - Math.min(1, p.t / .16), 3); m.position.copy(W3(x + d[0] * .25, y + d[1] * .25, .12)); m.rotation.set(0, ry, 0); m.scale.set((.6 + .4 * g) * size, (.6 + .4 * g) * size, (.2 + .9 * g) * size); m.material.opacity = k < .35 ? 1 : 1 - (k - .35) / .65; } });
}
function egisPunch(u, t) {
  schedule(.22, () => {
    if (!u.alive || !t.alive) return; const d = egisDir(u, t), q = cellOf(t), b = { c: q.c + d[0], r: q.r + d[1] }, k = u.atk / CHARS.egis.atk;
    damage(t, basicDmg(u), u); charge(u); sfx.hit(); shake = Math.max(shake, 2);
    burstAt(t.gx - d[0] * .3, t.gy - d[1] * .3, .5, '#fff3c0', 10, { glow: true, spd: 1.8, up: .8 }); egisLight(t.gx, t.gy, d);
    schedule(.08, () => { for (const v of units) { if (!v.alive || v === t || v === u || v.ingr || v.diveT > 0 || v.moltT > 0) continue; const p = cellOf(v); if (p.c !== b.c || p.r !== b.r) continue;
      if (v.team !== u.team) { damage(v, 28 * k, u); burstAt(v.gx, v.gy, .5, '#ffd24a', 8, { glow: true, spd: 1.5 }); } else egisHeal(v, 25 * k); } });
  });
}
/* SERAFO (músico de Los celestiales). Básico = nota que atraviesa 2 casillas en línea (40 a cada rival) y, al tocar, +1 impacto de súper a los aliados de alrededor (los que no tienen súper se curan 30).
   ★1 al empezar la ronda: +2 impactos a todos los aliados · ★2 el aura cura 40 (sin súper) y 15 (con súper) · ★3 la obertura da escudo del 10 % de su vida.  Modelos: tools/blender/serafo_*.py */
const SF_COL = ['#ffd24a', '#ffffff', '#ff5a4a'];
function serafoCharge(v, n) {   // n impactos de carga (Orión carga con cada roca: un ataque suyo entero). Devuelve cuánto ha subido
  const e = v.energy; charge(v, v.type === 'orion' ? n * (v.level >= 2 ? 8 : 5) : n); return v.energy - e;
}
const serafoAllies = u => units.filter(v => v !== u && v.alive && v.team === u.team && !v.ingr && !v.balloon);
function serafoRing(u, R, dur, y = .03) {   // onda de pentagrama que crece desde Serafo
  fx3('fx_serafo_onda', { solid: true, dur, tick(p, m, k) { const g = 1 - Math.pow(1 - k, 2.2); m.position.copy(W3(u.gx, u.gy, y)); m.rotation.set(0, p.t * 1.3, 0); m.scale.set(.25 + (R - .25) * g, .6 + R * .4, .25 + (R - .25) * g); m.material.opacity = Math.min(1, (1 - k) * 2.4); } });
}
function serafoNote(u, t) {
  schedule(.2, () => {
    if (!u.alive) return; const s = cellOf(u), d = egisDir(u, t && t.alive ? t : null), k = u.atk / CHARS.serafo.atk, dado = new Set(), paso = .11, N = 2, dur = (N + .5) * paso, x0 = s.c + .5, y0 = s.r + .5, i0 = u.sfN = (u.sfN || 0) + 1;
    sfx.shoot(); serafoRing(u, 1.3, .5);
    fx3('fx_serafo_nota', { solid: true, dur: dur + .1, tick(p, m, q0, dt) {
      const q = Math.min(1, p.t / dur) * (N + .35), x = x0 + d[0] * (.25 + q), y = y0 + d[1] * (.25 + q); m.position.copy(W3(x, y, .55 + Math.sin(p.t * 22) * .03)); m.rotation.set(-.45, 0, Math.sin(p.t * 24) * .2); deCara(m); m.scale.setScalar(.42 * Math.min(1, .4 + p.t * 9)); m.material.opacity = p.t < dur ? 1 : 1 - (p.t - dur) / .1;
      for (p.tr = (p.tr || 0) + dt; p.tr > .025; p.tr -= .025) burstAt(x, y, .55, SF_COL[i0 % 2], 1, { glow: true, spd: .3, up: .2, life: .35, size: .07, g: 0 }); } });
    for (let i = 1; i <= N; i++) schedule(i * paso, () => {
      const c = s.c + d[0] * i, r = s.r + d[1] * i;
      for (const v of enemiesOf(u)) { if (!v.alive || dado.has(v) || v.diveT > 0 || v.moltT > 0) continue; const q = cellOf(v); if (q.c !== c || q.r !== r) continue; dado.add(v); damage(v, basicDmg(u), u); sfx.hit(); burstAt(v.gx, v.gy, .5, '#ffd24a', 8, { glow: true, spd: 1.5, up: .8 }); fxNota(v.gx, v.gy, .5, '#ffffff', i, { size: .13, dur: .5, up: .5 }); }
    });
    let n = 0;
    serafoAllies(u).forEach((v, i) => {   // el aura: las 8 casillas de alrededor
      const q = cellOf(v); if (Math.max(Math.abs(q.c - s.c), Math.abs(q.r - s.r)) > 1) return;
      if (v.def.abil === 'super') { if (serafoCharge(v, 1) > 0) { n++; fxNota(v.gx, v.gy, .75, '#ffd24a', i + i0, { size: .17, dur: .7, up: .6, spd: .25 }); } if (u.level >= 2) serafoHeal(v, 15 * k, i); }
      else serafoHeal(v, (u.level >= 2 ? 40 : 30) * k, i);
    });
    dia(u, 'serafo', n);
  });
}
function serafoHeal(v, n, i = 0) { const h = Math.min(v.maxHp - v.hp, Math.round(n)); if (h <= 0) return; v.hp += h; floatText(v, '+' + h, 'heal'); fxNota(v.gx, v.gy, .7, '#7dff9a', i, { size: .15, dur: .7, up: .6, spd: .25 }); }
function serafoOpen(u, L) {   // explosión musical del principio de la ronda
  if (!u.alive) return; let n = 0; sfx.super(); shake = Math.max(shake, 5); floatText(u, '¡Obertura celestial!', 'sup');
  serafoRing(u, 1.5, .55); schedule(.12, () => serafoRing(u, 2.6, .8, .05)); schedule(.26, () => serafoRing(u, 3.6, .95, .07));
  burstAt(u.gx, u.gy, .8, '#ffd24a', 30, { glow: true, spd: 2.6, up: 2 }); for (let i = 0; i < 10; i++) fxNota(u.gx, u.gy, .6, SF_COL[i % 3], i, { size: .24, dur: 1.1, up: 1.1, spd: 1.2 });
  for (const v of serafoAllies(u)) schedule(.1 + .07 * cheb(u, v), () => {
    if (!v.alive || v.summon) return;
    if (v.def.abil === 'super' && serafoCharge(v, 2) > 0) { dia(u, 'serafo', 2); burstAt(v.gx, v.gy, .6, '#ffd24a', 12, { glow: true, spd: 1.2, up: 1.8 }); for (let i = 0; i < 2; i++) fxNota(v.gx, v.gy, .7, '#ffd24a', i, { size: .19, up: .8, spd: .3 }); }
    if (L >= 3) { const e = Math.round(v.maxHp * .1); v.shield += e; floatText(v, '+' + e, 'sup'); burstAt(v.gx, v.gy, .4, '#fff3c0', 10, { glow: true, spd: 1, up: 1.5 }); }
  });
}
/* NIMBO (mascota de Los celestiales, coste 2; dragón gordito que siempre vuela). Básico = nubecita a 2 casillas (34); cada 3.ª es de tormenta: rayo de 17 a los pegados.
   Súper = vuela al lado del aliado con menos vida y cae de panza: 60 alrededor y nube 3×3 que cura 20/s 3 s (★2 30/s 4 s). ★3: no le afecta el suelo (vuela()) y el primer panzazo de la ronda cura 100.  Modelos: tools/blender/nimbo_*.py */
const vuela = v => v.type === 'nimbo' && v.level >= 3;
function nimboPuff(u, t) {
  const n = u.puffN = (u.puffN || 0) + 1, storm = n % 3 === 0;
  schedule(.22, () => {
    if (!u.alive) return; const d = egisDir(u, t), x0 = u.gx + d[0] * .4, y0 = u.gy + d[1] * .4, dur = .2; sfx.shoot(); burstAt(x0, y0, .55, '#efeaff', 6, { spd: .8, up: .4, g: 0, life: .35 });
    fx3(storm ? 'fx_nimbo_trueno' : 'fx_nimbo_nube', { solid: true, dur: dur + .08, tick(p, m) { const q = Math.min(1, p.t / dur); m.position.copy(W3(x0 + (t.gx - x0) * q, y0 + (t.gy - y0) * q, .55 + Math.sin(q * Math.PI) * .12)); m.rotation.set(-.35, 0, Math.sin(p.t * 20) * .12); deCara(m); const k = (storm ? .5 : .4) * (.5 + .5 * q); m.scale.set(k, k * (1 - .15 * Math.sin(p.t * 26)), k); m.material.opacity = p.t < dur ? 1 : 1 - (p.t - dur) / .08; } });
    schedule(dur, () => {
      if (!u.alive || !t.alive) return; const q = cellOf(t); damage(t, basicDmg(u), u); charge(u); sfx.hit(); burstAt(t.gx, t.gy, .5, '#efeaff', 10, { spd: 1.3, up: .6, g: 0, life: .4 });
      if (!storm) return; nimboBolt(t.gx, t.gy, .9); shake = Math.max(shake, 2);
      for (const v of enemiesOf(u)) { if (v === t || !v.alive || v.ingr || v.diveT > 0 || v.moltT > 0) continue; const p = cellOf(v); if (Math.max(Math.abs(p.c - q.c), Math.abs(p.r - q.r)) > 1) continue; damage(v, 17 * u.atk / CHARS.nimbo.atk, u); nimboBolt(v.gx, v.gy, .7); }
    });
  });
}
function nimboBolt(x, y, s = 1) {   // rayo dorado que cae
  fx3('fx_nimbo_rayo', { solid: true, dur: .28, tick(p, m, k) { m.position.copy(W3(x, y, .1)); m.rotation.set(-.2, 0, 0); deCara(m); m.scale.set(s * (k < .5 ? 1 : 2 - 2 * k), s * Math.min(1, p.t / .05), s); m.material.opacity = k < .5 ? 1 : 2 - 2 * k; } }); burstAt(x, y, .3, '#ffe05a', 8, { glow: true, spd: 1.6, up: 1 });
}
function nimboFlop(u, t, L, A) {
  const k = A / CHARS.nimbo.atk, al = units.filter(v => v !== u && v.alive && v.team === u.team && !v.summon && !v.ingr && !v.balloon).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp || a.seq - b.seq)[0]; let dest = null;
  u.cd = Math.max(u.cd, 1.45); u.move = null;
  schedule(.3, () => {   // la casilla libre pegada al aliado donde más rivales pille
    if (!u.alive) return; const o = al && al.alive ? cellOf(al) : { c: u.c, r: u.r }, rv = enemiesOf(u).filter(v => v.alive && !v.ingr).map(cellOf); let bs = -1e9;
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) { const mine = c === u.c && r === u.r; if (!mine && occ.has(key(c, r))) continue; const e = Math.max(Math.abs(c - o.c), Math.abs(r - o.r)), sc = -Math.max(1, e) * 100 + rv.filter(q => Math.max(Math.abs(q.c - c), Math.abs(q.r - r)) <= 1).length * 10 - (Math.abs(c - u.c) + Math.abs(r - u.r)) * .1 - (c * 8 + r) * 1e-4; if (sc > bs) { bs = sc; dest = { c, r }; } }
    burstAt(u.gx, u.gy, .3, '#efeaff', 12, { spd: 1.2, up: .3, g: 0, life: .5 });
    if (dest && (dest.c !== u.c || dest.r !== u.r)) { const f = { fc: u.c, fr: u.r }; setOcc(u, dest.c, dest.r); u.move = { ...f, c: dest.c, r: dest.r, t: 0, dur: .4 }; }
  });
  schedule(.74, () => {
    if (!u.alive || !dest) return; const { c, r } = dest, x = c + .5, y = r + .5, dentro = v => { const q = cellOf(v); return Math.max(Math.abs(q.c - c), Math.abs(q.r - r)) <= 1; }, dur = L >= 2 ? 4 : 3; let n = 0;
    sfx.boom(); shake = Math.max(shake, 6); for (let i = 0; i < 18; i++) burstAt(x + vrand(-.9, .9), y + vrand(-.9, .9), .1, i % 3 ? '#efeaff' : '#ffe9a0', 1, { spd: 1.4, up: 1.4, g: 1, life: .6 });
    for (const v of enemiesOf(u)) if (v.alive && !v.ingr && !(v.diveT > 0) && !(v.moltT > 0) && dentro(v)) { n++; damage(v, 60 * k, u, 'big'); }
    if (n >= 3) dia(u, 'nimbo');
    if (L >= 3 && u.flopS !== sim) { u.flopS = sim; if (al && al.alive) nimboHeal(al, 100 * k); }
    fx3('fx_nimbo_suelo', { solid: true, dur, tick(p, m, q) { const g = Math.min(1, p.t / .25), out = Math.min(1, (dur - p.t) / .4); m.position.copy(W3(x, y, .01)); m.rotation.set(0, p.t * .25, 0); m.scale.set(.3 + .7 * g, g * (.9 + .12 * Math.sin(p.t * 4)) * out + .001, .3 + .7 * g); m.material.opacity = .82 * out; } });
    for (let i = 1; i <= dur * 2; i++) schedule(i * .5, () => { for (const v of units) if (v.alive && v.team === u.team && !v.ingr && !v.balloon && dentro(v)) nimboHeal(v, (L >= 2 ? 15 : 10) * k); });
  });
}
function nimboHeal(v, n) { const h = Math.min(v.maxHp - v.hp, Math.round(n)); if (h <= 0) return; v.hp += h; floatText(v, '+' + h, 'heal'); burstAt(v.gx, v.gy, .4, '#d9ffe4', 4, { glow: true, spd: .5, up: 1.4, g: -1, life: .5 }); }
function egisBlocks(t, s) {   // ¿el golpe de s a t cruza algún escudo del equipo de t?
  const S = cellOf(s), T = cellOf(t);
  for (const w of sim.walls) {
    if (w.team !== t.team || w.until <= sim.t) continue;
    let hit = null;
    if (w.ring) { const inn = q => Math.abs(q.c - w.c) <= 1 && Math.abs(q.r - w.r) <= 1; if (inn(T) && !inn(S)) { const m = Math.max(Math.abs(S.c - w.c), Math.abs(S.r - w.r)); hit = [w.c + (S.c - w.c) / m * 1.5, w.r + (S.r - w.r) / m * 1.5]; } }
    else {
      const f = q => (q.c - w.c) * w.d[0] + (q.r - w.r) * w.d[1], l = q => (q.c - w.c) * w.d[1] + (q.r - w.r) * w.d[0], a = f(S), b = f(T);
      if (a > .5 && b < .5) { const x = l(S) + (l(T) - l(S)) * (a - .5) / (a - b); if (Math.abs(x) <= 1.5) hit = [w.c + w.d[0] * .5 + w.d[1] * x, w.r + w.d[1] * .5 + w.d[0] * x]; }
    }
    if (!hit) continue;
    w.flash = .18; w.n++; burstAt(hit[0] + .5, hit[1] + .5, .5, '#fff0b0', 7, { glow: true, spd: 1.5, life: .3 }); return true;
  }
  return false;
}
function egisWall(u, t, L, A) {
  const d = egisDir(u, t), dur = L >= 3 ? 3.5 : 2.5, k = A / CHARS.egis.atk;
  schedule(.45, () => {
    if (!u.alive) return; const q = cellOf(u), ring = L >= 3, w = { team: u.team, c: q.c, r: q.r, d, ring, until: sim.t + dur, flash: 0, n: 0 };
    (sim.walls || (sim.walls = [])).push(w); if (units.filter(v => { if (v === u || !v.alive || v.ingr || v.team !== u.team) return false; const p = cellOf(v), a = p.c - q.c, b = p.r - q.r; return ring ? Math.max(Math.abs(a), Math.abs(b)) <= 1 : a * d[0] + b * d[1] <= 0 && Math.abs(a * d[1] + b * d[0]) <= 1; }).length >= 3) dia(u, 'egis'); u.camp = Math.max(u.camp || 0, dur);   // se queda sujetando la muralla (puede seguir pegando)
    sfx.boom(); shake = Math.max(shake, 4);
    const spots = []; for (const e of ring ? [[0, 1], [0, -1], [1, 0], [-1, 0]] : [d]) for (const i of [-1, 0, 1]) { const o = ring ? 1.5 : .5; spots.push([q.c + .5 + e[0] * o + e[1] * i, q.r + .5 + e[1] * o + e[0] * i, e, Math.abs(i)]); }
    for (const [x, y, e, i] of spots) {
      const ry = Math.atan2(e[0], -e[1]), dl = i * .06; burstAt(x, y, .15, '#ffe9a0', 6, { glow: true, spd: 1, up: 2 });
      fx3('fx_egis_escudo', { dur, tick(p, m) { const g = clamp((p.t - dl) / .22, 0, 1), pop = g < 1 ? 1.12 * Math.sin(g * Math.PI * .56) : 1, out = clamp((dur - p.t) / .25, 0, 1), fl = w.flash > 0 ? .08 : 0;
        m.position.copy(W3(x, y, .02 + Math.sin(p.t * 3 + i) * .015)); m.rotation.set(0, ry, 0); m.scale.set(1.04 + fl, Math.max(.001, 1.1 * pop + fl), 1); m.material.opacity = (.85 + .15 * Math.sin(p.t * 5)) * out; if (w.flash > 0) w.flash -= 1 / 240; } });
    }
    schedule(dur, () => {
      if (L < 2) return; const inn = v => { const p = cellOf(v), dc = p.c - q.c, dr = p.r - q.r; return ring ? Math.max(Math.abs(dc), Math.abs(dr)) <= 1 : dc * d[0] + dr * d[1] === 0 && Math.abs(dc * d[1] + dr * d[0]) <= 1; };
      const out = v => { const p = cellOf(v), dc = p.c - q.c, dr = p.r - q.r, f = dc * d[0] + dr * d[1]; return ring ? Math.max(Math.abs(dc), Math.abs(dr)) <= 2 : f === 1 && Math.abs(dc * d[1] + dr * d[0]) <= 1; };
      sfx.boom(); shake = Math.max(shake, 6); for (const [x, y, e] of spots) egisLight(x, y, e, .9);
      for (const v of units) { if (!v.alive || v.ingr || v.diveT > 0 || v.moltT > 0) continue; if (v.team !== u.team) { if (out(v)) { damage(v, 60 * k, u, 'big'); burstAt(v.gx, v.gy, .5, '#ffd24a', 12, { glow: true, spd: 2 }); } } else if (inn(v)) egisHeal(v, 60 * k); }
    });
  });
}
/* GABRIEL (oso de peluche remendado, «Juguetes rotos»). Básico «Abrazo de oso»: lados (×0,5) → esquinas de delante (×0,5) → delante (×1); a los aliados que pilla les cura un poco.
   Súper «Flechazo»: se arranca la flecha y la lanza en línea recta: ×2, atraviesa y atrae (★2 aturde 1 s; ★3 tres flechas). Pasiva «Remiendos»: bajo el 50 % recupera un 20 %, una vez por ronda. */
const GB_LADO = .5, GB_CURA = 1 / 3, GB_FLECHA = 2, GB_PASO = .05;
function gabrielHeart(x, y, h, size, dur, ry = 0) {   // corazoncito de tela que sube y se deshace
  const vx = vrand(-.25, .25), a = vrand(-.4, .4); fx3('fx_gabriel_corazon', { dur, tick(p, m, k) { m.position.copy(W3(x + vx * k, y, h + k * .55)); m.rotation.set(0, a + Math.sin(p.t * 7) * .35, a * .5); m.scale.setScalar(size * Math.min(1, p.t / .09) * (k > .7 ? (1 - k) / .3 + .001 : 1)); } });
}
function gabrielHug(u, t) {
  const d = egisDir(u, t), l = [d[1], -d[0]], fuera = v => !v.alive || v === u || v.ingr || v.diveT > 0 || v.moltT > 0; let n = 0;
  const golpe = (cells, k, fin) => {
    if (!u.alive) return; const q = cellOf(u);
    for (const [f, s] of cells) {
      const c = q.c + d[0] * f + l[0] * s, r = q.r + d[1] * f + l[1] * s; if (c < 0 || c >= COLS || r < 0 || r >= ROWS) continue;
      burstAt(c + .5, r + .5, .4, '#c98a64', 3, { spd: .9, up: .5, size: .07, life: .3 });
      for (const v of units) {
        if (fuera(v)) continue; const p = cellOf(v); if ((p.c !== c || p.r !== r) && !(fin && v === t && manh(u, t) <= 1)) continue;
        if (v.team !== u.team) { n++; damage(v, basicDmg(u) * k, u); sfx.hit(); burstAt(v.gx, v.gy, .5, '#d2304a', fin ? 11 : 6, { glow: true, spd: fin ? 1.9 : 1.3, up: .9 }); if (fin) { shake = Math.max(shake, 2.5); gabrielHeart(v.gx, v.gy, .55, .3, .6); } }
        else { const h = Math.min(v.maxHp - v.hp, Math.round(u.atk * GB_CURA)); if (h > 0) { v.hp += h; floatText(v, '+' + h, 'heal'); gabrielHeart(v.gx, v.gy, .7, .22, .7); } }
      }
    }
  };
  schedule(.18, () => golpe([[0, 1], [0, -1]], GB_LADO)); schedule(.32, () => golpe([[1, 1], [1, -1]], GB_LADO));
  schedule(.46, () => { if (!u.alive) return; golpe([[1, 0]], 1, true); charge(u); if (n >= 3) dia(u, 'gabriel'); });
}
function gabrielSew(u) {
  u.cosido = true; const h = Math.round(u.maxHp * .2); u.hp = Math.min(u.maxHp, u.hp + h); floatText(u, '¡Remiendos!', 'sup'); floatText(u, '+' + h, 'heal'); sfx.merge();
  for (let i = 0; i < 3; i++) schedule(i * .09, () => { burstAt(u.gx, u.gy, .3 + i * .22, '#f6dcc0', 8, { glow: true, spd: 1, up: .6 }); burstAt(u.gx, u.gy, .3 + i * .22, '#a5563a', 5, { spd: 1.2, up: .8, size: .08 }); });
}
function gabrielArrow(u, t, L, A) {
  schedule(.8, () => {
    if (!u.alive) return; const s = cellOf(u), d = egisDir(u, t && t.alive ? t : null), l = [d[1], -d[0]], ry = Math.atan2(d[0], -d[1]), dado = new Set();
    sfx.shoot(); shake = Math.max(shake, 4); burstAt(s.c + .5 + d[0] * .4, s.r + .5 + d[1] * .4, .6, '#ff5a72', 12, { glow: true, spd: 1.8, up: .8 });
    for (const o of L >= 3 ? [0, 1, -1] : [0]) {
      const T = []; for (let i = 1; i < 9; i++) { const c = s.c + l[0] * o + d[0] * i, r = s.r + l[1] * o + d[1] * i; if (c < 0 || c >= COLS || r < 0 || r >= ROWS) break; T.push([c, r]); } if (!T.length) continue;
      const x0 = s.c + .5 + l[0] * o * .4, y0 = s.r + .5 + l[1] * o * .4, F = T[T.length - 1], x1 = F[0] + .5 + d[0] * .6, y1 = F[1] + .5 + d[1] * .6, dur = (T.length + .6) * GB_PASO; let tr = 0;
      fx3('fx_gabriel_flecha', { solid: true, dur: dur + .12, tick(p, m, k, dt) {
        const q = Math.min(1, p.t / dur), w = Math.min(1, q * T.length); const x = (x0 + (s.c + .5 + l[0] * o - x0) * w) * 1 + d[0] * (Math.abs(x1 - s.c - .5 - l[0] * o)) * q, y = (y0 + (s.r + .5 + l[1] * o - y0) * w) * 1 + d[1] * (Math.abs(y1 - s.r - .5 - l[1] * o)) * q;
        m.position.copy(W3(x, y, .55)); m.rotation.set(0, ry, p.t * 14, 'YXZ'); m.scale.setScalar(1.05 * Math.min(1, .5 + q * 6)); m.material.opacity = q < 1 ? 1 : 1 - (p.t - dur) / .12;
        for (tr += dt; tr > .02; tr -= .02) burstAt(x, y, .55, '#ff5a72', 1, { glow: true, spd: .2, up: .1, life: .35, size: .08, g: 0 }); } });
      T.forEach(([c, r], i) => schedule((i + 1) * GB_PASO, () => {
        for (const v of enemiesOf(u)) {
          if (!v.alive || dado.has(v) || v.diveT > 0 || v.moltT > 0) continue; const q = cellOf(v); if (q.c !== c || q.r !== r) continue; dado.add(v);
          damage(v, A * GB_FLECHA, u, 'big'); sfx.hit(); shake = Math.max(shake, 4); burstAt(v.gx, v.gy, .5, '#ff3a58', 14, { glow: true, spd: 2, up: 1.2 }); gabrielHeart(v.gx, v.gy, .6, .4, .8);
          if (!v.alive) continue; if (L >= 2) { v.stun = Math.max(v.stun || 0, 1); v.stunKind = 'daze'; floatText(v, '¡Aturdido!', 'sup'); }
          if (v.boss || v.big) continue;
          for (const [a, b] of T.slice(0, i)) if (!occ.has(key(a, b))) { setOcc(v, a, b); v.move = null; v.c = a; v.r = b; v.chase = null; v.lock = null; v.prevStep = null; v.air = Math.max(v.air || 0, .35); break; }   // a la casilla libre más cercana a él
        }
      }));
    }
  });
}
/* JOKI (caja sorpresa, «Juguetes rotos»). Básico «Bola loca»: la boca de la caja escupe una bola que bota una vez y pega. Súper «Mini Jokis»: 3 mini Jokis (★3: 5, uno por columna)
   saltan hacia delante de dos en dos casillas; los de columnas vecinas caen alternados. Al caer hacen ×2 y a ★2 aturden 1,5 s. Sin pasiva. */
const JK_MINI = 2, JK_SALTO = .34;
function jokiBall(u, t) {
  schedule(.3, () => {
    if (!u.alive || !t.alive) return; const s = cellOf(u), n = Math.max(1, manh(u, t)), dur = .14 + n * .075, a = Math.atan2(t.gx - u.gx, t.gy - u.gy), A0 = [u.gx + Math.sin(a) * .3, u.gy + Math.cos(a) * .3]; let tr = 0, bote = false;
    sfx.shoot(); burstAt(A0[0], A0[1], .3, '#ffb83a', 6, { glow: true, spd: 1.3, up: .8, size: .07, life: .3 });
    fx3('fx_joki_bola', { solid: true, dur: dur + .16, tick(p, m, k, dt) {
      const q = p.t / dur, B = [t.gx, t.gy]; let x, y, h, sx = 1;
      if (q < 1) { const b = n > 1 ? .55 : 2; x = A0[0] + (B[0] - A0[0]) * q; y = A0[1] + (B[1] - A0[1]) * q; h = q < b ? .3 * (1 - q / Math.min(b, 1)) + Math.sin(q / Math.min(b, 1) * Math.PI) * .22 + .14 + (n > 1 ? 0 : q * .25) : .14 + (q - b) / (1 - b) * .26 + Math.sin((q - b) / (1 - b) * Math.PI) * .3;
        if (n > 1) { const c = Math.abs(q - b) * dur; if (c < .05) sx = 1 + (1 - c / .05) * .35; if (q >= b && !bote) { bote = true; burstAt(x, y, .06, '#d8d2c4', 6, { spd: 1.2, up: .7, size: .06, life: .3 }); } }
        for (tr += dt; tr > .035; tr -= .035) burstAt(x, y, h, '#e0453f', 1, { glow: true, spd: .15, up: .1, life: .25, size: .07, g: 0 }); }
      else { const o = Math.min(1, (p.t - dur) / .16); x = B[0] - Math.sin(a) * o * .35; y = B[1] - Math.cos(a) * o * .35; h = .4 + Math.sin(o * Math.PI) * .3; m.material.opacity = 1 - o; }   // rebota hacia atrás y se va
      m.position.copy(W3(x, y, h)); m.rotation.set(p.t * 16, a, 0, 'YXZ'); m.scale.set(.3 * sx, .3 / sx, .3 * sx);
    } });
    schedule(dur, () => { if (!u.alive) return; charge(u); if (!t.alive) return; damage(t, basicDmg(u), u); sfx.hit(); burstAt(t.gx, t.gy, .45, '#e0453f', 9, { glow: true, spd: 1.6, up: .9 }); });
  });
}
function jokiMini(P, dir) {   // un mini Joki que recorre los puntos P = [[x, y], …] a saltos, aplastándose al caer
  const mesh = createProp('joki_mini', 1, false); B3.scene.add(mesh); const N = P.length - 1, fin = N * JK_SALTO, D = fin + .22, ry = dir > 0 ? Math.PI : 0;
  const p = { free: true, quiet: true, mesh, t: 0, fx3: true, upd(p, dt) {
    p.t += dt; const m = p.mesh; if (!m) { p.done = true; return; } const i = Math.min(N - 1, Math.floor(p.t / JK_SALTO)), q = p.t >= fin ? 1 : (p.t - i * JK_SALTO) / JK_SALTO, A = P[i], B = P[i + 1];
    const w = clamp((q - .14) / .86, 0, 1), sq = q < .14 || q >= 1 ? 1 : 0, dq = q < .14 ? Math.sin(q / .14 * Math.PI) : q >= 1 ? Math.max(0, 1 - (p.t - fin) / .12) : 0, up = Math.sin(w * Math.PI);   // al tocar el suelo se encoge como un muelle
    m.position.copy(W3(A[0] + (B[0] - A[0]) * w, A[1] + (B[1] - A[1]) * w, .01 + up * (i ? .62 : .85))); const z = .62 * (i || w > .3 ? 1 : .35 + w * 2.1) * (p.t > fin + .1 ? Math.max(.01, 1 - (p.t - fin - .1) / .12) : 1), y = 1 + up * .16 - sq * dq * .42;
    m.scale.set(z / Math.sqrt(y), z * y, z / Math.sqrt(y)); m.rotation.set((w - .5) * up * .5, Math.atan2((B[0] - A[0]) * .6, Math.abs(B[1] - A[1])) * (dir > 0 ? -1 : 1) + ry, 0, 'YXZ');
    if (p.t >= D) { p.done = true; dropMesh(p); burstAt(P[N][0], P[N][1], .3, '#c23a3a', 10, { spd: 1.6, up: 1.3 }); burstAt(P[N][0], P[N][1], .3, '#ffb83a', 6, { glow: true, spd: 1.4, up: 1.2 }); }
  } };
  sim.proj.push(p); p.upd(p, 0);
}
function jokiMinis(u, L, A) {
  schedule(.55, () => {
    if (!u.alive) return; const s = cellOf(u), cols = L >= 3 ? [0, 1, 2, 3, 4] : [s.c - 1, s.c, s.c + 1].filter(c => c >= 0 && c < COLS), foes = () => enemiesOf(u).filter(v => v.alive && !(v.diveT > 0 || v.moltT > 0));
    const f = fwd(u), cuenta = d => foes().filter(v => { const q = cellOf(v); return cols.includes(q.c) && (q.r - s.r) * d > 0; }).length, dir = cuenta(f) >= cuenta(-f) ? f : -f;   // si los rivales se le han colado detrás, salen hacia atrás
    sfx.super(); shake = Math.max(shake, 5); vfx({ kind: 'flash', gx: s.c + .5, gy: s.r + .5, r: 1.1, color: '226,80,70', dur: .3 }); burstAt(s.c + .5, s.r + .5, .5, '#ffb83a', 14, { glow: true, spd: 2, up: 2 });
    for (const c of cols) {
      const P = [[s.c + .5, s.r + .5]], T = []; for (let r = s.r + dir * (Math.abs(c - s.c) % 2 ? 2 : 1); r >= 0 && r < ROWS; r += dir * 2) { P.push([c + .5, r + .5]); T.push(r); }
      if (!T.length) continue; jokiMini(P, dir);
      T.forEach((r, i) => schedule((i + 1) * JK_SALTO, () => {
        burstAt(c + .5, r + .5, .05, '#d8d2c4', 8, { spd: 1.7, up: .5, size: .07, life: .35 }); shake = Math.max(shake, 2);
        for (const v of foes()) { const q = cellOf(v); if (q.c !== c || q.r !== r) continue;
          damage(v, A * JK_MINI, u, 'big'); dia(u, 'joki'); sfx.hit(); shake = Math.max(shake, 4); burstAt(v.gx, v.gy, .4, '#e0453f', 12, { glow: true, spd: 2, up: 1.2 });
          if (L >= 2 && v.alive) { v.stun = Math.max(v.stun || 0, 1.5); v.stunKind = 'daze'; v.move = null; floatText(v, '¡Aturdido!', 'sup'); } }
      }));
    }
  });
}
/* TREASON (mago de las cartas, «Los juegos»). Básico «Baraja»: 3 cartas en abanico, rojas (menos daño y curan al aliado con menos vida) y negras (más daño) por turnos.
   Súper «Mano ganadora»: cartas doradas en 8 direcciones, alcance infinito, sin atravesar: ×2 de daño al rival o ×2 de cura al aliado que toquen. ★3: dos manos. Sin pasiva. */
const TR_NEGRA = 1.2, TR_ROJA = .8, TR_CURA = .54;
function treasonCard(n, a, b, dur, size = .42, vin = false) {   // carta girando de a a b [x, y]; al llegar se deshace en brillos
  if (vin) return treasonVinyl(n, a, b, dur, size);
  const ry = Math.atan2(b[0] - a[0], a[1] - b[1]) + Math.PI, col = { roja: '#ff5a6a', negra: '#8f8bb8', oro: '#ffd86b' }[n]; let tr = 0;
  fx3('fx_treason_' + n, { solid: true, dur: dur + .1, tick(p, m, k, dt) {
    const q = Math.min(1, p.t / dur), x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q;
    m.position.copy(W3(x, y, .5 + .1 * Math.sin(q * Math.PI))); m.rotation.set(-Math.PI / 2 + .55, ry, p.t * 22, 'YXZ'); m.scale.setScalar(size * Math.min(1, .5 + p.t * 8)); m.material.opacity = clamp((dur + .1 - p.t) / .1, 0, 1);
    if (q < 1) for (tr += dt; tr > .03; tr -= .03) burstAt(x, y, .5, col, 1, { glow: true, spd: .15, up: .15, life: .28, size: n === 'oro' ? .09 : .06, g: 0 });
  } });
}
function treasonVinyl(n, a, b, dur, size) {   // jeque: vinilos que vuelan planos girando y sueltan notas (negro = daño, rojo = cura, oro = súper)
  const col = { roja: '#ff5a8a', negra: '#b48aff', oro: '#ffd86b' }[n]; let tr = 0;
  fx3('fx_vinilo_' + n, { solid: true, dur: dur + .1, tick(p, m, k, dt) {
    const q = Math.min(1, p.t / dur), x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q;
    m.position.copy(W3(x, y, .5 + .1 * Math.sin(q * Math.PI))); m.rotation.set(-Math.PI / 2 + .5, 0, -p.t * 24, 'XYZ'); deCara(m); m.scale.setScalar(size * 1.05 * Math.min(1, .5 + p.t * 8)); m.material.opacity = clamp((dur + .1 - p.t) / .1, 0, 1);
    if (q < 1) for (tr += dt; tr > .03; tr -= .03) burstAt(x, y, .5, col, 1, { glow: true, spd: .15, up: .15, life: .28, size: n === 'oro' ? .09 : .06, g: 0 });
  } });
  schedule(dur, () => { for (let i = 0; i < (n === 'oro' ? 2 : 1); i++) fxNota(b[0], b[1], .6, n === 'oro' ? '#ffc93c' : col, i + (b[0] * 3 | 0), { size: .17, dur: .7, up: .7, spd: .35 }); });
}
function treasonHeal(u, v, n) { const h = Math.min(v.maxHp - v.hp, Math.round(n)); if (h <= 0) return; v.hp += h; floatText(v, '+' + h, 'heal'); burstAt(v.gx, v.gy, .5, '#9dffb0', 8, { glow: true, spd: .8, up: 2, g: -2 }); }
function treasonFan(u, t) {
  const n = u.trN || 0, vin = (unitSkin(u) || {}).vinilo; u.trN = n + 1;
  schedule(.22, () => {
    if (!u.alive || !t.alive) return; const s = cellOf(u), q = cellOf(t), A0 = [s.c + .5, s.r + .5], dc0 = q.c - s.c, dr0 = q.r - s.r, vert = Math.abs(dr0) >= Math.abs(dc0), d = Math.sign(vert ? dr0 : dc0) || fwd(u);
    sfx.whoosh ? sfx.whoosh() : sfx.shoot(); let first = true;
    for (const sd of [0, -1, 1]) {   // centro, izquierda, derecha: cada carta se para en el primer rival de su fila de casillas
      const roja = (n + (sd ? 1 : 0)) % 2 === 1, foes = enemiesOf(u).filter(v => v.alive && !(v.diveT > 0 || v.moltT > 0)); let hit = null, step = 3;
      for (let i = 1; i <= 3 && !hit; i++) { const c = vert ? s.c + sd : s.c + d * i, r = vert ? s.r + d * i : s.r + sd; hit = foes.find(v => { const p = cellOf(v); return p.c === c && p.r === r; }) || null; if (hit) step = i; }
      const B = hit ? [hit.gx, hit.gy] : vert ? [A0[0] + sd * 1.1, A0[1] + d * 3] : [A0[0] + d * 3, A0[1] + sd * 1.1], fly = .08 + step * .055;
      treasonCard(roja ? 'roja' : 'negra', A0, B, fly, .42, vin);
      if (hit) schedule(fly, () => {
        if (!hit.alive) return; damage(hit, basicDmg(u) * (roja ? TR_ROJA : TR_NEGRA), u); sfx.hit(); burstAt(hit.gx, hit.gy, .5, roja ? '#ff5a6a' : '#8f8bb8', 8, { glow: true, spd: 1.5, up: .8 });
        if (roja) { const w = units.filter(v => v.alive && v.team === u.team && !v.summon && !v.ingr && v.hp < v.maxHp).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp || a.seq - b.seq)[0]; if (w) treasonHeal(u, w, basicDmg(u) * TR_CURA); }
      });
      if (first) { first = false; charge(u); }
    }
  });
}
function treasonGold(u, L, A) {
  const vin = (unitSkin(u) || {}).vinilo;
  const hand = k => schedule(.3 + k * .4, () => {
    if (!u.alive) return; const s = cellOf(u), A0 = [s.c + .5, s.r + .5]; sfx.super(); vfx({ kind: 'flash', gx: A0[0], gy: A0[1], r: 1.1, color: '255,216,107', dur: .35 });
    for (const [dc, dr] of [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]]) {
      let i = 1, w = null; const fly = () => units.filter(v => v !== u && v.alive && !v.summon && !(v.diveT > 0 || v.moltT > 0));
      const all = fly(); for (; ; i++) { const c = s.c + dc * i, r = s.r + dr * i; if (c < 0 || c >= COLS || r < 0 || r >= ROWS) break; w = all.find(v => { const p = cellOf(v); return p.c === c && p.r === r; }); if (w) break; }
      const B = w ? [w.gx, w.gy] : [A0[0] + dc * (i - .4), A0[1] + dr * (i - .4)], dur = .1 + i * .05;
      treasonCard('oro', A0, B, dur, .52, vin); if (!w) continue;
      schedule(dur, () => {
        if (!w.alive) return; burstAt(w.gx, w.gy, .5, '#ffd86b', 12, { glow: true, spd: 1.8, up: 1.2 }); dia(u, 'treason');
        if (w.team === u.team) treasonHeal(u, w, A * TR_CURA * 2); else { damage(w, A * TR_NEGRA * 2, u, 'big'); sfx.hit(); shake = Math.max(shake, 4); }
      });
    }
  });
  hand(0); if (L >= 3) hand(1);
}
/* CARL (el hombre dado, guardia del casino). Básico «Tirada de dados»: 1 dado en línea recta hacia el objetivo (solo ese decide el alcance) y, desde ★2, otros 2 en las dos diagonales de esa dirección.
   Súper «La suerte está echada»: sale un número del 1 al 6 (★2: 2-6, ★3: 4-6) y lanza esos dados, cada uno a un rival; 50 % de quemar o aturdir. Dado: tools/blender/carl_dado.py */
const CARL_CARA = { 1: [0, 0], 6: [0, Math.PI], 2: [0, -Math.PI / 2], 5: [0, Math.PI / 2], 3: [Math.PI / 2, 0], 4: [-Math.PI / 2, 0] };   // giro para que cada cara mire hacia +Z
function carlDie(A, B, dur, size, arc, done, col = '#ffc4dc') {   // dado que vuela de A a B dando vueltas y rebota al llegar
  const mesh = createProp('carl_dado', size), ax = vrand(0, 6.28); B3.scene.add(mesh); let tr = 0;
  sim.proj.push({ free: true, quiet: true, mesh, t: 0, upd(p, dt) {
    p.t += dt; const q = Math.min(1, p.t / dur), z = Math.max(0, p.t - dur) / .28, x = A[0] + (B[0] - A[0]) * (q + z * .06), y = A[1] + (B[1] - A[1]) * (q + z * .06);
    if (p.mesh) { p.mesh.position.copy(W3(x, y, q < 1 ? .55 - .3 * q + arc * Math.sin(q * Math.PI) : .25 + .35 * Math.sin(Math.min(1, z) * Math.PI))); p.mesh.rotation.set(p.t * 15 + ax, p.t * 11, ax); p.mesh.scale.setScalar(z > .6 ? Math.max(.01, 1 - (z - .6) / .4) : 1); }
    if (q < 1) for (tr += dt; tr > .035; tr -= .035) burstAt(x, y, .5 - .25 * q + arc * Math.sin(q * Math.PI), col, 1, { glow: true, spd: .15, up: .1, life: .28, size: size * .22, g: 0 });
    if (z >= 1) { p.done = true; dropMesh(p); }
  } });
  if (done) schedule(dur, done);
}
function carlDice(u, t) {
  schedule(.22, () => {
    if (!u.alive) return; const s = cellOf(u), q = cellOf(t), dc = q.c - s.c, dr = q.r - s.r, A0 = [s.c + .5, s.r + .5]; sfx.whoosh ? sfx.whoosh() : sfx.shoot();
    const foes = enemiesOf(u).filter(v => v.alive && !(v.diveT > 0 || v.moltT > 0)), dmg = basicDmg(u), f = fwd(u);
    const v0 = Math.abs(dr) >= Math.abs(dc), x0 = v0 ? 0 : Math.sign(dc), y0 = v0 ? Math.sign(dr) || f : 0, dirs = [[x0, y0]]; if (u.level >= 2) dirs.push(...(v0 ? [[-1, y0], [1, y0]] : [[x0, -1], [x0, 1]]));   // hacia el objetivo y, desde ★2, las dos diagonales de ese lado
    for (const [x, y] of dirs) {
      let hit = null, step = 3; for (let i = 1; i <= 3 && !hit; i++) { hit = foes.find(v => { const p = cellOf(v); return p.c === s.c + x * i && p.r === s.r + y * i; }) || null; if (hit) step = i; }
      const B = hit ? [hit.gx, hit.gy] : [clamp(A0[0] + x * 3, .2, COLS - .2), clamp(A0[1] + y * 3, .2, ROWS - .2)], fly = .1 + step * .06;
      carlDie(A0, B, fly, .3, .22, hit && (() => { if (!hit.alive) return; damage(hit, dmg, u); sfx.hit(); burstAt(hit.gx, hit.gy, .5, '#ffffff', 8, { glow: true, spd: 1.5, up: .8 }); }));
    }
    charge(u);
  });
}
function carlRoll(u, L, A) {
  const n = (L >= 3 ? 4 : L === 2 ? 2 : 1) + Math.floor(RND() * (L >= 3 ? 3 : L === 2 ? 5 : 6)), mesh = createProp('carl_dado', .62), T0 = .5, FIN = 1.5, [rx, ry] = CARL_CARA[n]; B3.scene.add(mesh);
  const G1 = new THREE.Group(); mesh.add(G1); const mete = () => { for (const c of mesh.children.slice()) if (c !== G1) G1.add(c); };   // el dado carga aparte: se mete en el grupo que gira
  sim.proj.push({ free: true, quiet: true, mesh, t: 0, upd(p, dt) {   // sube dando vueltas, y se para enseñando el número a la cámara
    p.t += dt; mete(); const k = Math.min(1, Math.max(0, (p.t - .3) / T0)), e = 1 - (1 - k) ** 3, h = (u.rig && u.rig.height || 1.4) + .15;
    if (p.mesh) { p.mesh.position.copy(W3(u.gx, u.gy, h + .55 * Math.min(1, p.t / .35) + Math.sin(p.t * 5) * .03)); p.mesh.quaternion.copy(_camQ()); G1.rotation.set(rx + (1 - e) * 13, ry + (1 - e) * 9, 0); p.mesh.scale.setScalar(Math.min(1, p.t * 5) * (k >= 1 ? 1 + .35 * Math.max(0, 1 - (p.t - .8) * 5) : 1) * (p.t > FIN ? Math.max(.01, 1 - (p.t - FIN) * 5) : 1)); }
    if (p.t > FIN + .2 || !u.alive) { p.done = true; dropMesh(p); }
  } });
  schedule(.8, () => {
    if (!u.alive) return; floatText(u, '¡' + n + '!', 'big'); sfx.place(); burstAt(u.gx, u.gy, 2, '#ffd86b', 10 + n * 4, { glow: true, spd: 1.6, up: 1.2 }); if (n === 6) dia(u, 'carl');
    const T = enemiesOf(u).filter(v => v.alive && !(v.diveT > 0 || v.moltT > 0)).sort((a, b) => manh(u, a) - manh(u, b) || a.seq - b.seq), ya = new Set(); if (!T.length) return;   // ya: el segundo dado al mismo rival (y los siguientes) hace la mitad
    for (let i = 0; i < n; i++) schedule(.12 + i * .09, () => {
      let v = T[i % T.length]; if (!v.alive) v = T.find(w => w.alive); if (!u.alive || !v) return; const med = ya.has(v) ? .5 : 1, d = Math.hypot(v.gx - u.gx, v.gy - u.gy), fx = RND() < .5 ? (RND() < .5 ? 'fuego' : 'golpe') : null, dur = .22 + d * .045; ya.add(v);
      sfx.whoosh ? sfx.whoosh() : sfx.shoot();
      carlDie([u.gx, u.gy], [v.gx, v.gy], dur, .4, .9, () => {
        if (!v.alive) return; damage(v, A * 1.5 * med, u, 'big'); sfx.hit(); shake = Math.max(shake, 3); burstAt(v.gx, v.gy, .5, fx === 'fuego' ? '#ff8a2a' : fx ? '#ffe14a' : '#ffffff', 14, { glow: true, spd: 2, up: 1.2 }); if (!v.alive) return;
        if (fx === 'fuego') fixBurn(u, v, A * .1, 0, 1.01); else if (fx) { v.stun = Math.max(v.stun || 0, .2); v.stunKind = 'daze'; floatText(v, '¡Aturdido!', 'sup'); }
      }, fx === 'fuego' ? '#ff8a2a' : fx ? '#ffe14a' : '#ffc4dc');
    });
  });
}
/* SYLE (maestro de ajedrez, «Los juegos»). Básico «Jugada»: peón, alfil, torre y caballo por turnos. Súper «Jaque mate»: corona al rival con más vida y a los 2 s le cae un rey gigante.
   Pasiva «Enroque» (★2): una vez por ronda, bajo el 30 % de vida, cambia de sitio con el aliado con más vida y gana un escudo. */
function sylePiece(n, a, b, dur, o = {}) {   // ficha que va de a a b [x, y]; hop = altura del salto; al llegar se queda un momento y desaparece
  const ry = Math.atan2(b[0] - a[0], a[1] - b[1]) + Math.PI, sz = o.size || .5, h0 = o.h0 || 0, stay = o.stay ?? .22; let tr = 0;
  fx3('fx_syle_' + n, { solid: true, dur: dur + stay, tick(p, m, k, dt) {
    const q = Math.min(1, p.t / dur), e = o.slide ? 1 - Math.pow(1 - q, 2) : q, x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e, out = clamp((dur + stay - p.t) / .14, 0, 1), land = q >= 1 ? Math.max(0, 1 - (p.t - dur) / .12) : 0;
    m.position.copy(W3(x, y, .02 + h0 * (1 - q) + Math.sin(q * Math.PI) * (o.hop || 0))); m.rotation.set(o.slide ? 0 : (1 - q) * -.5, ry, 0); const g = Math.min(1, .5 + p.t * 5); m.scale.set(sz * g * (1 + land * .22), sz * g * (1 - land * .22), sz * g * (1 + land * .22)); m.material.opacity = out;
    if (q < 1) for (tr += dt; tr > .03; tr -= .03) burstAt(x, y, .12 + h0 * (1 - q) + Math.sin(q * Math.PI) * (o.hop || 0), '#9fd8ff', 1, { glow: true, spd: .15, up: .2, life: .3, size: .06, g: 0 });
  } });
}
function syleHit(u, v, k) { if (!v.alive) return; damage(v, basicDmg(u) * k, u); burstAt(v.gx, v.gy, .45, '#bfe4ff', 9, { glow: true, spd: 1.6, up: .9 }); }
function syleMove(u, t) {
  const n = (u.sylN || 0) % 4; u.sylN = n + 1; const name = ['peon', 'alfil', 'torre', 'caballo'][n], fly = .2 + manh(u, t) * .045;
  schedule(.2, () => {
    if (!u.alive || !t.alive) return; const s = cellOf(u), q = cellOf(t), A0 = [s.c + .5, s.r + .5], T0 = [q.c + .5, q.r + .5];
    const foes = () => enemiesOf(u).filter(v => v.alive && !(v.diveT > 0 || v.moltT > 0)), inB = (c, r) => c >= 0 && c < COLS && r >= 0 && r < ROWS;
    if (name === 'torre') {   // se desliza en línea recta y arrolla a todos
      const dc = Math.sign(q.c - s.c), dr = dc ? 0 : Math.sign(q.r - s.r) || fwd(u); let m = 0; while (m < 5 && inB(s.c + dc * (m + 1), s.r + dr * (m + 1))) m++;
      sylePiece('torre', A0, [A0[0] + dc * m, A0[1] + dr * m], .08 * m + .1, { slide: true, size: .62 }); sfx.whoosh && sfx.whoosh();
      for (let i = 1; i <= m; i++) schedule(.05 + i * .06, () => { for (const v of foes()) { const p = cellOf(v); if (p.c === s.c + dc * i && p.r === s.r + dr * i) { syleHit(u, v, .9); sfx.hit(); shake = Math.max(shake, 2); } } });
      schedule(.1, () => charge(u)); return;
    }
    sylePiece(name, A0, T0, fly, { hop: name === 'caballo' ? .9 : .45, h0: .5, size: .55 });
    schedule(fly, () => {
      if (!u.alive) return; const c = t.alive ? cellOf(t) : q, C = [c.c + .5, c.r + .5]; sfx.hit(); shake = Math.max(shake, 2); vfx({ kind: 'flash', gx: C[0], gy: C[1], r: .8, color: '150,205,255', dur: .3 });
      if (t.alive) syleHit(u, t, name === 'alfil' ? .8 : 1); charge(u);
      if (name === 'alfil') for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {   // sale por las cuatro diagonales
        let m = 0; while (m < 2 && inB(c.c + x * (m + 1), c.r + y * (m + 1))) m++; if (!m) continue;
        sylePiece('alfil', C, [C[0] + x * m, C[1] + y * m], .1 * m + .06, { slide: true, size: .42, stay: .12 });
        for (let i = 1; i <= m; i++) schedule(i * .09, () => { for (const v of foes()) { const p = cellOf(v); if (v !== t && p.c === c.c + x * i && p.r === c.r + y * i) syleHit(u, v, .8); } });
      }
      if (name === 'caballo') {   // salta en L a otro rival; si no hay ninguno en L, se queda ahí
        const v = foes().filter(v => { if (v === t) return false; const p = cellOf(v), a = Math.abs(p.c - c.c), b = Math.abs(p.r - c.r); return a + b === 3 && a && b; }).sort((a, b) => a.hp - b.hp)[0]; if (!v) return;
        const p = cellOf(v); sylePiece('caballo', C, [p.c + .5, p.r + .5], .32, { hop: 1, size: .55 }); schedule(.32, () => { syleHit(u, v, 1); sfx.hit(); });
      }
    });
  });
}
function syleMate(u, L, A) {
  const foes = () => enemiesOf(u).filter(v => v.alive && !v.summon && !(v.diveT > 0 || v.moltT > 0)), top = () => foes().sort((a, b) => b.hp - a.hp || manh(u, a) - manh(u, b))[0];
  let v = null;
  schedule(.35, () => {
    v = top(); if (!v) return; floatText(v, '¡Jaque!', 'sup'); burstAt(v.gx, v.gy, 1.2, '#ffd86b', 14, { glow: true, spd: 1.2, up: 1 });
    fx3('fx_syle_corona', { solid: true, dur: 2, tick(p, m, k) { if (!v.alive && p.t < 1.6) { const w = top(); if (w) v = w; } const g = Math.min(1, p.t / .2), s = .62 * g * (1 + .1 * Math.sin(p.t * 9)); m.position.copy(W3(v.gx, v.gy, 1.55 + .06 * Math.sin(p.t * 5) + (1 - g) * .8)); m.rotation.set(0, p.t * 2.4, 0); m.scale.setScalar(s); m.material.opacity = k > .93 ? (1 - k) / .07 : 1; } });
    schedule(1.72, () => {
      const z = v.alive ? v : top(); if (!z) return; v = z; const q = cellOf(v), x = q.c + .5, y = q.r + .5, on = w => { const p = cellOf(w); return Math.max(Math.abs(p.c - q.c), Math.abs(p.r - q.r)); };
      fx3('fx_syle_rey', { solid: true, dur: 1.35, tick(p, m, k) { const f = Math.min(1, p.t / .28), h = Math.max(0, p.t - .28), sq = h < .18 ? Math.sin(h / .18 * Math.PI) * .16 : 0, out = clamp((1.35 - p.t) / .3, 0, 1); m.position.copy(W3(x, y, 4.2 * (1 - f * f))); m.rotation.set(0, .4, 0); m.scale.set(1.75 * (1 + sq), 2 * (1 - sq), 1.75 * (1 + sq)); m.material.opacity = out; } });
      schedule(.28, () => {
        sfx.boom(); shake = Math.max(shake, 9); vfx({ kind: 'flash', gx: x, gy: y, r: 1.9, color: '255,216,107', dur: .5 });
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; burstAt(x + Math.cos(a) * .6, y + Math.sin(a) * .6, .15, i % 2 ? '#ffd86b' : '#9fc4ff', 4, { glow: true, spd: 2.4, up: 1.1 }); }
        for (const w of foes()) { const d = on(w); if (d > 1) continue;
          if (d === 0) { damage(w, A * (L >= 3 ? 5 : 4), u, 'big', true); if (!w.alive && u.alive && u.type === 'syle') { u.energy = Math.min(100, u.energy + 50); floatText(u, '¡Jaque mate!', 'sup'); } }
          else { if (L >= 3) damage(w, A * 1.5, u, 'big', true); if (w.alive) { w.stun = Math.max(w.stun || 0, L >= 3 ? 1.5 : 1); w.stunKind = 'daze'; w.move = null; floatText(w, '¡Aturdido!', 'sup'); } } }
      });
    });
  });
}
function syleCastle(u) {
  u.enroc = 1; const n = Math.round(u.maxHp * .25), a = cellOf(u); u.shield += n; floatText(u, '¡Enroque! +' + n, 'sup'); sfx.super(); burstAt(u.gx, u.gy, .6, '#c9b6ff', 18, { glow: true, spd: 1.6, up: 2 });
  const m = units.filter(v => v !== u && v.alive && v.team === u.team && !v.summon && !v.ingr && !v.throned && !v.bearers && !(v.diveT > 0 || v.moltT > 0 || v.potT > 0 || v.dashT > 0)).sort((x, y) => y.hp - x.hp || manh(u, x) - manh(u, y))[0]; if (!m) return;
  const b = cellOf(m); for (const [v, f, q] of [[u, a, b], [m, b, a]]) { v.lock = null; v.prevStep = null; setOcc(v, q.c, q.r); v.move = { fc: f.c, fr: f.r, c: q.c, r: q.r, t: 0, dur: .32 }; }
  sylePiece('torre', [a.c + .5, a.r + .5], [b.c + .5, b.r + .5], .32, { slide: true, size: .5 }); burstAt(m.gx, m.gy, .6, '#9fc4ff', 14, { glow: true, spd: 1.4, up: 1.8 });
}
/* GLACIUS (rey pingüino, padre de Mory). Básico = obús al rival más lejano a tiro (la mitad a las casillas de al lado).
   Súper = iceberg en la zona 2×2 con más rivales (★3: congela 1 s y suelo helado 3 s). Pasiva «Golpe de gracia»: +30 % a ralentizados o congelados. */
const graceMult = v => v.slow > 0 || (v.stun > 0 && v.stunKind === 'ice') ? 1.3 : 1;
function glaciusShell(u, t) {
  const far = enemiesOf(u).filter(v => v.alive && !(v.diveT > 0 || v.moltT > 0) && inRange(u, v)).sort((a, b) => manh(u, b) - manh(u, a) || a.hp - b.hp)[0] || t;
  u.aim = far;   // se gira hacia quien dispara (solo visual)
  schedule(.25, () => {
    if (!u.alive || !far.alive) return; sfx.boom();
    const [x0, y0] = sPos(u), dur = .35 + manh(u, far) * .06, mesh = createProp('glacius_obus', .34); B3.scene.add(mesh);
    const c0 = cellOf(far), tx = c0.c + .5, ty = c0.r + .5, len = Math.hypot(tx - x0, ty - y0) || 1;
    const bx = x0 + (tx - x0) / len * .35, by = y0 + (ty - y0) / len * .35;   // sale por la boca del bazooka
    const at = k => W3(bx + (tx - bx) * k, by + (ty - by) * k, .95 - .6 * k + Math.sin(k * Math.PI) * 1.1);
    burstAt(bx, by, .95, '#ffffff', 16, { glow: true, spd: 2, up: .6 }); burstAt(bx, by, .95, '#7fd8ff', 10, { glow: true, spd: 1.2, up: .3, size: .1 });
    let trail = 0;
    const p = { free: true, quiet: true, mesh, t: 0, upd(p, dt) {
      p.t += dt; const k = Math.min(1, p.t / dur); mesh.position.copy(at(k)); mesh.lookAt(at(k + .05)); mesh.rotateZ(p.t * 11);
      for (trail += dt; trail > .045; trail -= .045) {   // estela de escarcha: esquirlas que se quedan atrás
        const P = at(Math.max(0, k - .08)), rz = Math.random() * 6, sz = vrand(.035, .065);
        fx3('fx_hielo_trozo', { dur: .3, tick(q, m, j) { m.position.copy(P); m.rotation.set(j * 4, rz, rz); m.scale.setScalar(sz * (1 - j)); m.material.opacity = 1 - j * j; } });
        burstAt(P.x + 2.5, 4 - P.z, P.y, '#bdf1ff', 1, { glow: true, spd: .15, up: .05, life: .22, size: .05, g: 0 });
      }
      if (k < 1) return; p.done = true; dropMesh(p); sfx.hit(); shake = Math.max(shake, 3);
      vfx({ kind: 'flash', gx: tx, gy: ty, r: 1.3, color: '170,235,255', dur: .4 }); burstAt(tx, ty, .4, '#dff6ff', 20, { glow: true, spd: 2.2, up: 1.8 });
      fxDecal('fx_suelo_hielo', tx, ty, .95, 1.1, { hold: .55 }); iceShards(tx, ty, .3, 9, .09);
      for (let i = 0; i < 5; i++) { const a = i * 1.2566 + .4; iceSpike(tx + Math.cos(a) * .3, ty + Math.sin(a) * .3, vrand(.35, .6), .65, i * .015); }
      iceSpike(tx, ty, .8, .7);
      for (const v of enemiesOf(u)) { if (!v.alive || (v.summon && v !== far)) continue; const q = cellOf(v), d = Math.abs(q.c - c0.c) + Math.abs(q.r - c0.r); if (d > 1) continue;
        damage(v, basicDmg(u) * (d ? .5 : 1) * graceMult(v), u); }
      charge(u);
    } };
    sim.proj.push(p); p.upd(p, 0);
  });
}
// esquirlas de hielo que saltan y caen (solo visual)
function iceShards(gx, gy, h, n, size) {
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + vrand(-.3, .3), sp = vrand(.8, 2); fxDrop('fx_hielo_trozo', W3(gx, gy, h), new THREE.Vector3(Math.cos(a) * sp, vrand(1.6, 3.2), Math.sin(a) * sp), vrand(.6, 1) * size, null, 0); }
}
function glaciusDecree(u, L, A) {
  const inSq = (v, c, r) => { const q = cellOf(v); return q.c >= c && q.c <= c + 1 && q.r >= r && q.r <= r + 1; };
  const foes = () => enemiesOf(u).filter(v => v.alive && !v.summon && !(v.diveT > 0 || v.moltT > 0));
  schedule(.55, () => {
    if (!u.alive) return; let best = null, bs = 0;
    for (let c = 0; c < COLS - 1; c++) for (let r = 0; r < ROWS - 1; r++) { const s = foes().filter(v => inSq(v, c, r)).reduce((a, v) => a + 1000 + (v.maxHp - v.hp) / 100, 0); if (s > bs) { bs = s; best = [c, r]; } }
    if (!best) return; const [c, r] = best, x = c + 1, y = r + 1;
    u.aim = { gx: x, gy: y, alive: true };
    // aviso en el suelo y el glaciar que cae del cielo, se clava y al final se rompe
    fxDecal('fx_suelo_hielo', x, y, 1.15, .6, { grow: .28, hold: .8, alpha: .55 });
    let broke = false;
    fx3('fx_glaciar', { solid: true, dur: 1.45, tick(p, m, k) {
      const f = Math.min(1, p.t / .28), hit = Math.max(0, p.t - .28), sq = hit < .16 ? Math.sin(hit / .16 * Math.PI) * .16 : 0, out = Math.max(0, (k - .76) / .24);
      m.position.copy(W3(x, y, 3.2 * (1 - f * f))); m.rotation.set(0, .5, 0); m.scale.set(1.75 * (1 + sq), 1.85 * (1 - sq) * (1 - out * .55), 1.75 * (1 + sq)); m.material.opacity = 1 - out;
      if (out && !broke) { broke = true; iceShards(x, y, .7, 14, .13); burstAt(x, y, .6, '#ffffff', 16, { glow: true, spd: 2, up: 1.2 }); }
    } });
    schedule(.28, () => {
      sfx.boom(); shake = Math.max(shake, 8); vfx({ kind: 'flash', gx: x, gy: y, r: 1.8, color: '170,235,255', dur: .6 });
      fxDecal('fx_suelo_hielo', x, y, 1.6, 1.8, { hold: .6 }); iceShards(x, y, .2, 16, .11);
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; iceSpike(x + Math.cos(a) * 1.15, y + Math.sin(a) * 1.15, i % 2 ? .5 : .8, .85, (i % 3) * .02); burstAt(x + Math.cos(a) * .7, y + Math.sin(a) * .7, .3, '#ffffff', 4, { glow: true, spd: 2.4, up: 1.4 }); }
      if (foes().filter(v => inSq(v, c, r)).length >= 3) dia(u, 'glacius');
      for (const v of foes().filter(v => inSq(v, c, r))) {
        damage(v, A * (L >= 2 ? 3.25 : 2.5) * graceMult(v), u, 'big'); if (!v.alive) continue; v.slow = Math.max(v.slow || 0, 2);
        if (L >= 3) { v.stun = Math.max(v.stun || 0, 1); v.stunKind = 'ice'; v.move = null; floatText(v, '¡Congelado!', 'sup'); }
      }
      if (L >= 3) {   // suelo helado 3 s
        fx3('fx_suelo_hielo', { dur: 3, tick(p, m, k) { m.position.copy(W3(x, y, .022)); m.rotation.set(0, .7, 0); m.scale.setScalar(1.35 * Math.min(1, .6 + p.t * 2)); m.material.opacity = k < .8 ? 1 : (1 - k) / .2; } });
        fx3('fx_ventisca', { dur: 3, tick(p, m, k) { m.position.copy(W3(x, y, .04)); m.rotation.set(0, p.t * .6, 0); m.scale.setScalar(1.2); m.material.opacity = k < .8 ? .55 : .55 * (1 - k) / .2; } });
        for (let i = 1; i <= 12; i++) schedule(i * .25, () => { for (const v of foes().filter(v => inSq(v, c, r) && !vuela(v))) v.slow = Math.max(v.slow || 0, .5); });
      }
    });
  });
}
/* CAROS (parca, «Los Condenados»). Básico: guadañazo en barrido a las 3 casillas de delante (cada impacto carga el súper; 9 impactos).
   Súper: bola de fuego azul celeste (la bola de Umbra recoloreada): 50 + 50 por caído en la ronda; ★2 +10 por bajas de la víctima en la partida; ★3 +10 por bajas de Caros. */
/* CERBI (cachorro de Cerbero, «Los Condenados», coste 2). Básico: cada ataque lo da una cabeza, por turnos (centro, izquierda, derecha); las de los lados
   prefieren al rival de la diagonal de delante. ★2: 2 mordiscos por ataque (el 2º de 18). Súper: salta al rival con más vida, aullido 60 en 1 casilla y 3 bolas de fuego
   (30 + quema 10/s, 2 s). ★3: los quemados por Cerbi reciben +15 % de daño de tus personajes y, si mueren quemados, el fuego salta a un rival pegado. */
function cerbiBurn(u, v, dmg, dur) { fixBurn(u, v, dmg, 0, dur); if (v.burn) v.burn.cerbi = u.level >= 3; }
function cerbiSpread(t) {
  const b = t.burn, src = b.src; if (!src || G.state !== 'fight') return;
  const nb = units.filter(v => v.alive && v !== t && v.team === t.team && cheb(v, t) <= 1 && !(v.burn && v.burn.cerbi)).sort((a, c) => manh(a, t) - manh(c, t) || a.seq - c.seq)[0];
  if (!nb) return;
  cerbiBurn(src, nb, b.dmg, 2); burstAt(nb.gx, nb.gy, .5, '#ff5a1a', 14, { glow: true, spd: 1.6, up: 1.8 }); floatText(nb, '¡El fuego salta!', 'sup');
}
function cerbiBiteHit(u, t, head, k) {
  let tg = t;
  if (head) {   // cabezas de los lados: rival de la diagonal de delante (si lo hay)
    const dr0 = t.r - u.r, byRow = dr0 !== 0, sd = (head === 1 ? -1 : 1) * (u.team === 'p' ? 1 : -1);
    const alt = enemiesOf(u).filter(e => e !== t && !e.ingr && cheb(u, e) === 1 && (byRow ? (e.r - u.r) * Math.sign(dr0) > 0 && e.c === u.c + sd : (e.c - u.c) * Math.sign(t.c - u.c) > 0 && e.r === u.r + sd))[0];
    if (alt) tg = alt;
  }
  u.faceT = tg; u.lunge = .3; u.lungeAmp = .14; u.rig.play(['attack', 'attack2', 'attack3'][head]); sfx.slash();
  schedule(.2, () => {
    if (!u.alive || !tg.alive) return;
    damage(tg, basicDmg(u) * k, u); charge(u); dia(u, 'cerbi'); sfx.hit();
    burstAt(tg.gx, tg.gy, .5, '#ffe2c0', 5, { spd: 1.4, up: 1.2 }); burstAt(tg.gx, tg.gy, .5, '#ff5a2a', 6, { glow: true, spd: 1.2, up: 1 });
  });
}
function cerbiBite(u, t) {
  const h = (u.biteN || 0) % 3; u.biteN = (u.biteN || 0) + 1;
  cerbiBiteHit(u, t, h, 1);
  if (u.level >= 2) { const h2 = (u.biteN) % 3; u.biteN++; schedule(.24, () => { if (u.alive && t.alive) cerbiBiteHit(u, t, h2, .5); }); u.cd = Math.max(u.cd, u.as); }
}
function cerbiSuper(u, t, L, A) {
  const foes = enemiesOf(u).filter(e => !e.summon && !e.ingr), tgt = foes.sort((a, b) => b.hp - a.hp || a.seq - b.seq)[0] || t; if (!tgt) return;
  const k = A / CHARS.cerbi.atk; let dest = null, bs = 1e9;
  for (let dc = -3; dc <= 3; dc++) for (let dr = -3; dr <= 3; dr++) {
    const c = u.c + dc, r = u.r + dr; if (Math.abs(dc) + Math.abs(dr) > 3 || c < 0 || c >= COLS || r < 0 || r >= ROWS) continue;
    if ((dc || dr) && occ.has(key(c, r))) continue;
    const sc = Math.max(cheb({ c, r }, tgt), 1) * 10 + (Math.abs(dc) + Math.abs(dr)) * .1; if (sc < bs) { bs = sc; dest = { c, r }; }
  }
  u.cd = Math.max(u.cd, 1.6); u.move = null; u.faceT = tgt;
  schedule(.3, () => {
    if (!u.alive) return;
    if (dest && (dest.c !== u.c || dest.r !== u.r)) { const ox = u.gx, oy = u.gy; setOcc(u, dest.c, dest.r); u.move = { fc: u.c, fr: u.r, c: dest.c, r: dest.r, t: 0, dur: .3 }; burstAt(ox, oy, .2, '#ff7a2a', 10, { glow: true, spd: 1.6, up: 1.4 }); }
  });
  schedule(.64, () => {
    if (!u.alive) return; const c = dest ? dest.c : u.c, r = dest ? dest.r : u.r;
    sfx.boom(); shake = Math.max(shake, 5);
    aoe(u, c, r, 1, 60 * k);
    fxs.push({ gx: c + .5, gy: r + .5, r: 1.5, color: '#ff5a1a', t: 0, dur: .45 });
    for (let i = 0; i < 20; i++) burstAt(c + .5 + rand(-.9, .9), r + .5 + rand(-.9, .9), .1, pick(['#ff3a10', '#ff8a1a', '#ffd23a']), 1, { glow: true, spd: 1.6, up: 2.2 });
  });
  for (let i = 0; i < 3; i++) schedule(1.0 + i * .12, () => {
    if (!u.alive) return;
    const alive = enemiesOf(u).filter(e => !e.ingr).sort((a, b) => manh(u, a) - manh(u, b) || a.seq - b.seq); if (!alive.length) return;
    const v = alive[Math.min(i, alive.length - 1)]; sfx.shoot();
    shoot(u, v, { kind: 'fball', color: '#ff6a1a', size: .1, arc: .4, speed: 7, onHit: () => {
      if (!v.alive) return; damage(v, 30 * k, u, 'big'); cerbiBurn(u, v, 5 * k, 2);
      burstAt(v.gx, v.gy, .5, '#ff6a1a', 12, { glow: true, spd: 1.6, up: 1.4 });
    } });
  });
}
function carosTiles(u, t) { const dr0 = t.r - u.r, dy = dr0 ? Math.sign(dr0) : 0, dx = dy ? 0 : Math.sign(t.c - u.c); return [-1, 0, 1].map(k => ({ c: u.c + dx + (dy ? k : 0), r: u.r + dy + (dx ? k : 0) })); }
function carosSweep(u, t) {
  const tiles = carosTiles(u, t); sfx.slash();
  schedule(.12, () => { if (!u.alive) return; vfx({ kind: 'slash', u, tgt: t, color: '150,110,255', dur: .24 });
    tiles.forEach((q, i) => schedule(i * .03, () => burstAt(q.c + .5, q.r + .5, .45, i === 1 ? '#b58cff' : '#7fd8ff', 5, { glow: true, spd: 1.1, up: .6, life: .3 }))); });
  schedule(.22, () => {
    if (!u.alive) return; let n = 0;
    for (const v of enemiesOf(u)) if (v.alive && tiles.some(q => { const p = cellOf(v); return q.c === p.c && q.r === p.r; })) { damage(v, basicDmg(u), u); burstAt(v.gx, v.gy, .5, '#9a7bff', 7, { glow: true, spd: 1.3 }); n++; }
    if (n) { sfx.hit(); charge(u, n); }
  });
}
function carosSuper(u, t, L) {
  schedule(.5, () => {
    if (!u.alive) return; let v = t && t.alive ? t : enemiesOf(u).filter(e => e.alive && !e.summon).sort((a, b) => manh(u, a) - manh(u, b))[0]; if (!v) return;
    sfx.shoot();
    umbraBolt(u, v, .32, () => {
      if (!v.alive) return;
      const dmg = 50 + 50 * (sim.deaths || 0) + (L >= 2 ? 10 * (v.mKills || 0) : 0) + (L >= 3 ? 10 * (u.mKills || 0) : 0);
      if (dmg >= 300) dia(u, 'caros');
      damage(v, dmg, u, 'big'); burstAt(v.gx, v.gy, .6, '#7fd8ff', 22, { glow: true, spd: 2.2, up: 1.8 }); burstAt(v.gx, v.gy, .6, '#ffffff', 8, { glow: true, spd: 1.4, up: 1.2 });
      shake = Math.max(shake, 5); sfx.boom();
    }, 'celeste');
  });
}
function umbraBolt(u, t, size, onHit, tint = null) {
  const cris = esCristal(u) && !tint, mesh = cris ? cristalLanza(size) : createOrb(size, tint); B3.scene.add(mesh); const ox = u.gx, oy = u.gy, dur = Math.max(.22, Math.hypot(t.gx - ox, t.gy - oy) / 7.5); let tx = t.gx, ty = t.gy;
  sim.proj.push({ free: true, quiet: true, kind: 'umbrabola', mesh, color: '#5b4aff', size: .06, gx: ox, gy: oy, tgx: tx, tgy: ty, x: ox, y: oy, h: .6, p: 0,
    upd(p, dt) {
      p.p += dt / dur; const k = Math.min(1, p.p); if (t.alive) { tx = t.gx; ty = t.gy; }
      p.x = ox + (tx - ox) * k; p.y = oy + (ty - oy) * k; p.h = .6 + .15 * k + Math.sin(Math.PI * k) * .1;
      mesh.position.set(p.x - 2.5, p.h, 4 - p.y); if (cris) mesh.rotation.set(0, Math.atan2(tx - ox, -(ty - oy)), 0); else { mesh.quaternion.copy(_camQ()); mesh.rotateX(Math.sin(sim.t * 5) * .25); } mesh.userData.tick(sim.t);
      if (RND() < .5) burstAt(p.x, p.y, p.h, tint ? '#7fd8ff' : cris ? '#c9a0ff' : '#6a5cff', 1, { spd: .15, up: .1, life: .3, size: .05, g: 0, glow: true });
      if (p.p >= 1) { p.done = true; dropMesh(p); if (cris) cristalRoto(tx, ty, .55, 5, .16); onHit(); }
    } });
}
function umbraAtk(u, t) {
  const bonus = u.ubonus || 0; u.ubonus = 0; if (bonus) floatText(u, '¡+' + bonus + '!', 'sup');
  if (u.range <= 1) {
    u.lunge = .42; u.lungeAmp = 0; sfx.slash();
    schedule(.12, () => u.alive && vfx({ kind: 'slash', u, tgt: t, color: esCristal(u) ? '190,120,255' : '170,150,230', dur: esCristal(u) ? .28 : .2 }));
    schedule(.19, () => { if (u.alive) { damage(t, basicDmg(u) + bonus, u); sfx.hit(); burstAt(t.gx, t.gy, .5, '#8f7dd6', 8, { glow: true, spd: 1.2 }); if (esCristal(u)) { cristalBrote(t.gx, t.gy, 4, .3, .34, .5); cristalRoto(t.gx, t.gy, .5, 3, .13); } } });
  } else schedule(.17, () => {
    if (!u.alive) return; sfx.shoot();
    umbraBolt(u, t, .24, () => { damage(t, u.atk + bonus, u); burstAt(t.gx, t.gy, .5, '#6a5cff', 10, { glow: true, spd: 1.3 }); });
  });
}
// súper de Rix: un círculo de colmillos (rix_colmillo.glb) sale del suelo alrededor de él, del tamaño del radio del rugido
function rixFangs(u, R) {
  const g = new THREE.Group(), n = Math.round(R * 5.5), cx = u.gx, cy = u.gy; g.position.set(cx - 2.5, 0, 4 - cy); B3.scene.add(g);
  const fangs = [], sk = unitSkin(u) || {};   // skin Faraón: pirámides en vez de colmillos
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, dx = Math.cos(a), dz = Math.sin(a), f = createProp(sk.colmillo || 'rix_colmillo', sk.colmillo ? .62 : .75, false);
    f.position.set(dx * R, 0, dz * R); f.rotation.order = 'YXZ'; f.rotation.y = Math.atan2(dx, dz); f.rotation.x = .18; f.scale.set(1, .01, 1); g.add(f); fangs.push(f);
  }
  g.userData.dispose = () => fangs.forEach(f => f.userData.dispose && f.userData.dispose());
  sim.proj.push({ free: true, quiet: true, kind: 'fangs', mesh: g, color: '#c9a8ff', size: .05, x: cx, y: cy, h: .1, tt: 0,
    upd(p, dt) {
      p.tt += dt; const t = p.tt;
      const up = t < .16 ? Math.max(.01, 1 - Math.pow(1 - t / .16, 3)) * 1.15 : t < .26 ? 1.15 - (t - .16) / .1 * .15 : 1, out = t > .95 ? Math.max(.01, 1 - (t - .95) / .25) : 1;
      for (const f of fangs) { f.scale.set(1, up * out, 1); if (!f.userData.tinted && f.children[0]) { f.userData.tinted = true; if (!sk.colmillo) f.children[0].material.color.setRGB(.85, .7, .58); } }
      if (t >= 1.2) { p.done = true; dropMesh(p); }
    } });
}
// nota musical que sube flotando (solo adorno: no usa el azar del combate)
function fxNota(x, y, h, col, i = 0, o = {}) {
  const a = i * 2.4, dur = o.dur || .9, sp = o.spd ?? .55, sz = o.size || .2;
  fx3('fx_nota', { solid: true, dur, tick(p, m, k) { m.position.copy(W3(x + Math.cos(a) * sp * k, y + Math.sin(a) * sp * k * .6, h + (o.up ?? .9) * k)); m.rotation.set(-.35, 0, Math.sin(p.t * 7 + i) * .3); deCara(m); m.scale.setScalar(sz * Math.min(1, k * 7)); m.material.color.set(col); m.material.opacity = Math.min(1, (1 - k) * 3); } });
}
function kairoAura(u, dur) {
  if ((unitSkin(u) || {}).musica) { for (let i = 0; i < 6; i++) schedule(i * .16, () => u.alive && fxNota(u.gx, u.gy, .5, ['#c04aff', '#ff5cf0', '#ffe05a'][i % 3], i)); return musicAura(u, dur); }
  if (!_auraTex) { _auraTex = new THREE.TextureLoader().load('assets/fx/aura.webp'); _auraTex.colorSpace = THREE.SRGBColorSpace; }
  const mat = new THREE.SpriteMaterial({ map: _auraTex, transparent: true, depthWrite: false, opacity: 0 });   // mezcla normal: se ve también sobre suelos claros
  const sp = new THREE.Sprite(mat); sp.userData.dispose = () => mat.dispose(); B3.scene.add(sp);
  sim.proj.push({ free: true, kind: 'aura', mesh: sp, color: '#ffd24a', size: .05, x: u.gx, y: u.gy, h: .6, tt: 0,
    upd(p, dt) {
      p.tt += dt; const k = p.tt / dur, r = u.rig.root.position, sc = (u.rig.root.scale.x || 1);
      p.x = u.gx; p.y = u.gy;
      const w = 1.45 * sc * (1 + Math.sin(p.tt * 14) * .03); sp.scale.set(w, w * 1.5, 1);
      sp.position.set(r.x, r.y + w * .62, r.z - .35);   // un poco por detrás del personaje
      mat.opacity = Math.min(1, k * 6, (1 - k) * 5) * .95;
      if (p.tt >= dur || !u.alive) { p.done = true; dropMesh(p); }
    } });
}
let _auraMus = null;
function musicAura(u, dur) {   // el aura de Kairo productor: morada y latiendo al ritmo
  if (!_auraMus) { _auraMus = new THREE.TextureLoader().load('assets/fx/aura_musica.webp'); _auraMus.colorSpace = THREE.SRGBColorSpace; }
  const mat = new THREE.SpriteMaterial({ map: _auraMus, transparent: true, depthWrite: false, opacity: 0 }), sp = new THREE.Sprite(mat); sp.userData.dispose = () => mat.dispose(); B3.scene.add(sp);
  sim.proj.push({ free: true, kind: 'aura', mesh: sp, color: '#c04aff', size: .05, x: u.gx, y: u.gy, h: .6, tt: 0,
    upd(p, dt) {
      p.tt += dt; const k = p.tt / dur, r = u.rig.root.position; p.x = u.gx; p.y = u.gy;
      const w = 1.45 * (u.rig.root.scale.x || 1) * (1 + .12 * Math.pow(1 - (p.tt % .3) / .3, 2)); sp.scale.set(w, w * 1.5, 1); sp.position.set(r.x, r.y + w * .62, r.z - .35);
      mat.opacity = Math.min(1, k * 6, (1 - k) * 5) * .95; if (p.tt >= dur || !u.alive) { p.done = true; dropMesh(p); }
    } });
}
function templeFist(u, cx, cy, dmg, stun) {
  // la base del modelo mide 1,02 de ancho: así el círculo ocupa justo 2 casillas
  const mus = (unitSkin(u) || {}).musica, C1 = mus ? '#c04aff' : '#ffd24a', C2 = mus ? '#ff5cf0' : '#ff7a2a';   // Kairo productor: sale un altavoz gigante que revienta de graves
  const g = createProp(mus ? 'kairo_altavoz' : 'kairo_puno', 2 / 1.02, false); g.position.set(cx - 2.5, .01, 4 - cy); g.scale.set(1, .02, 1); B3.scene.add(g);
  fxs.push({ gx: cx, gy: cy, r: 1.1, color: C1, t: 0, dur: .35 }); vfx({ kind: 'flash', gx: cx, gy: cy, r: 1.4, color: mus ? '190,80,255' : '255,200,70', dur: .35 });
  sim.proj.push({ free: true, kind: 'fist', mesh: g, color: C1, size: .08, x: cx, y: cy, h: .15, tt: 0, hit: false,
    upd(p, dt) {
      p.tt += dt; const t = p.tt;
      const up = t < .3 ? .02 : t < .42 ? .02 + .98 * (1 - Math.pow(1 - (t - .3) / .12, 3)) : 1, out = t > .8 ? Math.max(.001, 1 - (t - .8) / .25) : 1;
      const bum = mus && t > .42 && t < .9 ? 1 + .09 * Math.pow(1 - ((t - .42) % .16) / .16, 2) : 1; if (p.mesh) p.mesh.scale.set(out * bum, up * out * .8 * bum, out * bum);
      if (!p.hit && t >= .3) {
        p.hit = true; if (mus) { for (let i = 0; i < 8; i++) fxNota(cx, cy, .5, ['#c04aff', '#ff5cf0', '#ffe05a'][i % 3], i, { spd: 1.3, size: .24 }); for (const q of [0, .16, .32]) schedule(q, () => fxs.push({ gx: cx, gy: cy, r: 1.5, color: q === .16 ? C2 : C1, t: 0, dur: .4 })); } sfx.boom(); shake = Math.max(shake, 8);
        vfx({ kind: 'flash', gx: cx, gy: cy, r: 1.8, color: mus ? '200,90,255' : '255,210,80', dur: .45 }); burstAt(cx, cy, .3, C1, 26, { spd: 3.5, up: 3, glow: true }); burstAt(cx, cy, .3, C2, 14, { spd: 2.5, up: 2.4, glow: true });
        if (enemiesOf(u).filter(e => Math.abs(e.gx - cx) < 1 && Math.abs(e.gy - cy) < 1).length >= 3) dia(u, 'kairo');
        for (const e of enemiesOf(u)) if (Math.abs(e.gx - cx) < 1 && Math.abs(e.gy - cy) < 1) {
          damage(e, dmg, u, 'big');
          if (stun && e.alive) { e.stun = Math.max(e.stun || 0, stun); e.stunKind = 'daze'; floatText(e, '¡Aturdido!', 'sup'); }
        }
      }
      if (t >= 1.05) { p.done = true; dropMesh(p); }
    } });
}
// nivel 3 de Kairo: tres discos giran a su alrededor y golpean (25 cada uno) a los rivales de las casillas pegadas a él
const ORB_W = Math.PI * 2 / 1.2;   // una vuelta cada 1,2 s
const wrapA = a => { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI; };
function kairoOrbs(dt) {
  for (const u of units) {
    if (u.type !== 'kairo' || u.level < 3 || !u.alive) continue;
    const a0 = u.orb || 0, a1 = a0 + ORB_W * dt; u.orb = a1;
    for (const e of enemiesOf(u)) {
      if (Math.max(Math.abs(e.c - u.c), Math.abs(e.r - u.r)) !== 1) continue;
      const th = Math.atan2(e.gy - u.gy, e.gx - u.gx);
      for (let i = 0; i < 3; i++) { const o = i * Math.PI * 2 / 3, d0 = wrapA(a0 + o - th), d1 = wrapA(a1 + o - th);
        if (d0 < 0 && d1 >= 0) { damage(e, u.atk * 15 / 65, u); burstAt(e.gx, e.gy, .45, (unitSkin(u) || {}).musica ? '#d06aff' : '#ffc23a', 5, { glow: true, spd: 1.4 }); } }
    }
  }
}
function drawOrbs() {
  if (!fxReady('disco')) return;
  fx.save(); fx.globalCompositeOperation = 'source-over';   // colores reales del disco (con 'lighter' se lavaban sobre la hierba)
  for (const u of units) {
    if (u.type !== 'kairo' || u.level < 3 || !u.alive || G.state !== 'fight') continue;
    const [x, y] = gridToScreen(u.gx, u.gy), tw = tileW(u.gy), d = tw * .92;
    for (let i = 0; i < 3; i++) { const a = (u.orb || 0) + i * Math.PI * 2 / 3, px = x + Math.cos(a) * tw, py = y + Math.sin(a) * tw * .55 - tw * .12;
      fx.save(); fx.translate(px, py); fx.scale(1, .72); fx.rotate(sim.t * 20); fx.drawImage(kairoDisco(u), -d / 2, -d / 2, d, d); fx.restore(); }
  }
  fx.restore();
}
/* ---------- RIX (jinete de Rexy) ----------
   Sin rival al lado: lanza su hueso al rival más cercano (25). El hueso se queda clavado en esa casilla y, 0,5 s después,
   Rexy corre hacia él (sin golpear a nadie por el camino) y hace un placaje (70) al que esté allí, apartándolo una casilla.
   Al llegar recoge el hueso. Con un rival al lado, Rexy muerde (50) cada 0,8 s. Cada golpe carga el súper (8). */
// Clomny: malabares con 3 (5) martillos que lanza uno a uno; sin martillos tarda 1,1 s en recuperarlos y cura a un aliado al azar.
// Súper pasivo: cuando está cargado, la tanda siguiente es dorada (aturde 0,4 s); a nivel 3 lleva además uno de diamante (120, no aturde).
function clomnyState(u) {
  const n = u.level >= 2 ? 5 : 3;
  if (!u.cl) u.cl = { n, have: n, gold: 0, dia: false, refill: 0 };
  if (u.cl.n !== n) { u.cl.have += n - u.cl.n; u.cl.n = n; }
  return u.cl;
}
function clomnySync(u) { const J = u.cl; if (u.rig.juggleSet) u.rig.juggleSet({ n: J.n, have: J.have, gold: J.gold, dia: J.dia }); }
function clomnyTick(u, dt) {
  const J = clomnyState(u);
  if (J.have > 0) return clomnySync(u);
  J.refill -= dt; if (J.refill > 0) return clomnySync(u);
  J.have = J.n; J.gold = 0; J.dia = false;
  // cura a un aliado al azar (5%, 10% a nivel 3); nunca a sí misma
  const al = units.filter(v => v !== u && v.alive && v.team === u.team && !v.summon && v.hp < v.maxHp), v = al.length ? pick(al) : null;
  if (v) { const h = Math.min(v.maxHp - v.hp, Math.round(v.maxHp * (u.level >= 3 ? .1 : .05))); if (h > 0) { v.hp += h; floatText(v, '+' + h, 'heal'); burstAt(v.gx, v.gy, .5, '#9dffb0', 8, { glow: true, spd: .8, up: 2, g: -2 }); } }
  if (u.energy >= 99.9) {   // tanda dorada
    u.energy = 0; J.dia = u.level >= 3; J.gold = J.dia ? J.n - 1 : J.n;
    floatText(u, '¡Tanda dorada!', 'sup'); sfx.super(); u.rig.play('super'); vfx({ kind: 'pillar', u, color: hexRgb('#ffd84a'), dur: .6 });
    burstAt(u.gx, u.gy, 1, '#ffd84a', 18, { glow: true, spd: 1.6, up: 2.4 });
  }
  clomnySync(u);
}
function clomnyThrow(u, t) {
  const J = clomnyState(u); if (J.have <= 0) return;
  J.have--;
  const kind = J.dia && J.have === 0 ? 'd' : J.gold > 0 ? 'o' : 'n';
  if (kind === 'o') J.gold--;
  if (kind === 'd') J.dia = false;
  if (J.have > 0) u.cd = (u.level >= 2 ? .25 : .4) * PACE + (u.roared > 0 ? 1 : 0);
  else { J.refill = 1.1 * PACE; u.cd = J.refill; }
  clomnySync(u);
  u.rig.play('attack');
  schedule(.12, () => u.alive && hammerShot(u, t, kind));
}
function hammerShot(u, t, kind, A = u.atk) {
  sfx.shoot();
  const ox = u.gx, oy = u.gy, tx = t.gx, ty = t.gy, len = Math.hypot(tx - ox, ty - oy) || 1, dur = .14 + len * .1;
  const zom = esZombi(u), mesh = createProp((zom ? 'zombi_brazo' : 'clomny_martillo') + (kind === 'o' ? '_oro' : kind === 'd' ? '_diamante' : ''), .34); B3.scene.add(mesh);
  const color = kind === 'o' ? '#ffd84a' : kind === 'd' ? '#9ff3ff' : zom ? '#8fe04a' : '#ff6a5a';
  sim.proj.push({ free: true, kind: 'hammer', mesh, color, size: .06, gx: ox, gy: oy, tgx: tx, tgy: ty, x: ox, y: oy, h: .9, p: 0, quiet: kind === 'n',
    upd(p, dt) {
      p.p += dt / dur; const k = Math.min(1, p.p);
      if (t.alive) { p.tgx = t.gx; p.tgy = t.gy; }
      p.x = ox + (p.tgx - ox) * k; p.y = oy + (p.tgy - oy) * k; p.h = .95 + Math.sin(Math.PI * k) * .35 - k * .45;
      mesh.position.set(p.x - 2.5, p.h, 4 - p.y); mesh.rotation.set(0, Math.atan2(p.tgx - ox, -(p.tgy - oy)), -k * 13);
      if (p.p < 1) return;
      p.done = true; dropMesh(p);
      if (!t.alive || Math.hypot(t.gx - p.tgx, t.gy - p.tgy) > .8) return;
      if (zom) { burstAt(t.gx, t.gy, .55, '#4f9a3a', 7, { spd: 1.5, up: 1.7, size: .08 }); burstAt(t.gx, t.gy, .5, '#8a4fc0', 4, { spd: 1.2, up: 1.4, size: .06 }); }   // zombi: baba verde y morada (solo dibujo)
      if (kind === 'd') { dia(u, 'clomny'); damage(t, A * 120 / CHARS.clomny.atk, u, 'big'); burstAt(t.gx, t.gy, .5, '#bff8ff', 14, { glow: true, spd: 1.8, up: 1.6 }); sfx.boom(); shake = Math.max(shake, 3); return; }
      damage(t, A, u); sfx.hit(); burstAt(t.gx, t.gy, .5, color, kind === 'o' ? 12 : 6, { glow: true, spd: 1.3 });
      if (kind === 'o') { if (t.alive) { t.stun = Math.max(t.stun || 0, .4); t.stunKind = 'daze'; floatText(t, '¡Aturdido!', 'sup'); } }
      else charge(u);
    } });
}
// Fix: el básico cambia con el nivel de estrellas (fixKind). Dentro de fixBasic/fixSuper, L es el tipo de cohete: 1 rojo al más lejano a tiro; 2 azul que quema; 3 morado por arriba que rebota de cabeza en cabeza.
const FIX_LV = [null, { col: 'rojo', c: '#ff5a3a', dmg: 60 }, { col: 'azul', c: '#5a8cff', dmg: 33 }, { col: 'morado', c: '#c07bff', dmg: 55 }];
const fixDestello = (v, h, r = .5) => fxs.push({ gx: v.gx, gy: v.gy, h, r, img: 'destello', up: true, rot: rand(-.6, .6), t: 0, dur: .42 });
const fixKind = L => [0, 2, 1, 3][clamp(L || 1, 1, 3)];   // nivel de estrellas → cohete: 1 azul (quema), 2 rojo (lejos), 3 morado (rebota)
const _fixUp = new THREE.Vector3(0, 1, 0), _fixV = new THREE.Vector3();
// vuelo de un cohete: de (ox,oy,oh) a la unidad t (a altura th), con arco; o.done(t) al llegar
function fixRocket(t, ox, oy, oh, th, col, o) {
  const len = Math.hypot(t.gx - ox, t.gy - oy) || 1, dur = o.dur || (.18 + len * .09), arc = o.arc ?? .35;
  const mesh = createProp('fix_cohete_' + col, .26); B3.scene.add(mesh);
  const color = FIX_LV.find(x => x && x.col === col).c;
  let lx = ox, ly = oy, lh = oh;
  sim.proj.push({ free: true, kind: 'rocket', mesh, color, size: .07, gx: ox, gy: oy, tgx: t.gx, tgy: t.gy, x: ox, y: oy, h: oh, p: 0,
    upd(p, dt) {
      p.p += dt / dur; const k = Math.min(1, p.p);
      if (t.alive) { p.tgx = t.gx; p.tgy = t.gy; }
      p.x = ox + (p.tgx - ox) * k; p.y = oy + (p.tgy - oy) * k; p.h = oh + (th - oh) * k + Math.sin(Math.PI * k) * arc;
      mesh.position.set(p.x - 2.5, p.h, 4 - p.y);
      _fixV.set(p.x - lx, p.h - lh, -(p.y - ly)); if (_fixV.lengthSq() > 1e-8) mesh.quaternion.setFromUnitVectors(_fixUp, _fixV.normalize());
      lx = p.x; ly = p.y; lh = p.h;
      if (p.p < 1) return;
      p.done = true; dropMesh(p);
      if (t.alive && Math.hypot(t.gx - p.tgx, t.gy - p.tgy) <= .8) o.done(t);
    } });
}
function fixBasic(u, t, L, A, o = {}) {
  L = clamp(L || 1, 1, 3); const F = FIX_LV[L], k = A / CHARS.fix.atk;
  if (L === 1 && !o.tgt) {   // al rival más lejano que tenga a tiro
    const far = enemiesOf(u).filter(v => inRange(u, v)).sort((a, b) => manh(u, b) - manh(u, a) || a.seq - b.seq)[0]; if (far) t = far;
  }
  t = o.tgt || t; u.faceT = t;
  schedule(o.delay ?? .2, () => {
    if (!u.alive || !t.alive) return;
    sfx.shoot(); dia(u, 'fix', 1, F.col);
    if (L === 3) return fixRocket(t, u.gx, u.gy, 1, 1.05, F.col, { arc: 1.5, dur: .55, done: v => fixBounce(u, v, F.dmg * k, o.stun || 0, 2, new Set([v]), !o.noCharge) });
    fixRocket(t, u.gx, u.gy, .75, .55, F.col, { arc: L === 1 ? .5 : .25, done: v => {
      damage(v, F.dmg * k, u); sfx.hit(); fixDestello(v, .55, .45); burstAt(v.gx, v.gy, .55, F.c, 8, { glow: true, spd: 1.4 });
      if (!o.noCharge) charge(u);
      if (L === 2 && v.alive) fixBurn(u, v, 15 * k, o.boom ? 20 * k : 0);
    } });
  });
}
// golpe de cabeza del fuego morado y rebote al rival más cercano a 1 casilla (3 rivales en total: el primero y 2 rebotes)
function fixBounce(u, v, dmg, stun, left, hit, chg) {
  if (!v.alive) return;
  damage(v, dmg, u); sfx.hit(); fixDestello(v, 1.05, .4); burstAt(v.gx, v.gy, 1.05, '#c07bff', 8, { glow: true, spd: 1.2, up: 2.4 });
  if (chg && u.alive) charge(u);
  if (stun && v.alive) { v.stun = Math.max(v.stun || 0, stun); v.stunKind = 'daze'; floatText(v, '¡Aturdido!', 'sup'); }
  if (left <= 0) return;
  const nx = enemiesOf(u).filter(w => !hit.has(w) && cheb(v, w) <= 1).sort((a, b) => manh(v, a) - manh(v, b) || a.seq - b.seq)[0];
  if (!nx) return;
  hit.add(nx);
  fixRocket(nx, v.gx, v.gy, 1.05, 1.05, 'morado', { arc: .7, dur: .32, done: w => fixBounce(u, w, dmg, stun, left - 1, hit, false) });
}
// quemadura del cohete azul: 2,5 s, 15 cada 0,5 s; no se acumula (se renueva). boom: al acabar explota (súper)
function fixBurn(u, v, dmg, boom, dur = 2.5) {
  const b = v.burn;
  if (b) { b.t = Math.max(b.t, dur); b.dmg = Math.max(b.dmg, dmg); b.boom = Math.max(b.boom, boom); b.src = u; return; }
  v.burn = { t: dur, tick: .5, dmg, boom, src: u };
  floatText(v, '¡Quemado!', 'sup');
}
function fixBurns(dt) {
  for (const v of units) {
    const b = v.burn; if (!b) continue;
    if (!v.alive) { v.burn = null; continue; }
    if (RND() < dt * 14) burstAt(v.gx + rand(-.15, .15), v.gy, rand(.2, .7), pick(['#ff8a2a', '#ffcf3a', '#5a8cff']), 1, { spd: .3, up: 1.2, g: -2, life: .45, glow: true });
    b.t -= dt; b.tick -= dt;
    if (b.tick <= 1e-6) { b.tick += .5; damage(v, b.dmg, b.src, '', true); }
    if (b.t > 1e-6) continue;
    v.burn = null;
    if (b.boom) {   // explosión del súper: al rival y a los que estén justo a su izquierda o derecha
      fixDestello(v, .5, .7); sfx.boom(); shake = Math.max(shake, 3);
      fxs.push({ gx: v.gx, gy: v.gy, r: 1.4, color: '#5a8cff', t: 0, dur: .45 });
      for (const w of units) if (w.alive && w.team === v.team && w.r === v.r && Math.abs(w.c - v.c) <= 1) { damage(w, b.boom, b.src, 'big'); burstAt(w.gx, w.gy, .5, '#8fb4ff', 10, { glow: true, spd: 1.6 }); }
    }
  }
}
function fixSuper(u, t, L, A) {
  L = clamp(L || 1, 1, 3);
  if (L === 1) {   // 3 cohetes a la vez a rivales distintos (los más lejanos a tiro)
    const inR = enemiesOf(u).filter(v => inRange(u, v)).sort((a, b) => manh(u, b) - manh(u, a) || a.seq - b.seq);
    const list = inR.length ? inR : [t];
    for (let i = 0; i < 3; i++) fixBasic(u, t, 1, A, { tgt: list[i % list.length], delay: .2 + i * .06, noCharge: true });
    return;
  }
  if (L === 2) return fixBasic(u, t, 2, A, { boom: true, noCharge: true });
  fixBasic(u, t, 3, A, { stun: 2, noCharge: true });
}
// INTIAN: tira el balón al rival MÁS ALEJADO (alcance infinito, 1,5 s de vuelo) y no cambia de objetivo hasta que
// el rival muere, muere él o le aturden. No se mueve. Súper: canasta sobre el rival más alejado (le sigue) + balón de fuego x3.
const IST_FLIGHT = 1.5;
const istFar = u => enemiesOf(u).filter(v => !v.summon || true).sort((a, b) => manh(u, b) - manh(u, a) || a.seq - b.seq)[0] || null;
function istianUpdate(u, dt) {
  const S = u.ist || (u.ist = { t: null });
  if (!S.t || !S.t.alive || S.t.team === u.team) S.t = istFar(u);
  const t = S.t; if (!t) return;
  u.faceT = t;
  if (u.cd > 0) return;
  u.cd = u.as + (u.roared > 0 ? 1 : 0);
  if (u.energy >= 99.9) { u.energy = 0; doSuper(u, t); return; }
  u.rig.play('attack'); u.rig.hideFeet && u.rig.hideFeet(.35);
  schedule(.2, () => u.alive && t.alive && istBall(u, t, u.atk, false));
}
function istBall(u, t, A, fire, hoop = null) {
  sfx.shoot();
  const elf = skinId(u) === 'elfo', ox = u.gx, oy = u.gy, mesh = createProp(elf ? 'sk_istian_hielo' : 'istian_balon', fire ? .3 : .24); B3.scene.add(mesh);
  sim.proj.push({ free: true, kind: 'ball', mesh, hoop, color: elf ? (fire ? '#ffffff' : '#8fd8ff') : fire ? '#ff7a1a' : '#ff4a3a', size: fire ? .09 : .05, gx: ox, gy: oy, tgx: t.gx, tgy: t.gy, x: ox, y: oy, h: 1, p: 0, quiet: !fire,
    upd(p, dt) {
      p.p += dt / IST_FLIGHT; const k = Math.min(1, p.p);
      if (t.alive) { p.tgx = t.gx; p.tgy = t.gy; }
      const kx = fire ? Math.min(1, k / .75) : k;   // la súper: llega encima de la canasta al 75 % y luego cae recta por el aro
      p.x = ox + (p.tgx - ox) * kx; p.y = oy + (p.tgy - oy) * kx;
      p.h = fire ? (k < .75 ? .95 + 1.35 * kx + 2.2 * Math.sin(Math.PI * kx) : 2.3 - (k - .75) / .25 * 1.75) : .95 + Math.sin(Math.PI * k) * 2.6 - k * .45;
      if (p.hoop) p.hoop.position.set(p.tgx - 2.5, 1.75, 4 - p.tgy);   // la canasta sigue al rival
      mesh.position.set(p.x - 2.5, p.h, 4 - p.y); mesh.rotation.x -= dt * 9;
      if (elf && !fire && vrand(0, 1) < .6) burstAt(p.x, p.y, p.h, vrand(0, 1) < .5 ? '#ffffff' : '#8fd8ff', 1, { spd: .2, up: .1, g: .8, life: .45, size: .05 });
      if (fire && RND() < .9) burstAt(p.x, p.y, p.h, RND() < .5 ? (elf ? '#7fdcff' : '#ffb02a') : (elf ? '#ff2a3a' : '#ff4a1a'), 2, { spd: .3, up: .4, life: .4, size: .09, g: 0, glow: true });
      if (p.p < 1) return;
      p.done = true; dropMesh(p);
      if (!t.alive || Math.hypot(t.gx - p.tgx, t.gy - p.tgy) > .8) return;
      if (fire) { damage(t, A, u, 'big'); burstAt(t.gx, t.gy, .6, elf ? '#7fdcff' : '#ff8a2a', 22, { glow: true, spd: 2, up: 2 }); if (elf) { burstAt(t.gx, t.gy, .6, '#ff2a3a', 16, { glow: true, spd: 2.4, up: 2.4 }); burstAt(t.gx, t.gy, .9, '#ffffff', 26, { spd: 2.2, up: 1, g: 2, life: 1, size: .06 }); } sfx.boom(); shake = Math.max(shake, 4); floatText(t, '¡Triple!', 'sup'); return; }
      damage(t, A, u); charge(u); sfx.hit(); burstAt(t.gx, t.gy, .5, elf ? '#8fd8ff' : '#ff6a3a', 6, { glow: true, spd: 1.2 }); if (elf) burstAt(t.gx, t.gy, .5, '#ffffff', 6, { spd: 1.4, up: 1, size: .06 });
    } });
}
// Intian Elfo: luces de Navidad alrededor del aro, parpadeando (sin tablero)
function xmasHoop(hoop) {
  const own = [], M = c => { const m = new THREE.MeshBasicMaterial({ color: c }); own.push(m); return m; }, add = (geo, c, x, y, z) => { own.push(geo); const o = new THREE.Mesh(geo, M(c)); o.position.set(x, y, z); hoop.add(o); return o; };
  const cols = [0xff2a2a, 0xffd21e, 0x2fe060, 0x35b8ff], ball = new THREE.SphereGeometry(.038, 8, 6);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2, o = add(ball, cols[i % 4], Math.cos(a) * .36, .24, Math.sin(a) * .36), c = new THREE.Color(cols[i % 4]);
    o.onBeforeRender = () => o.material.color.copy(c).multiplyScalar((Math.floor(performance.now() / 180) + i) % 3 ? 1 : .45);
  }
  const d0 = hoop.userData.dispose; hoop.userData.dispose = () => { d0 && d0(); own.forEach(x => x.dispose()); };
}
function istianSuper(u, A, L) {
  const t = istFar(u); if (!t) return;
  const dmg = L >= 3 ? Math.round(A * 76 / 44 * 4) : A * 3;   // ★1: x3 del básico · ★2: x3 (44) · ★3: x4 del básico de ★1 (304)
  u.rig.hideFeet && u.rig.hideFeet(.5);
  schedule(.3, () => { if (!u.alive || !t.alive) return; const hoop = createProp('istian_canasta', .55); if (skinId(u) === 'elfo') xmasHoop(hoop); hoop.position.set(t.gx - 2.5, 1.75, 4 - t.gy); B3.scene.add(hoop); istBall(u, t, dmg, true, hoop); });
}
function rixUpdate(u, dt) {
  const R = u.rx || (u.rx = { st: 'ready', t: 0, bone: null });
  if (u.move) { u.move.t += dt / (u.move.dur || u.ms) * (u.inkT > 0 && !u.move.dur ? .7 : 1) * (u.wetT > 0 && !u.move.dur ? .6 : 1); if (u.move.t >= 1) { u.c = u.move.c; u.r = u.move.r; u.move = null; if (R.st === 'charge') rixArrive(u); } return; }
  if (R.st === 'wait') { R.t -= dt; if (R.t <= 0) rixCharge(u); return; }
  if (R.st !== 'ready') return;
  const P = u.level, A = u.atk;
  const adj = enemiesOf(u).filter(v => inRange(u, v)).sort((a, b) => a.hp - b.hp)[0];
  const near = nearestEnemy(u);
  if (adj) u.faceT = adj; else if (near) u.faceT = near;
  if (u.cd > 0 || !near) return;
  u.cd = u.as + (u.roared > 0 ? 1 : 0);
  if (u.energy >= 99.9) { u.energy = 0; doSuper(u, adj || near); return; }
  if (adj) {   // mordisco
    u.rig.play('bite'); u.lunge = .4; u.lungeAmp = .15;
    schedule(.2, () => { if (!u.alive || !adj.alive) return; damage(adj, A, u); charge(u); sfx.hit(); burstAt(adj.gx, adj.gy, .45, '#ffffff', 8, { spd: 1.4 }); });
    return;
  }
  // lanza el hueso
  const t = near; R.st = 'thrown'; u.rig.play('attack'); if (u.rig.propShow) schedule(.22, () => u.rig.propShow(false));
  schedule(.24, () => {
    if (!u.alive) return; sfx.shoot();
    const sk = unitSkin(u) || {}, hueso = sk.hueso || 'wyrex_hueso', hc = sk.hueso ? '#ffd23c' : '#efe4d2';
    shoot(u, t, { kind: 'bone', color: hc, size: .1, arc: .35, speed: 7, onHit: p => {
      if (!u.alive) return;
      const c = Math.floor(p.tgx), r = Math.floor(p.tgy);
      if (t.alive && t.c === c && t.r === r) { damage(t, A * 25 / 50, u); charge(u); }
      burstAt(p.tgx, p.tgy, .2, hc, 8, { spd: 1.2, up: 1.2 }); sfx.hit();
      const mesh = createProp(hueso, sk.hueso ? .42 : .32); mesh.position.set(c + .5 - 2.5, .12, 4 - (r + .5)); mesh.rotation.set(-.9, .4, .2); B3.scene.add(mesh);
      const pr = { free: true, quiet: true, kind: 'rixbone', mesh, upd(q) { if (q.gone) { q.done = true; dropMesh(q); } } };
      sim.proj.push(pr); R.bone = { c, r, pr }; R.st = 'wait'; R.t = .5; dia(u, 'rix');
    } });
    if (sk.hueso) {   // skin: la llave vuela en 3D dando vueltas
      const pj = sim.proj[sim.proj.length - 1], m = createProp(hueso, .42); B3.scene.add(m); pj.mesh = m; pj.azar = true;
      pj.mtick = q => { m.position.set(q.x - 2.5, q.h, 4 - q.y); m.rotation.set(q.p * 11, 0, q.p * 7); if (Math.random() < .7) burstAt(q.x, q.y, q.h, hc, 1, { spd: .15, up: .1, life: .35, size: .06, g: 0, glow: true }); };
      pj.mtick(pj);
    }
  });
}
function rixCharge(u) {
  const R = u.rx, B = R.bone; if (!B) { R.st = 'ready'; return; }
  R.st = 'charge'; u.rig.play('charge');
  const d = Math.hypot(B.c - u.c, B.r - u.r);
  u.move = { fc: u.c, fr: u.r, c: B.c, r: B.r, t: 0, dur: Math.max(.16, d * .085) };   // carrera rápida hasta el hueso
  if (occ.get(u.occKey) === u) occ.delete(u.occKey);
  sfx.slash();
}
function rixArrive(u) {
  const R = u.rx, B = R.bone; R.st = 'ready'; u.cd = Math.min(u.cd, .25);
  if (B) { B.pr.gone = true; R.bone = null; if (u.rig.propShow) u.rig.propShow(true); }
  const k = key(u.c, u.r), v = occ.get(k);
  if (v && v.team !== u.team && v.alive) {   // placaje al que esté en la casilla del hueso
    damage(v, u.atk * 70 / 50, u, 'big'); charge(u); sfx.boom(); shake = Math.max(shake, 6);
    burstAt(v.gx, v.gy, .3, '#c9b8ff', 16, { spd: 2.4, up: 1.6 });
    if (u.level >= 2 && v.alive) { v.stun = Math.max(v.stun || 0, 2); v.stunKind = 'daze'; floatText(v, '¡Aturdido!', 'sup'); }
    // lo aparta una casilla hacia un lado (o hacia delante si no cabe)
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const free = dirs.map(([a, b]) => ({ c: v.c + a, r: v.r + b })).filter(q => q.c >= 0 && q.c < COLS && q.r >= 0 && q.r < ROWS && !occ.has(key(q.c, q.r)));
    if (free.length && v.alive) { const q = free[0]; setOcc(v, q.c, q.r); v.move = null; v.c = q.c; v.r = q.r; v.gx = q.c + .5; v.gy = q.r + .5; v.pop = .0001; v.chase = null; }   // empujón inmediato (aunque quede aturdido)
  }
  // Rix ocupa la casilla; si sigue ocupada, a la libre más cercana
  if (occ.has(key(u.c, u.r)) && occ.get(key(u.c, u.r)) !== u) {
    let best = null, bd = 1e9;
    for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) { const c = u.c + dc, r = u.r + dr; if (c < 0 || c >= COLS || r < 0 || r >= ROWS || occ.has(key(c, r))) continue; const dd = Math.abs(dc) + Math.abs(dr); if (dd < bd) { bd = dd; best = { c, r }; } }
    if (best) { u.move = { fc: u.c, fr: u.r, c: best.c, r: best.r, t: 0, dur: .15 }; setOcc(u, best.c, best.r); return; }
  }
  setOcc(u, u.c, u.r);
}
function damage(t, amt, source, kind = '', sky = false) {   // sky: cae del cielo o ya está en el suelo (los escudos de Egis no lo paran)
  if (!t.alive) return;
  if (!sky && (kind === '' || kind === 'bat') && source && source.team !== t.team && sim.walls && egisBlocks(t, source)) return;
  if (t.inv > 0) { burstAt(t.gx, t.gy, .6, '#ffe9a8', 3, { glow: true, spd: 1.4, life: .3 }); return; }
  if (t.diveT > 0 || t.moltT > 0) return;   // Sise mudando / Batisko sumergido en su lago: no le llega nada
  if (source && source.saltB > sim.t && kind !== 'big') amt *= 1.1;   // sal de Feirón: +10 % de daño de los básicos
  if (t.pendHit && t.pendHit.src === source) feironHitFx(t);
  if (t.burn && t.burn.cerbi && source && source.team !== t.team && kind !== 'burn') amt *= 1.15;   // Cerbi ★3: Hocico del infierno
  if (source && source.type === 'orion' && amt % 1) { const x = amt + (source.dmgFr || 0); amt = Math.floor(x); source.dmgFr = x - amt; }   // decimales de Orión (5,5 a ★2): se acumulan
  else amt = Math.round(amt * (source && source.dmgK || 1));
  if (!Number.isFinite(amt)) return;   // por si algún cálculo sale mal: nunca vida NaN   // sombras de Blob: un % del daño del original (súper y habilidades incluidas)
  if (t.markT > 0 && source && source.team !== t.team) amt = Math.round(amt * (1 + (t.markK || .1)));   // marcado por el hacha de Artur: recibe un % más
  let a = amt;
  if (t.tigerT > 0) a = Math.round(a * (t.level >= 3 ? .5 : .9));   // Barwinn con el tigre fuera: 10 % menos de daño (50 % a ★3)
  if (t.mecArm) a = Math.max(1, Math.round(a * .2)); else if (t.mecOpen) a = Math.round(a * 1.25);   // jefes de la historia: con sus piezas en pie casi no reciben daño
  if (t.def.pza && sim.mec && sim.mec.lit && sim.mec.lit.alive && sim.mec.lit !== t) { t.flash = .06; return; }   // Syle: solo la ficha que brilla
  if (t.potT > 0) a = Math.round(a * .5);   // Feirón dentro de la olla: 50 % menos de daño
  if (t.shield > 0) { const s = Math.min(t.shield, a); t.shield -= s; a -= s; }
  t.hp -= a; if (t.def.abil === 'super' && !t.def.charge) t.energy = Math.min(100, t.energy + 5);
  if (t.boss) t.low = Math.min(t.low ?? t.maxHp, t.hp);   // lo más bajo que ha llegado el jefe (aunque luego se cure)
  if (t.type === 'syle' && t.level >= 2 && !t.enroc && !t.summon && t.hp > 0 && t.hp < t.maxHp * .3 && G.state === 'fight') syleCastle(t);
  if (t.type === 'gabriel' && !t.cosido && !t.summon && t.hp > 0 && t.hp < t.maxHp * .5 && G.state === 'fight') gabrielSew(t);
  if (t.type === 'sise' && !t.molted && t.hp > 0 && t.hp < t.maxHp * .3) siseMolt(t);
  if (t.type === 'baltor' && t.level >= 2 && !t.bearers && !t.summon && t.hp > 0 && t.hp < t.maxHp * .4 && G.state === 'fight') baltorBearers(t);
  if (source && source.id) { const so = statOf(source); so.dmg += amt; if (t.hp <= 0 && !t.summon) { so.kills++; if (source.team !== t.team) diaKill(source, t, sky); } if (source.team === myTm()) missionEvent('dmg', amt); }
  t.flash = .12; if (SET.dmgNums !== false) floatText(t, '-' + amt, kind || (t.team === 'p' ? 'e' : ''));
  if (t.hp <= 0) { if (source && source.team !== t.team && !t.summon) source.mKills = (source.mKills || 0) + 1; if (source && source.type === 'batisko' && source.team !== t.team && !t.summon) batiskoSample(source); die(t); }
}
function die(t) {
  t.alive = false; t.hp = 0; t.dying = .0001;
  if (t.cursed) { glopShadow(t); t.cursed = null; }
  if (t.type === 'deposito' && !(sim.mecFin)) mecBoom(t);
  if (t.type === 'dollix' && t.level >= 2 && !t.summon && G.state === 'fight') dollixBreak(t);
  if (t.type === 'willson' && t.level >= 2 && !t.summon && G.state === 'fight') willsonCrumbs(t);
  if (!t.summon && G.state === 'fight' && t.team !== myTm()) missionEvent('kill', 1);
  if (!t.summon && G.state === 'fight') sim.deaths = (sim.deaths || 0) + 1;
  if (!t.summon && G.state === 'fight') for (const j of units) if (j.type === 'baltor' && j.alive && j !== t && j.team === t.team && j.level >= 3 && !j.summon && (j.kingN || 0) < 3) {
    j.kingN = (j.kingN || 0) + 1; j.shield += Math.round(j.maxHp * .1); floatText(j, '¡Larga vida al rey! ' + j.kingN + '/3', 'sup'); burstAt(j.gx, j.gy, .6, '#ff4a2a', 16, { glow: true, spd: 1.4, up: 2 }); }   // caídos de la ronda (súper de Caros)
  if (t.burn && t.burn.cerbi && t.burn.src) cerbiSpread(t);
  if (occ.get(t.occKey) === t) occ.delete(t.occKey);
  if (t.usrc && t.usrc.alive && t.usrc.level >= 3) { t.usrc.ubonus = (t.usrc.ubonus || 0) + 30; floatText(t.usrc, '+30', 'sup'); }
  burstAt(t.gx, t.gy, .5, '#ffffff', 16, { spd: 2, up: 2.2, size: .09 });
  burstAt(t.gx, t.gy, .5, t.team === 'p' ? '#3d8bfd' : '#ff4d5e', 8, { spd: 2, up: 2, glow: true });
  sfx.die();
  if (!t.summon && G.state === 'fight') for (const j of units) if (j.type === 'jess' && j.alive && j.team === t.team) {
    j.rage++; const js = skinId(j) === 'serif'; j.rig.tint && (js ? j.rig.tint(1.6, 1.05, .7) : j.rig.tint(1.25, .8, 1.7)); floatText(j, '¡Furia +' + Math.round(j.rage * (j.level >= 3 ? 15 : 10)) + '%!', 'sup');
    burstAt(j.gx, j.gy, .5, js ? '#ffa030' : '#c77dff', 18, { spd: 1.6, up: 2.4, glow: true });
  }
}
const FRENZY_AT = 20, FRENZY_SPEED = 2;   // a los 20 s de ronda: momento frenesí, todo va x2
function combatStep(dt) {
  sim.t += dt;
  if (!sim.frenzy && sim.t >= FRENZY_AT) { sim.frenzy = true; G.speed = FRENZY_SPEED; banner('¡FRENESÍ! x' + FRENZY_SPEED, 'frenzy'); sfx.super(); if (!PUZ()) $('#roundLbl').textContent = 'Ronda ' + Math.max(1, G.round) + ' · x' + FRENZY_SPEED; $('#battleHud').classList.add('frenzy'); }
  const due = sim.events.filter(e => e.at <= sim.t); sim.events = sim.events.filter(e => e.at > sim.t); due.forEach(e => e.fn());
  for (const u of units) if (u.alive) updateUnit(u, dt);
  updateProjectiles(dt); kairoOrbs(dt); fixBurns(dt); dirkTick(dt); kogiTick(dt); feironTick(dt); willsonTick(dt); batiskoTick(dt); baltorTick(dt); siseTick(dt); maxerTick(dt); if (G.boss) mecTick(dt);
  for (const z of sim.zones) {
    if (z.kind === 'goo') {
      z.t += dt;
      for (const v of units) if (v.alive && v.team !== z.team && !vuela(v) && z.tiles.some(q => q.c === v.c && q.r === v.r)) v.goo = .06;
      if (z.dmg) { z.tick -= dt; if (z.tick <= 0) { z.tick += .75; for (const v of units) if (v.alive && v.team !== z.team && !vuela(v) && z.tiles.some(q => q.c === v.c && q.r === v.r)) damage(v, z.dmg, z.src, '', true); } }
      continue;
    }
    z.t += dt; z.tick -= dt;
    if (z.tick <= 0) { z.tick += z.every ?? .5; for (const v of units) if (v.alive && v.team !== z.team && !vuela(v) && Math.hypot(v.gx - z.gx, v.gy - z.gy) <= z.rad + .05) damage(v, z.dmg, z.src, '', true); }
  }
  sim.zones = sim.zones.filter(z => z.t < z.dur);
  if (NET.on && !NET.host && NET.hostRes && NET.hostRes.round === G.round && (sim.t >= (NET.hostRes.t || 0) || !units.some(u => u.team === 'p' && u.alive) || !units.some(u => u.team === 'e' && u.alive))) return endRound(NET.hostRes.w);   // online: manda el anfitrión; el invitado adopta SU resultado de la ronda (el combate puede diferir un pelín entre dispositivos)
  const pA = units.some(u => u.team === 'p' && u.alive), eA = units.some(u => u.team === 'e' && u.alive);
  // invitado: espera SIEMPRE el resultado del anfitrión mientras la conexión siga abierta (antes, a los 12 s decidía él solo; si el móvil del
  // anfitrión iba más lento o estaba en segundo plano, la ronda podía salir distinta y el marcador quedaba 2-2 en uno y 3-1 en el otro)
  if (NET.on && !NET.host && (!pA || !eA || sim.t > ROUND_CAP) && (NET.rel || sim.t < ROUND_CAP + 12 || (NET.conn && NET.conn.open))) {   // (con envío seguro el resultado llega SIEMPRE, aunque se corte la red: nunca se lo inventa)
   
    if (!sim.waitHost) { sim.waitHost = 1; hint('Esperando el resultado de ' + (NET.oppName || 'tu rival') + '…'); }
    return;
  }
  if (!pA || !eA || sim.t > ROUND_CAP) {
    let w; if (pA && !eA) w = 'p'; else if (eA && !pA) w = 'e';
    else { const f = tm => team(tm).reduce((s, u) => s + Math.max(0, u.hp), 0) / Math.max(1, team(tm).reduce((s, u) => s + u.maxHp, 0)); const a = f('p'), b = f('e'); w = a === b ? pick(['p', 'e']) : a > b ? 'p' : 'e'; }
    endRound(w);
  }
}
function endRound(cw) {
  if (G.watch) return watchRoundEnd(cw);
  if (G.story && G.story.probe) return G.story.probe(cw);
  if (G.sandbox) return sandboxEnd(cw);
  if (G.boss) { const b = units.find(u => u.boss); G.state = 'result'; closeInfo(); dropAllMeshes(); sim.proj = []; sim.zones = []; sim.events = []; banner(b && b.hp <= 0 ? '¡Jefe derrotado!' : '¡Fin del ataque!', b && b.hp <= 0 ? 'win' : 'lose'); (b && b.hp <= 0 ? sfx.win : sfx.lose)(); for (const t of (G.used || [])) PROG.plays[t] = (PROG.plays[t] || 0) + 1; missionEvent('play', 1); later(2000, () => bossEnd(b)); return; }
  if (G.tut === 'guided') cw = 'p';   // tutorial: siempre ganas
  if (NET.on && !NET.host && !(NET.hostRes && NET.hostRes.round === G.round) && !G._rrSkip) {
    if (G._rrWait) return;   // invitado: espera (hasta 3 s) el resultado del anfitrión antes de cerrar la ronda, para no inventarse un marcador distinto
    G._rrWait = true; const t0 = performance.now(), rd = G.round;
    const tick = () => { if (!NET.on || G.round !== rd || G.state === 'end') { G._rrWait = false; return; } if ((NET.hostRes && NET.hostRes.round === rd) || (!NET.rel && performance.now() - t0 > 3000)) { G._rrWait = false; G._rrSkip = true; endRound(cw); } else setTimeout(tick, 50); };
    return tick();
  }
  G._rrSkip = false;
  const hechaRR = NET.on && NET.host && NET.lastRR && NET.lastRR.round === G.round; if (hechaRR) cw = NET.lastRR.w;   // vuelvo a una ronda que ya había dado por cerrada: vale aquel resultado
  const w = NET.on && !NET.host ? (cw === 'p' ? 'e' : 'p') : cw;   // cw = ganador en la simulación; w = desde mi lado
  // online: solo vale el resultado del anfitrión de ESTA ronda (uno atrasado cambiaba el marcador: 2-0 → 3-0)
  const hres = NET.on && !NET.host && NET.hostRes && NET.hostRes.round === G.round ? NET.hostRes : null; if (NET.on) { if (NET.host && !hechaRR) netSend(NET.lastRR = { t: 'rr', round: G.round, w: cw, at: sim.t, sc: [G.score.p + (cw === 'p' ? 1 : 0), G.score.e + (cw === 'e' ? 1 : 0)] });   // «at»: el momento (OJO: nunca «t», que es el tipo de mensaje)
    else NET.hostRes = null; if (NET.host && !hechaRR) NET.finN = NET.seq; }
  if (hres) for (const v of units) if (v.alive && v.team !== cw) { v.alive = false; v.hp = 0; v.dying = .0001; v.stun = 0; if (occ.get(v.occKey) === v) occ.delete(v.occKey); burstAt(v.gx, v.gy, .5, '#ffffff', 10, { spd: 2, up: 2 }); }   // online: el invitado adopta el resultado del anfitrión, así que los del bando perdedor que aún le quedaban en pie caen (si no, se veía «ronda ganada» con el rival todavía con vida)
  if (w === 'p' && units.filter(u => u.team === myTm() && !u.summon).every(u => u.alive)) missionEvent('flaw', 1);
  if (w === 'p') for (const u of units) if (u.type === 'syle' && u.enroc) dia(u, 'syle');
  if (NET.on && NET.online) saveProg();
  { const last = G.rec && G.rec[G.rec.length - 1]; if (last && last.round === G.round) last.w = cw; }   // resultado real, para la repetición
  G.state = 'result'; closeInfo(); if (w === 'p' || !PUZ()) G.score[w]++; else { const F = G.story.pzF = G.story.pzF || []; F[G.score.p] = (F[G.score.p] || 0) + 1; histFmas(histK(G.score.p), F[G.score.p]); }
  if (w === 'p' && G.story && G.story.puz) histFmas(histK(G.score.p - 1), 0); if (hres && hres.sc) { G.score.p = hres.sc[1]; G.score.e = hres.sc[0]; } G.lastLoser = w === 'p' ? 'e' : 'p'; dropAllMeshes(); sim.proj = []; sim.domes = []; sim.beams = []; sim.zones = []; sim.vfx = []; sim.quakes = []; sim.marks = []; sim.trails = []; sim.vfx = []; sim.events = [];
  const pz = !!(G.story && G.story.puz);
  banner(pz ? (w === 'p' ? '¡Puzle resuelto!' : (PUZ().es || 0) + puzF() > puzCabe(PUZ()) ? '¡Casi! Subes de nivel' : '¡Casi! +1 estrella') : w === 'p' ? '¡Ronda ganada!' : 'Ronda perdida', w === 'p' ? 'win' : 'lose'); (w === 'p' ? sfx.win : sfx.lose)();
  for (const u of units) { u.move = null; if (u.alive && u.team === cw) u.cheer = 2; }
  hint(pz ? (w === 'p' ? '¡Bien pensado!' : 'Prueba otro sitio: por cada intento fallido te haces un poco más fuerte') : w === 'p' ? '¡Bien hecho! El perdedor recibe más elíxir: ¡prepárate!' : 'Recibes 9 de elíxir para remontar');
  renderHud();
  later(NET.on && NET.meta ? 200 : 2300, () => {   // gana el que llegue a 3 según el marcador (que en online es el del anfitrión)
    if (G.state === 'end') return;
    const top = G.score.p >= (G.story && (G.story.puz ? G.story.puz.length : G.story.winRounds) || WIN_ROUNDS) ? 'p' : G.score.e >= (G.story && G.story.loseRounds || WIN_ROUNDS) ? 'e' : null; 
    if (top && NET.on && NET.host && NET.rel) {   // el anfitrión no da la partida por acabada hasta que el otro tiene el resultado: así los dos ven lo mismo aunque a uno se le corte la red
      const falta = () => NET.on && NET.out.some(q => q._n <= NET.finN), sigue = () => { if (G.state === 'end' || G.screen !== 'battle' || !NET.on) return; if (falta()) { hint('Esperando a que vuelva la conexión…'); return later(300, sigue); } NET.pend = null; endMatch(top); };
      NET.pend = top; return sigue();
    }
    if (top) return endMatch(top);
    resetBoard(); startRound();
  });
}
function resetBoard() {
  const keep = G.story && G.story.keepHp ? new Map(units.filter(u => u.team === 'p' && u.alive && !u.summon).map(u => [u, u.hp])) : null;
  if (keep) for (const u of units.filter(u => u.team === 'p' && !u.alive && !u.summon)) removeUnit(u);   // modo historia: los caídos no vuelven y la vida no se recupera
  if (G.ownRng) { simRng = null; G.ownRng = false; }
  for (const u of units.filter(u => u.summon)) removeUnit(u);
  if (NET.on) pvpAfterRound();
  for (const u of units) { Object.assign(u, { alive: true, c: u.hc, r: u.hr, gx: u.hc + .5, gy: u.hr + .5, move: null, dying: 0, shield: 0, domeT: 0, domeAmt: 0, stun: 0, slow: 0, inv: 0, root: 0, rage: 0, glow: false, fury: false, energy: 0, lunge: 0, enroc: 0, cosido: false, sylN: 0, trN: 0, cheer: 0, faceT: null, face: 0, pop: .0001 }); u.hidPlan = u.team === 'e'; u.rig.root.visible = !u.hidPlan; u.rig.tint && u.rig.tint(1, 1, 1); u.rig.eyes && u.rig.eyes(false); if (u.potT) u.potT = 0; u.rig.setPot && u.rig.setPot(false); stats(u); if (keep && keep.has(u)) u.hp = Math.min(u.maxHp, Math.max(1, keep.get(u))); }   // el rival no se ve mientras colocas (se ve al empezar la lucha)
}
function startRound() {
  G.round++;
  if (!$('#info').classList.contains('hide')) closeInfo();   // empieza la colocación: se cierra la ficha abierta para no perder tiempo leyendo
  for (const s of ['p', 'e']) G.elixir[s] = Math.min(G.story && G.story.cap || ELIXIR_CAP, G.elixir[s] + (G.lastLoser === s ? 9 : 6));
  if (G.story && G.story.waves) storyWave();
  if (PUZ()) puzRound();
  if (G.story && G.story.gang) storyGang();
  if (G.story && G.story.foes) { G.elixir.p = G.story.elixir; if (!team('e').length) { for (const f of G.story.foes) { const tl = autoTile('e', f.t); if (tl) createUnit(f.t, 'e', tl.c, tl.r, f.s, { cardLv: f.l, tex: null }); } aiArrange([]); for (const u of team('e')) { u.hidPlan = false; u.rig.root.visible = true; } } }   // guerra de clanes: los 6 rivales de la casilla, a la vista
  if (G.story && G.story.solo && G.round === 1) G.elixir.p = 10;   // niveles de un solo personaje: empiezas con 10 de elíxir
  if (G.boss) { G.elixir.p = bossE(); if (!team('e').length) { const b = createUnit(bossT(), 'e', 2, 6, 3, { cardLv: bossL() }); b.boss = true; stats(b); b.hp = b.maxHp; jefeFlojo(b); mecPlace(b); } mecIntro(); }
  G.planMax = G.boss ? BOSS_PLAN : PLAN_TIME;
  const alcanzo = NET.on && NET.meta && (NET.meta.r > G.round || (NET.meta.r === G.round && NET.meta.p != null)) ? NET.meta : null;
  Object.assign(G, { shop: PUZ() ? puzShop() : drawShop(), freeRoll: 1, state: 'plan', speed: 1, planT: G.tut === 'guided' || G.boss || PUZ() || G.story && G.story.foes ? null : G.planMax });   // contra el jefe no hay límite de tiempo para colocar $('#battleHud').classList.remove('frenzy');
  if (alcanzo) { G.planT = alcanzo.r > G.round ? .05 : Math.max(.05, Math.min(G.planT, alcanzo.p - (performance.now() - alcanzo.t) / 1000)); }
  if (NET.meta && NET.meta.r <= G.round) NET.meta = null;
  banner(G.story && G.boss ? '¡' + CHARS[bossT()].name + '!' : G.boss ? '¡Jefe del día!' : PUZ() ? 'Puzle ' + (G.score.p + 1) : G.story && G.story.guerra ? '¡A por la casilla!' : 'Ronda ' + G.round); sfx.round();
  if (G.boss) { hint(G.story ? `Tienes ${bossE()} de elíxir y sin límite de tiempo. Puedes repetir personajes: arrastra la carta a una casilla vacía para poner otro` : `Tienes ${BOSS_ELIXIR} de elíxir, sin límite de tiempo, y una sola pelea (un intento al día). Puedes repetir personajes: arrastra la carta a una casilla vacía para poner otro`); renderHud(); renderShop(true); return; }
  hint(G.story && G.story.foes ? `Tienes ${G.story.elixir} de elíxir, una sola ronda y sin límite de tiempo. Toca a un rival para ver qué hace` : PUZ() ? PUZ().es + puzF() ? 'Coloca a todos y reparte tus estrellas. Toca a un rival para ver qué hace' : 'Coloca a todos para ganar: el sitio lo es todo. Toca a un rival para ver qué hace' : G.round === 1 ? 'Toca una carta o arrástrala a tu mitad para colocarla · toca su nombre para ver su ficha' : 'Mejora, coloca o ahorra: el elíxir sobrante se guarda');
  renderHud(); renderShop(true);
}
function endMatch(w) {
  if (NET.on) olvidaVuelta();
  if (!G.tut) try { const st = {}, me = myTm(); for (const x of Object.values(G.st || {})) if (x.team === me && CHARS[x.type]) { const o = st[x.type] = st[x.type] || [0, 0]; o[0] += Math.round(x.dmg); o[1] += x.kills; } localStorage.setItem('grevos_ult', JSON.stringify({ t: Date.now(), w: w === 'p', s: G.story ? null : [G.score.p, G.score.e], r: NET.on ? NET.oppName : G.aiName, st })); } catch (e) { }   // para la plaza: fiesta si ganaste, bajón si perdiste
  if (G.story) { G.state = 'end'; return storyEnd(w); }
  G.state = 'end';
  $('#endTitle').textContent = w === 'p' ? '¡VICTORIA!' : 'DERROTA'; $('#endTitle').style.color = w === 'p' ? '#ffd84a' : '#ff9a9a';
  $('#endScore').textContent = `${G.score.p} - ${G.score.e}`; $('#end').classList.remove('hide');
  if (!G.draft) for (const t of (G.used || [])) PROG.plays[t] = (PROG.plays[t] || 0) + 1;   // el draft no cuenta para las estadísticas. Personajes con los que has jugado esta batalla
  if (!G.tut && !G.draft) { PROG.games = (PROG.games || 0) + 1; if (w === 'p') PROG.gwins = (PROG.gwins || 0) + 1; if (PROG.account) api('statPush', { chars: [...(G.used || [])], won: w === 'p' }).catch(() => { }); }
  saveReplay(w);
  if (NET.on && NET.online) rkEnd();
  const amis = NET.on && !NET.online;   // amistoso: no se gana nada (ni sobre, ni misiones, ni pase)
  if (!amis) missionEvent('play', 1); if (w === 'p' && !amis) { missionEvent('win', 1); for (const t of (G.used || [])) missionEvent('with', 1, t); }
  if (!NET.on && !G.draft) { if (w === 'p') { PROG.wins++; PROG.streak++; PROG.bestStreak = Math.max(PROG.bestStreak, PROG.streak); } else PROG.streak = 0; }   // el amistoso no cuenta
  const friendly = NET.on;
  saveProg();
  if (G.tut === 'guided') PROG.tut = 'M';
  if (G.tut === 'test') { if (w === 'p') PROG.tut = 'D'; else PROG.tutF = (PROG.tutF || 0) + 1; }
  let pack = w === 'p' && ((NET.on && NET.online) || G.tut);   // las batallas contra bots ya no dan cofres (salvo la de prueba del tutorial y el torneo)
  let torTxt = '';
  if (G.tor && w === 'p') { torTxt = torWin(G.tor); pack = G.tor < 5; }
  if (G.draft) torTxt = draftResult(w === 'p');
  if (pack) { PROG.packs = (PROG.packs || 0) + 1; if (G.tut) PROG.packQ = [...(PROG.packQ || []), 'nuevo:azar']; saveProg(); precargarSobre(); }
  $('#endPack').classList.toggle('hide', !pack && !torTxt);
  $('#endPack').innerHTML = torTxt || '<img src="assets/sobre.png" alt=""><span>¡Has ganado un sobre!<small>Se abrirá al volver al menú</small></span>';
  $('#again').classList.toggle('hide', friendly || G.tut === 'guided' || (G.tut === 'test' && w === 'p')); $('#again').textContent = G.tut === 'test' ? 'Reintentar' : 'Revancha';
  if (G.draft) { const d = PROG.draft; $('#again').classList.toggle('hide', !d); if (d) $('#again').textContent = 'Partida ' + (d.w + 1); }
  if (G.tor) { const f = torFase(); $('#again').classList.toggle('hide', f > 5 || w !== 'p'); $('#again').textContent = 'Fase ' + f; if (w !== 'p') { $('#endPack').classList.remove('hide'); $('#endPack').innerHTML = '<span>Eliminado del torneo<small>Solo hay una vida al día. ¡Vuelve mañana!</small></span>'; } }
  if (!G.tut && !G.watch && !amis) {   // trofeos/liga y experiencia del pase
    const lad = ladderResult(w === 'p'), xp = passXp(w === 'p' ? PASS_XP.win : PASS_XP.loss);
    const html = (lad ? `<div class="ladrow">${lad}</div>` : '') + `<div class="ladrow">Pase +${w === 'p' ? PASS_XP.win : PASS_XP.loss} XP${xp ? ' · ¡nivel ' + xp + '!' : ''}</div>`;
    if ($('#endPack').classList.contains('hide')) { $('#endPack').innerHTML = ''; $('#endPack').classList.remove('hide'); }
    $('#endPack').insertAdjacentHTML('beforeend', html);
  }
  if ((G.diaNew || []).length) setTimeout(showDiaReward, 900);
  showDevStats(); $('#endRep').classList.toggle('hide', !(PROG.hist || []).length || !!G.tut);
  if (friendly) { NET.ending = true; netSend({ t: 'fin' }); const pr = NET.peer; setTimeout(() => { if (NET.peer === pr) netClose(false); }, 8000); }   // se cierra unos segundos después: el amigo puede ir un pelín por detrás
}
function stopMatch() {
  setMirror(false); simRng = null; G.ownRng = false; G.watch = null; document.body.classList.remove('watching'); $('#repBar').classList.add('hide');
  timers.forEach(clearTimeout); timers = [];
  for (const u of [...units]) removeUnit(u);
  $('#exit').classList.toggle('hide', !!NET.on);   // salir de la batalla: solo contra bots
  G.state = 'idle'; parts = []; fxs = []; dropAllMeshes(); sim.proj = []; sim.domes = []; sim.beams = []; sim.zones = []; closeInfo();
}
// nombres al azar para los rivales de entrenamiento
const BOT_A = ['Garra', 'Sombra', 'Trueno', 'Colmillo', 'Niebla', 'Brasa', 'Escarcha', 'Rayo', 'Cuervo', 'Lobo', 'Zarza', 'Roca', 'Ceniza', 'Tormenta', 'Vortex', 'Pixel', 'Nova', 'Kraken', 'Fénix', 'Titán'];
const BOT_B = ['Feroz', 'Oscuro', 'Veloz', 'Salvaje', 'Loco', 'Dorado', 'Rojo', 'Bravo', 'Rey', 'Pro', 'XD', '77', '99', '_GG', 'Max', 'Jr', 'Z', '2000', 'Uno', 'Gamer'];
const botName = () => { const a = pick(BOT_A), b = pick(BOT_B); return /^[0-9_]/.test(b) ? a + b : RND() < .5 ? a + b : a + ' ' + b; };
const randArena = () => pick(Object.keys(TABLEROS).filter(k => IMG[k]));
function newMatch() {
  if (CINV && !NET.on) netClose(false);   // tenías un amistoso puesto en el club y has entrado en otra partida: se retira
  stopMatch(); $('#colocar').classList.remove('va');
  // ESTADIO: online, mitad y mitad (NET.arena); en la historia, el de su trío; contra bots (entreno, draft, jefes, torneo, guerra), el tuyo abajo y arriba uno al azar, que el bot no elige
  { const k = NET.on ? (estVale(NET.arena) ? NET.arena : miEst()) : G.tut ? 'board' : (G.story && estadioDe(G.story.st)) || estBot();
    ponArena(k); musicPlay(G.boss ? 'boss' : arenaMus(k)); }
  $('#emoBar').classList.add('hide');
  Object.assign(G, { rec: [], st: {}, round: 0, score: { p: 0, e: 0 }, elixir: { p: 0, e: 0 }, lastLoser: null, speed: 1, seenP: null, lastE: null, peek: false, used: new Set(), aiSkin: {}, acc: 0,
    puzK: -1, aiCardLv: G.tut ? 1 : deckTypes().reduce((a, t) => a + ((COLLECTION[t] || {}).level || DRAFT_MY_LV), 0) / Math.max(1, deckTypes().length) || 1 });
  $('#exit').classList.toggle('hide', !!NET.on || !!G.tut || !!G.tor || (!!G.boss && (!G.story || !!G.story.club)) || !!(G.story && G.story.guerra) || !!G.draft);   // ni en el torneo ni contra el jefe   // en el torneo no se puede salir (sería perder la vida)
  $('#battleHud .side.p .nm').textContent = PROG.name || 'Tú';
  $('#battleHud .side.e .nm').textContent = NET.on ? (NET.oppName || 'Amigo') : (G.aiName = G.tut === 'guided' ? 'Bot tutorial' : G.tut === 'test' ? 'Prueba 1' : G.tor ? 'Torneo · Fase ' + G.tor : G.draft ? 'Draft · Partida ' + G.draft : G.story ? G.story.name : G.boss ? 'Jefe final' : botName());
  // foto y marco junto al nombre: los tuyos, los de tu amigo o, en los bots, una foto normal al azar con un marco al azar
  const me = myProfile(); $('#avaP').innerHTML = avatarHtml(me.avatar, me.frame);
  if (NET.on) $('#avaE').innerHTML = avatarHtml(NET.oppAva, NET.oppFrame);
  else if (G.boss) { G.aiAva = bossT(); G.aiFrame = ''; $('#avaE').innerHTML = avatarHtml(G.aiAva, G.aiFrame); }
  else { const fv = pick(['', 'bronce', 'plata', 'oro', 'diamante', 'nombre']); G.aiAva = pick(TYPES); G.aiFrame = fv ? G.aiAva + ':' + fv : ''; $('#avaE').innerHTML = avatarHtml(G.aiAva, G.aiFrame); }
  if (G.story) $('#avaE').innerHTML = '';   // modo historia: del rival solo el nombre, sin foto ni marco
  setMirror(false); simRng = null;
  layout(); if (G.sandbox) return sandboxBegin();
  if (G.story) return startRound();   // modo historia: sin pantalla VS
  if (NET.volviendo) return retomaRonda();   // vuelve a una partida a medias
  showVersus(() => { startRound(); if (!G.tut && !G.boss) { $('#banner').classList.remove('show'); letrero(); } });   // tutorial y jefe del día: como siempre
}
/* Pantalla VS antes de la partida: dividida en diagonal, azul (tú) y rojo (rival), con foto/marco, nombre, copas, maestría y clan. 3 s */
function showVersus(done) {
  const me = myProfile();
  const A = { name: PROG.name || 'Tú', ava: me.avatar, frame: me.frame, cups: me.trophies || 0, mastery: me.mastery, clan: me.clan || 'Sin clan', shield: PROG.clubShield, show: true };
  const B = NET.on ? { name: NET.oppName || 'Amigo', ava: NET.oppAva, frame: NET.oppFrame, cups: NET.oppCups || 0, mastery: NET.oppMastery || '', clan: NET.oppClan || 'Sin clan', shield: NET.oppShield, show: true }
    : { name: G.aiName || 'Rival', ava: G.aiAva, frame: G.aiFrame, cups: 0, show: false, mastery: '', clan: 'Sin clan' };
  const card = (P, side) => `<div class="vs-card vs-c-${side}">
    <div class="vs-ava">${avatarHtml(P.ava, P.frame)}</div><div class="vs-name o">${P.name}</div>
    <div class="vs-mast o">${P.mastery && masteryName(P.mastery) ? '«' + masteryName(P.mastery) + '»' : ''}</div>
    ${G.boss || !P.show ? '' : `<div class="vs-row"><span class="o"><img class="cupi" src="assets/copa.webp" alt="">${P.cups}</span><span class="o">${P.clan && P.clan !== 'Sin clan' ? shieldSvg(cleanSh(P.shield), 26) : ''}${P.clan}</span></div>`}</div>`;
  // fondo: la imagen del VS partida por su diagonal en dos mitades (azul = tú, roja = rival) que se juntan al entrar y se separan al salir
  const stage = side => `<div class="vs-half vs-${side}"><div class="vs-stage"><img src="assets/vs_fondo.webp" alt=""></div></div>`;
  const el = document.createElement('div'); el.id = 'versus'; if (G.boss) el.className = 'boss';   // jefe: la mitad roja pasa a morada
  // chispas del choque: salen en todas direcciones desde el punto de impacto
  const cols = ['#ffffff', '#fff3a0', '#ffd84a', '#ffb02e', '#7fd8ff', '#ff6a5a'];
  const sr = n => { const x = Math.sin(n * 91.7) * 10000; return x - Math.floor(x); };   // pseudo-aleatorio propio (no toca el Math.random de la partida)
  const sparks = Array.from({ length: 34 }, (_, i) => `<i class="vs-sp" style="--a:${Math.round(i * 360 / 34 + sr(i) * 16 - 8)}deg;--r:${Math.round(14 + sr(i + 50) * 32)}vmin;--s:${(.5 + sr(i + 99) * .6).toFixed(2)}vmin;--c:${cols[i % cols.length]};--d:${(.5 + sr(i + 7) * .45).toFixed(2)}s"></i>`).join('');
  el.innerHTML = '<img class="vs-back" src="assets/vs_fondo.webp" alt="">' + stage('blue') + stage('red') + '<div class="vs-flash"></div>'
    + `<div class="vs-top"><div class="vs-stage"><div class="vs-fx"><div class="vs-ring"></div><div class="vs-ring r2"></div>${sparks}</div><img class="vs-badge" src="assets/vs_texto.webp" alt="VS"></div></div>` + card(A, 'blue') + card(B, 'red');
  document.body.appendChild(el); sfx.round();
  later(500, () => { sfx.boom(); el.querySelectorAll('.vs-half').forEach(h => h.classList.add('settle')); });   // choque
  later(4450, () => el.classList.add('out'));   // dura 5 s; al acabar, cada color se va hacia su lado
  later(5000, () => { el.remove(); done(); });
}

/* =========================================================
   DIBUJO DE LA BATALLA
   ========================================================= */
// 👁 Colocación del rival en la ronda anterior: su foto en cada casilla que ocupó (luego puede moverse)
const _peekImg = {};
function drawPeek() {
  ctx.save();
  for (const o of G.lastE) {
    ctx.fillStyle = SET.cb ? 'rgba(255,154,31,.4)' : 'rgba(255,60,70,.32)'; quad(o.hc + .06, o.hr + .06, o.hc + .94, o.hr + .94); ctx.fill();
    const im = _peekImg[o.type] || (_peekImg[o.type] = Object.assign(new Image(), { src: `assets/ava/${o.type}.webp${vq(o.type)}` }));
    const [x, y] = gridToScreen(o.hc + .5, o.hr + .5), d = tileW(o.hr + .5) * .78;
    ctx.globalAlpha = .92; ctx.beginPath(); ctx.arc(x, y - d * .18, d / 2, 0, Math.PI * 2); ctx.fillStyle = '#2a1640'; ctx.fill();
    if (im.complete && im.naturalWidth) { ctx.save(); ctx.clip(); ctx.drawImage(im, x - d / 2, y - d * .68, d, d); ctx.restore(); }
    ctx.lineWidth = 3; ctx.strokeStyle = '#ff5a5a'; ctx.stroke(); ctx.globalAlpha = 1;
    ctx.font = `400 ${Math.round(d * .26)}px 'Lilita One',system-ui`; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#1b1035'; ctx.fillStyle = '#ffd84a';
    const st = '★'.repeat(o.level || 1); ctx.strokeText(st, x, y + d * .44); ctx.fillText(st, x, y + d * .44);
  }
  ctx.restore();
}
function quad(c0, r0, c1, r1) {
  const p = [gridToScreen(c0, r0), gridToScreen(c1, r0), gridToScreen(c1, r1), gridToScreen(c0, r1)];
  ctx.beginPath(); ctx.moveTo(...p[0]); for (let i = 1; i < 4; i++) ctx.lineTo(...p[i]); ctx.closePath();
}
// charco de caramelo pringoso de Peipo (estilo de la imagen: brillante, naranja, con gotas)
function drawMarks() {
  for (const m of sim.marks) {
    const k = Math.min(1, (sim.t - m.t0) / m.dur), [x, y] = gridToScreen(m.c + .5, m.r + .5), tw = tileW(m.r + .5);
    ctx.save(); ctx.globalAlpha = .45 + .4 * Math.abs(Math.sin(sim.t * 8));
    ctx.strokeStyle = '#ffcf6a'; ctx.lineWidth = Math.max(2, tw * .05); ctx.setLineDash([tw * .12, tw * .08]);
    ctx.beginPath(); ctx.ellipse(x, y, tw * .42, tw * .28, 0, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(20,10,0,.35)'; ctx.beginPath(); ctx.ellipse(x, y, tw * .38 * k, tw * .25 * k, 0, 0, 6.283); ctx.fill(); ctx.restore();
  }
  sim.marks = sim.marks.filter(m => sim.t - m.t0 < m.dur);
  for (const tr of sim.trails) {   // polvo y surco de la deslizada
    const u = tr.u; if (!u.alive) continue;
    if (sim.t - tr.t0 < tr.dur - .3) { if (heroOf(u)) { if (sim.t - (tr.nb || -1) > .1) { tr.nb = sim.t; tr.nn = (tr.nn || 0) + 1; vfx({ kind: 'nube', gx: u.gx, gy: u.gy, flip: tr.nn % 2, dur: .55 }); } burstAt(u.gx, u.gy, .3, pick(['#8a3cff', '#c08aff', '#ffe03a']), 2, { spd: .7, up: .7, life: .6, size: .09, glow: true }); } else burstAt(u.gx, u.gy, .02, pick(['#d8c3a5', '#bfa98a', '#fff1d6']), 2, { spd: 1.2, up: .8, life: .5, size: .07 }); }
  }
  sim.trails = sim.trails.filter(tr => sim.t - tr.t0 < tr.dur);
}
function drawQuakes() {
  if (G.state !== 'fight' && G.state !== 'watch' && sim.quakes.length) sim.quakes = [];   // fuera del combate no se queda ningún terremoto pegado (bug: salía en la pantalla de colocar)
  for (const q of sim.quakes) {
    q.t = sim.t - q.t0;
    const k = q.t / q.dur, pop = Math.min(1, q.t / .08), a = Math.min(1, (1 - k) / .35);
    const qi = q.ice ? IMG.quakeIce : IMG.quake; if (!qi || a <= 0) continue;
    const [x, y] = gridToScreen(q.gx, q.gy), tw = tileW(q.gy), w = tw * 3.15 * (.85 + .15 * pop) * (q.big ? 1.08 : 1), h = w * .62;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y + Math.sin(q.t * 70) * (1 - k) * 2); ctx.drawImage(qi, -w / 2, -h / 2, w, h); ctx.restore();
  }
  sim.quakes = sim.quakes.filter(q => q.t < q.dur);
}
// casillas de Kogi: baldosa reluciente pintada en el suelo (misma cuadrícula que el tablero), con brillo que la recorre y destellos
function drawGold() {
  const t = sim.t;
  for (const p of sim.proj) {
    if (!p.gold || p.done || p.pinta || !(p.a > 0)) continue;
    const pal = p.mine ? { a: '#fff2a6', b: '#ffc928', c: '#c98200', ln: '#fff8d2', glow: 'rgba(255,200,40,.9)' } : { a: '#ffffff', b: '#cdd6e2', c: '#8b98ad', ln: '#ffffff', glow: 'rgba(200,220,255,.9)' };
    for (const q of p.tiles) {
      const sp = p.split.has(key(q.c, q.r)), I = .05;
      const c0 = q.c + I + (sp && !p.mine ? .5 : 0), c1 = q.c + 1 - I - (sp && p.mine ? .5 : 0), r0 = q.r + I, r1 = q.r + 1 - I;
      const A = gridToScreen(c0, r0), B = gridToScreen(c1, r1), tw = tileW(q.r + .5), dx = B[0] - A[0], dy = B[1] - A[1];
      ctx.save(); ctx.globalAlpha = p.a * .9; ctx.lineJoin = 'round';
      quad(c0, r0, c1, r1);
      const g = ctx.createLinearGradient(A[0], A[1], B[0], B[1]); g.addColorStop(0, pal.a); g.addColorStop(.5, pal.b); g.addColorStop(1, pal.c);
      ctx.shadowColor = pal.glow; ctx.shadowBlur = tw * (.22 + .08 * Math.sin(t * 5 + q.c + q.r)); ctx.fillStyle = g; ctx.fill(); ctx.shadowBlur = 0;
      // brillo que la recorre en diagonal
      const ph = ((t * .75 + (q.c * 1.7 + q.r * 1.1) * .37) % 2.2) - .6, sg = ctx.createLinearGradient(A[0] + dx * (ph - .22), A[1] + dy * (ph - .22), A[0] + dx * (ph + .22), A[1] + dy * (ph + .22));
      sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.75)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      quad(c0, r0, c1, r1); ctx.fillStyle = sg; ctx.fill();
      // borde claro y filo oscuro por dentro (relieve)
      quad(c0, r0, c1, r1); ctx.lineWidth = Math.max(2, tw * .05); ctx.strokeStyle = pal.ln; ctx.globalAlpha = p.a * .95; ctx.stroke();
      const e = .07; quad(c0 + e, r0 + e, c1 - e, r1 - e); ctx.lineWidth = Math.max(1, tw * .018); ctx.strokeStyle = 'rgba(120,70,0,.35)'; ctx.globalAlpha = p.a * .6; ctx.stroke();
      // destellos
      ctx.globalAlpha = p.a; ctx.fillStyle = '#fff';
      for (let i = 0; i < 2; i++) {
        const ph2 = t * 3.4 + q.c * 2.3 + q.r * 1.7 + i * 3.1, k = Math.max(0, Math.sin(ph2)), [sx, sy] = gridToScreen(c0 + (c1 - c0) * (.25 + .5 * ((q.c * 7 + q.r * 3 + i * 5) % 10) / 10), r0 + (r1 - r0) * (.25 + .5 * ((q.c * 3 + q.r * 5 + i * 7) % 10) / 10)), L = tw * .09 * k;
        if (k > .05) { ctx.beginPath(); ctx.moveTo(sx, sy - L); ctx.lineTo(sx + L * .25, sy - L * .25); ctx.lineTo(sx + L, sy); ctx.lineTo(sx + L * .25, sy + L * .25); ctx.lineTo(sx, sy + L); ctx.lineTo(sx - L * .25, sy + L * .25); ctx.lineTo(sx - L, sy); ctx.lineTo(sx - L * .25, sy - L * .25); ctx.closePath(); ctx.fill(); }
      }
      ctx.restore();
    }
  }
}
function drawGoo() {
  for (const z of sim.zones) {
    if (z.kind !== 'goo') continue;
    const H = heroOf(z.src) === 'peipo', C = H ? ['#ffb3e2', '#ff2f9a', '#a30a68', '#ffc4e8', '#b00f70', '#ff7cc6'] : ['#ffc77a', '#ff9235', '#d4561a', '#ffcf8a', '#d9601e', '#ffb055'];   // rosa en Peipo Superhéroe
    const grow = Math.min(1, z.t / .18), a = Math.min(1, (z.dur - z.t) / .35), sp = 1 - Math.pow(1 - grow, 3);
    let rnd = z.seed; const R = () => (rnd = (rnd * 9301 + 49297) % 233280) / 233280;
    const blobs = z.tiles.map(q => ({ q, pts: Array.from({ length: 10 }, () => .42 + R() * .2) }));
    const drops = Array.from({ length: 9 }, () => { const q = z.tiles[Math.floor(R() * z.tiles.length)], an = R() * 6.283; return { gx: q.c + .5 + Math.cos(an) * (.55 + R() * .25), gy: q.r + .5 + Math.sin(an) * (.55 + R() * .25), s: .05 + R() * .07 }; });
    const path = b => { ctx.beginPath(); for (let i = 0; i <= 10; i++) { const an = (i % 10) / 10 * 6.283, rr = b.pts[i % 10] * sp, [px, py] = gridToScreen(b.q.c + .5 + Math.cos(an) * rr, b.q.r + .5 + Math.sin(an) * rr); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); };
    ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = 'round';
    // sombra/borde oscuro
    ctx.fillStyle = H ? 'rgba(80,8,60,.55)' : 'rgba(120,40,8,.55)'; for (const b of blobs) { ctx.save(); ctx.translate(0, 3); path(b); ctx.fill(); ctx.restore(); }
    // cuerpo del caramelo
    const [cx, cy] = gridToScreen(z.tiles[0].c + .5, z.tiles[0].r + .5), tw = tileW(z.tiles[0].r + .5);
    const g = ctx.createRadialGradient(cx - tw * .3, cy - tw * .4, tw * .1, cx, cy, tw * 1.8); g.addColorStop(0, C[0]); g.addColorStop(.45, C[1]); g.addColorStop(1, C[2]);
    ctx.fillStyle = g; for (const b of blobs) { path(b); ctx.fill(); }
    // brillos
    ctx.strokeStyle = 'rgba(255,245,225,.75)'; ctx.lineWidth = Math.max(2, tw * .05); ctx.lineCap = 'round';
    for (const b of blobs) { const [hx, hy] = gridToScreen(b.q.c + .38, b.q.r + .4); ctx.beginPath(); ctx.ellipse(hx, hy, tw * .2 * sp, tw * .07 * sp, -.35, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,250,235,.8)'; for (const b of blobs) { const [hx, hy] = gridToScreen(b.q.c + .66, b.q.r + .62); ctx.beginPath(); ctx.ellipse(hx, hy, tw * .045 * sp, tw * .025 * sp, -.3, 0, 6.283); ctx.fill(); }
    // gotas sueltas alrededor
    for (const d of drops) {
      const [dx, dy] = gridToScreen(d.gx, d.gy), r = tileW(d.gy) * d.s * sp;
      ctx.fillStyle = H ? 'rgba(80,8,60,.5)' : 'rgba(120,40,8,.5)'; ctx.beginPath(); ctx.ellipse(dx, dy + 2, r, r * .7, 0, 0, 6.283); ctx.fill();
      const gd = ctx.createRadialGradient(dx - r * .35, dy - r * .35, r * .1, dx, dy, r); gd.addColorStop(0, C[3]); gd.addColorStop(1, C[4]);
      ctx.fillStyle = gd; ctx.beginPath(); ctx.ellipse(dx, dy, r, r * .7, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(dx - r * .35, dy - r * .25, r * .22, 0, 6.283); ctx.fill();
    }
    // burbuja que sube y estalla de vez en cuando
    if (RND() < .15) { const q = pick(z.tiles); burstAt(q.c + .5 + rand(-.3, .3), q.r + .5 + rand(-.3, .3), .02, C[5], 1, { spd: .1, up: .5, g: 1, life: .4, size: .05 }); }
    ctx.restore();
  }
}
// ESTADIOS (imágenes del usuario, tools/estadios.py): cada uno elige el suyo en su perfil; la historia usa siempre el de su trío. bg = color de fondo alrededor
const EST_BOX = [63, -170, 840, 1260];   // trozo que ocupa la imagen, en las medidas del tablero (962 × 1024)
const NOCHE = ['#201e5f', '#26236b'];
const ESTADIOS = { est_nieve: { trio: 'Soldados de las Nieves', bg: ['#9cc0fb', '#7f9fea'] }, est_casino: { trio: 'Los Reyes del Casino', bg: ['#5a2a2c', '#3a2130'] }, est_cuevas: { trio: 'Los de las Profundidades', bg: NOCHE, mov: ['#2a2168', '#231d59'] },
  est_minuto: { trio: 'Los del Último Minuto', bg: NOCHE, mov: ['#20402c', '#1f2f3a'] }, est_desierto: { trio: '', bg: NOCHE, mov: ['#5e2a34', '#502231'] }, est_infierno: { trio: 'Los Condenados', bg: NOCHE, mov: ['#8a2a20', '#5a1c1c'] }, est_cielo: { trio: 'Los celestiales', bg: NOCHE, mov: ['#8d93cf', '#5560a6'] },
  est_circo: { trio: 'El Gran Circo', bg: NOCHE, mov: ['#4a1030', '#5a1838'] }, est_cementerio: { trio: 'Los Sin Descanso', bg: NOCHE, mov: ['#16264a', '#1d3a3c'] }, est_loto: { trio: 'Clan del Loto', bg: NOCHE, mov: ['#2c1f58', '#7a3040'] }, est_espacio: { trio: 'Los Visitantes', bg: NOCHE, mov: ['#120a38', '#3a22a8'] },
  est_ecos: { trio: 'Los Ecos', bg: NOCHE, mov: ['#250c44', '#2b0f55'] }, est_juguetes: { trio: 'Juguetes rotos', bg: NOCHE, mov: ['#5a2f34', '#8a4a34'] },
  // de las colecciones del laboratorio (LLAVES[k].est)
  est_navidad: { bg: NOCHE, mov: ['#161a60', '#9f8fd0'] }, est_olimpo: { bg: NOCHE, mov: ['#4a99fe', '#f0dcc0'] }, est_cueva: { bg: NOCHE, mov: ['#3d8afd', '#8f9a30'] }, est_heroes: { bg: NOCHE, mov: ['#3a86f0', '#3a3a7c'] }, est_lava: { bg: NOCHE, mov: ['#7a5a90', '#d0541c'] }, est_musica: { bg: NOCHE, mov: ['#1c1a7a', '#2a1670'] }, est_dulce: { bg: NOCHE, mov: ['#4a9af0', '#8a4a3c'] }, est_historia: { bg: NOCHE, mov: ['#0c1c70', '#b7a9d8'] }, est_zombi: { bg: NOCHE, mov: ['#3a63c8', '#4a4a44'] } };
// NOMBRES (Personalizar → Estadio). Los 4 tableros de siempre son de todos; los de trío se ganan al terminar su historia y los de colección, en el laboratorio
const TABLEROS = { board: 'Bosque', board2: 'Templo de la jungla', board3: 'Ciudad', board4: 'Playa' };
const EST_N = { est_nieve: 'Fortaleza nevada', est_casino: 'Gran Casino', est_cuevas: 'Cuevas de amatista', est_minuto: 'Último Minuto', est_desierto: 'Salvaje Oeste', est_infierno: 'Inframundo', est_cielo: 'Reino celestial', est_circo: 'Gran Circo', est_cementerio: 'Cementerio', est_loto: 'Templo del Loto', est_espacio: 'Base espacial', est_ecos: 'Guarida de los Ecos', est_juguetes: 'Cuarto de juguetes', est_navidad: 'Aldea navideña', est_olimpo: 'Monte Olimpo', est_cueva: 'Valle de los huesos', est_heroes: 'Ciudad heroica', est_lava: 'Volcán', est_musica: 'Gran Concierto', est_dulce: 'Reino de las chuches', est_historia: 'Viaje en el tiempo', est_zombi: 'Ciudad zombi' };
const estN = k => TABLEROS[k] || EST_N[k] || '', estMini = k => `assets/estadios/mini/${k}.webp`, estEs = k => !!(Object.hasOwn(TABLEROS, k) || Object.hasOwn(ESTADIOS, k));
const estHist = k => { const n = (ESTADIOS[k] || {}).trio; return n ? TRIOS.findIndex(x => x[0] === n) : -1; };   // trío cuya historia lo da
const estOk = k => !!TABLEROS[k] || estEs(k) && ((isDevAcc() && !PROG.devNormal) || (PROG.ests || []).includes(k) || (estHist(k) >= 0 && ((PROG.story || {})[estHist(k)] || 0) >= 10));
const estMios = () => [...Object.keys(TABLEROS), ...Object.keys(ESTADIOS)].filter(estOk);
const miEst = () => { if (PROG.est && estOk(PROG.est)) return PROG.est; const L = estMios(), c = L.filter(k => IMG[k]); return (c.length ? c : L)[Math.floor(Math.random() * (c.length || L.length))]; };   // el que elegiste o, en automático, uno de los tuyos al azar (fuera del azar de la partida)
// MITAD Y MITAD (online): «mix:rival|tuyo». Arriba el estadio del rival y abajo el tuyo; cada uno se ve abajo
const mixEst = (riv, yo) => riv === yo ? yo : `mix:${riv}|${yo}`, estPartes = k => String(k || '').startsWith('mix:') ? k.slice(4).split('|') : [k, k], estVale = k => { const P = estPartes(k); return P.length === 2 && P.every(estEs); };
// EL CAMPO DEL BOT: uno al azar (fuera del azar de la partida). Se elige y se descarga con antelación para que ya esté al entrar; si aún no ha llegado, uno de los que ya están cargados
let botEst = null;
const azarDe = L => L[Math.floor(Math.random() * L.length)], preparaBot = () => { botEst = azarDe([...Object.keys(TABLEROS), ...Object.keys(ESTADIOS)].filter(k => k !== botEst && k !== PROG.est)); if (!IMG[botEst] && ESTADIOS[botEst]) cargaEstadio(botEst); cargaCorte(botEst); };
const estBot = () => { const yo = miEst(), L = Object.keys({ ...TABLEROS, ...ESTADIOS }).filter(k => k !== yo && IMG[k]), k = botEst && botEst !== yo && IMG[botEst] ? botEst : azarDe(L) || yo; setTimeout(preparaBot, 8000); return mixEst(k, yo); };
setTimeout(preparaBot, 7000);
const CORTES = 'est_cementerio est_cielo est_circo est_cuevas est_desierto est_dulce est_ecos est_espacio est_heroes est_loto est_musica est_olimpo est_zombi est_nieve board board2 board3 board4'.split(' ');   // tienen parche (tools/estadios_corte.py): tapa los objetos de los lados que la línea del centro cortaría
const cargaCorte = k => !CORTES.includes(k) || IMG['corte:' + k] ? Promise.resolve() : load(`assets/estadios/corte/${k}.webp`).then(i => { IMG['corte:' + k] = i; }).catch(() => { });
let MIXC = null;   // lienzo ya mezclado: se rehace al cambiar de tamaño o de estadio
function ponArena(k) {
  const P = [...new Set(estPartes(k))], ya = () => { IMG.arena = IMG[P[P.length - 1]] || IMG.board; MIXC = null; if (G.screen === 'battle') layout(); }; IMG.arenaKey = k; ya();
  if (P.length > 1) for (const e of P) cargaCorte(e).then(() => { if (IMG.arenaKey === k) MIXC = null; });
  for (const e of P) if (!IMG[e]) cargaEstadio(e).then(() => { if (IMG.arenaKey === k && IMG[e]) ya(); });   // aún no había cargado: se pone en cuanto llegue
}
const arenaMus = k => estPartes(k)[1];   // cada uno oye la música de su estadio
function pintaMitad(c, k) {   // un estadio entero (fondo incluido) en un lienzo del tamaño de la pantalla
  const E = ESTADIOS[k], movil = innerWidth / innerHeight <= .75, F = E ? (E.mov && movil ? E.mov : E.bg) : movil ? ['#0b2350', '#393766'] : NOCHE, g = c.createLinearGradient(0, 0, 0, Hs); g.addColorStop(0, F[0]); g.addColorStop(1, F[1]); c.fillStyle = g; c.fillRect(0, 0, W, Hs);
  let I = (movil && IMG[k + 'm']) || IMG[k]; if (!I) return; c.imageSmoothingQuality = 'high';
  const P = IMG['corte:' + k]; if (P) { const v = document.createElement('canvas'); v.width = I.width; v.height = I.height; const d = v.getContext('2d'), e = I.width / P.width; d.drawImage(I, 0, 0); d.globalCompositeOperation = 'source-atop'; d.drawImage(P, 0, I.height * (E ? 831 / 1575 : 495 / 1024) - P.height * e / 2, I.width, P.height * e); I = v; }
  if (k === 'board' && !movil) {   // el bosque no trae bordes: se difuminan como los de los demás
    const v = document.createElement('canvas'); v.width = BOARD.w; v.height = BOARD.h; const d = v.getContext('2d'); d.drawImage(I, 0, 0, BOARD.w, BOARD.h); d.globalCompositeOperation = 'destination-in';
    for (const [x, y] of [[BOARD.w, 0], [0, BOARD.h]]) { const f = d.createLinearGradient(0, 0, x, y); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(.09, '#000'); f.addColorStop(.91, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = f; d.fillRect(0, 0, BOARD.w, BOARD.h); }
    return void c.drawImage(v, OX, OY, BOARD.w * S, BOARD.h * S);
  }
  if (E) { const [x, y, w, h] = EST_BOX; c.drawImage(I, OX + x * S, OY + y * S, w * S, h * S); } else c.drawImage(I, OX, OY, BOARD.w * S, BOARD.h * S);
}
/* LA UNIÓN de los dos estadios (solo dibujo): un cordón de soldadura fino al rojo vivo, como si acabaran de fundir los dos campos, por fuera del tablero. Va pintado UNA vez en el fondo (mezclaArena): en cada fotograma solo cuestan unas chispas.
   Hubo una animación en la que los campos chocaban al entrar: quitada, los móviles no podían con ella (28-12). Antes era un canal de lava con rocas: el usuario lo quiso fino y de metal (27-12) */
function ladosFuego() { const p = gridToScreen(0, 4)[0], q = gridToScreen(COLS, 4)[0], izq = Math.min(p, q), der = Math.max(p, q), L = W > Hs ? (der - izq) * .4 : W; return [[Math.max(-10, izq - L), izq - 2 * S], [der + 2 * S, Math.min(W + 10, der + L)]]; }   // en pantallas anchas solo llega hasta donde hay dibujo
function pintaFundido(c) {
  const y = gridToScreen(0, 4)[1], u = S, az = i => { const v = Math.sin(i * 127.1 + 9.7) * 43758.5453; return v - Math.floor(v); };
  ladosFuego().forEach(([a, b], k) => {
    if (b - a < 4) return; const banda = (h, col) => { const g = c.createLinearGradient(0, y - h, 0, y + h); g.addColorStop(0, col(0)); g.addColorStop(.5, col(1)); g.addColorStop(1, col(0)); c.fillStyle = g; c.fillRect(a, y - h, b - a, h * 2); };
    c.save(); c.beginPath(); c.rect(a, y - 40 * u, b - a, 80 * u); c.clip();
    banda(9 * u, q => `rgba(30,8,6,${q * .75})`);   // el suelo tostado a los lados
    c.globalCompositeOperation = 'lighter'; banda(24 * u, q => `rgba(255,80,10,${q * .42})`); c.globalCompositeOperation = 'source-over';
    const ond = x => y + (Math.sin(x / (23 * u) + k) * .8 + Math.sin(x / (9 * u)) * .4) * u, paso = 3.4 * u, calor = x => .62 + .38 * Math.sin(x / (61 * u) + k * 2) * Math.sin(x / (37 * u) + 1);
    const linea = (w, col) => { c.lineWidth = w * u; c.strokeStyle = col; c.beginPath(); for (let x = a; x <= b + paso; x += paso) c[x === a ? 'moveTo' : 'lineTo'](x, ond(x)); c.stroke(); };
    linea(9, '#4a0f08'); linea(7, '#c8300a'); linea(5, '#ff6a12');
    for (let x = a, i = 0; x < b + paso; x += paso, i++) {   // las «escamas» del cordón, unas más calientes que otras
      const q = Math.max(.15, Math.min(1, calor(x) + (az(i + k * 99) - .5) * .3)), r = (2.7 + az(i) * .7) * u, yy = ond(x); c.beginPath(); c.ellipse(x, yy, r * .8, r, 0, 0, 6.283); c.fillStyle = `rgb(255,${Math.round(95 + 140 * q)},${Math.round(20 + 150 * q * q)})`; c.fill();
      c.lineWidth = .7 * u; c.strokeStyle = 'rgba(190,40,4,.6)'; c.beginPath(); c.arc(x - r * .2, yy, r, -1.15, 1.15); c.stroke();
    }
    linea(1.3, 'rgba(255,250,225,.85)'); c.restore();
  });
}
function drawChispas() {
  if (SET.low) return; const y = gridToScreen(0, 4)[1], t = performance.now() / 1000, u = S;
  ladosFuego().forEach(([a, b], k) => { if (b - a < 4) return; for (let i = 0; i < 5; i++) { const f = (t * (.3 + i * .05) + i * .37) % 1, x = a + (b - a) * ((i * .618 + k * .13) % 1) + Math.sin(t * 2.4 + i) * 5 * u; ctx.globalAlpha = 1 - f; ctx.fillStyle = i % 2 ? '#ffe9a0' : '#ff9a3a'; ctx.beginPath(); ctx.arc(x, y - 3 * u - f * 34 * u, (1.9 - f * 1.1) * u, 0, 6.283); ctx.fill(); } });
  ctx.globalAlpha = 1;
}
// ENTRADA de la partida: sale «¡A COLOCAR!» y ahí empieza a correr el tiempo
function letrero() { const e = $('#colocar'), t = e.firstElementChild; t.dataset.t = t.textContent; e.classList.remove('va'); void e.offsetWidth; e.classList.add('va'); }
function mezclaArena() {
  const [riv, yo] = estPartes(IMG.arenaKey), hoja = () => { const v = document.createElement('canvas'); v.width = canvas.width; v.height = canvas.height; const c = v.getContext('2d'); c.scale(dpr, dpr); return [v, c]; };
  const [A, a] = hoja(), [B, b] = hoja(), [M, m] = hoja(); pintaMitad(a, riv); pintaMitad(b, yo); m.drawImage(B, 0, 0, W, Hs);
  const y = gridToScreen(0, 4)[1], q = 3 * S, g = m.createLinearGradient(0, y - q, 0, y + q); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); m.globalCompositeOperation = 'destination-in'; m.fillStyle = g; m.fillRect(0, 0, W, Hs);
  a.drawImage(M, 0, 0, W, Hs);   // el corte va justo por la línea del centro; por fuera del tablero lo tapa la unión fundida (pintaFundido)
  const [O, o] = hoja(); pintaMitad(o, riv); const trozo = (r0, r1, im) => { a.save(); a.beginPath(); [[0, r0], [COLS, r0], [COLS, r1], [0, r1]].forEach(([x, z], i) => a[i ? 'lineTo' : 'moveTo'](...gridToScreen(x, z))); a.closePath(); a.clip(); a.drawImage(im, 0, 0, W, Hs); a.restore(); };
  if (!MIRROR) { trozo(4, ROWS, O); trozo(0, 4, B); } else { trozo(0, 4, O); trozo(4, ROWS, B); }
  pintaFundido(a); return A;
}
const estadioDe = n => n && Object.keys(ESTADIOS).find(k => ESTADIOS[k].trio === n);
const cargaEstadio = k => IMG[k] ? Promise.resolve() : load(`assets/estadios/${k.slice(4)}${ESTADIOS[k].bg === NOCHE && innerWidth / innerHeight <= .75 ? '_m' : ''}.webp`)   /* _m = móvil: sin borde transparente (tools/estadios_movil.py) */.then(i => { IMG[k] = i; }).catch(() => { });
function drawMarcador() {   // estadio del último minuto: HOME eres tú y VISITOR el rival; suma 1 por ronda ganada
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const [x, t, n] of [[414.5, 'HOME', G.score.p], [548.5, 'VISITOR', G.score.e]]) {
    ctx.fillStyle = '#f4f1ff'; ctx.font = `${17 * S}px 'Lilita One', sans-serif`; ctx.fillText(t, OX + x * S, OY + 113 * S);
    ctx.fillStyle = '#ffd23a'; ctx.font = `${36 * S}px 'Lilita One', sans-serif`; ctx.fillText(n, OX + x * S, OY + 141 * S);
  }
  ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
}
function drawBoard() {
  if (String(IMG.arenaKey).startsWith('mix:')) { if (!MIXC) MIXC = mezclaArena(); ctx.drawImage(MIXC, 0, 0, W, Hs); drawChispas(); if (estPartes(IMG.arenaKey)[0] === 'est_minuto') drawMarcador(); return drawBoard2(); }
  const EST = ESTADIOS[IMG.arenaKey], FB = EST && (EST.mov && innerWidth / innerHeight <= .75 ? EST.mov : EST.bg);
  if (BG) ctx.drawImage(BG, 0, 0, W, Hs);
  else { const g = ctx.createLinearGradient(0, 0, 0, Hs); g.addColorStop(0, EST ? FB[0] : '#0b2350'); g.addColorStop(1, EST ? FB[1] : '#393766'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hs); }
  ctx.imageSmoothingQuality = 'high';
  const AR = (W / Hs <= 0.75 && IMG[IMG.arenaKey + 'm']) || IMG.arena || IMG.board;   // móvil: versión con bordes rellenos
  if (EST) { const [x, y, w, h] = EST_BOX; ctx.drawImage(AR, OX + x * S, OY + y * S, w * S, h * S); if (IMG.arenaKey === 'est_minuto') drawMarcador(); }
  else ctx.drawImage(AR, OX, OY, BOARD.w * S, BOARD.h * S);
  drawBoard2();
}
function drawBoard2() {   // lo que va encima del tablero
  if (G.state === 'plan') {
    ctx.fillStyle = 'rgba(255,70,70,.16)'; quad(0, 4, COLS, ROWS); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.moveTo(...gridToScreen(0, 4)); ctx.lineTo(...gridToScreen(COLS, 4)); ctx.stroke(); ctx.setLineDash([]);
  }
  if (G.peek && G.state === 'plan' && G.lastE) drawPeek();
  if (hl) for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
    const ok = hl.fn(c, r), hv = hl.t && hl.t.c === c && hl.t.r === r;
    if (!ok && !hv) continue;
    ctx.fillStyle = hv ? (ok ? 'rgba(255,255,180,.5)' : SET.cb ? 'rgba(130,90,255,.55)' : 'rgba(255,60,60,.45)') : 'rgba(255,255,255,.14)';
    quad(c + .04, r + .04, c + .96, r + .96); ctx.fill();
  }
  if (hl && hl.t && hl.rt && hl.fn(hl.t.c, hl.t.r)) {   // alcance de su básico desde la casilla donde lo vas a soltar
    const D = CHARS[hl.rt], me = { def: D, range: hl.rt === 'umbra' && hl.um ? (G.rule === 'cuerpo' ? 1 : 4 + (G.rule === 'tirador' ? 2 : 0)) : rangeOf(hl.rt, hl.rl), team: 'p', slid: false, level: hl.rl }, O = hl.ro || hl.t;
    ctx.fillStyle = 'rgba(255,255,255,.42)'; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 2;
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
      if (c === O.c && r === O.r) continue;
      const ok = hl.rt === 'istian' ? r >= 4 : inRange(me, { c, r }, O.c, O.r);   // Intian: alcance infinito (todo el campo rival)
      if (ok) { quad(c + .08, r + .08, c + .92, r + .92); ctx.fill(); ctx.stroke(); }
    }
  }
  drawGold(); drawGoo(); drawQuakes(); drawMarks();
  // marca de equipo en el suelo, discreta (el color fuerte va en la barra de vida)
  for (const u of units) {
    if (u.dying > 0 || u.summon || u.hidPlan) continue;   // el rival oculto mientras colocas: sin círculo
    const [x, y] = gridToScreen(u.gx, u.gy), tw = tileW(u.gy);
    ctx.save(); ctx.fillStyle = u.team === 'p' ? 'rgba(74,160,255,.22)' : 'rgba(255,77,94,.22)';
    ctx.beginPath(); ctx.ellipse(x, y, tw * .3, tw * .2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
}
// ENCAJE: los que son más anchos o largos que su casilla se ven algo más pequeños (solo en el campo), y todos pisan un poco por delante del centro y, en las
// columnas de los lados, un poco hacia dentro: así nadie parece estar fuera del estadio. Frente = cuánto sobresale por delante a nivel 1 (tools/prueba_casillas.js). Solo visual.
const ENCAJE = { gloop: .82, baltor: .86, eiv: .8, rix: .76, mauna: .9, joki: .9, caros: .92, batisko: .86, feiron: .88, ogul: .92, orion: .92, yuki: .94, carl: .94, umbra: .94, cerbi: .94 };
const FRENTE = { rix: .69, eiv: .57, jess: .44, cerbi: .37, tanko: .36, bolab: .35, baltor: .35, denton: .33, feiron: .32, jaspe: .3 };
const encaje = u => u.boss ? 1 : ENCAJE[u.type] || 1, adelanto = u => u.boss ? 0 : clamp(.48 - (FRENTE[u.type] || .28) * 1.17 * encaje(u), 0, .17);
function updateUnitVisual(u, dt) {
  if (u.rig.tumble && u.rig.feet) { const f = u.rig.feet; f.parent.getWorldQuaternion(_tmpQ); f.quaternion.copy(_tmpQ.invert()).multiply(B3.camera.quaternion); }
  if (u.ghost || u.gray) greyRig(u);   // sombra de Blob: gris (se repite: el modelo puede cargar después)
  if (u.type === 'artur' && u.alive && G.screen === 'battle' && G.state === 'fight' && RND() < dt * 16)   // ARTUR flota sobre una nube de humo azulado que se mueve sin parar
    burstAt(u.gx + rand(-.22, .22), u.gy + rand(-.12, .12), rand(.02, .12), pick(heroOf(u) ? ['#2fe05a', '#8dff7a', '#c8ffa8', '#18a848'] : ['#b9cfe8', '#8fb0d8', '#dce8f6', '#6f9ad0']), 1, { spd: .22, up: .18, g: -.25, life: rand(.7, 1.1), size: rand(.09, .15) });
  const fighting = G.state === 'fight' || G.state === 'result';
  let lift = 0;
  if (u.dragging && u.dragG) { u.gx += (u.dragG[0] - u.gx) * .5; u.gy += (u.dragG[1] - u.gy) * .5; lift = .4; }
  else if (u.move) {
    const t = Math.min(1, u.move.t), e = u.move.dur ? 1 - Math.pow(1 - t, 2) : t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    u.gx = u.move.fc + .5 + (u.move.c - u.move.fc) * e; u.gy = u.move.fr + .5 + (u.move.r - u.move.fr) * e;
  } else if (u.dying <= 0) { const k = Math.min(1, dt * 14); u.gx += (u.c + .5 - u.gx) * k; u.gy += (u.r + .5 - u.gy) * k; }
  if (u.warp) {   // ALY: se hunde en el portal de salida y sale por el de llegada
    const w = u.warp; w.t += dt;
    if (w.t < w.at) { u.gx = w.ox; u.gy = w.oy; const k = clamp((w.t - .12) / (w.at - .12), 0, 1); lift -= k * k * 1.5; }
    else { const k = clamp((w.t - w.at) / .3, 0, 1); lift -= (1 - k) * (1 - k) * 1.5; lift += Math.sin(k * Math.PI) * .25; if (k >= 1) u.warp = null; }
  }
  if (u.air > 0) { u.air -= dt; const k = 1 - Math.max(0, u.air) / .7; lift += Math.sin(k * Math.PI) * 1.3; }
  if (u.diveV > .001) lift -= u.diveV * .62;   // Batisko sumergido en su lago
  u.lx = u.ly = 0;
  const look = u.aim && u.aim.alive && !u.move ? u.aim : u.faceT;   // Glacius mira a quien dispara (el más lejano), no al más cercano
  if (u.lunge > 0) {
    u.lunge -= dt;
    if (look) { const k = Math.sin(clamp(1 - u.lunge / .42, 0, 1) * Math.PI) * (u.lungeAmp || .22), dx = look.gx - u.gx, dy = look.gy - u.gy, l = Math.hypot(dx, dy) || 1; u.lx = dx / l * k; u.ly = dy / l * k; }
  }
  if (u.dash) { u.dash.t += dt / u.dash.dur; u.ly += Math.sin(Math.min(1, u.dash.t) * Math.PI) * u.dash.dy; if (u.dash.t >= 1) u.dash = null; }
  if (u.cheer > 0) u.cheer -= dt;
  // orientación (0 = mirando a la cámara)
  let want = fighting ? u.face : 0;
  if (fighting && look) { const dx = look.gx - u.gx, dz = -(look.gy - u.gy); if (Math.hypot(dx, dz) > .05) want = Math.atan2(dx, dz) * 180 / Math.PI; }
  if (fighting && u.move) { const dx = u.move.c - u.move.fc, dz = -(u.move.r - u.move.fr); if (dx || dz) want = Math.atan2(dx, dz) * 180 / Math.PI; }   // al moverse mira hacia la casilla a la que va
  if (G.state === 'result' && u.cheer > 0) want = 0;
  u.face += angDiff(want, u.face) * Math.min(1, dt * 9);
  if (u.flash > 0) u.flash -= dt;
  let sc = LVL_SCALE[u.level] * (u.boss ? BOSS_SCALE : encaje(u));
  if (u.gs != null) { const g = u.lvB && fighting ? (u.cwT > 0 ? 1.35 : 1.1) : 1; u.gs += (g - u.gs) * Math.min(1, dt * 6); sc *= u.gs; }   // Crowan (y aliados) crecen con los niveles extra
  if (u.pop > 0) { u.pop += dt * 3; const p = Math.min(1, u.pop); sc *= 1 + Math.sin(p * Math.PI) * .3 - (p < .25 ? (1 - p * 4) * .5 : 0); if (u.pop >= 1) u.pop = 0; }
  let spin = 0;
  if (u.dying > 0) { u.dying += dt * 2.6; sc *= Math.max(0.001, 1 - u.dying); spin = u.dying * 6; if (u.dying >= 1) u.rig.root.visible = false; }
  const root = u.rig.root;
  { const ad = adelanto(u) * (MIRROR ? -1 : 1), lado = u.boss ? 0 : (2.5 - u.gx) * .025; root.position.set(u.gx + u.lx + lado - 2.5, lift, 4 - (u.gy + u.ly) + ad); }
  root.rotation.y = u.face * Math.PI / 180 + spin; root.scale.setScalar(sc);
  u.rig.flash(u.flash > 0 ? 1 : 0);
  u.rig.update(dt, { moving: !!u.move && !u.dragging, cheer: u.cheer > 0 && u.alive });
  const [sx, sy] = gridToScreen(u.gx, u.gy), tw = tileW(u.gy);
  u.sx = sx; u.sy = sy; u.dw = tw * .9; u.top = sy - (u.rig.height * LVL_SCALE[u.level] * (u.boss ? BOSS_SCALE : encaje(u)) * .74 + lift - adelanto(u) * .7) * tw;
}
function drawDomes(time, dt) {
  for (const d of sim.domes) {
    d.t += dt; if (!d.u.alive) d.t = Math.max(d.t, d.dur - .3);
    const u = d.u, tw = tileW(u.gy), k = Math.min(1, d.t / .35), out = Math.min(1, (d.dur - d.t) / .3), e = 1 - (1 - k) ** 3;
    const rx = tw * 2.35 * e, ry = tw * 2.0 * e, cy = u.sy + tw * .25; if (out <= 0 || rx < 2) continue;
    fx.save(); fx.globalCompositeOperation = 'lighter'; fx.globalAlpha = out * (.8 + Math.sin(time * 5) * .08);
    fx.beginPath(); fx.ellipse(u.sx, cy, rx, ry, 0, Math.PI, 0); fx.ellipse(u.sx, cy, rx, rx * .3, 0, 0, Math.PI); fx.closePath();
    const g = fx.createRadialGradient(u.sx, cy, rx * .2, u.sx, cy, rx); g.addColorStop(0, 'rgba(255,200,80,.03)'); g.addColorStop(.75, 'rgba(255,195,70,.16)'); g.addColorStop(1, 'rgba(255,225,130,.5)');
    fx.fillStyle = g; fx.fill(); fx.save(); fx.clip();
    fx.strokeStyle = 'rgba(255,225,140,.28)'; fx.lineWidth = 1.2; const hs = tw * .42; fx.beginPath();
    for (let j = -6; j <= 3; j++) for (let i = -7; i <= 7; i++) { const hx = u.sx + (i + (j & 1) * .5) * hs * 1.73, hy = cy + j * hs * 1.5; for (let a = 0; a < 6; a++) { const an = Math.PI / 3 * a + Math.PI / 6, px = hx + Math.cos(an) * hs, py = hy + Math.sin(an) * hs; a ? fx.lineTo(px, py) : fx.moveTo(px, py); } fx.closePath(); }
    fx.stroke(); fx.restore();
    fx.strokeStyle = 'rgba(255,235,160,.9)'; fx.lineWidth = 2.5; fx.beginPath(); fx.ellipse(u.sx, cy, rx, ry, 0, Math.PI, 0); fx.stroke();
    fx.strokeStyle = 'rgba(255,215,110,.75)'; fx.lineWidth = 3; fx.beginPath(); fx.ellipse(u.sx, cy, rx, rx * .3, 0, 0, Math.PI * 2); fx.stroke();
    fx.restore();
  }
  sim.domes = sim.domes.filter(d => d.t < d.dur);
}
function drawBossAura(time) {   // aura roja y morada que late alrededor del jefe
  for (const u of units) {
    if (!u.boss || !u.alive || u.dying) continue;
    const h = Math.max(20, u.sy - u.top), r = h * (.75 + Math.sin(time * 3) * .05), cy = u.sy - h * .45;
    fx.save(); fx.globalCompositeOperation = 'lighter';
    const g = fx.createRadialGradient(u.sx, cy, r * .15, u.sx, cy, r); g.addColorStop(0, 'rgba(255,60,90,.0)'); g.addColorStop(.55, 'rgba(255,50,110,.22)'); g.addColorStop(.85, 'rgba(170,60,255,.3)'); g.addColorStop(1, 'rgba(170,60,255,0)');
    fx.fillStyle = g; fx.beginPath(); fx.ellipse(u.sx, cy, r * .8, r, 0, 0, Math.PI * 2); fx.fill();
    fx.strokeStyle = `rgba(255,90,140,${.45 + Math.sin(time * 6) * .2})`; fx.lineWidth = 3; fx.beginPath(); fx.ellipse(u.sx, u.sy, h * .55, h * .17, 0, 0, Math.PI * 2); fx.stroke();
    fx.restore();
    if (RND() < .25) burstAt(u.gx + rand(-.4, .4), u.gy + rand(-.3, .3), .1, pick(['#ff4d7a', '#b44dff', '#ffd84a']), 1, { spd: .4, up: 1.6, glow: true, life: .8, size: .06 });
  }
}
function drawMec(time) {   // escudo del jefe y rayos hacia las piezas que lo mantienen
  const M = mecOf(); if (!M) return; const b = units.find(u => u.boss); if (!b || !b.alive) return; const P = mecPz(); if (!P.length) return;
  const h = b.sy - b.top, cy = b.sy - h * .45, C = P[0].def.color, rgb = hexRgb(C); fx.save(); fx.globalCompositeOperation = 'lighter'; fx.lineCap = 'round';
  for (const u of P) { const y0 = u.sy - (u.sy - u.top) * .55, on = !sim.mec || !sim.mec.lit || sim.mec.lit === u; for (const [w, a] of [[9, .16], [3, .5]]) { fx.strokeStyle = `rgba(${rgb},${a * (on ? 1 : .35) * (.75 + Math.sin(time * 7 + u.id) * .25)})`; fx.lineWidth = w; fx.beginPath(); fx.moveTo(u.sx, y0); fx.quadraticCurveTo((u.sx + b.sx) / 2 + Math.sin(time * 5 + u.id) * 8, Math.min(y0, cy) - 24, b.sx, cy); fx.stroke(); }
    if (sim.mec && sim.mec.lit === u) { const r = (u.sy - u.top) * .8, g = fx.createRadialGradient(u.sx, y0, r * .1, u.sx, y0, r); g.addColorStop(0, 'rgba(255,226,110,.75)'); g.addColorStop(1, 'rgba(255,200,60,0)'); fx.fillStyle = g; fx.beginPath(); fx.arc(u.sx, y0, r, 0, 6.283); fx.fill(); } }
  const r = h * .62, g = fx.createRadialGradient(b.sx, cy, r * .4, b.sx, cy, r); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(.85, `rgba(${rgb},.42)`); g.addColorStop(1, `rgba(${rgb},0)`); fx.fillStyle = g; fx.beginPath(); fx.arc(b.sx, cy, r, 0, 6.283); fx.fill(); fx.restore();
}
function drawShields(time) {
  for (const u of units) {
    if (!(u.shield > 0 && u.alive)) continue;
    const r = (u.sy - u.top) * .62, cy = u.sy - r * .75;
    fx.save(); fx.globalCompositeOperation = 'lighter'; fx.globalAlpha = .3 + Math.sin(time * 6) * .07;
    const g = fx.createRadialGradient(u.sx, cy, r * .3, u.sx, cy, r);
    const sc = u.domeT > 0 ? '255,205,90' : u.type === 'rogue' ? (skinId(u) === 'lava' ? '255,70,40' : '70,230,210') : '255,150,50';
    g.addColorStop(0, `rgba(${sc},0)`); g.addColorStop(.8, `rgba(${sc},.65)`); g.addColorStop(1, `rgba(${sc},0)`);
    fx.fillStyle = g; fx.beginPath(); fx.arc(u.sx, cy, r, 0, Math.PI * 2); fx.fill(); fx.restore();
  }
}
// historia con un solo personaje: una estrella y al lado el número (★×4, ★×5…)
const soloStars = u => G.story && G.story.solo && u && u.team === 'p' && !u.summon ? u.level + (u.xs || 0) : 0;
function updateLabels() {
  for (const u of units) {
    const L = u.lbl, vis = G.screen === 'battle' && u.dying <= 0 && !u.dragging && !u.hidPlan;
    if (!vis) { if (L.vis !== false) { L.el.style.display = 'none'; L.vis = false; } continue; }
    if (L.vis !== true) { L.el.style.display = ''; L.vis = true; }
    L.el.style.transform = `translate(${u.sx}px,${u.top - 2}px) translate(-50%,-100%)`;
    const ss = soloStars(u), stars = ss ? '★×' + ss : '★'.repeat(u.level); if (L.stars !== stars) { L.st.textContent = stars; L.stars = stars; L.st.classList.toggle('solo', !!ss); }
    L.hp.style.width = Math.max(0, u.hp / u.maxHp * 100) + '%';
    L.sh.style.width = Math.min(100, u.shield / u.maxHp * 100) + '%';
    L.en.style.width = u.energy + '%';
    L.el.classList.toggle('full', u.energy >= 100);
    let zn = 0; for (const d of units) if (d.type === 'duno' && d.alive && d.team !== u.team && d.zipN) zn = Math.max(zn, d.zipN[u.id] || 0);   // golpes de Zip que lleva (de 5)
    if (L.zn !== zn) { L.zn = zn; L.zp.style.display = zn ? 'block' : ''; L.zpi.style.width = zn / 5 * 100 + '%'; }
  }
}
// modo jefe: arriba, la foto del jefe y su vida en % (100 %, 70 %…)
function bossBarTick() {
  const el = $('#bossBar'); if (!G.boss || G.screen !== 'battle') return;   // se ve solo con #battleHud.bossm (CSS)
  const b = units.find(u => u.boss), k = b ? Math.max(0, b.hp) / b.maxHp : 1, pc = k <= 0 ? 0 : Math.max(1, Math.round(k * 100));
  if (el.dataset.t !== bossT()) { el.dataset.t = bossT(); $('#bossAva').innerHTML = avatarHtml(bossT(), ''); $('#bossNm').textContent = CHARS[bossT()].name; }
  if (el.dataset.pc !== String(pc)) { el.dataset.pc = pc; $('#bossFill').style.width = pc + '%'; $('#bossPc').textContent = pc + '%'; }
}
let last = performance.now(), time = 0;
const STEP = 1 / 60;
let simRng = null;
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function withSimRng(fn) { if (!simRng) return fn(); const R = SIM; SIM = simRng; try { return fn(); } finally { SIM = R; } }
function loop(now) {
  requestAnimationFrame(loop);   // lo primero: si un fotograma falla, la partida sigue (antes un solo error la congelaba para siempre)
  const real = Math.max(1e-4, Math.min(.5, (now - last) / 1000)), rdt = Math.min(.05, real), net = NET.on ? real : rdt; last = now; time += rdt;   // online: el combate y el reloj van a tiempo real aunque el móvil dibuje a tirones
  if (G.screen === 'battle') {
    const late = NET.on && !NET.host && NET.hostRes && NET.hostRes.round === G.round && sim.t < NET.hostRes.t;   // invitado con el móvil más lento: se pone al día
    const dt = rdt * (G.state === 'fight' ? G.speed * (late ? 4 : 1) : 1);
    if (G.state === 'fight') {
      G.acc = Math.min((G.acc || 0) + dt / rdt * net, late ? 2 : .5);
      while (G.acc >= STEP && G.state === 'fight') { G.acc -= STEP; withSimRng(() => combatStep(STEP)); for (const u of units) updateUnitVisual(u, STEP); }
    } else { G.acc = 0; for (const u of units) updateUnitVisual(u, dt); }
    updateParts(dt); planTick(net);
    if (shake > .2) { $('#scene').style.transform = `translate(${rand(-1, 1) * shake}px,${rand(-1, 1) * shake}px)`; shake *= Math.pow(.02, rdt); }
    else if (shake) { shake = 0; $('#scene').style.transform = ''; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); drawBoard();
    B3.renderer.render(B3.scene, B3.camera);
    fx.setTransform(dpr, 0, 0, dpr, 0, 0); fx.clearRect(0, 0, W, Hs);
    drawZones(time); drawDomes(time, dt); drawSummons(time); drawBeams(dt); drawBossAura(time); if (G.boss) drawMec(time); drawShields(time); drawStatus(time); drawVfx(dt, time); drawFrozen(); drawProjectiles(); drawOrbs(); drawDollix(time); drawParts();
    updateLabels(); bossBarTick(); repBarTick();
  } else if (STG.on) { viewerTick(); stageRender(rdt); }
  else if (G.screen === 'detail' || (G.screen === 'user' && VW)) { viewerTick(); stageRender(rdt); }
  else if (G.screen === 'home') homeTick(rdt);
}
addEventListener('resize', () => { if (G.screen === 'battle') layout(); });

/* Aviso si el móvil no deja usar los gráficos 3D (WebGL): mensaje claro y botón Reintentar en vez de quedarse colgado */
function gfxFail() {
  if ($('#gfxFail')) return;
  const d = document.createElement('div'); d.id = 'gfxFail';
  d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(12,14,40,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;text-align:center;color:#fff;font-size:19px;line-height:1.35';
  d.innerHTML = '<div style="font-size:26px" class="o">Los gráficos 3D no se han podido activar</div>'
    + '<div>Tu navegador se ha quedado sin memoria para los gráficos.<br>Cierra otras apps o pestañas y pulsa <b>Reintentar</b>.<br>Si sigue igual, cierra el navegador del todo y vuelve a abrirlo.</div>'
    + '<button id="gfxRetry" class="o" style="font-size:22px;padding:14px 34px;border-radius:16px;border:3px solid #0b0a3a;background:linear-gradient(#4fd1ff,#2a7de1);color:#fff;cursor:pointer">Reintentar</button>';
  document.body.appendChild(d); $('#gfxRetry').onclick = () => location.reload();
}
const isGfxErr = e => /webgl/i.test(String(e && (e.message || e.reason || e)));
addEventListener('error', e => { if (isGfxErr(e.error || e.message)) gfxFail(); });
addEventListener('unhandledrejection', e => { if (isGfxErr(e.reason)) gfxFail(); });
// el móvil a veces quita el contexto 3D un momento (al bloquear la pantalla, cambiar de app o ir justo de memoria) y lo devuelve solo:
// solo se avisa si sigue perdido 10 s con el juego delante y ese canvas a la vista; si está oculto o en segundo plano, se espera
for (const id of ['#gl', '#hGL']) { const c = $(id); if (!c) continue; let tm = 0, lost = false;
  const check = () => { clearTimeout(tm); if (!lost) return; if (document.hidden || !c.offsetParent) { tm = setTimeout(check, 2000); return; } tm = setTimeout(() => { if (lost && !document.hidden && c.offsetParent) gfxFail(); else check(); }, 10000); };
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; check(); });
  c.addEventListener('webglcontextrestored', () => { lost = false; clearTimeout(tm); }); }

load('assets/jaspe_terremoto.webp').then(i => { IMG.quake = i; }).catch(() => {});
  load('assets/jaspe_terremoto_hielo.webp').then(i => { IMG.quakeIce = i; }).catch(() => {});
// escenarios: en PC solo la imagen (fuera, transparente); en el móvil la versión con los bordes rellenos (como antes)
for (const k of [2, 3, 4]) { load(`assets/tablero${k}.webp`).then(i => { IMG['board' + k] = i; }).catch(() => {}); load(`assets/tablero${k}m.webp`).then(i => { IMG['board' + k + 'm'] = i; }).catch(() => {}); }
(async () => { for (const k of [PROG.est, ...estMios()]) if (ESTADIOS[k] && estOk(k)) await cargaEstadio(k); })();   // solo los tuyos, de uno en uno; los demás se piden cuando salen
load(BOARD.src).then(i => {
  IMG.board = i; initBattle3D(); initStage();
  const listo = () => { requestAnimationFrame(loop); const L = window.__load || {}; L.finish = () => { const el = $('#loading'); el.classList.add('fade'); setTimeout(() => el.classList.add('hide'), 500); nameGate(); }; L.done = true;
  if (!window.__load) L.finish();
  };
  if (leeVuelta()) volverAPartida().catch(() => false).then(si => { if (!si) show('home'); listo(); }); else { show('home'); listo(); }
}).catch(e => { $('#loading .ltxt').textContent = 'Error al cargar: ' + e; console.error(e); if (isGfxErr(e)) gfxFail(); });

// gancho para pruebas automáticas
window.__mus = async (k, seg) => { const v = ac, T = THEMES[k], o = ac = new OfflineAudioContext(1, 44100 * seg, 44100), s16 = 60 / T.bpm / 4; try { for (let i = 0; i * s16 < seg; i++) musEstadio(T, i, i * s16, s16, o.destination); } finally { ac = v; } return (await o.startRendering()).getChannelData(0); };   // pruebas: pasa un tema a sonido
window.__arena = () => IMG.arenaKey; window.__sapi = { suelta3D, premioEst: n => { const k = estadioDe(n); return k ? showReward({ kind: 'est', k }, 'dorada') : null; }, buy, tone, openStoryList, startFight, PROG, CHARS, TRIOS, src, show, sfx, saveProg, storyFight, owns, cardLv, trioHas, isDevAcc: () => isDevAcc(), G, avatarHtml, trioC, $, lobbyWarn, createCharacter, createBat, THREE, api, shieldSvg, cleanSh, sfx, initAudio, deckFull, stopMatch, closeInfo, renderWallet, precargarSobre, missionEvent, unitsNow: () => units, clubName: () => PROG.clubName, iTip, avatar: () => myProfile(), vq };
window.__game = { openDecks, openCustomize, premioEst: k => showReward({ kind: 'est', k }, 'dorada'), ponArena, mixEst, openCal, calPremio, calGet, tempFase, estMios, estOk, miEst, IMG, ESTADIOS, helloMsg, netMsg, puzTry, jefeTry, oleadasTry, labOdds, labRoll, keyInfo, showReward, openCustomize, buildEmoBar, avatarOk, watchSeek, watchFF, TYPES, aiPlan, aiArrange, openTrioMastery, openDraft, draftOdds, getUnits: () => units, VW: () => VW, backOk, applyLobby, syncHomeDeck, renderProfile, openInfo, openDetail, renderHud, avatarHtml, FIT, G, stats, autoTile, rollPack, saveReplay, watchStart, NET, MM, onlineSearch, TYPES, CHARS, simRun: () => { let n = 0; while (G.state === "fight" && n++ < 200000) { withSimRng(() => combatStep(STEP)); for (const u of units) updateUnitVisual(u, STEP); } return n; }, PROG: () => PROG, showDevStats, missions, openMissions, bossType, B3, ST, IMG, renderShop, createProp, showReward, templeFist, layout, units: () => units, createUnit, removeUnit, beginCombat, upgrade, sim: () => sim, buy, reroll, startFight, setSpeed: s => { G.speed = s; }, openDetail, openInfo, setAnim, step: () => { withSimRng(() => combatStep(STEP)); for (const u of units) updateUnitVisual(u, STEP); }, cellOf, sandboxPlay, inRange };

/* =========================================================
   TUTORIAL (cuentas nuevas), rehecho el 25-12-2026. Tras los focos (6 personajes al azar) enseña el juego paso a paso.
   SIEMPRE todo oscuro menos lo que hay que tocar o mirar; lo demás no responde. Hasta acabarlo no se puede jugar libre.
   PROG.tut: 'B' batalla guiada (siempre ganas → sobre con personaje nuevo) · 'M' meter el nuevo en el mazo · 'C' batalla tú solo (si ganas → otro sobre con personaje nuevo) · 'D' paseo por el menú y fin. Total: 8 personajes
   Un paso: sel/rect (lo iluminado) · click (se avanza al tocarlo) · wait (se avanza al cumplirse) · si (si no se cumple, se salta) · mira (solo se mira: nada se puede tocar) · free (sin nada encima) · unit (personaje que se puede arrastrar) · dragTo
   ========================================================= */
const TUT = { on: false, steps: [], i: -1, s: null, t0: 0, el: null, poll: null, done: null, retry: 0 };
const tutSel = s => typeof s.sel === 'function' ? s.sel() : s.sel;
const tutQ = sel => { if (!sel) return null; for (const e of document.querySelectorAll(sel)) { const r = e.getBoundingClientRect(); if (r.width > 2 && r.height > 2) return e; } return null; };
function tutBuild() {
  if (TUT.el) return;
  const el = document.createElement('div'); el.id = 'tut'; el.style.display = 'none';
  el.innerHTML = `<div class="tut-hole"></div><div class="tut-hand"><img src="assets/tut_mano.webp" alt=""></div><div class="tut-box"><p class="tut-txt"></p><small class="tut-tap">Toca para continuar</small></div>`;
  document.body.appendChild(el); TUT.el = el;
}
function tutRun(steps, done) { tutBuild(); TUT.on = true; TUT.steps = steps; TUT.i = -1; TUT.done = done; tutNext(); }
function tutNext() {
  clearInterval(TUT.poll); const prev = TUT.s; TUT.s = null; if (prev && prev.after) prev.after();
  do TUT.i++; while (TUT.steps[TUT.i] && TUT.steps[TUT.i].si && !TUT.steps[TUT.i].si());
  const s = TUT.steps[TUT.i];
  if (!s) { TUT.on = false; TUT.el.className = ''; TUT.el.style.display = 'none'; const d = TUT.done; TUT.done = null; if (d) d(); return; }
  if (s.do) s.do();
  TUT.el.classList.add('gap');   // entre un paso y otro sigue oscuro: solo se esconden el texto y la mano
  setTimeout(() => { TUT.s = s; TUT.t0 = Date.now(); tutShow(s); }, s.delay ?? 300);
}
function tutShow(s) {
  const el = TUT.el; el.className = s.text ? '' : 'notext'; el.style.display = s.free ? 'none' : '';
  el.querySelector('.tut-txt').innerHTML = tutTx(s.text);
  el.querySelector('.tut-tap').style.display = s.click || s.wait ? 'none' : '';
  const hole = el.querySelector('.tut-hole'), hand = el.querySelector('.tut-hand'), box = el.querySelector('.tut-box');
  const target = () => {
    if (s.dragTo && drag && drag.moved || s.drop && drag && drag.moved) return tutDropRect(s);   // arrastrando: se ilumina donde hay que soltarlo
    if (s.rect) return s.rect(); const e = tutQ(tutSel(s)); return e && e.getBoundingClientRect();
  };
  const place = () => {
    if (s.free) return true;
    const r = target(), W = innerWidth, H = innerHeight, dz = drag && drag.moved;
    if (!r) { hole.style.cssText = `left:${W / 2}px;top:${H / 2}px;width:0;height:0;visibility:hidden;box-shadow:none`; el.classList.add('todo'); hand.style.display = 'none'; }
    else {
      const p = 6, l = Math.max(3, r.left - p), t = Math.max(3, r.top - p), R = Math.min(W - 3, r.right + p), B = Math.min(H - 3, r.bottom + p);
      el.classList.remove('todo'); hole.style.cssText = `left:${l}px;top:${t}px;width:${R - l}px;height:${B - t}px`;
      hand.style.display = s.mira || s.hand === false || dz || !(s.click || s.wait) ? 'none' : '';
      const hw = 96, hh = hw * 189 / 300, tipY = hh * .27;
      let tx = r.width > 220 ? r.left + r.width / 2 : r.left, ty = r.top + Math.min(r.height / 2, 60), flip = tx - hw < 4;
      if (flip) tx = r.width > 220 ? tx : r.right;
      hand.className = 'tut-hand' + (flip ? ' flip' : '') + (s.dragTo ? ' drag' : '');
      if (s.dragTo) { const q = s.dragTo(); hand.style.setProperty('--dx', (q[0] - tx) + 'px'); hand.style.setProperty('--dy', (q[1] - ty) + 'px'); }
      hand.style.left = (flip ? tx : tx - hw) + 'px'; hand.style.top = (ty - tipY) + 'px';
    }
    if (s.ttl) el.classList.toggle('notext', Date.now() - TUT.t0 > s.ttl);
    // el texto, siempre donde más hueco haya para no tapar lo iluminado
    const b = box.offsetHeight, up = r ? r.top - 20 : 0, dn = r ? H - r.bottom - 20 : 0;
    if (!r) box.style.top = Math.max(14, (H - b) / 2) + 'px';
    else if (Math.max(up, dn) < b) box.style.top = (r.top + r.height / 2 > H / 2 ? 14 : H - b - 14) + 'px';
    else if (up >= b && up >= dn) box.style.top = Math.max(14, r.top - b - 80) + 'px';
    else box.style.top = Math.min(H - b - 14, r.bottom + 80) + 'px';
    return !!r || !(s.sel || s.rect);
  };
  { const t = !s.free && !s.rect && tutQ(tutSel(s)); if (t) { const r = t.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 90) t.scrollIntoView({ block: 'center' }); } }
  place(); let lost = 0;
  TUT.poll = setInterval(() => {
    if (TUT.s !== s) return;
    if (place()) lost = 0; else if (++lost > 40 && !s.mira) return tutNext();   // lo señalado no aparece en 6 s: se salta el paso (nunca se queda atascado)
    if (!s.info && !s.free && G.screen === 'battle' && !$('#info').classList.contains('hide')) closeInfo();
    if (s.wait && s.wait()) tutNext();
  }, 150);
}
// mientras el tutorial está activo solo se puede tocar lo que señala (el resto avanza o no hace nada)
const tutAllowed = (s, e) => { const q = tutSel(s); return [...(s.allow || []), ...((s.click || s.toca) && q ? [q] : []), ...(s.unit ? ['#scene'] : [])].some(sel => e.target.closest && e.target.closest(sel)); };
for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'click']) addEventListener(ev, e => {
  if (!TUT.on) return; const s = TUT.s;
  if (s && s.free) return;
  if (s && tutAllowed(s, e)) { if (ev === 'click' && s.click && !s.wait) { const cur = s; setTimeout(() => { if (TUT.s === cur) tutNext(); }, 60); } return; }
  e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
  if (ev === 'pointerdown' && s && !s.click && !s.wait && Date.now() - TUT.t0 > 450) tutNext();
}, { capture: true, passive: false });

// textos del tutorial en inglés (la frase entera, no a trozos)
const TUT_EN = {
  "Ahora toca <b>Clan</b>.": "Now tap <b>Clan</b>.",
  "Aquí añades a un amigo con su <b>código</b>. El tuyo también sale ahí.": "Add a friend here with their <b>code</b>. Yours is shown there too.",
  "Aquí salen tus <b>amigos</b>: quién está conectado, para invitarlo a jugar o ver su perfil.": "Your <b>friends</b> are here: see who's online, invite them to play or view their profile.",
  "El <b>estandarte</b>: aquí creas un clan o te unes a uno. Después verás su escudo, sus copas y sus ajustes.": "The <b>banner</b>: create a clan or join one here. Then you'll see its shield, trophies and settings.",
  "El <b>tablón</b>: los miembros del clan y los mensajes.": "The <b>board</b>: clan members and messages.",
  "Esta es la <b>plaza</b>. Por aquí pasean los personajes de tu mazo y tu favorito.": "This is the <b>plaza</b>. The characters in your deck and your favorite stroll around here.",
  "Vuelve a la plaza.": "Go back to the plaza.",
  "Y la <b>mesa</b>: la <b>guerra de clanes</b>. Cada 2 semanas, 4 clanes luchan por un mapa. Tienes 5 intentos al día.": "And the <b>table</b>: the <b>clan war</b>. Every 2 weeks, 4 clans fight over a map. You have 5 attempts a day.",
  "Y por último, el <b>apartado social</b>. Tócalo.": "And lastly, the <b>social area</b>. Tap it.",
  "Ahora luchan <b>solos</b>. Gana la ronda quien deje al otro sin personajes. ¡Mira!": "Now they fight <b>on their own</b>. You win the round by knocking out the whole other team. Watch!",
  "¡A por ellos!": "Go get them!",
  "Este es tu <b>mazo</b>: los 6 personajes que te pueden salir en la batalla.": "This is your <b>deck</b>: the 6 characters you can get in battle.",
  "Toca <b>Confirmar</b> para empezar.": "Tap <b>Confirm</b> to start.",
  "¡Bienvenido a <b>GREVOS</b>! Te enseño a jugar en un momento. Toca siempre lo que veas <b>iluminado</b>.": "Welcome to <b>GREVOS</b>! I'll teach you to play in a moment. Always tap whatever is <b>lit up</b>.",
  "Vamos a tu primera batalla. Toca <b>Luchar</b>.": "Let's go to your first battle. Tap <b>Fight</b>.",
  "Esta mitad del campo es la <b>tuya</b>. La de arriba es la del rival.": "This half of the field is <b>yours</b>. The top half is your rival's.",
  "Esto es tu <b>elíxir</b>. Sirve para colocar personajes. Cada ronda recibes más, y el que no gastes se guarda.": "This is your <b>elixir</b>. You use it to place characters. You get more every round, and whatever you don't spend is saved.",
  "Este número es lo que <b>cuesta</b> la carta en elíxir.": "This number is how much elixir the card <b>costs</b>.",
  "<b>Toca la carta</b> para colocar a tu personaje. También puedes arrastrarla a la casilla que quieras.": "<b>Tap the card</b> to place your character. You can also drag it to any tile you like.",
  "Para <b>moverlo</b>, mantenlo pulsado y arrástralo a otra casilla. ¡Prueba!": "To <b>move it</b>, press and hold, then drag it to another tile. Try it!",
  "Consejo: los que aguantan mucho, <b>delante</b>. Los que atacan de lejos, <b>detrás</b>.": "Tip: tough characters go in <b>front</b>. Long-range ones go at the <b>back</b>.",
  "Aún te queda elíxir: coloca <b>otro personaje</b>.": "You still have elixir: place <b>another character</b>.",
  "Toca el <b>nombre</b> de una carta para saber qué hace ese personaje.": "Tap a card's <b>name</b> to see what that character does.",
  "Aquí ves qué gana con cada <b>estrella</b>. En la «i» están su vida, su daño y su alcance.": "Here you see what it gains with each <b>star</b>. The “i” shows its health, damage and range.",
  "Aquí ves las rondas ganadas. Gana la batalla quien llegue antes a <b>3 rondas</b>.": "Here you see the rounds won. The first to win <b>3 rounds</b> wins the battle.",
  "¡Todo listo! Toca <b>Luchar</b>.": "All set! Tap <b>Fight</b>.",
  "¡Ronda ganada! Tus personajes <b>siguen en el campo</b> para la siguiente ronda.": "Round won! Your characters <b>stay on the field</b> for the next round.",
  "¡Te ha salido otra vez! Tócala: al repetir un personaje sube a <b>★2</b> y se hace más fuerte. Lo máximo es ★3.": "You got it again! Tap it: repeating a character raises it to <b>★2</b> and makes it stronger. The maximum is ★3.",
  "¿No te gustan las cartas? Este botón las <b>cambia</b>. La primera vez de cada ronda es gratis; después cuesta 1 de elíxir. ¡Tócalo!": "Don't like the cards? This button <b>swaps</b> them. The first time each round is free; after that it costs 1 elixir. Tap it!",
  "Coloca <b>este personaje</b> con el elíxir que te queda.": "Place <b>this character</b> with the elixir you have left.",
  "¡A por la segunda ronda! Toca <b>Luchar</b>.": "On to round two! Tap <b>Fight</b>.",
  "Para <b>vender</b> un personaje, arrástralo hasta las cartas de abajo. Recuperas parte de su elíxir. ¡Prueba!": "To <b>sell</b> a character, drag it down to the cards. You get part of its elixir back. Try it!",
  "¡Vendido! Ahora coloca <b>otro</b> en su lugar.": "Sold! Now place <b>another one</b> instead.",
  "Con este botón ves cómo se colocó <b>el rival</b> en la ronda anterior.": "This button shows how <b>your rival</b> lined up in the previous round.",
  "¡Última ronda! Toca <b>Luchar</b>.": "Last round! Tap <b>Fight</b>.",
  "¡Has ganado tu primera batalla y un <b>sobre</b>! Dentro hay un personaje nuevo.": "You won your first battle and a <b>pack</b>! There's a new character inside.",
  "Vuelve al <b>menú</b> para abrirlo.": "Go back to the <b>menu</b> to open it.",
  "Vamos a meter a tu personaje nuevo en el mazo. Toca el <b>Bestiario</b>.": "Let's put your new character in your deck. Tap the <b>Bestiary</b>.",
  "Arriba está tu <b>mazo</b>: siempre lleva 6 personajes.": "At the top is your <b>deck</b>: it always holds 6 characters.",
  "Esta es su <b>ficha</b>: aquí lo ves en 3D y más abajo tienes todo lo que hace.": "This is its <b>profile</b>: see it in 3D here, and everything it does further down.",
  "Con <b>cartas y monedas</b> subes de nivel a tus personajes: más vida y más daño. Las cartas salen en los sobres y en la tienda.": "Use <b>cards and coins</b> to level up your characters: more health and more damage. Cards come from packs and the shop.",
  "Toca <b>Usar</b> para meterlo en tu mazo.": "Tap <b>Use</b> to put it in your deck.",
  "Ahora toca el personaje del mazo que quieres <b>cambiar</b> por él.": "Now tap the character in your deck you want to <b>swap</b> for it.",
  "¡Perfecto! Ya está en tu <b>mazo</b>.": "Perfect! It's in your <b>deck</b> now.",
  "Vuelve atrás.": "Go back.",
  "Volvemos a la <b>batalla</b>.": "Back to the <b>battle</b> screen.",
  "Ahora te toca <b>a ti solo</b>. Si ganas, te llevas otro <b>sobre</b> con un personaje nuevo. Toca Luchar.": "Now it's <b>your turn, alone</b>. If you win, you get another <b>pack</b> with a new character. Tap Fight.",
  "¡Lo has conseguido <b>tú solo</b>! Te llevas otro sobre con un personaje nuevo.": "You did it <b>all by yourself</b>! You get another pack with a new character.",
  "¡Casi! Inténtalo otra vez: junta <b>cartas repetidas</b> para subir de estrella y gasta bien tu elíxir.": "So close! Try again: collect <b>repeated cards</b> to gain stars and spend your elixir wisely.",
  "Tu <b>perfil</b>: aquí cambias tu nombre, tu foto y tu marco.": "Your <b>profile</b>: change your name, photo and frame here.",
  "Tus <b>monedas</b>: para subir de nivel a tus personajes y comprar en la tienda.": "Your <b>coins</b>: use them to level up your characters and buy in the shop.",
  "En este menú están tus <b>misiones</b>, tu liga y el historial de tus partidas.": "This menu has your <b>missions</b>, your league and your match history.",
  "Aquí eliges el <b>modo de juego</b>: torneo diario, jefe del día, draft, clasificatoria, amistoso, historia…": "Choose the <b>game mode</b> here: daily tournament, boss of the day, draft, ranked, friendly, story…",
  "Toca la <b>tienda</b>.": "Tap the <b>shop</b>.",
  "Cada día hay ofertas nuevas y un <b>regalo gratis</b>. ¡No te olvides de recogerlo!": "Every day there are new offers and a <b>free gift</b>. Don't forget to collect it!",
  "Este es el <b>laboratorio</b>. Aquí se usan las <b>llaves</b>: metes una en la máquina y te da un premio.": "This is the <b>laboratory</b>. This is where you use <b>keys</b>: put one in the machine and it gives you a prize.",
  "Hay una llave por cada <b>colección</b>. Puede tocarte una skin, después su emoji y su foto, un marco o un estadio.": "There is one key for each <b>collection</b>. You can get a skin, then its emoji and photo, a frame or a stadium.",
  "Las llaves salen en los <b>sobres</b> y en el <b>pase</b>, y a veces de regalo.": "Keys come from <b>packs</b> and the <b>pass</b>, and sometimes as a gift.",
  "Toca <b>Amigos</b>.": "Tap <b>Friends</b>.",
  "Escribe aquí el <b>código</b> de un amigo para añadirlo y jugar juntos. El tuyo está arriba.": "Enter a friend's <b>code</b> here to add them and play together. Yours is at the top.",
  "Y aquí puedes crear un <b>club</b> o unirte a uno.": "And here you can create a <b>club</b> or join one.",
  "En <b>Ajustes</b> cambias el sonido, el idioma y los avisos.": "In <b>Settings</b> you change the sound, the language and the notifications.",
  "Vuelve al <b>inicio</b>.": "Go back to the <b>home</b> screen.",
  "¡Enhorabuena! Ya sabes jugar a <b>GREVOS</b>. ¡Mucha suerte!": "Congratulations! You know how to play <b>GREVOS</b>. Good luck!",
};
const tutTx = x => (typeof x === 'function' ? x = x() : x) && window.LANG === 'en' && TUT_EN[x] || x || '';
const tutName = t => (CHARS[t] || {}).name || '';
const tutCard = t => { const i = (G.shop || []).indexOf(t); return i < 0 ? '#nada' : `#shop .card[data-i="${i}"]`; };
const tutHas = t => team('p').some(u => u.type === t && !u.summon);
const tutPay = t => !!t && (G.shop || []).includes(t) && priceFor(t, team('p').find(u => u.type === t && !u.summon) || null) <= G.elixir.p;
const tutNew = () => (G.shop || []).filter(t => t && !tutHas(t) && tutPay(t)).sort((a, b) => CHARS[b].cost - CHARS[a].cost)[0];   // carta nueva que se puede pagar
// cartas de la batalla guiada: siempre salen las que se están explicando
function tutShop() {
  const D = shuffle(deckTypes().slice()), good = D.filter(t => !SUPPORT_TYPES[t] && !['serafo', 'willson', 'nimbo', 'dollix'].includes(t)), S = good.length ? good : D;
  if (G.round === 1 && !TUT.a) {
    let best = null; for (const a of S) for (const b of D) { const c = CHARS[a].cost + CHARS[b].cost; if (a !== b && c <= 6 && (!best || c > best[2])) best = [a, b, c]; }
    TUT.a = best ? best[0] : S.sort((x, y) => CHARS[x].cost - CHARS[y].cost)[0]; TUT.b = best ? best[1] : null;
  }
  const A = TUT.a, rest = D.filter(t => t !== A && t !== TUT.b), libre = D.filter(t => !tutHas(t)).sort((x, y) => CHARS[x].cost - CHARS[y].cost);
  if (G.round === 1) return [A, TUT.b || rest[1], rest[0]];
  if (G.round === 2 && G.freeRoll !== 0 && !TUT.r2) { TUT.r2 = 1; return [rest[0], A, TUT.b || rest[1]]; }
  return [libre[0] || rest[0], TUT.b || rest[1], libre[1] || rest[2] || rest[0]];
}
const tutCell = (c, r) => gridToScreen(c + .5, r + .5);
const tutField = (r0, r1, up) => () => {   // recuadro del campo entre dos filas
  const P = [[0, r0], [COLS, r0], [0, r1], [COLS, r1]].map(([x, y]) => gridToScreen(x, y)), X = P.map(p => p[0]), Y = P.map(p => p[1]);
  const left = Math.min(...X), right = Math.max(...X), top = Math.min(...Y) - (up || 0), bottom = Math.max(...Y); return { left, top, right, bottom, width: right - left, height: bottom - top };
};
function tutDropRect(s) {   // carta o mover: tu mitad del campo · vender: la barra de abajo
  if (s.vender) { const e = $('#sellDrop'), r = e && e.getBoundingClientRect(); return r && r.width ? r : $('#panel').getBoundingClientRect(); }
  return tutField(0, 4)();
}
const tutUnit = () => TUT.s && TUT.s.unit ? TUT.s.unit() : null;
const tutU = f => () => {   // recuadro alrededor de un personaje del campo
  const u = f(); if (!u || !u.sx) return null;
  const w = Math.max(50, u.dw || 50); return { left: u.sx - w / 2, top: u.top - 6, width: w, height: u.sy - u.top + 16, right: u.sx + w / 2, bottom: u.sy + 10 };
};
const tutMine = () => team('p').find(u => u.type === TUT.a && !u.summon) || team('p').find(u => !u.summon);
const tutSold = () => team('p').filter(u => !u.summon && u.type !== TUT.a).sort((a, b) => a.def.cost - b.def.cost)[0];
const tutPut = (text, f = tutNew, si = () => !!f()) => ({ si, do: () => { TUT.t = f(); }, sel: () => tutCard(TUT.t), toca: true, drop: true, wait: () => tutHas(TUT.t), text });
const tutLucha = n => ({ mira: true, ttl: 5000, rect: tutField(0, ROWS, 40), text: n === 1 ? 'Ahora luchan <b>solos</b>. Gana la ronda quien deje al otro sin personajes. ¡Mira!' : '¡A por ellos!', wait: () => G.state === 'end' || G.state === 'plan' && G.round === n + 1 });
const TUT_GO = txt => [
  { sel: '#goBattle', click: true, text: txt, do: () => { if (G.screen !== 'home') show('home'); } },
  { sel: '#pbSlots', text: 'Este es tu <b>mazo</b>: los 6 personajes que te pueden salir en la batalla.' },
  { sel: '#pbGo', click: true, text: 'Toca <b>Confirmar</b> para empezar.' },
];
const TUT_B = () => [
  { text: '¡Bienvenido a <b>GREVOS</b>! Te enseño a jugar en un momento. Toca siempre lo que veas <b>iluminado</b>.', do: () => { TUT.a = TUT.b = null; TUT.r2 = TUT.sold = 0; if (G.screen !== 'home') show('home'); } },
  ...TUT_GO('Vamos a tu primera batalla. Toca <b>Luchar</b>.'),
  { free: true, wait: () => G.state === 'plan' && G.round === 1 },
  // ronda 1: colocar
  { rect: tutField(0, 4), delay: 1200, text: 'Esta mitad del campo es la <b>tuya</b>. La de arriba es la del rival.' },
  { sel: '#elixir', text: 'Esto es tu <b>elíxir</b>. Sirve para colocar personajes. Cada ronda recibes más, y el que no gastes se guarda.' },
  { sel: () => tutCard(TUT.a) + ' .cost', text: 'Este número es lo que <b>cuesta</b> la carta en elíxir.' },
  { sel: () => tutCard(TUT.a), toca: true, drop: true, do: () => { TUT.t = TUT.a; }, wait: () => tutHas(TUT.a), text: '<b>Toca la carta</b> para colocar a tu personaje. También puedes arrastrarla a la casilla que quieras.' },
  { rect: tutU(tutMine), unit: tutMine, noSell: true, do: () => { const u = tutMine(); TUT.c0 = [u.hc, u.hr]; }, dragTo: () => { const [c, r] = TUT.c0; return tutCell(c >= 2 ? c - 2 : c + 2, r); }, wait: () => { const u = tutMine(); return u && !u.dragging && (u.hc !== TUT.c0[0] || u.hr !== TUT.c0[1]); }, text: 'Para <b>moverlo</b>, mantenlo pulsado y arrástralo a otra casilla. ¡Prueba!' },
  { rect: tutU(tutMine), text: 'Consejo: los que aguantan mucho, <b>delante</b>. Los que atacan de lejos, <b>detrás</b>.' },
  tutPut('Aún te queda elíxir: coloca <b>otro personaje</b>.'),
  { sel: () => tutCard(G.shop.find(t => t)) + ' .band', info: true, toca: true, si: () => G.shop.some(t => t), wait: () => !$('#info').classList.contains('hide'), text: 'Toca el <b>nombre</b> de una carta para saber qué hace ese personaje.' },
  { sel: '#sheet', info: true, si: () => !$('#info').classList.contains('hide'), after: () => closeInfo(), text: 'Aquí ves qué gana con cada <b>estrella</b>. En la «i» están su vida, su daño y su alcance.' },
  { sel: '#top', text: 'Aquí ves las rondas ganadas. Gana la batalla quien llegue antes a <b>3 rondas</b>.' },
  { sel: '#ready', click: true, text: '¡Todo listo! Toca <b>Luchar</b>.' },
  tutLucha(1),
  // ronda 2: estrellas y cambiar cartas
  { rect: tutField(0, 4, 30), delay: 1200, text: '¡Ronda ganada! Tus personajes <b>siguen en el campo</b> para la siguiente ronda.' },
  { si: () => tutPay(TUT.a), sel: () => tutCard(TUT.a), toca: true, drop: true, wait: () => { const u = tutMine(); return u && u.level >= 2; }, text: '¡Te ha salido otra vez! Tócala: al repetir un personaje sube a <b>★2</b> y se hace más fuerte. Lo máximo es ★3.' },
  { sel: '#reroll', click: true, text: '¿No te gustan las cartas? Este botón las <b>cambia</b>. La primera vez de cada ronda es gratis; después cuesta 1 de elíxir. ¡Tócalo!' },
  tutPut('Coloca <b>este personaje</b> con el elíxir que te queda.'),
  { sel: '#ready', click: true, text: '¡A por la segunda ronda! Toca <b>Luchar</b>.' },
  tutLucha(2),
  // ronda 3: vender
  { si: () => !!tutSold(), delay: 1200, rect: tutU(() => tutSold()), unit: () => tutSold(), vender: true, do: () => { TUT.n0 = team('p').length; TUT.sold = 1; }, dragTo: () => { const r = $('#shop').getBoundingClientRect(); return [r.left + r.width / 2, r.top + 30]; }, wait: () => team('p').length < TUT.n0, text: 'Para <b>vender</b> un personaje, arrástralo hasta las cartas de abajo. Recuperas parte de su elíxir. ¡Prueba!' },
  tutPut('¡Vendido! Ahora coloca <b>otro</b> en su lugar.', tutNew, () => TUT.sold && !!tutNew()),
  tutPut('Aún te queda elíxir: coloca <b>otro personaje</b>.'),
  { sel: '#peek', text: 'Con este botón ves cómo se colocó <b>el rival</b> en la ronda anterior.' },
  { sel: '#ready', click: true, text: '¡Última ronda! Toca <b>Luchar</b>.' },
  tutLucha(3),
  { sel: '#endPack', delay: 900, text: '¡Has ganado tu primera batalla y un <b>sobre</b>! Dentro hay un personaje nuevo.' },
  { sel: '#endMenu', click: true, text: 'Vuelve al <b>menú</b> para abrirlo.' },
];
const tutDeckHas = () => PROG.decks[PROG.deck].includes(PROG.tutNew);
const TUT_M = () => [
  { sel: '#nav [data-tab=bestiary]', click: true, do: () => { if (G.screen !== 'home') show('home'); }, text: 'Vamos a meter a tu personaje nuevo en el mazo. Toca el <b>Bestiario</b>.' },
  { sel: '#dslots', text: 'Arriba está tu <b>mazo</b>: siempre lleva 6 personajes.' },
  { si: () => !!PROG.tutNew, sel: () => `#dcoll .dcard[data-t="${PROG.tutNew}"]`, click: true, text: () => window.LANG === 'en' ? `And here is <b>${tutName(PROG.tutNew)}</b>, your new character. Tap it.` : `Y aquí está <b>${tutName(PROG.tutNew)}</b>, tu personaje nuevo. Tócalo.` },
  { sel: '#viewer', text: 'Esta es su <b>ficha</b>: aquí lo ves en 3D y más abajo tienes todo lo que hace.' },
  { sel: '#dInfo .lvup', text: 'Con <b>cartas y monedas</b> subes de nivel a tus personajes: más vida y más daño. Las cartas salen en los sobres y en la tienda.' },
  { si: () => !tutDeckHas(), sel: '#dUse', click: true, text: 'Toca <b>Usar</b> para meterlo en tu mazo.' },
  { si: () => !tutDeckHas(), sel: '#dslots', toca: true, wait: tutDeckHas, text: 'Ahora toca el personaje del mazo que quieres <b>cambiar</b> por él.' },
  { si: () => G.screen === 'decks', sel: '#dslots', text: '¡Perfecto! Ya está en tu <b>mazo</b>.' },
  { si: () => G.screen === 'detail', sel: '#detail .bar [data-back]', click: true, text: 'Vuelve atrás.' },
  { sel: '#nav [data-tab=battle]', click: true, text: 'Volvemos a la <b>batalla</b>.' },
];
const TUT_C = () => [
  ...TUT_GO('Ahora te toca <b>a ti solo</b>. Si ganas, te llevas otro <b>sobre</b> con un personaje nuevo. Toca Luchar.'),
  { free: true, wait: () => G.state === 'plan' && G.round === 1 },
  { sel: '#planBar', delay: 1200, text: () => window.LANG === 'en' ? `You have <b>${PLAN_TIME} seconds</b> per round to place your team, as shown by this bar. When it runs out, the fight starts. Good luck!` : `Tienes <b>${PLAN_TIME} segundos</b> por ronda para colocar: los marca esta barra. Al acabarse, empieza la lucha. ¡Suerte!` },
  ...TUT_S(),
];
const TUT_S = () => [   // la batalla sin ayuda: solo vuelve a hablar al terminar
  { free: true, wait: () => G.state === 'end' },
  { si: () => PROG.tut === 'D', sel: '#endPack', delay: 900, text: '¡Lo has conseguido <b>tú solo</b>! Te llevas otro sobre con un personaje nuevo.' },
  { si: () => PROG.tut === 'D', sel: '#endMenu', click: true, text: 'Vuelve al <b>menú</b> para abrirlo.' },
  { si: () => PROG.tut === 'C', sel: '#again', click: true, delay: 900, text: '¡Casi! Inténtalo otra vez: junta <b>cartas repetidas</b> para subir de estrella y gasta bien tu elíxir.' },
];
const TUT_D = () => [
  { do: () => { if (G.screen !== 'home') show('home'); }, text: () => window.LANG === 'en' ? `You already have <b>${TYPES.filter(owns).length} characters</b>! Let's see what's in the menu.` : `¡Ya tienes <b>${TYPES.filter(owns).length} personajes</b>! Solo falta ver qué hay en el menú.` },
  { sel: '#homeAva', text: 'Tu <b>perfil</b>: aquí cambias tu nombre, tu foto y tu marco.' },
  { sel: '.wallet', text: 'Tus <b>monedas</b>: para subir de nivel a tus personajes y comprar en la tienda.' },
  { sel: '#homeMenu', text: 'En este menú están tus <b>misiones</b>, tu liga y el historial de tus partidas.' },
  { sel: '#goModes', text: 'Aquí eliges el <b>modo de juego</b>: torneo diario, jefe del día, draft, clasificatoria, amistoso, historia…' },
  { sel: '#nav [data-tab=shop]', click: true, text: 'Toca la <b>tienda</b>.' },
  { sel: '#shopDaily', text: 'Cada día hay ofertas nuevas y un <b>regalo gratis</b>. ¡No te olvides de recogerlo!' },
  { sel: '#shopLab', text: 'Este es el <b>laboratorio</b>. Aquí se usan las <b>llaves</b>: metes una en la máquina y te da un premio.' },
  { sel: '#shopLab', text: 'Hay una llave por cada <b>colección</b>. Puede tocarte una skin, después su emoji y su foto, un marco o un estadio.' },
  { sel: '#shopLab', text: 'Las llaves salen en los <b>sobres</b> y en el <b>pase</b>, y a veces de regalo.' },
  { sel: '#nav [data-tab=settings]', text: 'En <b>Ajustes</b> cambias el sonido, el idioma y los avisos.' },
  { sel: '#nav [data-tab=friends]', click: true, text: 'Y por último, el <b>apartado social</b>. Tócalo.' },
  { sel: '#socV', delay: 900, text: 'Esta es la <b>plaza</b>. Por aquí pasean los personajes de tu mazo y tu favorito.' },
  { sel: '#socAmi', click: true, text: 'Toca <b>Amigos</b>.' },
  { sel: '.frpan', text: 'Aquí salen tus <b>amigos</b>: quién está conectado, para invitarlo a jugar o ver su perfil.' },
  { sel: '#frAddBtn', text: 'Aquí añades a un amigo con su <b>código</b>. El tuyo también sale ahí.' },
  { sel: '#socBack', click: true, text: 'Vuelve a la plaza.' },
  { sel: '#socClan', click: true, text: 'Ahora toca <b>Clan</b>.' },
  { sel: '#socEst', delay: 700, text: 'El <b>estandarte</b>: aquí creas un clan o te unes a uno. Después verás su escudo, sus copas y sus ajustes.' },
  { sel: '#socTab', text: 'El <b>tablón</b>: los miembros del clan y los mensajes.' },
  { sel: '#socMesa', text: 'Y la <b>mesa</b>: la <b>guerra de clanes</b>. Cada 2 semanas, 4 clanes luchan por un mapa. Tienes 5 intentos al día.' },
  { sel: '#socBack', click: true, text: 'Vuelve a la plaza.' },
  { sel: '#nav [data-tab=battle]', click: true, text: 'Vuelve al <b>inicio</b>.' },
  { text: '¡Enhorabuena! Ya sabes jugar a <b>GREVOS</b>. ¡Mucha suerte!' },
];
let tutT = null;
function tutStart() {
  clearTimeout(tutT);
  if (!TUT_ON || !PROG.tut || TUT.on) return;
  if (PROG.stage || STG.on || G.screen !== 'home' || packBusy || PROG.packs || document.querySelector('#reward, .overlay:not(.hide)') || !$('#loading').classList.contains('hide')) { tutT = setTimeout(tutStart, 400); return; }   // espera a que se cierren los sobres
  const ph = PROG.tut, sig = p => () => { if (p) { PROG.tut = p; saveProg(); } tutStart(); };
  if (ph === 'M') tutRun(TUT_M(), sig('C'));
  else if (ph === 'C') { const fin = () => PROG.tut === 'C' ? tutRun(TUT_S(), fin) : tutStart(); tutRun(TUT_C(), fin); }
  else if (ph === 'D') tutRun(TUT_D(), () => { delete PROG.tut; delete PROG.tutNew; delete PROG.tutF; PROG.news = NEWS.v; saveProg(); show('home'); });
  else tutRun(TUT_B(), sig());
}
// el rival del tutorial es flojo (en la guiada siempre ganas; en la tuya, más flojo cada vez que pierdes)
const tutWeak = () => G.tut === 'guided' ? [.25, .3, .35][clamp(G.round || 1, 1, 3) - 1] : G.tut === 'test' ? Math.max(.3, .6 - .1 * (PROG.tutF || 0)) : 1;
window.__tut = TUT;
