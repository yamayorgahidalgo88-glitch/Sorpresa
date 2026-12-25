# Pendientes
## GREVOS
- [ ] Wyrex: rediseñar mecánica (hueso que bloquea ataques / reno lento). Equilibrio actual en TRASPASO.md.
- [ ] ¿Orión solo hacia delante? (ahora dispara en línea recta en las 4 direcciones).
- [ ] Opcional ofrecido: tienda de la IA que compre para contrarrestar; dificultad de la IA; dominio grevos.vercel.app; nombre de las "monedas".
## Cerebro
- [ ] Documentar `index.html` de `main`.
- Animaciones: Sevora, Orión, Ayew y Paira siguen con su montaje anterior (el automático no los mejora); si se quiere más, separar brazos en la malla a mano.
- Mazmorra semanal: idea del usuario, la explicará más tarde.
- Idea 49: código hecho; falta que el usuario active un proveedor de correo (Brevo o Resend) y ponga la clave en Vercel.
- Modo historia: el usuario irá describiendo los ~10 niveles de cada trío (ahora en mantenimiento).
- Historia: el usuario contará la historia de cada trío. Estructura propuesta por él: niveles con solo los 3 del trío, puzles/situaciones; niv. 7, 8 y 9 = jefe uno de los 3 personajes del trío (uno cada nivel); niv. 10 = los 3 juntos como jefes. Nivel de jefes a mi criterio.
- Maxer 2.0: publicado. Pendiente opcional: que el disco del brazo desaparezca al lanzarlo.
- Sise: falta la maestría de trío Visitantes «No venimos en son de paz» (cuando el usuario diga). El tintero (sise_tintero.glb) está sin usar.
- Volver a meter el tutorial cuando el usuario lo pida: poner TUT_ON = true en bestiario/js/game.js (ver decisiones 112).
- Skins sk_*.glb: al atacar/súper se deforman brazos (Rogue lava, Pomona, Wyrex, Báltor, Istian, Orión, Nelu); hay que ajustar rigs. El Rogue de lava lo ve todo el mundo.
- Maestría especial de DIAMANTE AZUL por personaje (idea del usuario, sin hacer): una misión larga propia da un segundo título. Propuestas dadas el 2026-12-23, esperando su visto bueno: Wyrex, invocar 250 renos → «Papá Noel de ultratumba»; Bolab, empujar a 300 rivales con el placaje → «Paso, que mancho»; Orión, paralizar a 200 rivales con el dardo → «Quieto ahí». Lista completa entregada (entregables/maestrias): falta que elija una por personaje.
- Laboratorio: que una colección completa no sirva para farmear monedas (ideas dadas el 2026-12-23, esperando que elija).
- **Los celestiales:** Egis y Serafo hechos (25-12). Falta el 3.º y la maestría de trío (idea: «Que baje Dios y lo vea»). El 3.º es la MASCOTA (como Cerbi), coste 2: dragón amarillo gordito con nubes, siempre VOLANDO (sin apoyarse; sí se le puede golpear). Referencia: `entregables/dragon_nubes/referencia.png`; el usuario está generando el modelo 3D. Propuesta 25-12, ESPERANDO respuesta: Nimbo, vida 640, atk 34, alc. 2, recarga 1 s, súper 5; básico «Nubarrada» (cada 3.ª es de tormenta: 34 + 17 a los pegados); súper «Panzazo celestial» (vuela al aliado con menos vida: 60 alrededor y deja nube 3×3 3 s que cura 20/s; ★2 nube 4 s y cura 30/s; ★3 pasiva «Cabeza en las nubes»: no le afecta lo del suelo y el 1.er panzazo de la ronda cura 100 al aliado); maestría «En las nubes»; diamante «Aterrizaje forzoso» (panzazo a 3+ rivales, 100 veces).
- **Los Reyes del Casino (antes «Los juegos»):** trío, historia y maestrías HECHOS (24-12). Falta que el usuario confirme nombres: trío, maestría de trío «Todo al rojo» y diamante de Carl «Seis de seis».
- **Juguetes rotos (trío nuevo):** Joki y Gabriel hechos (23-12). Falta el 3.º. Diamante de Gabriel: «Abrazos gratis» (confirmado). Maestría de trío elegida: «Se acabó el recreo»; se activa (TRIO_MASTERY 17) cuando estén los 3 personajes, con su foto, marco y fondo.
- **Marcos de trío ya recortados y con CSS** (`trio_celestiales`, `trio_juguetes`): al llegar el 3.º de cada trío, añadir su entrada en TRIO_MASTERY con esa `key` (falta nombre de maestría de Celestiales y Juegos, y foto y lobby de los tres). Soldados de las Nieves sigue sin fondo de ficha.
