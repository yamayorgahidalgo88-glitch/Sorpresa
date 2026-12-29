# Modo historia — 10 historias EN JUEGO (diciembre 2026)
- **Los celestiales** (Egis, Serafo, Nimbo): ver `historia_celestiales.md`. Sin jefes: al usuario no le convencen (muy fáciles o imposibles); en historias nuevas, minijuegos en su lugar.
- **Guardianes de Piedra** (Crowan, Rogue, Pomona): ver `historia_guardianes.md`.
- **La Manada Salvaje** (Mory, Rix, Lodon): ver `historia_manada.md`.
- **Circuito Prime** (Ogul, Maxer 2.0, Dollix): ver `historia_circuito.md`.
- **Los del Último Minuto** (Paira, Ayew, Intian): `bestiario/js/historia.js` (motor + sus niveles). Fondos de conversación: imagen del usuario (5 escenas de ChatGPT) recortada en trono, bosque, gimnasio, fabrica y patiofab (esta también es el barrio).
- **Los de las Profundidades** (Batisko, Jaspe, Barny «ella»): `js/historia_prof.js`. 10 niveles: 1 matones, 2 minijuego túnel, 3 jefe Batisko, 4 Jaspe contra Batisko, 5 minijuego robar el campamento, 6 jefe Jaspe, 7 murciélagos (70 vida/70 daño/0,3; 3-5-7-10-15), 8 minijuego del mapa, 9 jefe Barny, 10 buscadores de amatistas (idea de Claude). Jaspe habla primitivo.
- **Soldados de las Nieves** (Glacius, Yuki, Cryo): `js/historia_nieves.js`. 1 pingüinos, 2 minijuego dianas, 3 jefe Glacius, 4 ninjas, 5 minijuego copas (huida), 6 jefe Yuki, 7 armas de la fortaleza (`fijo`: no se mueven), 8 minijuego trampas, 9 jefe Cryo, 10 oleadas de mercenarios (`waveJ`: su jefe en la última). Al jefe pingüino NUNCA llamarle «dictador», es «jefe de la manada».
- **Los Reyes del Casino** (Syle, Treason, Carl): `js/historia_casino.js` + minijuegos en `js/historia3d_casino.js`. 1 fichas de ajedrez, 2 `ajedrez` (partida real, IA torpe), 3 `ruleta` (soltar la bola donde no hay apuesta), 4 colados, 5 `control` (carné contra persona), 6 `apagon` (linterna), 7 jefe Carl, 8 `cartas` (21 con carta en la manga), 9 jefe Syle, 10 oleadas de Don Ruleta. Blender: `casino_modelos.py` (personajes), `casino_props.py` (gente por piezas, ajedrez, ruleta), `casino_fondos.py`.
- **La Brigada del Fogón** (Feirón, Willson, Peipo): `js/historia_fogon.js` + minijuegos en `js/historia3d_fogon.js` (cocina, cortar, facturas, camarero, olla; piezas `hist_fogon.glb` de `tools/blender/fogon_props.py`). Orden y guion en `historia_fogon.md`. Enemigos: tomate, zanahoria, cucaracha, factura, cobrador (`fogon_modelos.py`); fondos `fogon_fondos.py`.
- Modelos de esa historia en Blender: `tools/blender/nieves_modelos.py` (nv_*.glb + retrato), `nieves_fondos.py`, `nieves_props.py`. Piezas rígidas por hueso: no necesitan despegar/gestos.
- Minijuegos 3D: `js/historia3d.js` (tunel, campo) y `js/historia3d_nieves.js` (dianas, copas, trampas); se dan de alta en `M3` de historia.js. Mapa: `playMapa` en historia.js.
- Fondos en Blender: `tools/blender/historia_fondos.py escena carpeta [escala] [muestras]` → `assets/historia/fondos/`. Objetos: `tools/blender/historia_props.py`.
- Fondos DIBUJADOS del usuario (28-12), `fondos/d*.webp`, con `tools/fondos/dibujos.py` (recorte ampliado con Real-ESRGAN) y `acera.py`: `dfogon` (antes de Peipo), `dpeipo` (después, su retrato en el marco), `dfuera`, `dnieve`, `dcastillo` (casa de los Guardianes; las puertas ajenas siguen con `murallas`), `dalmacen`, `dciudad`, `damatista`, `dplaya`(`n` = noche), `dpuertainf`, `dciudadcel`(`n`), `dciudadcart` (con cartel, tras los 3 años), `dpuertacel`/`dpuertacart`/`dpuertaroja`, `dcampamento` (Batisko; también dentro de la cueva de Mory), `drio` (embarcadero añadido con `retoques.py`), `dbosque`(`n`), `dentrada`, `dcasino`, `daldea`, `dguarida`. Ampliar con Real-ESRGAN modelo 0 (x2, 3 s). Los del Fogón, castillos y ciudad son de noche: los textos de esas escenas no dicen «por la mañana».
- Fondos 1-6 de la lista (29-12), La Manada Salvaje: `dtaller, dcavidad, dcavidadsin, dzootaquilla, dzoonoche, dzoopiscina` (+ `dzoopiscinaj`, con el agua más abajo, para el minijuego). El usuario los manda en láminas de 6 y poco altos: `tools/fondos/alarga.py` les dibuja más suelo por abajo con sus mismas baldosas (perspectiva, juntas y color medidos) hasta ~1,6 de alto por ancho. Faltan del 7 al 24.
- Historia nueva: archivo `js/historia_xxx.js` que hace `window.__historias.push({name, team, spk, levels})` y se carga antes de historia.js; en los diálogos `['#', fondo]` cambia el fondo.
- Regla del usuario: los fondos de conversaciones y minijuegos, siempre en Blender (salvo que él dé imágenes).

