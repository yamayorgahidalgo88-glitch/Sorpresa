#!/bin/bash
# ./personas.sh carpeta_trabajo [persona...]   (todas si no se dice ninguna) y empaqueta assets/gente/gente.glb
W=$1; shift; cd "$(dirname "$0")"; mkdir -p ../assets/gente; export W OMP_NUM_THREADS=1 BL=${BL:-/tmp/blender-4.2.3-linux-x64/blender}; [ $# = 0 ] && set -- $(python3 -c "from personas import G;print(*G)")
uno() { T=$(python3 -c "from personas import LARGO;print(LARGO.get('$1',2700))"); python3 personas_piel.py $1 $W >/dev/null && $BL -b -P personas_malla.py -- $W $1 $T 2>&1 | grep -iE "^Error|Traceback|Error:"; python3 personas_horno.py $1 $W; }
export -f uno; printf '%s\n' "$@" | xargs -P4 -I{} bash -c 'uno {}'; python3 personas_mover.py $W ../assets/gente/gente.glb
