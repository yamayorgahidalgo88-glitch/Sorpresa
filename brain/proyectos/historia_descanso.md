# Historia de «Los Sin Descanso» (Wirex = osko, Jess, Artur) — encargo del 24-12-2026
Lo que contó el usuario (seguirlo tal cual y EXPLAYARLA MUCHO):
1. Wirex era un ciervo y Artur un príncipe. En sus cacerías, Artur se hizo amigo del ciervo.
   - Ciervo: usar el modelo del ciervo fantasmal que ya existe, pintado de marrón (ciervo de verdad). Artur: que parezca un caballero de verdad, no fantasmal.
2. Un mago (= OGUL, pedido el 25-12: quiere un alma para volverse humano) ofreció a Wirex convertirse en un «reno humano» que pudiera hablar; aceptó. Justo en ese instante recibió un disparo de Jess, que estaba de cacería para su barco pirata.
3. Wirex murió y bajó al inframundo; allí se encontró con Caros, le contó su historia y Caros le dejó volver para contárselo a Artur.
4. Artur se enfadó muchísimo y fue a por Jess. La mató clavándole el hacha, pero recibió un disparo mortal: murieron los dos.
5. Los tres acabaron siendo justicieros que se encargan de que nadie se escape de la muerte.
Además pidió: en La Brigada del Fogón NO le gustan los enemigos que son tickets, comida o cucarachas → cambiarlos por personas.

## HECHA (v 20261224u) — `js/historia_descanso.js`
Niveles: 1 `manzanas` (dar de comer al ciervo) · 2 puzles Artur (furtivos) · 3 `galope` · 4 `runas` (al acabar, disparo de Jess) · 5 puzles Jess (piratas) · 6 `barca` (Caros) · 7 puzles Wyrex (guardias) · 8 jefa Jess (mueren los dos) · 9 jefe Artur (furioso) · 10 oleadas de fugados; jefe, Ogul (máquina sin alma; al final se marcha a mirar las estrellas).
- Minijuegos: `js/historia3d_descanso.js`; piezas `tools/blender/descanso_props.py`; fondos `descanso_fondos.py`; ciervo, Artur y Jess en vida `descanso_texturas.py`; gente `historia_usuario_pj.py`.
- Hilo: Wyrex quiere decir «Artur» y le falta una letra; Jess guarda la manzana mordida; Caros los contrata (sin descanso… pero con manzanas).
- v 20261225j: en vida Artur = caballero, Jess = pirata pelirroja de sombrero rojo; piratas, furtivos, guardias y fugados = figuras del lote l3. `magoJ` usa el modelo del juego `ogul_anim` y su láser. La espalda de Artur (galope) se pinta en `RETOQUE` de tools/limpiar_figuras.py.
