# Historia de «Guardianes de Piedra» (Crowan, Rogue, Pomona) — encargo del 27-12-2026
Lo que contó el usuario (seguirlo tal cual y explayarlo):
1. Crowan: guardián a sueldo (no mercenario). Fue por muchas partes; le contrataron Caros, Glacius y mucha gente. Se aburría de guardar puertas solo.
2. Contrató a Rogue: socios, de lugar en lugar.
3. Misión importantísima: cargamento del casino que les deja Syle, con Carl acompañando, a la otra punta de la ciudad sin que Don Ruleta se lo quite. Por los pelos y gracias a Carl. Carl no iba a estar siempre: hacía falta alguien más.
4. Apareció Pomona, la contrataron y Rogue se hizo NOVIO suyo.
5. Los tres defendiendo siempre: Crowan es el maestro y los otros los aprendices. Misiones: el casino los contrata para siempre; la Brigada del Fogón, una receta secreta; el Gran Circo, sus animales a salvo; las Profundidades, amatista; los Sin Descanso, contrato para llevar las almas a Caros.
También pidió: las frases del trío, «la cosa especial» (evento en la plaza), lo de pareja Rogue–Pomona en la plaza, y actualizar el árbol de relaciones.
## Cómo quedó (versión 20261230s)
- `js/historia_guardianes.js` (diálogos ES/EN, 9 puzles) + `js/historia3d_guardianes.js` (6 minijuegos) + piezas `hist_guarda.glb` (`tools/blender/guardianes_props.py`) + fondos murallas, cuartel, avenida y almacén (`guardianes_fondos.py`).
- 1 `trespuertas` (golpear a los ladrones, dejar pasar a los vecinos) · 2 puzles Crowan · 3 `duelo` (Rogue bloquea y esquiva) · 4 puzles Rogue · 5 `cargamento` (cruzar la ciudad huyendo de los coches; los dados de Carl los congelan) · 6 `pomos` (manzanazos) · 7 puzles Pomona · 8 `espejo` (la pareja se mueve al revés hasta juntarse) · 9 `carga` (encajar los encargos en la carreta) · 10 oleadas de la banda de Don Ruleta (`bandaL/G/T`, wk .55 ≈ 33 %).
- Hilo: «veo, veo… puerta», la silla que cojea = trono, tres monedas y un queso, maceta de dos asas, «hasta que se gaste la piedra». Las charlas de la plaza (`tools/charlas/parejas2.txt`) usan lo mismo.
- Plaza: evento del trío y pareja Rogue–Pomona. Árbol (`tools/imagenes/arbol.js`): caja ancha con los clientes de otros tríos repetidos en pequeño.
## Estadios nuevos (27-12, 4 imágenes del usuario)
`est_piedra` Templo de los guardianes · `est_fogon` Cocina del Fogón · `est_robots` Fábrica de robots (Circuito Prime) · `est_taller` Taller de los Engranajes. Se generan con `tools/estadios.py`, `estadios_movil.py` y `estadios_corte.py`.
