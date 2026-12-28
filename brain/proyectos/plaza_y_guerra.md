# Plaza social, guerra de clanes, maestrías x2, biblioteca y circo (encargo 25-12-2026, EN CURSO)
Imágenes (chatgpt.com/s/): 1 `m_6b2ee58a95fc819196ffeb6ee9ae3b28`, 2 `m_6b2ee5cac230819186664f87c1e512cd`, 3 `m_6b2ee5dc3050819181a6d01e5184f86a0`, 4 `m_6b2ee97f4dc8819198f6c712f8230d99`.
1. **Plaza** (img 3): al tocar el botón de amigos sale la plaza con la fuente EN MOVIMIENTO; se toca «Amigos» o «Clan». Flecha para volver.
2. **Amigos** (img 2, está dividida en dos: solo la parte de amigos): abajo agregar amigos; lista con TODO el fondo del mismo gris, sin rectángulos; por amigo solo Invitar, Ver perfil y si está conectado. Sin ranking. Flecha arriba para volver a la plaza.
3. **Clan** (img 1, salón, hacerla un poco más grande): estandarte azul del fondo = escudo del clan → al tocarlo: trofeos, nombre, y si eres líder abierto/por invitación, cambiar escudo, cambiar nombre. Tablón → miembros y mensajes. Mesa → guerra de clanes.
4. **Guerra de clanes** (img 4 = tablero blanco): 1 por semana, 4 clanes al azar. Una esquina por clan: rojo, azul, amarillo, verde, con su escudo. Mapa desplazable en móvil. 3 intentos al día por persona. Las 16 casillas del medio, doradas y muy bien pintadas. Solo se tocan casillas que toquen tu color. 15 casillas con X.
   **Reglas desde v 20261226f (mandan sobre lo de arriba):** dura 2 semanas (ancla 21-12-2026: 4-1, 18-1…); 5 intentos al día; 20 jefes; más fácil cuanto más lejos del centro (`dureza(k)`, y más elíxir fuera). Casilla conquistada = la defiende el equipo con el que se ganó (tipo, estrellas y nivel; `M.eq` + `M.def`); las conquistadas antes de esto conservan sus rivales. Se ataca si tienes una casilla al lado (bases no). Clanes robot: 1 casilla libre cada 30 min, solo de 9:00 a 20:00 (Madrid).
   Estrellas (v 20261226g): cada 3 guerras ganadas, 1 estrella dorada sobre el escudo en todas partes (`shield.e`, la pone `victorias(c)` en el servidor; `c.gan` = guerras ganadas; máx. 10).
   Plaza: logo del clan SOLO en los 2 estandartes del césped (`BANDERAS` en game.js; el usuario no quiere signos en el castillo). Sin clan, «Clan» abre crear/buscar clan sobre la plaza (no el salón, salvo en el tutorial).
   Premios: 1.º sobre mín. azul + 150 · 2.º sobre + 100 · 3.º 75 · 4.º 25 · mejor +50 · dorada 5 · jefe 25 (antes 300/200/100/50 con sobre dorado/rojo/azul/normal, +150, 25, 100).
   Pruebas: `tools/prueba_guerra_servidor.js` (reglas) y `tools/prueba_guerra.js` (dificultad).
   - Normal: 6 personajes, estrellas y niveles al azar; ganarles con tu mazo. X: jefe al azar nivel 500, 50 de elixir, el daño se queda guardado. TODO en tiempo real para todos.
   - QUITAR el jefe diario del club. Arriba, panel: % de mapa por clan, el mejor de cada equipo, recompensas, y botón «i» de cómo se juega.
   - Decidir y CONTARLE: recompensas, qué pasa si no hay clanes múltiplo de 4, y lo que se le haya pasado.
5. **Maestrías de diamante**: también cuentan en el torneo diario; todas las metas x2.
6. **Biblioteca**: que salgan ya los libros de los Celestiales y los Juguetes (sin acabar). Arreglar sombras raras, libros que se comen a otros (arriba) y la bola del mundo sin relieve raro.
7. **Historia del Gran Circo** (niveles a mi criterio):
   - Barwinn: de pequeño tenía un perro y era buenísimo adiestrando; su abuela siempre le apoyaba. De mayor quiso ser domador, pero no tenía circo: estudió Adiestramiento de animales, todo matrícula de honor. Un día, volviendo a casa, encontró en una caja un gatito naranja con solo 3 patas y lo adoptó. Había leído que si convences a un animal de que es otro, se convierte en ese otro: le pintó rayas negras y lo adiestró como a un tigre. Así empezó su circo.
   - Clomny: de pequeña era un genio de los malabares (hachas, cuchillos, martillos); su madre le decía que tuviera cuidado y le daba igual. Siempre disfrazada de payaso arcoíris. Se enteró de que buscaban gente para un circo, hizo la entrevista y Barwinn la contrató. Socios… bueno, el jefe era Barwinn.
   - Dirk: desde pequeño le encantaba lanzar cosas, sobre todo dardos. En un bar los rivales se enfadaron porque siempre ganaba y hubo pelea; dejó los dardos, traumatizado. Se enteró del circo y fue, sin trabajo. Probó con cuchillos, se le daba bien y no le recordaban a los dardos. Dirk y Clomny empezaron a salir.
