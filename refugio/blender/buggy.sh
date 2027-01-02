#!/bin/bash
# ./buggy.sh carpeta_trabajo   (unos 40 s)
W=$1; cd "$(dirname "$0")"; ${BL:-/tmp/blender-4.2.3-linux-x64/blender} -b -P buggy.py -- $W $W/buggy.glb 2>&1 | grep -iE "^OK|error|traceback|line "; mkdir -p ../assets/objetos; cp $W/buggy.glb ../assets/objetos/; python3 paso5_compactar.py ../assets/objetos/buggy.glb
