#!/bin/bash
W=$1; shift; cd "$(dirname "$0")"; printf '%s\n' "$@" | xargs -P4 -I{} sh -c "/tmp/blender-4.2.3-linux-x64/blender -b -P ver_anim.py -- $W {} 2>&1 | grep -E 'Error|line '"
python3 - $W "$@" <<'P'
import sys; from PIL import Image
W, *s = sys.argv[1:]
for k in s:
    o = Image.new('RGB', (380 * 6, 660)); [o.paste(Image.open(f'{W}/a_{k}_{i:02}.png').convert('RGB'), (380 * (i % 6), 330 * (i // 6))) for i in range(12)]; o.save(f'{W}/anim_{k}.png')
o = Image.new('RGB', (2280, 660 * len(s))); [o.paste(Image.open(f'{W}/anim_{k}.png'), (0, 660 * i)) for i, k in enumerate(s)]; o.save(f'{W}/anim.png')
P
