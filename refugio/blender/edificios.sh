#!/bin/bash
# ./edificios.sh carpeta_trabajo [nombre...]   cada uno tarda medio minuto; van de tres en tres
W=$1; shift; cd "$(dirname "$0")"; export W BL=${BL:-/tmp/blender-4.2.3-linux-x64/blender}; mkdir -p ../assets/edificios; [ $# = 0 ] && set -- limonada empanadas almacen recuerdos clinica comedor tiovivo fuente veleta banco farola faro caja globo nido
uno() { $BL -b -t 2 -P edificios.py -- $W $W/$1.glb $1 2>&1 | grep -iE "^OK|error|line "; cp $W/$1.glb ../assets/edificios/ && python3 paso5_compactar.py ../assets/edificios/$1.glb; }
export -f uno; printf '%s\n' "$@" | xargs -P3 -I{} bash -c 'uno {}'
