// Fichas de personaje (partida y bestiario): textos claros, sin emojis, con un dibujo de casillas para el alcance.
// b: qué hace el básico · br: alcance del básico (texto corto) · ba: dibujo del alcance del básico · bd(A, L): daño del básico si no es simplemente A
// s: qué hace el súper · sd(A, L): daño del súper · sr: alcance del súper (texto) · sa: dibujo del súper · sc: golpes para cargarlo por ★ (si no, el de CHARS)
// h: [nombre, texto] de la habilidad · st: lo que da cada ★ en partida
// DIBUJOS (ba / sa): filas de texto; la de arriba es la que mira hacia los rivales. Pueden ser una función (L) => dibujo según la ★.
//   o = el personaje · x = casillas a las que ataca · a = zona de daño del impacto · t = centro del impacto
//   h = aliados / curación / invocación · . = casilla vacía · 'all' = cualquier casilla del campo
const r = Math.round;
const SISE_K = A => A / 40;

// ---- generadores de dibujos ----
const blank = n => Array.from({ length: n }, () => Array(n).fill('.'));
const out = g => g.map(row => row.join(''));
const cross = (n, ch = 'x') => { const N = 2 * n + 1, g = blank(N); for (let i = 1; i <= n; i++) { g[n - i][n] = g[n + i][n] = g[n][n - i] = g[n][n + i] = ch; } g[n][n] = 'o'; return out(g); };
const fwdLados = n => { const N = 2 * n + 1, g = blank(N); for (let i = 1; i <= n; i++) g[n - i][n] = g[n][n - i] = g[n][n + i] = 'x'; g[n][n] = 'o'; return out(g); };
const fwdLine = n => { const N = 2 * n + 1, g = blank(N); for (let i = 1; i <= n; i++) g[n - i][n] = 'x'; g[n][n] = 'o'; return out(g); };
const ring = (n, ch = 'x') => { const N = 2 * n + 1, g = blank(N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) g[y][x] = ch; g[n][n] = 'o'; return out(g); };
const zone = (w, h = w) => { const N = Math.max(w, h) + 2, g = blank(N), x0 = (N - w) >> 1, y0 = (N - h) >> 1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) g[y0 + y][x0 + x] = 'a'; g[y0 + ((h - 1) >> 1)][x0 + ((w - 1) >> 1)] = 't'; return out(g); };
const plusZone = () => ['.....', '..a..', '.ata.', '..a..', '.....'];
const front3 = ['xxx', '.o.', '...'];
const self = ['...', '.o.', '...'];
const selfAllies = ['hhh', 'hoh', 'hhh'];

