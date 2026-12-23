# Fotos y emojis de las skins. PASO 2 de 2 (el 1 es tools/fotos_skins.js). Uso (desde la raíz): python3 tools/fotos_skins.py <carpeta>
# Salen: assets/ava/skin/<tipo>_<id>.webp (foto), assets/emo/skin/<tipo>_<id>.webp (icono) y <tipo>_<id>_anim.webp (emoji animado).
import sys, glob, os, re
from PIL import Image
A = 'bestiario/assets/'; D = sys.argv[1]
AJ = {}; exec(re.search(r'AJUSTE = \{.*?\n\}', open('tools/avatares.py').read(), re.S).group(0).replace('AJUSTE', 'AJ'))
os.makedirs(A + 'ava/skin', exist_ok=True); os.makedirs(A + 'emo/skin', exist_ok=True)
MIO = {'barny_grifo': (.5, .86, 0), 'baltor_nieve': (.5, .66, 0)}   # encuadres propios de una skin que no vale con el de su personaje: (centro x, lado, arranque y)
bbox = lambda im: im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
def caja(bb, cx, sd, ty):
    x0, y0, x1, y1 = bb; w, h = x1 - x0, y1 - y0; s = sd * w; X = x0 + cx * w; top = y0 + ty * h - .04 * s
    return (round(X - s / 2), round(top), round(X + s / 2), round(top + s))
for p in sorted(glob.glob(D + '/*_*.png')):
    n = os.path.basename(p)[:-4]
    if '.' in n: continue
    t = n.split('_')[0]; still = Image.open(p).convert('RGBA'); box = caja(bbox(still), *MIO.get(n, AJ.get(t, (.5, .85, 0))))
    still.crop(box).resize((256, 256), Image.LANCZOS).save(f'{A}ava/skin/{n}.webp', quality=90, method=6)
    fr = [Image.open(f'{D}/{n}.{i:02d}.png').convert('RGBA') for i in range(24)]
    # emoji: un poco más abierto que la foto, y que no se corte al saltar celebrando
    us = [bbox(f) for f in fr]; u = (min(b[0] for b in us), min(b[1] for b in us), max(b[2] for b in us), max(b[3] for b in us))
    s = max(u[2] - u[0], u[3] - u[1]) * 1.02; X = (u[0] + u[2]) / 2; Y = (u[1] + u[3]) / 2
    eb = (round(X - s / 2), round(Y - s / 2), round(X + s / 2), round(Y + s / 2))
    out = [f.crop(eb).resize((160, 160), Image.LANCZOS) for f in fr]
    out[0].save(f'{A}emo/skin/{n}_anim.webp', save_all=True, append_images=out[1:], duration=83, loop=0, quality=78, method=4)
    still.crop(box).resize((96, 96), Image.LANCZOS).save(f'{A}emo/skin/{n}.webp', quality=90, method=6)
    print(n)
