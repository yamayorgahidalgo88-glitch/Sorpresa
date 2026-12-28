# Lote de 12 puntos (27-12-2026, v 20261230b, HECHO)
1. Intian Elfo: canasta sin tablero, solo aro con luces (`xmasHoop`). 2. Se escribe **Intian** en todo lo visible (id interno: `istian`).
3. Colecciones sin monedas: base 10 % cada skin, 15 % emoji, frase, marco y estadio; `labOdds` reparte lo conseguido entre lo que falta (siempre 100 %). Si solo quedan skins de personajes que no tienes, la llave no se gasta (`keyNada`).
4. Estadios mitad y mitad: la unión es una GRIETA (28-12, v 20261230y; `grieta`/`pintaGrieta` en `mezclaArena`, se pinta una vez): zigzag por los lados y casi invisible entre casillas. Fuera lava, fuego y soldadura naranja («cutre»). `CUAD` = bordes reales de las casillas de cada dibujo (`tools/estadios_cuadricula.py`), se ajustan todos a `CASA` para que casen. `tools/estadios_corte.py` → parches de objetos cortados (lista `CORTES`). **Estadio nuevo = medir su CUAD y mirar si algo cruza la línea.**
5. Dirk y Clomny: 20 charlas de novios nuevas; se buscan, pasean juntos y les salen corazones (`NOVIOS` en plaza.js).
6. Frases al azar sin repetir hasta que salen todas, guardado en el dispositivo (`grevos_dichas`, `saco()` y `cual()` en plaza.js).
7. Salón del clan: tocar a alguien abre un bocadillo con «Perfil» y «+ Añadir amigo» (`abreSoc`).
8. Sin emojis fuera de los modos de juego: iconos dibujados con `ic('candado')`… (`ICOS` en game.js). `ensamblar.py` acepta cada texto con y sin emoji.
9. Contento, triste y enfadado son de todos (`EMO_TODOS`).
10-11. Plaza: pillar, corro de baile, moneda a la fuente, saludo al entrar; comentarios en puestos y tablón en `js/sueltas.js` (a mano, ES/EN). Con novedades nuevas, actualizar la lista `tablon`.
12. Draft: 100 monedas.
13. Al coger a alguien en la plaza se agobia (patalea, agita brazos, se balancea): `agobio()` en plaza.js, sirve para todos sin clips nuevos.
14. Mamá dragona del nido: morada pintando la textura (`morada()` en historia3d_celestiales.js), igual que su dibujo.
15. Carl: ver `grevos_personajes.md`. Remedida su historia: puzle 2 con 2 estrellas, jefe Syle k .82, oleadas wk 1.17.
16. Unión de estadios: rocas fundidas con lava (`tools/blender/fundido.py`), pintada UNA vez en el fondo (`pintaFundido`) + chispas. La animación de choque se QUITÓ (v 20261230e): los móviles no podían; no volver a ponerla. Al empezar sale «¡A COLOCAR!» (`letrero()`), salvo historia, tutorial y jefe.
17. Clan: ya no parpadea al entrar (lienzo 3D oculto hasta el primer dibujo, salón montado al momento, fondos precargados). Agobio en la plaza más exagerado.
18. Vídeo TikTok: `tools/tiktok/` (graba.js graba el juego real fotograma a fotograma, escenas.js, monta.py lo monta).
19. Más vida en la plaza (v 20261230f, `js/plaza_mas.js`): noche según el sol real de ESPAÑA (función `sol`, igual para todos los jugadores) con farolas y ventanas encendidas (`farol` en plaza.js), lluvia (17 % de tramos de 20 min, igual para todos), palomas, burbujas y migas en la fuente (los peces NO se ven: lo pidió el usuario), circo de Clomny, Dirk y Barwinn (con los tres presentes; 30 % de visitas se añaden), conga, escondite y comentarios de la última victoria. Frases en `sueltas.js`. Todo en mallas de copias, casi sin coste. Probar: `E.mas.cielo(noche,lluvia)` y `E.mas.haz('conga')`.
20. Luz de los personajes de noche (v 20261230g): en penumbra y se iluminan poco a poco al acercarse a una farola (`alumbra` en plaza.js: sitio y alcance de cada luz; va en el shader de cada personaje, sin luces nuevas). Los bocadillos, con brillo propio (`.plznom.noche`).
21. Lámina del usuario (v 20261230h): panel de modos con arco y cristales sin rectángulo arriba, logos nuevos (la clasificatoria conserva su copa; el jefe, la cara del jefe del día en su aro), botones de menú y pase, y fondo de tienda. Piezas en `assets/ui/`, hechas con `tools/ui_modos.py`. Quizá el usuario mande otro fondo de tienda.
