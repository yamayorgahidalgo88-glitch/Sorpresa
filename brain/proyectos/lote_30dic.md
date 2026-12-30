# Encargo del 30-12 (tarde) — TODO HECHO en 20261231y (falta que el usuario elija las ideas de Los Elementales)
- [x] Fondo de ficha del trío de las Nieves = castillo de hielo de la historia (`dclan`)
- [x] Fotos de trío con los personajes más grandes; libros y circulitos de la historia con esas fotos
- [x] Fotos más grandes dentro de los marcos (sobre todo trío); nombre más grande en los marcos de neón
- [x] Cerbi y Rix caben en el visor de «favorito» (SOLO ahí)
- [x] Novedades: pestañas Novedades / Meta. Meta = 5 a 0 coronas, 10 personajes por fila según la media del torneo
- [x] Novedades con versiones (0.1, 0.2…) desde el principio del juego
- [x] En el clan los personajes no hablan
- [x] Nimbo se veía morado (la dragona madre de la historia tiñe la textura compartida)
- [x] Calendario: números como los de las monedas; premio en grande (marco, llave); que los premios no tapen el número del día
- [x] Skin galáctica de Carl (enlace de Drive): poner puntos en la cara del dado que no tiene; efectos en Blender; solo desarrolladores
- [x] Historia de Los Elementales: ideas al usuario (NO hacerla aún). Solo desarrolladores
## Los Elementales, contado por el usuario
Salieron al principio del tiempo, a la vez que Caros: como hermanos, pero Caros va aparte. Todopoderosos, creadores, traviesos y rebeldes: causan caos. Caros a veces les regaña porque afectan a las almas (unas no deberían estar ahí y otras faltan).
- Puff, sentimental: vio a Serafo solo y sopló el aire que le llevó el huevo de Nimbo.
- Terrer, más cruel: puso la rama que crujió a los pies de Yuki (historia de las Nieves).
- Pyro: por decidir. **Ideas dadas (30-12), sin confirmar:**
  - Pyro: avivó la hoguera de Batisko, Barny y Jaspe, que deshizo el hielo de Rix; le contagió el fuego a Nimbo (quemó 3 cabañas de Serafo); encendió el fuego de Báltor «que nunca se apaga»; el fuego frío con el que ardió Artur.
  - Puff: le pegó a Dirk en la cara el cartel del circo («al menos el viento tiene puntería»).
  - Terrer: puso el árbol donde se clavó la flecha que iba para Wyrex (por eso su alma llegó tarde).
  - Final: Caros les pasa la lista de almas descolocadas.

## Plazas por temática (pedido 30-12, tarde; solo desarrollador)
- [x] 5 plazas del usuario: dulce, cueva (prehistoria), zombi (apocalipsis), galaxia, navidad. Personalizar: el botón «Estadio» se divide en **Estadio** y **Plaza**.
- [x] Todo ajustado a cada dibujo: personajes que pasan por detrás de las cosas, estandartes con el logo, botones de clan/amigos/novedades, fuente, farolas, fuegos, puestos.
- **DECIDIDO por el usuario:** una plaza por colección. En la llave tiene un **1 % fijo**: no sube nunca con el reparto de lo ya conseguido (solo es 100 % cuando ya tienes todo lo demás); el estadio baja de 15 a **14 %**. En cada temporada, el **Pase Plus da la plaza segura en el nivel 30**. De momento solo desarrollador.
- **HECHO.** `js/plaza_temas.js` (siluetas, agua, fuegos, luces por plaza), imágenes en `assets/social/temas/`, cómo se generan en `tools/plazas/`. En game.js: `PLZ_ON` (ponerlo en true para abrirlas a todos), `PLAZAS`, `plzOk`, `givePlz`, `plzTemp` (qué plaza da el nivel 30). Guardado: `PROG.plaza` (puesta) y `PROG.plzs` (conseguidas).
- **REHECHAS una por una (30-12, noche; petición del usuario: se veían «onduladas hacia la fuente»).** 10 plazas (las 5 + Superhéroes, Histórica, Olimpo, Salvaje Oeste y Musical), cada una con su dibujo sin deformar y su propio modelo medido encima (`tools/plazas/datos.py`). Truco: el centro de su fuente se hace coincidir con el de la plaza de siempre, y así todos los eventos sirven.
- **Cosas especiales** por plaza que miran, usan y comentan (`js/plaza_cosas.js`, `especial` en plaza.js): cañón que dispara, barco pirata, telescopio, árbol y regalos, barril tóxico, cristales, farola de helado… Se prueban desde el menú de desarrollador de la plaza.
- **ABIERTAS A TODOS (20270101d, `PLZ_ON = true`):** solo las de colecciones sin temporada y que ya se ven (`plzPub`): Superhéroes, Histórica, Olimpo, Salvaje Oeste y Musical. Las de temporada (chuches, prehistórica, zombi, galáctica, navideña) siguen en desarrollo y salen solas al abrir su llave.
- **De noche:** cielo negro en Olimpo, Superhéroes, Histórica y Salvaje Oeste (`tools/plazas/cielo.py` → `cielo_*.webp`, capa `CI` de plaza_mas.js) y las farolas ya no encienden a los personajes como si fuera de día (`uLz`/`uFc` en plaza.js).
- Falta la imagen del usuario para la plaza de: Lava (mientras, esa llave sigue con el estadio al 15 %).
