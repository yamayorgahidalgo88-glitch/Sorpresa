#!/bin/bash
# ./entorno.sh carpeta_trabajo   rehace todas las piezas del entorno (unos dos minutos)
W=$1; cd "$(dirname "$0")"; ${BL:-/tmp/blender-4.2.3-linux-x64/blender} -b -P entorno.py -- $W $W/entorno.glb entorno 2>&1 | grep -iE "^OK|error|line " ; cp $W/entorno.glb ../assets/edificios/ && python3 paso5_compactar.py ../assets/edificios/entorno.glb
