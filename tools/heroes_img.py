# Paso 2 de heroes_img.js: pasa a webp el emoji (antifaz_anim 168, antifaz_emo 96) y el marco (320). Uso: python3 tools/heroes_img.py <carpeta>
import sys
from PIL import Image
D = sys.argv[1]; A = 'bestiario/assets/'; L = Image.LANCZOS; F = [Image.open(f'{D}/e{i:02d}.png').convert('RGBA') for i in range(24)]
g = [f.resize((168, 168), L) for f in F]; g[0].save(A + 'emo/antifaz_anim.webp', save_all=True, append_images=g[1:], duration=70, loop=0, quality=85, method=6, disposal=2, background=(0, 0, 0, 0))
F[0].resize((96, 96), L).save(A + 'emo/antifaz_emo.webp', quality=92, method=6); Image.open(D + '/marco.png').convert('RGBA').resize((320, 320), L).save(A + 'marcos2/k-heroes.webp', quality=92, method=6)
