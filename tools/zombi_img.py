# Paso 2 de zombi_img.js: emoji (mano_anim 168, mano_emo 96), marcos k-zombi y calendario (320) y, si está, el icono de la llave. Uso: python3 tools/zombi_img.py <carpeta> [llave_zombi.png]
import sys
from PIL import Image
D = sys.argv[1]; A = 'bestiario/assets/'; L = Image.LANCZOS; F = [Image.open(f'{D}/e{i:02d}.png').convert('RGBA') for i in range(30)]
g = [f.resize((168, 168), L) for f in F]; g[0].save(A + 'emo/mano_anim.webp', save_all=True, append_images=g[1:], duration=[90] * 29 + [450], loop=0, quality=85, method=6, disposal=2, background=(0, 0, 0, 0))
F[24].resize((96, 96), L).save(A + 'emo/mano_emo.webp', quality=92, method=6)
for a, b in (('marco', 'k-zombi'), ('calendario', 'calendario')): Image.open(f'{D}/{a}.png').convert('RGBA').resize((320, 320), L).save(A + f'marcos2/{b}.webp', quality=92, method=6)
if len(sys.argv) > 2: Image.open(sys.argv[2]).convert('RGBA').resize((320, 320), L).save(A + 'lab/llave_zombi.webp', quality=92, method=6)
