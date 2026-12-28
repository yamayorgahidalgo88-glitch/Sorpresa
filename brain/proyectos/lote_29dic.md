# Lote del 27-12 (noche): zombis, marcos, plaza de desarrollador, árbol y mapa
1. [x] Logo de la app para la temporada zombi y otro para la prehistórica (sin los bordes negros). Solo durante esa temporada.
2. [x] Marcos de colección: zombi, prehistórico y superhéroes.
3. [x] Marco MVP: mejor jugador del equipo ganador de la guerra de clanes. En el óvalo azul, una estrella por cada vez que lo consigue.
4. [x] Marco 100 %: último día del mes si ha jugado todos los días. Estrellita por cada mes completado.
5. [x] Pantalla de carga zombi (Gabriel infectado huyendo del oso): al azar y, de momento, solo cuentas de desarrollador.
6. [x] Error en móvil: el súper de Cryo dispara a un lado y el efecto sale en otro.
7. [x] Plaza, solo desarrollador: botón pequeño arriba a la derecha (tipo ajustes) para provocar cosas: sentarse, beso, bola de nieve, nieve, lluvia, noche, día… según quién esté.
8. [x] Skin Gabriel Infectado (Drive 1EsE8ij1jYVohpWWN-VgRoHeaY-dPl5z_). La 4.ª skin zombi será Cryo (el modelo llegará): ir preparando.
9. [x] Solo para el usuario, por el chat: imagen de árbol de relaciones de todas las historias (pareja, amigos = amarillo, han hablado = verde, enemigos = rojo, jefe…) y mapa del mundo de GREVOS con todos los tríos (cielo, infierno, circo…).

## Cómo quedó (v 20261230r)
- Temporadas: el interruptor y las fechas están ahora en `window.__TEMP` de `bestiario/index.html` (`on:false`). El icono cambia solo en cueva y zombi (`manifest_*.webmanifest`, `assets/temporada/`).
- Marcos con estrellas: `sp:mvp.3` = 3 estrellas (`frConN`, `frSinN`); se cuentan en `PROG.mvpN` y `PROG.calN`. Imágenes: `tools/lote_zombi_img.py`; la carga zombi la alarga `tools/carga_zombi.py`.
- Plaza de desarrollo: `js/plaza_dev.js` (menú), `E.para`/`E.pide` en plaza.js, `mas.tiempo`/`mas.animar` en plaza_mas.js. Evento de trío nuevo: ponerle nombre en `EVENTO`.
- Gabriel Infectado: `tools/blender/gabriel_zombi_*.py`; abrazo con corazón podrido y jeringuillas.
- Cryo Superviviente (`cryo:superviviente`, sk_cryo_superviviente.glb, v 20261230w, 28-12): `retexturar.py` 20000 1024 → `cryo_superviviente_rig/anim.py` (antebrazos con corte limpio en el aro rosa) → `despegar.py` 0.10 → `gestos_suaves.py`. Efectos `cryo_superviviente_fx.py`: balas de fuego y cartuchos; súper con estacas y alambre. `superv: true` cuenta como temporada zombi (`skinVis`). Colección zombi COMPLETA (4/4), solo desarrollo hasta que el usuario encienda la temporada.
- Imágenes para el usuario: `entregables/imagenes/` (`tools/imagenes/arbol.js`, `mapa.py`, `mapa.js`). NO van en el juego.
