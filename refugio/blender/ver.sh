#!/bin/bash
# pieles + vistas previas + lámina.  ./ver.sh carpeta especie...
W=$1; shift; cd "$(dirname "$0")"; echo "$@" | tr ' ' '\n' | xargs -P4 -I{} sh -c "OMP_NUM_THREADS=1 python3 paso1_piel.py {} $W >/dev/null && /tmp/blender-4.2.3-linux-x64/blender -b -P ver_alta.py -- $W {} 2>&1 | grep -i 'error' "
python3 - $W "$@" <<'P'
import sys; from PIL import Image
W, *s = sys.argv[1:]; n = 3 if len(s) > 2 else len(s); o = Image.new('RGB', (620 * n, 920 * ((len(s) + n - 1) // n)))
for i, k in enumerate(s):
    for j, t in enumerate(('lado', 'tres')): o.paste(Image.open(f'{W}/v_{k}_{t}.png').convert('RGB'), (620 * (i % n), 920 * (i // n) + 460 * j))
o.save(f'{W}/lamina.png')
P
