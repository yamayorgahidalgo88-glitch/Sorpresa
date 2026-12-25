# Reinicio total de cuentas (PREPARADO, SIN HACER)
El usuario avisará («reinicia todas las cuentas»). NO hacerlo antes. Lo que quiere:
- TODAS las cuentas vuelven a empezar de cero: tutorial, nombre nuevo. Se borran las cuentas y contraseñas; los nombres quedan libres.
- Clubs: se borran todos menos el de los desarrolladores, **hkmood**.
- Las cuentas de desarrollo (los 2 miembros de hkmood) no pierden nada ni tienen que hacer nada.
- El club hkmood no le aparece a nadie más (lista, buscador, perfiles). Esto ya está publicado (v 20261225h).
Cómo se hace:
1. `bash tools/reinicio.sh SI` (pone la fecha en `REINICIO` de api/cuenta.js y sube `RESET_ID` en game.js).
2. Subir versión, comprobación de sincronización y publicar.
3. `bash tools/reinicio.sh limpiar` (borra de verdad de la base de datos: cuentas, códigos, partidas guardadas, correos, avisos y clubs). Repetir hasta `quedan: 0`.
4. Comprobar que `clubList` sale vacía y que `cuentas` = las de desarrollo.
Probado en local el 25-12 (cuentas falsas): todo correcto.