## Estructura acordada (usuario)
- Cada trío = un capítulo de 10 niveles. Cada personaje del trío tiene 3 niveles:
  1. **Jefe**: te enfrentas a él (versión jefe, más vida/ataque).
  2. **Puzles**: 3 seguidos con 2-3 copias del personaje, sin elixir ni tiempo. Desde el 26-12 (usuario: «no se podía ganar ni el primero») hay ESTRELLAS para repartir (`es` en cada puzle, 1-2) y cada fallo da +1 (y nivel cuando no caben más). Objetivo: colocando al azar se gana el 40-100 % a la primera y casi siempre a la segunda. Datos en `fight.puz` (`n`, `es`, `seed`, `foes`, `el`).
     Jefes: `k` = fuerza (vida y daño); cada derrota les quita otro 10 % (máx. la mitad). Los fallos se guardan en el dispositivo (`bdb_hist_fallos`) y se borran al ganar. **Medir al cambiar daño/vida de un personaje o crear niveles:** `node tools/dificultad_historia.js puzles|jefes 0/3` (servidor 8124). `tools/puzles.js` sigue sirviendo para buscar puzles nuevos.
  3. **Especial**: minijuego propio (ej. Jess: tienes sus manos y disparas a dianas móviles).
- Nivel 10: los 3 del trío como jefes a la vez, con el nivel bajado.

## Opinión / propuestas de Claude
- Orden: especial (aprendes al personaje) → solitario → jefe; así el jefe llega cuando ya lo conoces.
- Al ganar a un jefe, ese personaje se desbloquea o da fragmentos; el capítulo completo da el marco del trío.
- Solitario: tu personaje (nivel fijo) contra oleadas de 3 combates seguidos sin curarse, o contra el trío "rival" natural (ej. Selva contra Fogón).
- Jefe: 1 jefe grande (tamaño x1.5, vida x4) + 2 secuaces; su habilidad sale más a menudo.
- Nivel 10: los 3 jefes con vida x2 (no x4) y menos recarga de ulti; tú con 5 personajes.
- Estrellas por nivel (ganar / sin perder unidad / en tiempo) para rejugar.

