# Lote del 28-12 — marcar [x] al terminar. Imágenes del usuario: scratchpad `est_d/`
- [x] 1 Estadios nuevos de trío: Ecos, Juguetes (rotos). Ampliados e iguales de tamaño que los demás
- [x] 2 Estadios de COLECCIÓN (premio de su llave): Navidad→navideña, Olimpo, prehistoria→cavernícola, superhéroes, lava, música, dulce→chuches, historia→histórica; vaquera = el del desierto
- [x] 3 Temática ZOMBI (nueva): hacer YA llave, marco y emoji; el estadio (imagen guardada) todavía NO
- [x] 4 Estadio mitad y mitad: cada uno elige el suyo; online tu mitad abajo y la del rival arriba. Contra bots, jefes y guerra: solo el tuyo. Historia: el de su trío
- [x] 5 Se elige en Perfil → Personalizar → Estadio (en grande, con nombres; desde ahí se vuelve a Lobby, etc.)
- [x] 6 Fotos de TODOS los tríos: de fondo, el de la ficha de sus personajes; nadie fuera de la foto ni tapado
- [x] 7 Calendario del mes: imagen con 4 opciones (28/29/30/31 días), nombre del mes, premio en cada casilla, cada vez mejor sin exagerar
- [x] 8 Emojis: un botón «Personalizar emojis» en vez de la rejilla encima de los mazos
- [x] 9 Temporadas de 2 meses (dulce 18-ene a 18-mar, luego prehistoria, luego zombi): su llave solo sale en su temporada y vuelve a los cofres 6 meses después de acabar
- [x] 10 Skin de Mory (tanko): devolverla a como estaba, que ahora sale fea
- IDEAS/OPINIÓN: subir de nivel es muy fácil (todo el mazo a 5 en 3 días), qué cambiar; cuántos niveles de pase para 2 meses (número redondo)
- Música: como yo quiera

## Cómo quedó (20261228a)
- Estadio: `ESTADIOS`/`EST_N`/`estOk`/`miEst`/`mixEst` en game.js. Clave online `mix:rival|tuyo`; va en el `hello` (`est`). Se dibuja en `mezclaArena`. Miniaturas: `tools/estadios_mini.py`
- Los 4 tableros de siempre son de todos; los de trío se ganan al acabar su historia (nivel 10); los de colección, 5 % en su llave (de las monedas). `PROG.est` = elegido, `PROG.ests` = ganados en el laboratorio
- Calendario: `openCal`/`calPremio`; casillas EN ORDEN (una por día que entras). Monedas 10→30, sobres el 7/14/21, llave el 28, marco el último día (si ya lo tiene, otra llave)
- Temporadas: tabla `window.__TEMP` en index.html (desde 20261230r). Para encenderlas: `on:true` (cada una empieza y acaba sola por fecha)
- Zombi: `LLAVES.zombi` solo cuentas de desarrollo; tiene `clomny:zombi`, `syle:zombi` y `gabriel:zombi`; estadio puesto (`est_zombi`, 27-12); completa desde el 28-12 con `cryo:superviviente`. Arte: `tools/zombi_img.js`+`.py`, `tools/blender/zombi_fx.py`
- Fotos de trío: `tools/fotos_trio.py` (busca el tamaño mayor sin que se tapen)

## 20261228b
- Clomny Zombi (`clomny:zombi`, sk_clomny_zombi.glb): `reducir.py` 17 000 → `clomny_zombi_rig/anim.py` → despegar → gestos_suaves. Malabares con brazos arrancados (`clomny_zombi_fx.py`: zombi_brazo, _oro, _diamante) y baba verde al golpear. Solo desarrollo. `zombi: true` en SKINS → temporada zombi
- Pase: 100 niveles × 150 XP, 2 meses (`passKey`, empieza el 18 de ene/mar/may…, aparte de la liga mensual). Llaves en 1/25/50/75/100 (la del 1, desde 20261229a), cofres en 8, 18… 98 (10), 10 monedas el resto (860). El pase viejo conserva nivel y llaves sin cobrar (`deb`)
- Coste de subir de nivel (`LEVEL_COST`, solo monedas): 50, 150, 350, 650, 1000, 1500, 2100, 2900, 4000 (total 12 700; antes 3 325)
