#!/bin/bash
# REINICIO TOTAL de cuentas. ¡SOLO cuando el usuario lo pida! Ver brain/proyectos/reinicio.md
#   bash tools/reinicio.sh SI      → deja el código preparado (después hay que publicar)
#   bash tools/reinicio.sh limpiar → ya publicado: borra de la base de datos lo que ya no cuenta
cd "$(dirname "$0")/.."
if [ "$1" = SI ]; then
  T=$(date +%s%3N); N=$(grep -oP "RESET_ID = 'r\K\d+" bestiario/js/game.js)
  sed -i "s/^const REINICIO = [0-9]*;/const REINICIO = $T;/" bestiario/api/cuenta.js
  sed -i "s/RESET_ID = 'r$N'/RESET_ID = 'r$((N+1))'/" bestiario/js/game.js
  grep -n "^const REINICIO" bestiario/api/cuenta.js | cut -c1-60; grep -n "const RESET_ID" bestiario/js/game.js | cut -c1-60; echo "Sube la versión, publica y luego: bash tools/reinicio.sh limpiar"
elif [ "$1" = limpiar ]; then
  for i in $(seq 40); do R=$(curl -s -X POST https://batalla-de-bestias.vercel.app/api/cuenta -H 'content-type: application/json' -d '{"op":"limpiar"}'); echo "$R"; echo "$R" | grep -qE '"quedan":0|"off"|"ok":false' && break; done
else echo "Falta decir SI"; fi