export const FICHA = {
  bushi: { b: 'Da un tajo con la espada al rival que tiene pegado.', br: 'Pegado', ba: cross(1),
    s: 'Giro de jade: gira sobre sí mismo y golpea a todos los rivales de las 8 casillas que le rodean.', sd: A => r(A * 1.36), sr: 'Las 8 de alrededor', sa: ring(1),
    h: ['Corte de inicio', 'Solo a ★3. Al empezar la ronda lanza un corte de 3 casillas de ancho que avanza 2 casillas y hace 60 de daño.'],
    st: ['Desbloquea el súper Giro de jade.', 'El giro también cura un 15 % a los aliados que tiene alrededor.', 'Al empezar la ronda lanza el Corte de inicio (60 de daño).'] },
  bolab: { b: 'Da un cabezazo al rival que tiene pegado. Desde ★2 lo cambia por un lengüetazo que llega a 2 casillas.', br: 'Pegado (2 casillas a ★2)', ba: L => cross(L >= 2 ? 2 : 1),
    h: ['Placaje', 'Al empezar la ronda embiste 3 casillas hacia delante, arrastra a los rivales con los que choca y vuelve a su sitio.'],
    st: ['Desbloquea el Placaje de inicio de ronda.', 'El básico pasa a ser un lengüetazo más fuerte que llega a 2 casillas.', 'Empieza cada ronda con un escudo del 10 % de su vida.'] },
  ogul: { b: 'Dispara un rayo láser por el ojo en línea recta.', br: '4 casillas', ba: cross(4),
    s: 'Bola láser: lanza una granada que explota y daña a todos los rivales a 2 casillas del impacto.', sd: A => r(A * 100 / 55), sr: '5×5 alrededor del impacto', sa: zone(5),
    st: ['Desbloquea el súper Bola láser.', 'El rayo atraviesa y golpea a todos los rivales de la línea.', 'La explosión deja fuego en el suelo 3 s (20 de daño por segundo).'] },
  rogue: { b: 'Da un puñetazo al rival que tiene pegado.', br: 'Pegado', ba: cross(1),
    s: 'Ráfaga de puños: golpea las 3 casillas que tiene delante (la de enfrente y sus dos lados).', sd: A => r(A * 75 / 55), sr: 'Las 3 de delante', sa: front3, sc: [6, 6, 4],
    st: ['Desbloquea el súper Ráfaga de puños.', 'Al empezar la ronda gana un escudo del 10 % de su vida.', 'Cada súper le da un escudo del 25 % de su vida y se carga con 4 golpes.'] },
  osko: { b: 'Lanza un bumerán de hueso en línea recta. Atraviesa a los rivales, llega a 2 casillas y vuelve, así que al de la última casilla le golpea dos veces.', br: '2 casillas', ba: cross(2),
    s: 'Reno fantasma: invoca a su lado un reno de 250 de vida que da cabezazos de 30 cada 0,4 s.', sd: () => '30 por cabezazo', sr: 'Casilla libre a su lado', sa: cross(1, 'h'), sc: [6, 6, 5],
    st: ['Desbloquea el súper Reno fantasma (se carga con 6 ataques).', 'El súper se carga con 5 impactos.', 'Invoca 2 renos en vez de 1.'] },
  gloop: { b: 'Da puñetazos radiactivos al rival que tiene pegado, alternando los dos guanteletes.', br: 'Pegado', ba: cross(1),
    s: 'Abducción: se mete en un portal y sale por otro al lado del rival con menos vida, esté donde esté. Medio segundo después, una onda verde daña a los rivales de las 8 casillas de alrededor.', sd: A => r(A * 60 / 75), sr: 'Cualquier casilla', sa: zone(3),
    st: ['Desbloquea el súper Abducción.', 'Cada quinto puñetazo va cargado y hace 90.', 'El súper además quema al rival con menos vida durante 4 s (30 por segundo).'] },
  tanko: { b: 'Dispara un cañonazo recto hacia delante o hacia los lados. Se para en el primer rival que toca.', br: '4 casillas hacia delante y a los lados', ba: fwdLados(4),
    h: ['Cubo de hielo', 'Al empezar la ronda lanza un cubo de hielo que ralentiza 2 s al primer rival que toca.'],
    st: ['Desbloquea el Cubo de hielo (ralentiza 2 s).', 'El cubo congela 1 s y después ralentiza.', 'El hielo también ralentiza a los rivales de alrededor.'] },
  denton: { b: 'Muerde al rival que tiene pegado.', br: 'Pegado', ba: cross(1),
    h: ['Tiburón de cuerda', 'Al empezar la ronda lanza un tiburón de juguete 2 casillas en línea recta que empuja al rival que golpea.'],
    st: ['Tiburón de cuerda: 50 de daño y empuja 2 casillas.', 'El tiburón hace 80 de daño.', 'El tiburón hace 120 de daño y paraliza 1 s.'] },
  pomona: { b: 'Lanza una manzana de piedra en línea recta. Se para en el primer rival que toca.', br: '2 casillas', ba: cross(2),
    s: 'Escudo del Jardín: se vuelve invencible durante 1 s, pero no puede moverse mientras.', sd: () => 'Sin daño', sr: 'Ella (★2: y aliados de alrededor · ★3: todo su equipo)', sa: L => L >= 2 ? selfAllies : self, sc: [6, 6, 5],
    st: ['Desbloquea el súper Escudo del Jardín.', 'El escudo también protege a los aliados que tiene alrededor.', 'Protege a todo su equipo y se carga con 5 golpes.'] },
  jess: { b: 'Dispara 3 tandas de 9 perdigones que se abren en abanico de 3 casillas de ancho. Puede disparar hacia cualquier lado.', br: 'Abanico de 3 (2 de fondo a ★2)', ba: L => L >= 2 ? ['xxx', 'xxx', '.o.'] : ['xxx', '.o.', '...'], bd: A => r(A) + ' por perdigón',
    h: ['Furia fantasma', 'Cada aliado que cae en la ronda le sube el daño del básico un 10 % (un 15 % a ★3).'],
    st: ['Desbloquea la Furia fantasma (+10 % por aliado caído).', 'Los perdigones llegan a 2 casillas de fondo.', 'La furia sube un 15 % por cada aliado caído.'] },
  ayew: { b: 'Alterna dos golpes: un toque suave que le cura y un remate muy fuerte.', br: '4 casillas', ba: cross(4),
    h: ['Saque bombeado', 'Al empezar la ronda lanza un balón al rival más lejano: 150 de daño y siempre acierta.'],
    st: ['Desbloquea el Saque bombeado (150 de daño).', 'El remate rebota a otro rival y el toque cura un 10 %.', 'El saque lanza 3 balones a los 3 rivales más lejanos.'] },
  paira: { b: 'Da un batazo a la casilla de enfrente y a una de sus esquinas. Cada golpe seguido es más rápido (hasta un golpe cada 0,25 s).', br: 'Enfrente y una esquina', ba: ['axa', '.o.', '...'],
    h: ['Deslizada', 'Al empezar la ronda se desliza hasta el rival más lejano y manda por los aires a los que se cruza.'],
    st: ['Desbloquea la Deslizada de inicio de ronda.', 'Los que se cruza en la deslizada quedan aturdidos 1 s.', 'Batea siempre a la máxima velocidad, pero cada golpe hace menos daño.'] },
  jaspe: { b: 'Terremoto: golpea el suelo y daña a todos los rivales de las 8 casillas que le rodean (más en las diagonales).', br: 'Las 8 de alrededor', ba: ring(1),
    s: 'Gran terremoto: salta, cae con fuerza sobre las 8 casillas de alrededor y aturde 1,5 s a los rivales.', sd: (A, L) => r(A * (L >= 3 ? 2.5 : 1.875)), sr: 'Las 8 de alrededor', sa: ring(1),
    h: ['Furia de amatista', 'Desde ★2. Cuando le queda menos del 30 % de vida, se le ponen los ojos morados y golpea cada 0,7 s.'],
    st: ['Desbloquea el súper Gran terremoto.', 'Desbloquea la Furia de amatista.', 'El súper hace mucho más daño.'] },
  peipo: { b: 'Da cuchilladas cruzadas muy rápidas al rival que tiene pegado.', br: 'Pegado', ba: cross(1),
    s: 'Postre estrella: lanza un pastel que explota en cruz (el centro y sus 4 casillas de al lado) y deja un charco pegajoso 1,5 s que no deja moverse ni atacar.', sd: A => r(A * 70 / 31), sr: 'Cruz de 5 casillas', sa: plusZone(),
    st: ['Desbloquea el súper Postre estrella.', 'El básico se recarga en 0,4 s.', 'El charco además hace daño cada 0,75 s.'] },
  orion: { b: 'Lanza una ráfaga de 5 rocas pequeñas al rival (8 rocas a ★2).', br: '3 casillas', ba: cross(3), bd: A => (+A.toFixed(1)) + ' por roca',
    s: 'Dardo paralizante: atraviesa a todos los rivales de la línea y los paraliza 1,5 s.', sd: A => r(A * 3.6), sr: '5 casillas en línea', sa: fwdLine(5),
    st: ['Desbloquea el súper Dardo paralizante.', 'La ráfaga lanza 8 rocas.', 'El básico se recarga en 0,4 s.'] },
  sevora: { b: 'Muerde con una raíz en línea recta.', br: '2 casillas (4 a ★2)', ba: L => cross(L >= 2 ? 4 : 2),
    s: 'Mordida radiante: muerde a un rival y le copia el súper, que usa un 15 % más fuerte.', sd: () => 'El del súper copiado', sr: '2 casillas (4 a ★2)', sa: L => cross(L >= 2 ? 4 : 2),
    st: ['Desbloquea el súper: copia el súper del rival (+15 %).', 'El básico y el súper llegan a 4 casillas.', 'El súper copiado es un 25 % más fuerte.'] },
  rix: { b: 'Rix lanza un hueso (27) y su dinosaurio Rexy va a por el rival más cercano: le placa (74) y le muerde (53).', br: 'El rival más cercano', ba: 'all', bd: () => '27 · 74 · 53',
    s: 'Rugido de Rexy: los rivales de alrededor tardan 1 s más en recargar durante 3 s.', sd: () => 'Sin daño', sr: 'Alrededor (2 casillas a ★3)', sa: L => ring(L >= 3 ? 2 : 1),
    st: ['Desbloquea el súper Rugido de Rexy.', 'El placaje de Rexy aturde 2 s.', 'El rugido llega a 2 casillas.'] },
  kairo: { b: 'Lanza un disco sagrado en línea recta.', br: '2 casillas', ba: cross(2),
    s: 'Puño del templo: un puño gigante sale del suelo en una zona de 2×2 bajo el rival más cercano, esté donde esté.', sd: A => r(A * 150 / 58), sr: '2×2 en cualquier sitio', sa: zone(2),
    h: ['Discos giratorios', 'Solo a ★3. Tres discos giran a su alrededor y hacen 15 de daño a los rivales que tiene pegados.'],
    st: ['Desbloquea el súper Puño del templo.', 'El puño aturde 1,5 s.', 'Desbloquea los Discos giratorios.'] },
  clomny: { b: 'Lanza 3 martillos seguidos. Cuando vuelven a su mano, cura a una aliada.', br: '2 casillas', ba: cross(2), bd: A => r(A) + ' por martillo',
    s: 'Tanda dorada: la siguiente tanda de martillos aturde 0,4 s a cada rival que golpea. Se activa sola.', sd: A => r(A) + ' por martillo', sr: '2 casillas', sa: cross(2), sc: [6, 10, 10],
    st: ['Desbloquea la Tanda dorada (aturde 0,4 s).', 'Lanza 5 martillos por tanda y más rápido. El súper se carga con 10 golpes.', 'Martillo de diamante (120 de daño) y la cura sube al 10 %.'] },
  fix: { b: 'Lanza un cohete que cambia según la ★: azul (quema), rojo (pega muy fuerte al más lejano) o morado (rebota).', br: '3 / 5 / 3 casillas', ba: L => cross(L === 2 ? 5 : 3), bd: (A, L) => L === 1 ? '33 + quemadura' : r(A),
    s: 'Traca final: una versión más potente de su cohete.', sd: (A, L) => L === 1 ? '20 de explosión' : L === 2 ? r(A) + ' por cohete (3)' : 'Aturde 2 s', sr: 'Según la ★', sa: L => cross(L === 2 ? 5 : 3),
    st: ['Cohete azul: 30 de daño y quema 2,5 s. Súper: explosión.', 'Cohete rojo: 55 al rival más lejano. Súper: 3 cohetes.', 'Fuego morado: rebota hasta 3 rivales. Súper: aturde 2 s.'] },
  istian: { b: 'Lanza un balón al rival más lejano; tarda 1,5 s en llegar. Sigue tirando al mismo rival hasta que cae.', br: 'Cualquier casilla', ba: 'all',
    s: 'Triple de fuego: aparece una canasta sobre el rival y le cae un balón de fuego que vale por tres.', sd: (A, L) => r(L >= 3 ? A * 304 / 44 : A * 3), sr: 'Cualquier casilla', sa: 'all', sc: [4, 6, 6],
    st: ['Desbloquea el súper Triple de fuego.', 'Tira cada 0,5 s, pero cada balón hace 44. El súper se carga con 6 balones.', 'El balón de fuego hace 304.'] },
  umbra: { b: 'Tiene dos modos que eliges al colocarla: zarpazo al rival que tiene pegado o disparo de sombra a 4 casillas.', br: 'Pegado (4 en francotiradora)',
    h: ['Sombras', 'Por cada ronda ya jugada, al empezar la ronda sale una sombra gris aliada más.'],
    st: ['Con sombras en el campo se mueve el doble de rápido.', 'Va más rápida por cada sombra viva (hasta 5 veces más).', 'Cuando cae una sombra, su siguiente ataque hace 30 más.'] },
  cromwan: { b: 'Da un espadazo al rival que tiene pegado.', br: 'Pegado', ba: cross(1),
    s: 'Rey del jardín: se hace más grande y sube varios niveles de carta durante unos segundos.', sd: (A, L) => '+' + (L >= 3 ? 10 : L >= 2 ? 7 : 5) + ' niveles', sr: 'Él (★2: y aliados de alrededor)', sa: L => L >= 2 ? selfAllies : self, sc: [5, 5, 6],
    st: ['Desbloquea el súper: +5 niveles durante 3 s.', '+7 niveles; los aliados de alrededor suben 1 nivel; escudo del 10 % (5 % a los aliados).', '+10 niveles durante 4,5 s y ataca cada 1,5 s. Se carga con 6 golpes.'] },
  barwinn: { b: 'Da un latigazo a las 3 casillas que tiene delante (la de enfrente y sus dos lados).', br: 'Las 3 de delante', ba: front3,
    s: '¡Salta, tigre!: da un paso atrás y su tigre salta por un aro hacia el rival de enfrente: lo paraliza y le muerde.', sd: (A, L) => (L >= 2 ? 160 : 120) + ' en total', sr: 'El de enfrente', sa: ['.x.', '.o.', '...'], sc: [8, 8, 6],
    h: ['El tigre', 'Ocupa una casilla: los rivales no pueden atacarlo ni pasar por ella. Mientras está fuera, Barwinn no ataca ni se mueve, pero recibe menos daño.'],
    st: ['Desbloquea el súper: paraliza 1,2 s y hace 120 de daño.', 'Paraliza 1,6 s y hace 160 de daño.', 'Con el tigre fuera recibe un 50 % menos de daño. El súper se carga con 6 golpes.'] },
  mauna: { b: 'Lanza una roca de lava. Si hay otro rival pegado al golpeado (no en diagonal), rebota en él, hasta 3 rivales. Si toca a 3, los quema 3 s (20 por segundo).', br: '2 casillas', ba: cross(2),
    s: 'Lluvia de meteoritos: el fuego empieza en 1 casilla (120), al segundo crece a 2×2 (80) y al otro a 3×3 (60). A cada rival solo le daña una vez.', sd: () => '120 / 80 / 60', sr: '1, luego 2×2 y 3×3', sa: zone(3), sc: [5, 5, 5],
    st: ['Desbloquea el súper Lluvia de meteoritos.', 'La primera roca de cada ronda rebota siempre en 3 rivales.', 'La roca siempre quema: 10 por segundo a 1 rival, 20 a 2 y 30 a 3.'] },
  artur: { b: 'Lanza su hacha. Cada quinta hacha se queda clavada y deja marcado al rival 3 s.', br: '3 casillas', ba: cross(3),
    s: 'Torbellino de espadas: hace 52 de daño en una zona de 2×2 y manda a los rivales al fondo de su campo.', sd: () => '52', sr: '2×2', sa: zone(2), sc: [4, 4, 4],
    h: ['Marca', 'El rival marcado recibe más daño de Artur y de sus aliados durante 3 s.'],
    st: ['Desbloquea el súper. La marca sube el daño un 10 %.', 'La marca sube el daño un 15 %.', 'La marca sube el daño un 20 %.'] },
  glop: { b: 'Pincha con el tenedor al rival que tiene pegado (cada 0,6 s). Si no tiene a nadie pegado, lanza un cuchillo a 2 casillas (53) que se queda clavado, y luego va a recogerlo.', br: 'Pegado (cuchillo: 2 casillas)', ba: cross(2),
    h: ['Maldición', 'Cada pinchazo de tenedor maldice al rival. Si un rival maldito cae, en su casilla aparece su sombra gris luchando en tu equipo (con su súper y habilidades) hasta que acaba la ronda.'],
    st: ['Las sombras tienen el 15 % de su vida y daño, sin estrellas.', 'Las sombras tienen el 25 % de su vida y daño.', 'Las sombras tienen las estrellas del rival.'] },
  dirk: { b: 'Lanza una ráfaga de 3 dagas (25 cada una). La tercera puede ser especial.', br: '2 casillas', ba: cross(2), bd: () => '25 por daga',
    h: ['Daga de la suerte', 'La tercera daga puede quemar (20 por segundo, 2 s), desangrar (daño doble), paralizar 1,5 s o explotar (20 a los rivales pegados al golpeado).'],
    st: ['Cada efecto especial sale un 20 % de las veces, y un 20 % no sale nada.', 'Siempre sale un efecto especial (25 % cada uno).', 'Al empezar la ronda y cada 8 s aparece un globo. Si tus personajes lo explotan, durante 3 s todas sus dagas son especiales.'] },
  eiv: { b: 'Dispara un rayo rojo desde la torreta de su ovni. Cada golpe seguido al mismo rival pega un 10 % más (hasta +30 %).', br: '3 casillas', ba: cross(3),
    s: 'Formación de ataque: salta una alerta roja sobre el rival con más vida, bajan 2 ovnis a sus lados y disparan a la vez con E.I.V.', sd: (A, L) => r(A * (L >= 3 ? 4.6 : L >= 2 ? 3.4 : 3)) + (L >= 3 ? ' (×4,6)' : L >= 2 ? ' (×3,4)' : ' (×3)'), sr: 'El rival con más vida, esté donde esté', sa: L => L >= 3 ? ['..a..', '.ata.', '.....', '.....', '..o..'] : ['.....', '.ata.', '.....', '.....', '..o..'],
    st: ['Desbloquea el súper Formación de ataque (daño triple).', 'Los ovnis pegan un 20 % más (×3,4).', 'Baja un tercer ovni detrás del rival (×4,6).'] },
  baltor: { b: 'Apunta con su cetro y lanza una calavera de fuego. Deja una brasa en la casilla que quema 10 por segundo durante 2 s a los rivales que la pisen.', br: '2 casillas', ba: cross(2),
    s: 'Puerta del infierno: golpea el suelo con el cetro y abre una grieta de fuego de 3×3 donde haya más rivales. Después quema 15 por segundo durante 3 s y los rivales dentro van más lentos.', sd: (A, L) => r(80 * A / 44) + ' + 15/s (3 s)', sr: 'Las 3×3 con más rivales', sa: ['.aaa.', '.ata.', '.aaa.', '.....', '..o..'],
    h: ['Los porteadores', 'Desde ★2. Al bajar del 40 % de vida, los 4 esqueletos que llevan su trono lo sueltan y salen a luchar desde su esquina (120 de vida y 16 de daño cada uno) hasta que acaba la ronda. Báltor se queda quieto en el trono, pero sigue atacando.'],
    st: ['Desbloquea el súper Puerta del infierno.', 'Los porteadores: al bajar del 40 % de vida, los 4 esqueletos sueltan el trono y luchan.', 'Rey de los condenados: cada aliado que cae le da +10 % de daño y un escudo del 10 % de su vida (máx. 3).'] },
  cerbi: { b: 'Cada ataque lo da una de sus 3 cabezas, por turnos (centro, izquierda, derecha). Muerde al rival de enfrente; las cabezas de los lados prefieren al rival de la diagonal de delante.', br: 'Pegado', ba: ['...', '.o.', '...'], bd: () => '36 por mordisco',
    s: '¡Cerbero, al pie!: salta hasta el rival con más vida y suelta un aullido triple que daña a los de alrededor. Después sus 3 cabezas escupen una bola de fuego cada una a un rival distinto (el más cercano) y lo queman.', sd: (A, L) => r(60 * A / 36) + ' + 3×' + r(30 * A / 36) + ' (+ 10/s, 2 s)', sr: 'Salto de hasta 3 casillas; aullido de 1 casilla', sa: ['.aaa.', '.ata.', '.aaa.', '.....', '..o..'], sc: [6, 5, 5],
    h: ['Hocico del infierno', 'Desde ★3. Los rivales quemados por Cerbi reciben un 15 % más de daño de todos tus personajes. Si uno muere quemado, el fuego salta a un rival que tenga pegado.'],
    st: ['Desbloquea el súper ¡Cerbero, al pie!', 'Cada ataque son 2 mordiscos de 2 cabezas distintas (el segundo, de 18). El súper se carga con 5 mordiscos.', 'Hocico del infierno: los quemados reciben un 15 % más de daño y el fuego salta al morir.'] },
  caros: { b: 'Pasa la guadaña en barrido por las 3 casillas que tiene delante y daña a todos los rivales que haya en ellas. Cada impacto carga el súper.', br: 'Las 3 casillas de delante', ba: front3,
    s: 'Fuego del Estigia: lanza una bola de fuego azul celeste al rival que tiene delante. Cuantos más personajes hayan caído en la ronda (de cualquier equipo), más daño hace.', sd: (A, L) => '50 + 50 por caído' + (L >= 3 ? ' + 10 por bajas de ambos' : L >= 2 ? ' + 10 por bajas del rival' : ''), sr: 'El rival que está atacando', sa: ['.t.', '.o.', '...'], sc: [9, 9, 9],
    st: ['Desbloquea el súper Fuego del Estigia (se carga con 9 impactos): 50 + 50 por cada caído en la ronda.', 'El súper suma +10 por cada rival que haya eliminado la víctima en toda la partida.', 'El súper suma +10 por cada rival que haya eliminado Caros en toda la partida.'] },
  yuki: { b: 'Lanza 2 shurikens de hielo seguidos; el segundo rebota a un rival pegado al objetivo si lo hay. Cada ataque carga el súper.', br: '3 casillas', ba: cross(3), bd: () => '26 por shuriken (2 por ataque)',
    s: 'Ventisca de cuchillas: gira sobre sí misma y lanza un anillo de shurikens que daña y ralentiza a todos los rivales cercanos.', sd: (A, L) => '×' + (L >= 2 ? '2' : '1,5') + (L >= 3 ? ' + congela 0,7 s' : ' + ralentiza 2 s'), sr: 'Alrededor de ella: 2 casillas (3 a ★3)', sa: ['aaaaa', 'aaaaa', 'aaoaa', 'aaaaa', 'aaaaa'], sc: [5, 5, 5],
    st: ['Desbloquea el súper Ventisca de cuchillas (se carga con 6 ataques): ×1,5 a 2 casillas y ralentiza 2 s.', 'La ventisca pega ×2.', 'La ventisca llega a 3 casillas y congela 0,7 s.'] },
  cryo: { b: 'Ráfaga de 3 balas heladas con sus dos metralletas: ralentizan al rival 1 s. Cada ataque carga el súper.', br: '3 casillas', ba: cross(3), bd: () => '16 por bala (3 por ráfaga)',
    s: 'Tormenta de hielo: descarga una tormenta por toda la fila o columna hacia el rival (hasta 5 casillas) que daña y ralentiza a todos los rivales en línea.', sd: (A, L) => '×' + (L >= 2 ? '3,75' : '3') + (L >= 3 ? ' + congela 0,7 s' : ' + ralentiza 2 s'), sr: 'La fila o columna hacia el rival, hasta 5 casillas', sa: ['..t..', '..a..', '..a..', '..a..', '..o..'], sc: [6, 6, 6],
    st: ['Desbloquea el súper Tormenta de hielo (se carga con 6 ataques): ×3 en línea y ralentiza 2 s.', 'La tormenta pega ×3,75.', 'La tormenta congela 0,7 s.'] },
  egis: { b: 'Puñetazo al rival que tiene pegado. El golpe suelta un estallido de luz en la casilla de detrás: daña a otro rival o cura a un aliado. Cada puñetazo carga el súper.', br: 'Pegado', ba: cross(1), bd: () => '62 (luz: 28 de daño o 25 de cura)',
    s: 'Muralla sagrada: levanta escudos de luz que paran los ataques básicos, a distancia y cuerpo a cuerpo. Los súpers y lo que cae del cielo sí pasan.', sd: (A, L) => (L >= 3 ? '3,5 s' : '2,5 s') + (L >= 2 ? ' + al acabar 60 de daño y 60 de cura' : ''), sr: 'Las 3 casillas de delante (★3: todo alrededor)', sa: ['aaa', '.o.', '...'], sc: [5, 5, 5],
    st: ['Desbloquea el súper Muralla sagrada (se carga con 5 puñetazos): 3 escudos delante durante 2,5 s.', 'Al acabar, los escudos estallan: 60 de daño a los rivales y 60 de cura a los aliados.', 'Los escudos rodean a Egis (1 casilla alrededor) y duran 3,5 s.'] },
  serafo: { b: 'Toca su lira y lanza una nota que atraviesa a todos los rivales en línea recta. Al tocar, los aliados de alrededor ganan 1 impacto de carga de su súper; los que no tienen súper se curan.', br: '2 casillas', ba: ['..x..', '.hxh.', 'xxoxx', '.hxh.', '..x..'], bd: () => '40 (atraviesa)',
    h: ['Obertura celestial', 'Al empezar la ronda provoca una explosión musical: todos sus aliados con súper empiezan ya con 2 impactos de carga.'],
    st: ['Al empezar la ronda, todos sus aliados con súper ganan 2 impactos de carga.', 'Su música cura 40 a los aliados sin súper; a los que tienen súper les carga 1 impacto y les cura 15.', 'Al empezar la ronda da a todos sus aliados un escudo del 10 % de su vida.'] },
  nimbo: { b: 'Sopla una nubecita al rival. Cada tercera nube es de tormenta y suelta un rayo a los rivales pegados al que golpea. Cada nube carga el súper.', br: '2 casillas', ba: cross(2), bd: () => '34 (tormenta: +17 a los pegados)',
    s: 'Panzazo celestial: vuela hasta el aliado con menos vida y cae de panza a su lado. Daña a los rivales de alrededor y deja una nube que cura a tus personajes.', sd: (A, L) => '60 y cura ' + (L >= 2 ? '30' : '20') + ' por segundo (' + (L >= 2 ? '4' : '3') + ' s)', sr: '3×3 casillas, al lado del aliado con menos vida', sa: ['aaa', 'aoa', 'aaa'], sc: [5, 5, 5],
    st: ['Desbloquea el súper Panzazo celestial (se carga con 5 nubes): 60 de daño y nube que cura 20 por segundo durante 3 s.', 'La nube dura 4 s y cura 30 por segundo.', 'Cabeza en las nubes: no le afecta nada del suelo y su primer panzazo de la ronda cura 100 al aliado.'] },
  gabriel: { b: 'Abraza en tres tiempos: primero a sus lados, luego las dos esquinas de delante y al cerrar los brazos la casilla de delante, que se lleva más daño. Si pilla a un aliado, lo cura un poco. Cada abrazo carga el súper.', br: 'Pegado', ba: ['ata', 'aoa', '...'], bd: () => 'Delante 60 · Lados y esquinas 30 · Cura 20',
    s: 'Flechazo: se arranca la flecha de la cabeza y la lanza en línea recta hasta el final del campo. Atraviesa a todos los rivales que pilla y los atrae hacia él. Habilidad «Remiendos»: una vez por ronda, al bajar de la mitad de vida, recupera un 20 %.', sd: (A, L) => '120' + (L >= 2 ? ' y aturde 1 s' : '') + (L >= 3 ? ' (3 flechas)' : ''), sr: 'La línea hacia el rival, hasta el final (★3: 3 líneas)', sa: ['..a..', '..a..', '..a..', '..t..', '..o..'], sc: [5, 5, 5],
    st: ['Desbloquea el súper Flechazo (se carga con 5 abrazos): 120 de daño en línea y atrae a los rivales.', 'El Flechazo aturde 1 s a los que atraviesa.', 'Lanza 3 flechas: por su línea y por las dos de al lado.'] },
  joki: { b: 'Su caja se da cuerda, tiembla y escupe por la boca una bola de juguete que bota hasta el rival. Cada ataque carga el súper.', br: '3 casillas', ba: cross(3), bd: () => '68',
    s: 'Mini Jokis: salen 3 mini Jokis saltando hacia el rival al que ataca (arriba, abajo o de lado) hasta el final del campo, uno en línea recta y otro por cada lado. Caen una casilla sí y otra no, alternados entre ellos, y aplastan al rival que pillen.', sd: (A, L) => '136 por aplastón' + (L >= 2 ? ' y aturde 1,5 s' : ''), sr: 'Hacia el rival que ataca: 3 líneas hasta el final del campo (★3: 5 líneas)', sa: ['..a..', '.a.a.', '..a..', '.a.a.', '..a..', '..o..'], sc: [4, 4, 4],
    st: ['Desbloquea el súper Mini Jokis (se carga con 4 ataques): 3 mini Jokis que hacen 136 de daño al caer.', 'Los mini Jokis aturden 1,5 s a quien aplastan.', 'Salen 5 mini Jokis, uno por línea.'] },
  plumbo: { b: 'Apunta medio segundo con su láser y dispara al rival más lejano que tenga en línea recta. A los que tiene pegados les hace la mitad de daño. Cada disparo carga el súper.', br: '5 casillas', ba: cross(5), bd: A => r(A) + ' (pegado: ' + r(A / 2) + ')',
    s: 'Tiro de gracia: aparece una mira sobre el rival con menos vida, esté donde esté, y le pega un disparo enorme. Si lo elimina, dispara una vez más. Habilidad «Paciencia»: por cada segundo que pasa sin moverse, sus disparos normales hacen un 5 % más de daño, hasta un 50 %. Si se mueve, vuelve a empezar.', sd: (A, L) => r(A * 2) + (L >= 3 ? ' (2-3 disparos)' : ''), sr: 'El rival con menos vida, en cualquier casilla del campo', sa: 'all', sc: [4, 4, 4],
    st: ['Desbloquea el súper Tiro de gracia (se carga con 4 disparos): 220 de daño al rival con menos vida; si cae, dispara una vez más.', 'La bala atraviesa a los rivales que haya en medio y les hace la mitad de daño.', 'Siempre dispara dos veces y, si elimina a alguien, una más.'] },
  treason: { b: 'Lanza 3 cartas en abanico, alternando rojas y negras. Las negras hacen más daño; las rojas hacen menos, pero curan al aliado con menos vida. Cada ataque carga el súper.', br: '3 casillas', ba: ['.aaa.', '.aaa.', '.axa.', '..o..'], bd: () => 'Negra 55 · Roja 37 y cura 25',
    s: 'Mano ganadora: lanza cartas doradas en las 8 direcciones con alcance infinito. Cada una se para en el primero que toca: a un rival le hace el doble de daño y a un aliado le cura el doble.', sd: (A, L) => '110 al rival o 50 de cura por carta' + (L >= 3 ? ' (dos manos)' : ''), sr: 'Las 8 direcciones, hasta el final del campo', sa: ['a.a.a', '.aaa.', 'aaoaa', '.aaa.', 'a.a.a'], sc: [6, 5, 5],
    st: ['Desbloquea el súper Mano ganadora (se carga con 6 ataques): 8 cartas doradas con alcance infinito.', 'Mano ganadora se carga con 5 ataques.', 'Lanza una segunda mano de 8 cartas doradas.'] },
  carl: { b: 'Lanza un dado en línea recta (delante, detrás o a los lados), hasta a 3 casillas, que se para en el primer rival que pilla. Desde ★2 lanza además otros 2 en las dos diagonales de esa dirección, pero para atacar tiene que tener a un rival en línea recta.', br: '3 casillas en cruz', ba: cross(3), bd: () => '40 por dado',
    s: 'La suerte está echada: tira un dado gigante y lanza tantos dados como el número que salga, cada uno a un rival distinto. Si se repite rival, los dados siguientes le hacen la mitad. Cada dado puede quemar o aturdir.', sd: (A, L) => '60 por dado (' + (L >= 3 ? '4-6' : L === 2 ? '2-6' : '1-6') + ' dados) + 50 % de quemar o aturdir', sr: 'Los rivales más cercanos, en todo el campo', sa: ['a.a.a', '.a.a.', '..o..'], sc: [5, 5, 5],
    st: ['Desbloquea el súper La suerte está echada (se carga con 5 ataques): de 1 a 6 dados de 60 de daño.', 'El básico lanza 2 dados más, en las dos diagonales de la dirección en la que ataca, y en el súper ya no puede salir el 1.', 'En el súper solo pueden salir el 4, el 5 y el 6.'] },
  syle: { b: 'Mueve una ficha distinta en cada ataque: peón (solo al rival), alfil (al rival y a sus diagonales), torre (toda la línea recta) y caballo (al rival y a otro en L). Cada jugada carga el súper.', br: '3 casillas', ba: cross(3), bd: () => '46 (alfil 37, torre 41)',
    s: 'Jaque mate: marca con una corona al rival con más vida y a los 2 s le cae encima un rey gigante. Si lo elimina, Syle recupera media carga.', sd: (A, L) => (L >= 3 ? '×5 + 69 a los de al lado y aturde 1,5 s' : '×4 + aturde 1 s a los de al lado'), sr: 'El rival con más vida, en todo el campo, y los que tenga al lado', sa: ['.....', '.aaa.', '.aaa.', '.aaa.', '.....'], sc: [6, 6, 6],
    st: ['Desbloquea el súper Jaque mate (se carga con 6 jugadas): 184 de daño y aturde 1 s a los de al lado.', 'Enroque: una vez por ronda, por debajo del 30 % de vida, se cambia de sitio con el aliado con más vida y gana un escudo del 25 % de su vida.', 'El rey hace 230 de daño, 69 a los de al lado, y los aturde 1,5 s.'] },
  glacius: { b: 'Dispara un obús al rival más lejano que tenga a tiro. Explota y hace la mitad de daño a las casillas de al lado. Cada ataque carga el súper.', br: '4 casillas', ba: cross(4), bd: () => '72 (36 al lado)',
    s: 'Decreto helado: cae un iceberg en la zona de 2×2 con más rivales, les hace daño y los ralentiza.', sd: (A, L) => '×' + (L >= 2 ? '3,25' : '2,5') + (L >= 3 ? ' + congela 1 s y suelo helado' : ' + ralentiza 2 s'), sr: 'La zona de 2×2 con más rivales, en todo el campo', sa: ['....', '.aa.', '.aa.', '....'], sc: [4, 4, 4],
    h: ['Golpe de gracia', 'Hace un 30 % más de daño a los rivales ralentizados o congelados.'],
    st: ['Desbloquea el súper Decreto helado (se carga con 4 ataques): iceberg 2×2, ×2,5 y ralentiza 2 s.', 'El iceberg pega ×3,25.', 'El iceberg congela 1 s y deja el suelo helado 3 s.'] },
  pyro: { sg: '5 s de fuego', b: 'Engancha a un rival con un chorro de fuego que pega cada 0,1 s. Cada golpe hace 1 de daño más que el anterior: 1, 2, 3… Cuanto más rato le queme, más duele. Si cambia de rival o le aturden, vuelve a empezar.', br: '2 casillas', ba: cross(2), bd: (A, L) => L >= 2 ? 'Empieza en 10 y sube 1' : 'Empieza en 1 y sube 1',
    s: 'Dame tu calor: les quita un 12 % de vida a los aliados que tiene alrededor (sin matarlos) y lanza una llamarada en línea hacia el rival que está quemando. Cuantos más aliados, más fuerte. Los que pilla se quedan ardiendo 3 s.', sd: (A, L) => L >= 3 ? '120 + el triple de la vida robada' : '120 + el doble de la vida robada', sr: 'Toda la línea, hacia donde esté atacando', sa: ['..a..', '..a..', '..a..', '..a..', '..o..'],
    st: ['Desbloquea el súper Dame tu calor.', 'Su chorro empieza ya haciendo 10 de daño por golpe.', 'El súper roba vida a los aliados que estén hasta a 2 casillas, y la llamarada hace el triple de lo robado.'] },
  terrer: { b: 'Le da un puñetazo al rival que tiene pegado. Cada puñetazo carga el súper.', br: 'Pegado', ba: cross(1),
    s: 'Enredadera: golpea el suelo y salen enredaderas debajo de un rival al azar, esté donde esté. Lo atrapan 2 s: ni se mueve ni ataca. A ★2 atrapa a 2 rivales y a ★3 a 4, pero durante 1,5 s.', sd: (A, L) => L >= 3 ? 'Atrapa a 4 (1,5 s)' : L >= 2 ? 'Atrapa a 2 (2 s)' : 'Atrapa a 1 (2 s)', sr: 'Cualquier rival del campo', sa: ['aaaaa', 'aaaaa', 'aaaaa', 'aaaaa', 'aaoaa'],
    h: ['Raíces profundas', 'Desde ★1. Cuanto más nivel tenga que su rival, más duele: 12,5 de daño más por cada nivel de carta de ventaja (25 a ★3). Si están al mismo nivel, hace su daño normal.'],
    st: ['Desbloquea el súper Enredadera y la pasiva Raíces profundas: 12,5 de daño más por cada nivel de ventaja.', 'La enredadera atrapa a 2 rivales. Si solo queda uno, atrapa a ese.', 'Atrapa a 4 rivales durante 1,5 s y Raíces profundas hace el doble.'] },
  ankor: { b: 'Se lanza con las garras por delante contra el rival más cercano y vuelve a su sitio. Con un aliado en medio no puede atacar. Cada placaje carga el súper.', br: '2 casillas', ba: cross(2),
    s: 'Abriendo aguas: un placaje más fuerte que atraviesa a los aliados.', sd: () => '200', sr: '2 casillas', sa: cross(2), sc: [4, 4, 4],
    st: ['Desbloquea el súper Abriendo aguas.', 'El súper cura 150 de vida al aliado que atraviesa.', 'El súper aturde al rival 1,5 s.'] },
  puff: { b: 'Sopla una bola de aire. Cada 3 soplidos, el rival retrocede una casilla. Cada soplido carga el súper.', br: '3 casillas', ba: cross(3),
    s: 'Devuelto al remitente: un remolino lo rodea 3 s y devuelve los disparos a quien los lanza. Puff se come una cuarta parte del daño de cada disparo. No para los golpes de los rivales pegados.', sd: () => 'El del disparo', sr: 'Alrededor de él', sa: ring(1, 'h'), sc: [5, 5, 5],
    st: ['Desbloquea el súper Devuelto al remitente.', 'El remolino también protege a los aliados de las 8 casillas de alrededor.', 'Los disparos vuelven con el doble de daño.'] },
  amonra: { b: 'Azota con sus vendas al rival. Cada golpe lo deja un 10 % más lento al moverse, hasta un 50 %. Cada latigazo carga el súper.', br: '2 casillas', ba: cross(2),
    s: 'Cámara sellada: encierra al rival en una pirámide. Dentro no se mueve ni ataca, pero recibe daño. Al reventar, hace a los demás rivales de alrededor parte del daño que se ha llevado el encerrado.', sd: (A, L) => r(A * 1.2), sr: '2 casillas', sa: cross(2), sc: [5, 5, 5],
    h: ['Eclipse', 'Desde ★1. Antes de la lucha sale un símbolo al azar: Ojo de Horus (30 %): escudo del 10 % de la vida a su equipo. Pluma de Shu (25 %): su equipo recarga un 30 % más rápido 4 s. Disco de Ra (15 %): deslumbra 3 s a todos los rivales. Nada (30 %).'],
    st: ['Desbloquea el súper Cámara sellada (2 s, la mitad del daño) y la pasiva Eclipse.', 'Encierra 2,25 s y devuelve el 60 % del daño.', 'Encierra 2,5 s y devuelve el 75 % del daño.'] },
  torvo: { b: 'Dispara por turnos con sus dos cañones al rival que tiene al lado. Cada cañonazo carga el súper.', br: '1 casilla', ba: cross(1),
    s: 'Nadie pasa: se mete 3 s en el caparazón. Recibe la mitad de daño y los rivales a 2 casillas o menos solo pueden atacarle a él. A los jefes no los provoca.', sd: (A, L) => L >= 2 ? r(A * .6) + ' por cañonazo' : 'Provoca 3 s', sr: '2 casillas alrededor', sa: ring(2), sc: [4, 4, 4],
    h: ['Detrás de mí', 'Desde ★1. El aliado que está justo detrás de él recibe un 20 % menos de daño.'],
    st: ['Desbloquea el súper Nadie pasa y la pasiva Detrás de mí.', 'Dentro del caparazón, sus cañones disparan a los rivales de alrededor.', 'Al salir, devuelve a los rivales de alrededor la mitad del daño que ha parado.'] },
  lumo: { b: 'Su bombilla lanza un rayo de luz. A los rivales deslumbrados les hace un 20 % más de daño. Cada rayo carga el súper.', br: '3 casillas', ba: cross(3),
    s: 'Destello: un fogonazo que daña a los rivales de alrededor y los deja deslumbrados. Mientras dura, sus básicos pueden fallar: no hacen nada y sale «¡Fallido!». Sus súpers no fallan.', sd: A => r(A * 80 / 45), sr: '2 casillas alrededor', sa: ring(2), sc: [4, 4, 4],
    st: ['Desbloquea el súper Destello: la mitad de los básicos fallan durante 3 s.', 'Falla el 60 % de los básicos.', 'Falla el 70 % de los básicos y dura 4 s.'] },
  datura: { b: 'Del suelo sale una mano bajo el rival: le hace daño y lo deja un 25 % más lento durante 1 s. Cada mano carga el súper.', br: '3 casillas', ba: cross(3),
    s: 'No me mires a mí: salen sombras entre los rivales. Durante 2 s, los rivales que estén a 2 casillas o menos solo pueden atacarlas a ellas. Cada sombra aguanta 150 de daño. A los jefes no los provoca.', sd: (A, L) => L >= 2 ? r(A) + ' al explotar' : 'Provoca 2 s', sr: 'Cualquier casilla', sa: 'all', sc: [8, 8, 8],
    h: ['Manos largas', 'Desde ★1. La primera vez en cada ronda que un rival se le pega, sus cuatro manos de sombra lo agarran y lo dejan quieto 1,5 s.'],
    st: ['Desbloquea el súper No me mires a mí (2 sombras) y la pasiva Manos largas.', 'Las sombras explotan al irse o al romperse y hacen daño alrededor.', 'Salen 3 sombras y la explosión aturde 1 s.'] },
  dionea: { b: 'Dispara un rayo verde con la gema de su bastón. Cada rayo carga el súper.', br: '3 casillas', ba: cross(3),
    s: 'Hora de comer: de debajo del rival con menos vida (en porcentaje) sale una planta carnívora gigante que se lo traga 2 s. Dentro no puede hacer nada y recibe 4 mordiscos: solo la planta le hace daño, pero sus aliados pueden curarlo.', sd: A => r(A * .8) + ' × 4', sr: 'Cualquier casilla', sa: 'all', sc: [5, 5, 5],
    st: ['Desbloquea el súper Hora de comer.', 'Si al acabar le queda menos del 10 % de la vida, la planta se lo come.', 'Se lo come si le queda menos del 15 % de la vida.'] },
  cali: { b: 'Lanza una semilla que germina al chocar con el rival. Cada semilla carga el súper.', br: '3 casillas', ba: cross(3),
    s: 'Segunda primavera: planta un brote durante 4 s en el aliado con menos vida (en porcentaje). Si cae con el brote puesto, renace en el sitio con un 25 % de su vida. Cada aliado solo puede renacer una vez por ronda. Si ya han renacido todos, cura un 15 % al que menos vida tenga.', sd: (A, L) => L >= 3 ? 'Renace con el 40 %' : 'Renace con el 25 %', sr: 'Cualquier aliado del campo', sa: ['hhhhh', 'hhhhh', 'hhhhh', 'hhhhh', 'hhohh'],
    st: ['Desbloquea el súper Segunda primavera: el aliado que cae con el brote renace con un 25 % de su vida.', 'Si el brote no se usa, a los 4 s florece y le cura un 15 % de su vida.', 'Renace con un 40 % de su vida y empuja una casilla a los rivales de alrededor.'] },
  willson: { b: 'Coge un plato de su bandeja y lo lanza como un disco contra el rival.', br: '2 casillas', ba: cross(2),
    s: '¡Marchando un café!: sirve un café al aliado con menos vida (en porcentaje), esté donde esté. Le cura un 25 % de su vida y le da +25 % de velocidad de ataque durante 3 s.', sd: (A, L) => L >= 3 ? 'Cura 25 % a 2 aliados' : 'Cura 25 %', sr: 'Cualquier aliado del campo', sa: ['hhhhh', 'hhhhh', 'hhhhh', 'hhhhh', 'hhohh'],
    h: ['Galleta rota', 'Desde ★2. Cuando cae se desmigaja y deja 3 migas en casillas libres de alrededor. El aliado que pise una se cura un 10 % de su vida.'],
    st: ['Desbloquea el súper ¡Marchando un café!', 'Galleta rota: al caer deja 3 migas que curan un 10 %.', 'El café se sirve a los 2 aliados con menos vida.'] },
  dollix: { b: 'Su brazo sale disparado con un muelle y golpea al rival.', br: '2 casillas', ba: cross(2),
    s: 'Hilos de marioneta: lanza sus hilos al rival al que está atacando; al darle se sueltan y lo controla 3 s. Mientras dura, ese rival lucha para tu equipo: va hacia sus propios aliados y les pega en cuanto los tiene a tiro. Al jefe solo lo controla la mitad de tiempo.', sd: () => '3 s de control', sr: 'El rival al que ataca', sa: cross(2, 'a'),
    h: ['Juguete roto', 'Desde ★2. Cuando cae, su cabeza estalla en chispas y aturde 1 s a los rivales que tiene pegados.'],
    st: ['Desbloquea el súper Hilos de marioneta.', 'Juguete roto: al caer aturde 1 s a los rivales pegados.', 'Los golpes del rival controlado a sus aliados hacen un 25 % más.'] },
  maxer: { b: 'Lanza uno de los discos de sus brazos con un barrido.', br: '3 casillas', ba: cross(3),
    s: 'Salida lanzada: se convierte en coche y cruza a toda velocidad su columna o su fila hasta el rival más lejano, atropellando a todos los que hay en medio. Va por su columna si hay algún rival en ella; si no, por su fila. Acaba detrás del último.', sd: A => r(A / 55 * 130) + ' a cada uno', sr: 'Su columna o su fila', sa: ['...x...', '...x...', '...x...', 'xxxoxxx', '...x...', '...x...', '...x...'],
    h: ['Pista libre', 'Con el súper cargado y sin rivales en su columna ni en su fila, corre mucho más rápido a ponerse en línea con el rival más cercano.'],
    st: ['Desbloquea el súper Salida lanzada.', 'El disco hace más daño cuanto más lejos está el rival: 100 % a 1 casilla, 120 % a 2 y 145 % a 3.', 'Por cada rival atropellado gana +12 % de daño y de velocidad de ataque durante 4 s (hasta +48 %).'] },
  sise: { b: 'Lanza una serpiente recta (40 al primer rival) y 2 plumas en zigzag que se cruzan: la blanca hace 35 y cura un 10 % a un aliado; la negra hace 52. No atraviesan.', br: '3 casillas (plumas: 4)', ba: cross(3),
    s: 'Vuelo del sinsajo: lanza la serpiente y las plumas en línea recta. La serpiente aturde 2 s al primer rival; las plumas atraviesan a todos: la blanca hace 50 y cura a los aliados, la negra hace 75.', sd: A => r(SISE_K(A) * 50) + ' / ' + r(SISE_K(A) * 75), sr: '3 casillas en línea', sa: fwdLine(3),
    h: ['Muda de piel', 'Una vez por ronda, al bajar del 30 % de vida, deja su piel como señuelo durante 1,5 s y retrocede. Mientras, ni la pueden atacar ni ataca, y se cura un 10 % (hasta el 50 % a ★2).'],
    st: ['Desbloquea el súper Vuelo del sinsajo.', 'La muda la deja como mínimo al 50 % de vida.', 'El súper lanza además una pluma blanca y otra negra por las diagonales.'] },
  batisko: { b: 'Dispara un torpedo dentro de una burbuja que da 1 punto de presión al rival. Con 3 puntos (2 a ★2) el rival implosiona: recibe 60 más y va más lento 1 s.', br: '2 casillas', ba: cross(2),
    s: 'Inundación: convierte en lago la zona con más rivales durante 4 s. Dentro van un 40 % más lentos y ganan 1 punto de presión por segundo. Si Batisko entra, se sumerge 1,5 s y no le pueden atacar.', sd: () => '+1 presión por segundo', sr: '3×3 (4×4 a ★2)', sa: L => zone(L >= 2 ? 4 : 3),
    h: ['Muestras', 'Cada rival que elimina le da +5 % de daño para toda la partida (máximo 3 muestras).'],
    st: ['Desbloquea el súper Inundación (lago de 3×3).', 'Lago de 4×4 y la implosión salta con 2 puntos de presión.', 'La implosión suelta esquirlas de cristal a los rivales pegados (30 cada una).'] },
  feiron: { b: 'Escupe un chorro de tinta: el rival golpeado se mueve un 30 % más lento durante 2 s.', br: '3 casillas', ba: cross(3),
    s: 'A la olla: se mete 2 s en su olla. Dentro no se mueve ni ataca, pero recibe la mitad de daño. Si sale vivo, se cura 100 y salpica agua hirviendo a todos los rivales a 2 casillas o menos: les quema 3 s (30 por segundo).', sd: () => '30 por segundo', sr: 'Hasta 2 casillas alrededor', sa: ring(2),
    st: ['Desbloquea el súper A la olla.', 'El súper le cura 150.', 'Al empezar la ronda y cada 7 s aparece un ingrediente en tu lado del campo. Tus personajes lo recogen al pisarlo: sal (+10 % de daño 3 s), patata (su siguiente básico paraliza 2 s) o pimentón (el siguiente básico retrasa 0,5 s la recarga del rival).'] },
  nelu: { b: 'Lanza su flor de loto, que flota hasta el rival. Al golpear suelta 4 pétalos por las diagonales: 30 de daño a los rivales y 30 de curación a los aliados. Cada pétalo que choca suelta otros 4 en cruz.', br: '3 casillas', ba: cross(3),
    s: 'Jardín de loto: hace brotar flores gigantes de 2×2 (la primera donde hay más rivales) que explotan a los 0,2 s: 100 de daño a los rivales y 80 de curación a los aliados.', sd: A => r(A * 100 / 75), sr: '2×2 por flor', sa: zone(2),
    st: ['Desbloquea el súper Jardín de loto (2 flores).', 'Salen 3 flores.', 'Cada flor explota en una zona de 2×3.'] },
  kogi: { b: 'Dispara 3 rayos azules a la vez: 2 en diagonal y 1 recto que llega a 2 casillas. No atraviesan. Dispara hacia delante y, si ahí no hay nadie, hacia un lado o hacia atrás.', br: '2 diagonales y 2 rectas (hacia cualquier lado)', ba: ['..x..', '.xxx.', '..o..', '.....', '.....'],
    h: ['Casillas doradas', 'Cada cierto tiempo una casilla al azar del campo se vuelve dorada durante 8 s: daña a los rivales que estén encima y cura a tus personajes. Siguen aunque caiga Kogi y puede haber varias a la vez.'],
    st: ['Cada 3,8 s, 1 casilla dorada: 30 de daño por segundo a rivales y 20 de curación por segundo a aliados.', 'Cada 3,5 s salen 2 casillas doradas.', 'Curan 30 y dañan 40 por segundo, y tus personajes encima cargan el súper el doble de rápido.'] },
  duno: { b: 'Lanza a Zip, su chispa roja, en línea recta. Cada 5 golpes al mismo rival provoca una reacción en cadena.', br: '3 casillas', ba: cross(3),
    h: ['Reacción en cadena', 'Paraliza al rival y un rayo rojo salta a los rivales pegados a él (no en diagonal), uno tras otro, y también los paraliza.'],
    st: ['Cada 5 golpes al mismo rival: parálisis en cadena de 0,8 s.', 'La parálisis dura 2 s.', 'Los rivales encadenados se queman mientras están paralizados (30 por segundo).'] },
  barny: { b: 'Suelta ondas de eco a las 8 casillas que le rodean: dañan a los rivales y curan 25 a los aliados.', br: 'Las 8 de alrededor', ba: ring(1),
    h: ['Murciélagos', 'Al empezar la ronda sale un murciélago por cada columna desde tu última fila. Si cruza a un aliado, le baja la recarga y le cura; si cruza a un rival, le hace daño.'],
    st: ['Murciélagos a 1 casilla por segundo: 60 de daño a rivales; a aliados, −0,25 s de recarga y 15 % de curación. La recarga nunca baja de 0,2 s.', 'Van más rápido (1,5 casillas por segundo) y a los 5 s sale una segunda tanda roja (80 de daño).', 'A los 5 s más sale una tercera tanda morada (100 de daño).'] },
};

