# Fotos de un personaje nuevo a partir de las vistas (bestiario/_ver/vistas_<tipo>.js): <tipo>_{vista}.webp + ava/ + emo/. Uso: python3 tools/fotos_personaje.py <tipo> <carpeta de vistas>
import sys, re
from PIL import Image
T, D = sys.argv[1:3]; A = 'bestiario/assets/'
for n in 'pose front back left right iso top bottom'.split():
    im = Image.open(f'{D}/{n}.png').convert('RGBA'); im.putalpha(im.getchannel('A').point(lambda v: max(0, v - 8) * 255 // 247)); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 0 else 0).getbbox()); k = min(512 / im.height, 512 / im.width); im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).save(f'{A}{T}_{n}.webp', quality=90, method=6)
AJ = {}; exec(re.search(r'AJUSTE = \{.*?\n\}', open('tools/avatares.py').read(), re.S).group(0).replace('AJUSTE', 'AJ'))
im = Image.open(f'{A}{T}_pose.webp').convert('RGBA'); cx, sd, ty = AJ[T]; w, h = im.size; s = sd * w
o = Image.new('RGBA', (round(s), round(s))); o.paste(im, (-round(cx * w - s / 2), -round(ty * h - .04 * s)))
for c, z in (('emo', 96),):   # la foto de perfil (ava) NO sale de aquí: añade su cara a tools/fotos_caras.py y pasa fotos_caras.js + fotos_caras.py
    o.resize((z, z), Image.LANCZOS).save(f'{A}{c}/{T}.webp', quality=90, method=6)