## Especiales por personaje (ideas)
- Manada: Mory (tanko) artillería — apunta parábolas a blancos lejanos. Lodon (denton) — aguantar X segundos de golpes bloqueando. Rix — carrera esquivando obstáculos montado.
- Sin Descanso: Wyrex (osko) — invoca y coloca sombras para tapar caminos. Jess — galería de tiro con dianas móviles. Artur — guía la nube de humo entre muros sin tocar la luz.
- Último Minuto: Paira — combo de golpes al ritmo. Ayew — remata: toca solo a los enemigos con poca vida. Intian (istian) — defensa de la base (tower defense corto).
- Guardianes de Piedra: Rogue — bloquea proyectiles con el escudo (parry a tiempo). Pomona — cura a aliados que bajan de vida (triaje rápido). Crowan — aplasta: golpes de área cuando se juntan enemigos.
- Hijos de la Selva: Sevora — imita: repite secuencias (tipo Simón). Bolab — rebotar y empujar enemigos fuera del tablero. Mauna — lava: elige casillas para que el rebote alcance a más.
- El Gran Circo: Clomny — malabares, no dejar caer las bolas. Barwinn — látigo: domar al tigre a tiempo (pulsar en el momento justo). Dirk — lanzar cuchillos a una rueda que gira sin dar al ayudante.
- Los Ecos: Orión — lanzamientos con rebote en paredes. Umbra — sigilo: cruzar sin que te vea la luz. Blob (glop) — comer todo lo que cae evitando lo malo.
- Engranajes: Fix — fuegos artificiales: explotar cohetes a la altura justa. Duno — conectar cables para cerrar el circuito (puzle). Kogi — casillas doradas: lleva aliados a ellas a tiempo.
- Tríos incompletos (Loto, Visitantes, Profundidades, Fogón, Circuito): esperar a tener los 3 miembros.
- **Miradas en los diálogos** (usuario, regla fija): los que hablan se miran. `MIRA` en historia.js dice hacia dónde mira cada dibujo; `lados()` reparte los sitios y da la vuelta al dibujo si hace falta. Al añadir un personaje a una historia, ponerlo en `MIRA`.
- **Lista de historias (biblioteca):** `openStoryList` en game.js + `assets/historia/biblio/`. Trío nuevo: añadirlo a `T` y a una fila `fN` de `tools/blender/biblioteca.py` (hueco en la última, con «Los Reyes del Casino»), sacar la fila en es y en, y pegar su contorno (`bN.json`) en `BIBLIO`. Sin libro, sale como botón al final.
- **Estadios:** 27-12: +4 (circo, cementerio, loto, espacio): `tools/estadios.py` (imágenes en `est_c/`) y `tools/estadios_movil.py <carpeta>`, que rellena los lados. `ESTADIOS` en game.js (trío, fondo, música) + `assets/estadios/`. Se recortan con `tools/estadios.py`. Enlaces de ChatGPT: la imagen original solo sale abriendo la página con el navegador (la vista previa es pequeña); ampliar gratis con Real-ESRGAN (modelo x4plus-anime, paquete `ncnn`).
- PERSONAJES SECUNDARIOS = modelos del usuario (3 GLB, unas 86 figuras; el tercero, `l3`, del 25-12): `tools/blender/historia_usuario.py` los corta y `historia_usuario_pj.py` (`QUIEN`: nombre → figura TAL CUAL, sin accesorios) hace el retrato `assets/historia/<n>.webp` (girado −12°) y el enemigo `assets/models/nv_<n>.glb`; uno por proceso. Decorado de nieve: `hist_nevado.glb` (`nevado()` en historia3d.js). Gente del control del casino: `g_*.webp` + `historia_adornos.py` + `tools/pelo_historia.py`. No enseñarlos por detrás. Los enemigos y personajes nuevos, siempre PERSONAS (nada de comida, bichos ni objetos).
- Pintura de esas figuras: `python3.11 -I tools/repintar_figuras.py <lote> [figuras]` (26-12, colores por piezas; retoques a mano en `RET`; reutiliza zonas de `limpiar_figuras.py`) → `f_<n>_lim.npz`, que `historia_usuario.py` usa solo. Después de regenerar retratos: `tools/pelo_historia.py` y `tools/circo_pelo.py`. Sin armas ni manos añadidas.
- Enemigos del inframundo (Celestiales): esqueleto = `nv_esqueleto` (`tools/blender/esqueleto_limpio.py`), fantasma y rey de los fantasmas (`fantasma`, `reyfantasma` en rojo).
- **Dificultad (26-12, usuario: «muy fáciles»):** todos los jefes tienen piezas y mecánica (`MEC` en game.js); `k` = fuerza del jefe y `wk` = fuerza de las oleadas del nivel 10. Objetivo: un equipo al azar gana el 25-40 % a la primera; medir con `tools/dificultad_historia.js jefes|oleadas` (`KS=1,1.2` prueba varios).
- Figuras de `l3` sin papel de personaje todavía: reportera, inventor, india. Minijuego `control`: gente real del usuario; falla un DETALLE (bigote, gafas, parche, cicatriz…), el pelo o la fecha; nunca otra persona.
- **Libros de la estantería (28-12):** lo oscuro (bloqueado) y el toque siguen la silueta EXACTA del libro: `biblio/bm<i>.webp`, con `MASCARA=1 python3.11 tools/blender/biblioteca.py <fila> es carpeta 960`. Al usuario no le gusta ver un cuadrado alrededor.

- **28-12 (láminas 1-10):** más fondos `d*` (dbar, dtorneo, dcirculo, dcementerio…). Los personajes hablan a la misma altura de OJOS (tabla `OJOS` y `talla` en historia.js), no de figura. Clomny solo hace malabares en la partida (`clomny_sin.webp`, `juggleSet`).
- **Plaza:** la cámara se acerca a los espectáculos (`foco` en plaza_mas.js); fiesta de cumpleaños una vez al año, con sobre de regalo (`cumA`) y fecha que no se puede cambiar.