// ---- dibujo SVG de un alcance ----
const COL = { x: '#e5484d', a: '#ff9f43', t: '#e5484d', h: '#33b86b', o: '#2f6fd6', '.': '#eef0f4' };
export function areaSvg(p, L = 1) {
  if (typeof p === 'function') p = p(L);
  if (!p) return '';
  if (p === 'all') p = ['xxxxx', 'xxxxx', 'xxxxx', 'xxxxx', '..o..'];
  const H = p.length, W = Math.max(...p.map(s => s.length)), cs = Math.max(6, Math.min(13, Math.floor(70 / Math.max(W, H)))), g = 1.5;
  let s = `<svg class="farea-g" viewBox="0 0 ${W * cs} ${H * cs}" width="${W * cs}" height="${H * cs}">`;
  p.forEach((row, y) => [...row].forEach((ch, x) => {
    const X = x * cs + g / 2, Y = y * cs + g / 2, w = cs - g;
    s += `<rect x="${X}" y="${Y}" width="${w}" height="${w}" rx="${cs * .18}" fill="${COL[ch] || COL['.']}"/>`;
    if (ch === 'o') s += `<circle cx="${X + w / 2}" cy="${Y + w / 2}" r="${w * .28}" fill="#fff"/>`;
    if (ch === 't') s += `<circle cx="${X + w / 2}" cy="${Y + w / 2}" r="${w * .3}" fill="none" stroke="#fff" stroke-width="${Math.max(1, w * .12)}"/><circle cx="${X + w / 2}" cy="${Y + w / 2}" r="${w * .08}" fill="#fff"/>`;
  }));
  return s + '</svg>';
}
// ---- iconos (sin emojis) ----
const ic = (d, fill = 'none') => `<svg class="fic" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const FICON = {
  vida: ic('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', 'currentColor'),
  basico: ic('<path d="M14.5 3.5l6 6M4 20l9-9M13 4l7 7-3 1-5-5z"/>'),
  super: ic('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', 'currentColor'),
  habil: ic('<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>', 'currentColor'),
  estrella: ic('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>', 'currentColor'),
  dano: ic('<path d="M12 2l2 6 6-2-4 5 5 3-6 1 1 6-4-4-4 4 1-6-6-1 5-3-4-5 6 2z"/>'),
  recarga: ic('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'),
  carga: ic('<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 11v2M7 10v4M11 10v4"/>'),
  alcance: ic('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>'),
};
// ---- leyenda ----
export const FLEGEND = `<div class="flegend">
  <div class="fl-row"><span class="fl-sw" style="background:${COL.o}"><i></i></span>El personaje</div>
  <div class="fl-row"><span class="fl-sw" style="background:${COL.x}"></span>Casillas a las que ataca</div>
  <div class="fl-row"><span class="fl-sw" style="background:${COL.t}"><b></b></span>Centro del impacto</div>
  <div class="fl-row"><span class="fl-sw" style="background:${COL.a}"></span>Zona que también recibe daño</div>
  <div class="fl-row"><span class="fl-sw" style="background:${COL.h}"></span>Aliados, curación o invocación</div>
  <p>La fila de arriba del dibujo es la que mira hacia los rivales. Nadie ataca en diagonal salvo que el dibujo lo muestre.</p>
  <div class="fl-ics"><span>${FICON.dano}Daño</span><span>${FICON.recarga}Recarga (segundos entre ataques)</span><span>${FICON.carga}Golpes para cargar el súper</span></div>
</div>`;
