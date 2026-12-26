# Miniaturas de los estadios y tableros para Personalizar y el laboratorio (4:5, 280 de ancho) → assets/estadios/mini/<clave>.webp. Uso: python3 tools/estadios_mini.py
import os
from PIL import Image
A = 'bestiario/assets/'; O = A + 'estadios/mini/'; os.makedirs(O, exist_ok=True)
def mini(src, k, x, y, w):
    im = Image.open(src).convert('RGBA'); f = Image.new('RGBA', im.size, (52, 44, 112, 255)); f.alpha_composite(im)
    f.convert('RGB').crop((x, y, x + w, y + w * 5 // 4)).resize((280, 350), Image.LANCZOS).save(O + k + '.webp', quality=84, method=6)
for f in os.listdir(A + 'estadios'):
    if f.endswith('.webp') and not f.endswith('_m.webp'): n = f[:-5]; m = A + f'estadios/{n}_m.webp'; mini(m if os.path.exists(m) else A + 'estadios/' + f, 'est_' + n, 110, 250, 830)
for i, k in enumerate(('board', 'board2', 'board3', 'board4')): mini(A + f'tablero{i + 1 if i else ""}.webp', k, 151, 110, 664)
