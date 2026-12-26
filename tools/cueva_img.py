# Paso 2 de cueva_img.js: pasa a webp el emoji (trofeo_anim 168, trofeo_emo 96), el marco (320) y, si está, el icono de la llave (tools/icono_llave.js). Uso: python3 tools/cueva_img.py <carpeta> [llave_cueva.png]
import sys
from PIL import Image
D = sys.argv[1]; A = 'bestiario/assets/'; L = Image.LANCZOS; F = [Image.open(f'{D}/e{i:02d}.png').convert('RGBA') for i in range(30)]
g = [f.resize((168, 168), L) for f in F]; g[0].save(A + 'emo/trofeo_anim.webp', save_all=True, append_images=g[1:], duration=[90] * 29 + [450], loop=0, quality=85, method=6, disposal=2, background=(0, 0, 0, 0))
F[26].resize((96, 96), L).save(A + 'emo/trofeo_emo.webp', quality=92, method=6); Image.open(D + '/marco.png').convert('RGBA').resize((320, 320), L).save(A + 'marcos2/k-cueva.webp', quality=92, method=6)
if len(sys.argv) > 2: Image.open(sys.argv[2]).convert('RGBA').resize((320, 320), L).save(A + 'lab/llave_cueva.webp', quality=92, method=6)
