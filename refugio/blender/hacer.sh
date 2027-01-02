#!/bin/bash
# Todo el proceso para las especies dadas.  ./hacer.sh carpeta_trabajo especie...
W=$1; shift; cd "$(dirname "$0")"; mkdir -p ../assets/animales; O=$(realpath ../assets/animales); export W O OMP_NUM_THREADS=1 BL=/tmp/blender-4.2.3-linux-x64/blender
uno() { T=$(python3 -c "from especies import *;print(ALL['$1']().tris)"); python3 paso1_piel.py $1 $W >/dev/null && $BL -b -P paso2_malla.py -- $W $1 $T 2>&1 | grep -iE "^Error|Traceback|Error:" ; python3 paso3_horno.py $1 $W && $BL -b -P paso4_rig.py -- $W $1 $O 2>&1 | grep -iE "^OK|Error|Traceback|line "; python3 paso5_compactar.py $O/$1.glb $W; }
export -f uno; printf '%s\n' "$@" | xargs -P4 -I{} bash -c 'uno {}'; ls -la $O | awk '{print $5,$9}'
