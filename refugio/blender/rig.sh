#!/bin/bash
# Solo esqueleto, animación y exportación (sin volver a hornear)
W=$1; shift; cd "$(dirname "$0")"; printf '%s\n' "$@" | xargs -P4 -I{} sh -c "/tmp/blender-4.2.3-linux-x64/blender -b -P paso4_rig.py -- $W {} ../assets/animales 2>&1 | grep -E 'Error|line '; python3 paso5_compactar.py ../assets/animales/{}.glb $W"
