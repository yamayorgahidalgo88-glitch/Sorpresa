# Colección Galáctica (temporada futura, SOLO desarrolladores)
- Pedida el 30-12. Hecha: **Sevora Galáctica** (`sevora:galactica`, modelo del usuario, `sk_sevora_galaxia.glb`), con foto, emoji y planta espacial propia; con el súper cargado giran 2 órbitas de planetas a su alrededor (solo dibujo).
- **Carl Galáctico** (`carl:galactico`, `sk_carl_galaxia.glb`): dado de nebulosa con puntos en todas las caras, estela de cometa y anillo, en Blender (`tools/blender/sk_carl_galaxia_*.py`).
- **Llave galáctica** (`LLAVES.galaxia`, `dev: true`): planeta con anillo. Frase «¡Esto es de otra galaxia!», emoji Planeta (`planeta`) y marco `k-galaxia`.
- **Falta (del usuario):** 2 skins más (`keyPub` pide 4 para poder salir al público) y el estadio (`est: null` por ahora).
- Al activarla: fechas en `window.__TEMP.galaxia` (index.html) y, en `skinVis`, cambiar `!k.galax &&` por su temporada.
- Herramientas: `tools/blender/galaxia_fx.py` (planta, órbita, llave), `sk_sevora_galaxia_rig.py`/`_anim.py`, `tools/galaxia_img.js`+`.py` (emoji y marco), `tools/icono_llave.js`.