8. (2.º mensaje, 25-12) Plaza: imagen subida por el usuario (la 3 no se podía abrir). **Tutorial**: todo esto debe salir al final del todo.
   - Plaza: por ella pasean los 10 personajes que MÁS usas (si tienes menos, los que haya): dan vueltas, se paran como hablando, hacen animaciones.
   - Clan: pasean los personajes FAVORITOS de los miembros conectados (mirar la mesa, el estandarte, el tablón…), con el nombre de la persona encima. Con su skin si la llevan.
   - Skin de E.I.V.: por detrás se le ven unos ojos grises; pintarlo todo como la piel.
## Plaza viva (v 20261226e, `js/plaza.js`)
- Pasean los 6 del mazo + el favorito si no está en él (máx. 7). Perspectiva: siluetas invisibles `tapa` (fuente, casa, árboles…) que tapan a quien pasa por detrás. Choques: nadie se pisa, se rodean.
- Charlas al cruzarse: `js/charlas.js`, generado con `python3 tools/charlas/montar.py`, 20 por pareja y TODAS a mano (26-12). `voces.txt`: 54 personajes × 10 temas «pregunta | respuesta | reacción a esa respuesta || inglés» (`@@` = reacciones propias de los que hablan raro). `unicas1-9.txt`: 1 charla propia por cada una de las 1.406 parejas (la primera que suele salir). `parejas.txt` + `parejas2.txt`: 25 parejas con historia común, 20 propias. No se repite ninguna hasta gastar las 20. Personaje nuevo: sus 10 temas y su charla con cada uno (montar.py dice cuáles faltan). Al salir la historia de un trío: escribir sus 3 parejas (20) y quitarlas de `unicas`.
- Charlas por el modo historia (28-12): `tools/charlas/historias.txt`, de 3 a 5 por pareja que se cruzó en una historia (a Ogul le desconfían todos los que quiso timar); salen el 75 % de las veces. Los tríos con historia van en `parejas*.txt` (20). Al hacer una historia nueva, añadir aquí las suyas. Maxer y Dollix son novios (`NOVIOS`).
- Además de cruzarse, van a los puestos de la tienda (cogen un objeto, lo miran y lo dejan o se lo quedan) y leen el tablón: nodos `t1-3`, `b1` y `arr` en `plaza.js` (`curiosea`).
- Prueba: `node tools/prueba_plaza.js <carpeta> [ancho alto es|en plaza|clan]` («malos» = choques paseando: casi 0, solo cuando alguien se cae; «enEvento» = juntos a propósito).

## Eventos, tiempo y ánimo (27-12, v 20261230k)
- Sorteo cada 30 s (70 %) en `vida` de `js/plaza.js`: pilla, baila, saludo, moneda, migas, conga, escondite, circo y los tríos (`js/plaza_eventos.js`, `DEF`). Durante un evento NO hay conversaciones. Palomas y charlas van aparte. Nunca personajes de fuera del mazo.
- Tríos: nieves (bolas de nieve, traen la nieve si no nieva), minuto (pelota contrarreloj a la fuente), prof (amatistas y murciélagos), casino (¿dónde está la corona?), fogon (olla que explota), cielo (arpa, escudo, arcoíris), descanso (almas que se escapan y manzana).
- Tiempo por tramos de 20 min: 17 % lluvia; nieve 20 % de diciembre a febrero y 4 % el resto; cubre en 5 min y se derrite en 4. Capas `assets/social/plaza_nieve1/2.webp` (`tools/plaza_nieve.py`); el usuario puede mandar su propia plaza nevada (mismo encuadre).
- Tras una partida (`grevos_ult`, 20 min, una vez): confeti y frases con daño/bajas/marcador, o nubes y cabeza gacha.
- Cerbi y Nimbo: más pequeños (`MENUDO`) y NO hablan, solo ruidos (`ruidos`, `mascota` en `sueltas.js`).
- Pruebas: `A.mas.cielo(noche, lluvia, nieve, cubierto)` y `A.mas.haz(evento)`.
