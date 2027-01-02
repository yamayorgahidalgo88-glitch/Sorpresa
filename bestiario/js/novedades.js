/* GREVOS · NOVEDADES (historial por versiones) y META (los personajes por su media en el torneo). Se pide solo al abrir la ventana.
   Para una versión nueva: añadirla ARRIBA de V, y cambiar NEWS.v en game.js para que salga sola una vez. Nada de lo que aún es solo de desarrollo.
   V: [versión, nombre es, nombre en, [[icono, es, en, [caras]?], …]] */
export const V = [
  ['0.28.7', 'Mazo listo', 'Deck ready', [
    ['cartas', 'Cambiar de mazo es más fácil: toca su número y ya está en uso. Hemos quitado el botón de guardar.', 'Switching decks is easier: tap its number and it’s in use. We’ve removed the save button.']]],
  ['0.28.6', 'Más por tu elixir', 'More for your elixir', [
    ['espada', 'Sevora y Clomny valían su coste a medias y suben. Sevora: 880 de vida y 105 de daño. Clomny: 880 de vida y 40 de daño por martillo.', 'Sevora and Clomny weren’t quite worth their cost, so they get a boost. Sevora: 880 health and 105 damage. Clomny: 880 health and 40 damage per hammer.', ['sevora', 'clomny']],
    ['corona', 'Meta actualizado con sus nuevos puestos.', 'Meta updated with their new spots.']]],
  ['0.28.5', 'Fuera del agua', 'Out of the water', [
    ['dado', 'Arreglado: si la ronda acababa con Batisko sumergido, se quedaba hundido en el suelo en la ronda siguiente.', 'Fixed: if a round ended while Batisko was underwater, he stayed sunk into the floor in the next round.', ['batisko']]]],
  ['0.28.4', 'Cara a cara', 'Face to face', [
    ['ver', 'Los personajes se ven mucho más nítidos en el inicio y en la batalla.', 'Characters look much sharper on the home screen and in battle.'],
    ['foto', 'Fotos de perfil nuevas para todos los personajes y skins: ahora se les ve bien la cara.', 'New profile photos for every character and skin: now you can really see their faces.', ['cromwan', 'artur', 'rix']]]],
  ['0.28.3', 'Meta al día', 'Meta update', [
    ['corona', 'Meta actualizado: hemos repetido el torneo por equipos y las coronas cambian de manos.', 'Updated Meta: we ran the team tournament again and the crowns have changed hands.', ['osko', 'glacius', 'serafo']]]],
  ['0.28.2', 'Francotirador con calma', 'Easy, sniper', [
    ['dado', 'El francotirador (historia de Juguetes rotos): los muñecos tardan mucho más en disparar y unas flechas rojas te dicen dónde está cada uno.', 'The sniper (Broken Toys story): the toys take much longer to shoot, and red arrows show you where each one is.', ['plumbo']]]],
  ['0.28.1', 'Debajo de la cama', 'Under the bed', [
    ['dado', 'Escapar de la casa (historia de Juguetes rotos): la cama ya se puede levantar para mirar debajo.', 'Escape the house (Broken Toys story): you can now lift the bed and look underneath.', ['joki']]]],
  ['0.28', 'De plaza en plaza', 'From plaza to plaza', [
    ['ver', '5 plazas nuevas para tu zona social: Superhéroes, Histórica, Olimpo, Salvaje Oeste y Musical. Salen en el laboratorio, con la llave de su colección.', '5 new plazas for your social area: Superheroes, Historic, Olympus, Wild West and Music. You get them in the lab, with their collection’s key.'],
    ['reloj', 'Tu cuenta es la misma en todos tus móviles: calendario, skins, plaza y todo lo demás. Eso sí, solo se puede jugar en uno a la vez.', 'Your account is the same on all your phones: calendar, skins, plaza and everything else. You can only play on one at a time, though.'],
    ['foto', 'Si ya tienes cuenta, entras directamente desde la primera pantalla.', 'If you already have an account, you can sign in right from the first screen.']]],
  ['0.27', 'Juguetes rotos', 'Broken Toys', [
    ['frase', 'Historia de Juguetes rotos: 10 niveles con Joki, Plumbo y Gabriel.', 'Broken Toys story: 10 levels with Joki, Plumbo and Gabriel.', ['joki', 'plumbo', 'gabriel']],
    ['dado', '7 minijuegos nuevos: escapa de la casa, asusta a los gatos, apunta como un francotirador…', '7 new minigames: escape the house, scare the cats, aim like a sniper…'],
    ['espada', 'El último nivel de todas las historias es ahora una defensa por rondas: coloca durante el combate y que nadie pise tu última fila.', 'The last level of every story is now a defense in rounds: place your team during battle and don’t let anyone step on your last row.']]],
  ['0.26', 'La gran puesta a punto', 'The big tune-up', [
    ['calendario', 'Calendario nuevo: cada premio se ve entero y, al recogerlo, sale su pantalla.', 'New calendar: every prize is easy to see and gets its own screen when you collect it.'],
    ['foto', 'Fotos de perfil más grandes en todos los marcos y nombres de neón que se leen bien.', 'Bigger profile photos in every frame, and neon names you can actually read.'],
    ['corona', 'Esta ventana: el historial de versiones y la Meta, con los mejores personajes.', 'This window: the version history and the Meta, with the best characters.'],
    ['espada', 'Rix, Peipo y Feirón vienen más fuertes.', 'Rix, Peipo and Feirón come back stronger.', ['rix', 'peipo', 'feiron']],
    ['lista', 'Al acabar la partida, las estadísticas suman todo lo que ha hecho cada personaje.', 'After a match, the stats add up everything each character did.'],
    ['ver', 'Los Soldados de las Nieves tienen su castillo de hielo de fondo, y la biblioteca de historias, fotos nuevas.', 'The Snow Soldiers have their ice castle as a background, and the story library has new pictures.', ['yuki', 'cryo', 'glacius']]]],
  ['0.25', 'Menos jefes, más juegos', 'Fewer bosses, more games', [
    ['dado', '13 minijuegos nuevos en el modo historia en lugar de los jefes de mitad de camino.', '13 new minigames in story mode instead of the mid-way bosses.'],
    ['ver', 'Finales de partida, menú y botón de modo con marcos nuevos.', 'New frames for the end of the match, the menu and the mode button.'],
    ['reloj', 'El juego va más fluido: modelos ligeros y calidad automática según tu móvil.', 'Smoother game: lighter models and automatic quality for your phone.'],
    ['diana', 'El súper de Joki va hacia el rival al que ataca.', 'Joki’s super now goes towards the rival under attack.', ['joki']]]],
  ['0.24', 'Rugidos y motores', 'Roars and engines', [
    ['frase', 'Historia de La Manada Salvaje: 10 niveles.', 'The Wild Pack story: 10 levels.', ['tanko', 'denton', 'rix']],
    ['frase', 'Historia de Circuito Prime: 10 niveles.', 'Circuit Prime story: 10 levels.', ['maxer', 'dollix', 'eiv']],
    ['foto', 'Fondos dibujados nuevos en todas las historias.', 'New hand-drawn backgrounds in every story.'],
    ['espada', 'Mory también dispara hacia los lados.', 'Mory can also shoot sideways.', ['tanko']],
    ['huella', 'La plaza celebra los cumpleaños de los personajes.', 'The plaza celebrates the characters’ birthdays.'],
    ['diana', 'Las casillas de los dos campos casan en todos los estadios.', 'The tiles of both halves line up in every stadium.']]],
  ['0.23', 'Paciencia y puntería', 'Patience and aim', [
    ['espada', 'Llega Plumbo, el francotirador de los Juguetes rotos.', 'Plumbo arrives, the sniper of the Broken Toys.', ['plumbo']],
    ['frase', 'Historia de Los Condenados: 10 niveles.', 'The Damned story: 10 levels.', ['caros', 'baltor', 'cerbi']],
    ['frase', 'Historia de Guardianes de Piedra: 10 niveles.', 'Stone Guardians story: 10 levels.', ['rogue', 'pomona', 'cromwan']],
    ['ver', 'El juego entero, revisado en inglés.', 'The whole game, reviewed in English.']]],
  ['0.22', 'La plaza cobra vida', 'The plaza comes alive', [
    ['reloj', 'En la plaza se hace de noche de verdad, con farolas; también llueve y nieva.', 'Real night falls on the plaza, with street lamps; it also rains and snows.'],
    ['huella', 'Los personajes juegan, bailan, compran, leen el tablón y montan espectáculos.', 'Characters play, dance, shop, read the board and put on shows.'],
    ['estrella', 'Pase de temporada de 100 niveles, con llaves del laboratorio entre los premios.', '100-level season pass, with laboratory keys among the prizes.'],
    ['ver', 'Panel de modos, botones y tienda con diseño nuevo.', 'New look for the mode panel, the buttons and the shop.']]],
  ['0.21', 'Cada uno en su estadio', 'Everyone has a stadium', [
    ['escudo', '14 estadios más, cada uno con su música.', '14 more stadiums, each one with its own music.'],
    ['cambio', 'En las partidas online, medio campo es tu estadio y el otro medio, el de tu rival.', 'In online matches, half the field is your stadium and the other half is your rival’s.'],
    ['foto', 'Elige tu estadio favorito en Personalizar.', 'Choose your favourite stadium in Customize.'],
    ['calendario', 'Calendario del mes: un premio por cada día que entras.', 'Monthly calendar: a prize for each day you play.'],
    ['llave', 'Las llaves ya no dan monedas y lo que ya tienes deja de salir.', 'Keys no longer give coins, and what you already own stops coming out.'],
    ['cartas', 'El Draft baja a 100 monedas.', 'Draft now costs 100 coins.']]],
  ['0.20', 'Guerra de clanes', 'Clan war', [
    ['huella', 'Abre la plaza: tus personajes pasean, charlan y se visitan.', 'The plaza opens: your characters stroll, chat and visit each other.'],
    ['escudo', 'Salón del clan y guerra de clanes por la conquista del mapa.', 'Clan hall and clan war to conquer the map.'],
    ['frase', 'Más de mil conversaciones: una propia para cada pareja de personajes.', 'More than a thousand conversations: one for every pair of characters.'],
    ['frase', 'Historia de El Gran Circo.', 'The Grand Circus story.', ['clomny', 'barwinn', 'dirk']],
    ['frase', 'Historia de Los celestiales.', 'The Celestials story.', ['egis', 'serafo', 'nimbo']],
    ['medalla', 'Misiones de maestría de diamante, que también avanzan en el torneo diario.', 'Diamond mastery missions, which also progress in the daily tournament.'],
    ['reloj', 'Servidores nuevos y más rápidos.', 'New, faster servers.']]],
  ['0.19', 'Navidad en GREVOS', 'Christmas in GREVOS', [
    ['espada', 'Llegan Serafo y Nimbo: Los celestiales están completos.', 'Serafo and Nimbo arrive: The Celestials are complete.', ['serafo', 'nimbo']],
    ['llave', 'Regalo de Navidad: tres llaves para todos.', 'Christmas gift: three keys for everyone.'],
    ['musica', 'Colección Musical y Colección Histórica en el laboratorio.', 'Music Collection and Historic Collection in the laboratory.'],
    ['ver', 'Tutorial nuevo para quien empieza.', 'New tutorial for beginners.'],
    ['espada', 'Suben los siete personajes más flojos.', 'The seven weakest characters get stronger.']]],
  ['0.18', 'Hagan juego', 'Place your bets', [
    ['dado', 'Llega Carl con sus dados: Los Reyes del Casino están completos.', 'Carl and the dice arrive: The Casino Kings are complete.', ['carl']],
    ['frase', 'Historia de Los Reyes del Casino.', 'The Casino Kings story.', ['syle', 'treason', 'carl']],
    ['frase', 'Historia de Soldados de las Nieves.', 'Snow Soldiers story.', ['yuki', 'cryo', 'glacius']],
    ['lista', 'El modo historia es ahora una biblioteca en 3D.', 'Story mode is now a 3D library.'],
    ['escudo', 'Los 7 primeros estadios, cada uno con su música.', 'The first 7 stadiums, each with its own music.'],
    ['estrella', 'Colección de Superhéroes en el laboratorio.', 'Superhero Collection in the laboratory.']]],
  ['0.17', 'Se abre el laboratorio', 'The laboratory opens', [
    ['llave', 'Laboratorio para todos: consigue llaves y abre colecciones de skins, emojis y marcos.', 'Laboratory for everyone: earn keys and open collections of skins, emojis and frames.'],
    ['espada', 'Cinco personajes nuevos: Egis, Syle, Treason, Joki y Gabriel.', 'Five new characters: Egis, Syle, Treason, Joki and Gabriel.', ['egis', 'syle', 'treason', 'joki', 'gabriel']],
    ['frase', 'Historia de Los de las Profundidades.', 'The Deep Ones story.', ['jaspe', 'barny', 'batisko']],
    ['medalla', 'Maestrías de diamante.', 'Diamond masteries.']]],
  ['0.16', 'Skins de verdad', 'Real skins', [
    ['foto', 'Skins con modelo y efectos propios, como Rix Faraón, Feirón Kraken y Kogi Lunar.', 'Skins with their own model and effects, like Pharaoh Rix, Kraken Feirón and Lunar Kogi.', ['rix', 'feiron', 'kogi']],
    ['calavera', 'Jefe del club: una vida enorme que se quita entre todos.', 'Club boss: a huge health bar you take down together.'],
    ['lista', 'Historial de tus 10 últimas partidas; en clasificatoria puedes copiar el mazo del rival.', 'History of your last 10 matches; in ranked you can copy your rival’s deck.'],
    ['corona', 'Copas protegidas si el juego falla en mitad de una partida.', 'Your trophies are protected if the game fails mid-match.']]],
  ['0.15', 'Érase una vez', 'Once upon a time', [
    ['frase', 'Empieza el modo historia, con diálogos, puzles y estrellas.', 'Story mode begins, with dialogue, puzzles and stars.'],
    ['espada', 'Llegan los hermanos de las nieves: Yuki y Cryo.', 'The snow duo arrives: Yuki and Cryo.', ['yuki', 'cryo']],
    ['cambio', 'El juego, también en inglés.', 'The game, now in English too.']]],
  ['0.14', 'Almas en pena', 'Lost souls', [
    ['calavera', 'Llegan Caros y Báltor desde el inframundo.', 'Caros and Báltor arrive from the underworld.', ['caros', 'baltor']],
    ['ver', 'Pantallas de carga nuevas.', 'New loading screens.']]],
  ['0.13', 'Pista y platos', 'Tracks and dishes', [
    ['espada', 'Cuatro personajes nuevos: Maxer 2.0, Dollix, Willson y E.I.V.', 'Four new characters: Maxer 2.0, Dollix, Willson and E.I.V.', ['maxer', 'dollix', 'willson', 'eiv']],
    ['estrella', 'Pase de temporada con diseño nuevo.', 'Season pass with a new look.'],
    ['reloj', 'Barra para avanzar y retroceder en las repeticiones.', 'A bar to skip back and forth in replays.'],
    ['diana', 'Fichas nuevas, con el dibujo del alcance de cada ataque.', 'New character sheets, with a drawing of the range of each attack.']]],
  ['0.12', 'Un jefe cada día', 'A boss every day', [
    ['calavera', 'El jefe cambia cada día, con intentos sin límite y premios que se acumulan.', 'The boss changes every day, with unlimited attempts and prizes that add up.'],
    ['espada', 'Llegan Batisko y Sise.', 'Batisko and Sise arrive.', ['batisko', 'sise']],
    ['reloj', 'Los súpers salen al instante.', 'Supers fire instantly.']]],
  ['0.11', 'Pulpo a la olla', 'Octopus in the pot', [
    ['espada', 'Llega Feirón, con su tinta y su olla.', 'Feirón arrives, with ink and a cooking pot.', ['feiron']],
    ['ver', 'Efectos en 3D: salpicaduras, charcos y láseres.', '3D effects: splashes, puddles and lasers.']]],
  ['0.10', 'La gran semana', 'The big week', [
    ['espada', 'Llegan Duno, Barwinn, Crowan, Artur, Mauna, Dirk, Kogi y Nelu.', 'Duno, Barwinn, Crowan, Artur, Mauna, Dirk, Kogi and Nelu arrive.', ['duno', 'barwinn', 'cromwan', 'artur', 'mauna', 'dirk', 'kogi', 'nelu']],
    ['medalla', 'Más tríos completos, cada uno con su maestría.', 'More complete trios, each with its own mastery.']]],
  ['0.9', 'Clubes con escudo', 'Clubs with a crest', [
    ['escudo', 'Crea el escudo de tu club: 10 formas, 22 dibujos y 18 colores.', 'Create your club’s crest: 10 shapes, 22 symbols and 18 colours.'],
    ['espada', 'Llega Barny con sus murciélagos.', 'Barny arrives with a swarm of bats.', ['barny']],
    ['corona', 'Copa nueva y pantalla de duelo con tus copas y tu club.', 'New trophy, and a duel screen with your trophies and club.']]],
  ['0.8', 'Sombras y ligas', 'Shadows and leagues', [
    ['espada', 'Llega Umbra, que deja una sombra por cada ronda luchada.', 'Umbra arrives, leaving a shadow for each round fought.', ['umbra']],
    ['corona', 'Ligas: Bronce, Plata, Oro, Diamante y Leyenda.', 'Leagues: Bronze, Silver, Gold, Diamond and Legend.'],
    ['estrella', 'Primer pase de temporada.', 'The first season pass.'],
    ['foto', 'Marcos especiales que rotan cada día.', 'Special frames that rotate every day.']]],
  ['0.7', 'Retos para todos', 'Challenges for everyone', [
    ['cartas', 'Modo Draft: elige tu equipo carta a carta.', 'Draft mode: pick your team card by card.'],
    ['calavera', 'Jefe final con sus premios.', 'Final boss with its prizes.'],
    ['lista', 'Misiones diarias y semanales, y premio por la primera victoria del día.', 'Daily and weekly missions, plus a prize for the first win of the day.'],
    ['frase', 'Emojis en mitad de la partida.', 'Emojis during the match.'],
    ['ver', 'Repeticiones: vuelve a ver tus partidas y compártelas.', 'Replays: watch your matches again and share them.'],
    ['espada', 'Llega Intian: canastas de fuego.', 'Intian arrives, with flaming slam dunks.', ['istian']],
    ['musica', 'Música en el juego.', 'Music in the game.']]],
  ['0.6', 'Torneo y tríos', 'Tournament and trios', [
    ['corona', 'Torneo diario de 5 fases con una sola vida.', 'Daily tournament: 5 stages and a single life.'],
    ['medalla', 'Los tríos: junta a los tres y sube su maestría.', 'Trios: bring the three together and raise their mastery.'],
    ['cambio', 'Intercambio de cartas en la tienda.', 'Card swap in the shop.'],
    ['ver', 'Primer tutorial.', 'The first tutorial.']]],
  ['0.5', 'Fuegos artificiales', 'Fireworks', [
    ['espada', 'Llegan Clomny y Fix.', 'Clomny and Fix arrive.', ['clomny', 'fix']],
    ['foto', 'Marcos de maestría: bronce, plata, oro, diamante y neón.', 'Mastery frames: bronze, silver, gold, diamond and neon.'],
    ['cartas', 'Mazos más cómodos: ordenar, vaciar y arrastrar.', 'Handier decks: sort, clear and drag.']]],
  ['0.4', 'Nuevos horizontes', 'New horizons', [
    ['espada', 'Llegan Kairo y Rix.', 'Kairo and Rix arrive.', ['kairo', 'rix']],
    ['escudo', 'Campos nuevos: jungla, ciudad y playa.', 'New fields: jungle, city and beach.'],
    ['foto', 'Fondos para tu inicio: playa, selva y ciudad.', 'Backgrounds for your home screen: beach, jungle and city.'],
    ['diana', 'Movimiento nuevo por casillas, más claro y más táctico.', 'New tile-by-tile movement, clearer and more tactical.']]],
  ['0.3', 'Juega con amigos', 'Play with friends', [
    ['enviar', 'Cuentas, código de jugador y lista de amigos.', 'Accounts, player codes and a friends list.'],
    ['espada', 'Partidas amistosas online.', 'Online friendly matches.'],
    ['medalla', 'Maestría de personajes, con rangos y premios.', 'Character mastery, with ranks and prizes.'],
    ['ver', 'Pantalla VS antes de cada combate.', 'VS screen before every fight.']]],
  ['0.2', 'Zarpazos y monedas', 'Claws and coins', [
    ['cartas', 'Cofres que se abren a zarpazos, de normal a arcoíris.', 'Chests you claw open, from normal to rainbow.'],
    ['estrella', 'Sube a tus personajes hasta el nivel 10.', 'Level your characters up to 10.'],
    ['gema', 'Abre la tienda, con un regalo cada día.', 'The shop opens, with a gift every day.'],
    ['foto', 'Las primeras skins.', 'The first skins.'],
    ['reloj', 'Frenesí: a los 20 segundos todo se acelera.', 'Frenzy: after 20 seconds everything speeds up.']]],
  ['0.1', 'Nace GREVOS', 'GREVOS is born', [
    ['huella', 'Las primeras criaturas saltan al tablero en 3D.', 'The first creatures jump onto the 3D board.'],
    ['cartas', 'El bestiario y tu primer mazo de 6.', 'The bestiary and your first deck of 6.'],
    ['espada', 'Los primeros combates contra robots.', 'The first battles against bots.']]],
];
// META: de mejor a peor por su media de ★1, ★2 y ★3 en el torneo (brain/proyectos/ranking_grupos.md, 01-01). Los que aún no han salido se saltan solos
export const ORDEN = 'osko glacius serafo gabriel jaspe plumbo torvo datura glop treason sise istian kairo ankor nimbo baltor lumo ogul joki barwinn puff maxer amonra cali eiv sevora cerbi barny egis dollix nelu paira caros terrer duno dionea bolab tanko mauna clomny willson ayew bushi peipo denton cromwan cryo fix pyro umbra jess syle gloop batisko feiron kogi carl artur rix dirk pomona yuki orion rogue'.split(' ');
export const grupos = pub => {   // 5 coronas = los 10 primeros, 4 y 3 = los 10 siguientes, 0 = los 10 últimos; 2 y 1 se reparten el resto
  const L = [...ORDEN.filter(t => pub.includes(t)), ...pub.filter(t => !ORDEN.includes(t))], n = L.length, m = 30 + Math.ceil((n - 40) / 2);
  return [L.slice(0, 10), L.slice(10, 20), L.slice(20, 30), L.slice(30, m), L.slice(m, n - 10), L.slice(n - 10)];
};
export function abre({ el, ic, cara, nombre, pub, en, click }) {
  const i = en ? 2 : 1;
  const nov = () => V.map(([v, a, b, L], n) => `<section class="nvv${n ? '' : ' nueva'}"><h3 class="o"><span>${en ? 'Version' : 'Versión'} ${v}</span><b>${en ? b : a}</b></h3>${L.map(x => `<div class="nvr"><span class="newsic">${ic(x[0])}</span><div><p>${x[i]}</p>${x[3] ? `<div class="nvc">${x[3].map(cara).join('')}</div>` : ''}</div></div>`).join('')}</section>`).join('');
  const meta = () => `<p class="nvi">${en ? 'From best to worst by their average in our team tournament, adding up 1, 2 and 3 stars.' : 'De mejor a peor según su media en nuestro torneo por equipos, contando con 1, 2 y 3 estrellas.'}</p>` + grupos(pub).map((L, k) => `<section class="nvm m${5 - k}"><div class="nvk" aria-label="${5 - k}">${'x'.repeat(5).split('').map((_, j) => `<i class="${j < 5 - k ? '' : 'no'}">${ic('corona')}</i>`).join('')}</div><div class="nvg">${L.map(t => `<div class="nvp">${cara(t)}<small>${nombre(t)}</small></div>`).join('')}</div></section>`).join('');
  el.className = 'overlay newsbox nv';
  el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">GREVOS</h2><div class="nvt"><button class="on" data-t="nov">${en ? 'News' : 'Novedades'}</button><button data-t="meta">Meta</button></div><div class="nvs"></div></div>`;
  const s = el.querySelector('.nvs'); s.innerHTML = nov();
  el.querySelectorAll('.nvt button').forEach(b => b.onclick = () => { click(); el.querySelectorAll('.nvt button').forEach(x => x.classList.toggle('on', x === b)); s.innerHTML = b.dataset.t === 'meta' ? meta() : nov(); s.scrollTop = 0; });
}
