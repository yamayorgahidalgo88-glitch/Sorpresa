# Foto y marco de la maestría del trío Los Condenados («Viaja al más allá»). Uso (desde la raíz): python3 tools/arte_condenados.py
from PIL import Image, ImageDraw, ImageFilter
import random, math
random.seed(13); A = 'bestiario/assets/'
def grad(w, h, a, b):
    g = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(g)
    for y in range(h):
        k = y / (h - 1); d.line([(0, y), (w, y)], fill=tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3)) + (255,))
    return g
def glow(o, cx, cy, r, col, a=150):
    g = Image.new('RGBA', o.size); ImageDraw.Draw(g).ellipse([cx - r, cy - r, cx + r, cy + r], fill=col + (a,)); o.alpha_composite(g.filter(ImageFilter.GaussianBlur(r * .45)))
# foto: cueva del inframundo con el portal y el río de lava
W = 768; o = grad(W, W, (24, 8, 38), (120, 24, 30)); d = ImageDraw.Draw(o)
glow(o, 384, 300, 260, (170, 70, 255), 190); glow(o, 384, 300, 130, (255, 190, 255), 160)
for x in range(-40, 820, 92):   # estalactitas y rocas
    d.polygon([(x, 0), (x + 90, 0), (x + 45, random.randint(70, 190))], fill=(20, 6, 28))
for pts in ([(0, 560), (90, 330), (200, 600)], [(560, 600), (690, 310), (800, 560)]): d.polygon(pts, fill=(34, 10, 34))
d.ellipse([-220, 610, 988, 1000], fill=(255, 110, 24)); d.ellipse([-130, 660, 900, 1010], fill=(255, 180, 50))
def put(t, h, cx, by):
    im = Image.open(f'{A}{t}_pose.webp').convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
    im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS); o.alpha_composite(im, (cx - im.width // 2, by - h))
put('baltor', 600, 384, 700); put('caros', 450, 185, 752); put('cerbi', 320, 585, 762)
for i in range(120):
    x, y, r = random.random() * W, random.random() * W, random.random() ** 2 * 5 + 1; d.ellipse([x - r, y - r, x + r, y + r], fill=(255, random.randint(120, 220), 40, 255))
o.convert('RGB').resize((256, 256), Image.LANCZOS).save(A + 'ava/trio_condenados.webp', quality=90)
# marco: piedra oscura con borde de lava, monedas del peaje, cadenas y una calavera
S = 960; m = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(m)
def rr(box, r, fill): d.rounded_rectangle(box, r, fill=fill)
rr([96, 126, 864, 894], 120, (18, 8, 22)); rr([112, 142, 848, 878], 108, (255, 120, 30)); rr([128, 156, 832, 864], 98, (52, 30, 58))
rr([172, 200, 790, 822], 66, (150, 46, 40)); rr([186, 214, 776, 808], 54, (24, 10, 28))
hole = Image.new('L', (S, S), 0); ImageDraw.Draw(hole).rounded_rectangle([201, 231, 762, 792], 44, fill=255); m.paste((0, 0, 0, 0), (0, 0), hole)
d = ImageDraw.Draw(m)
def chain(x0, y0, x1, y1, n):
    for i in range(n):
        x = x0 + (x1 - x0) * i / (n - 1); y = y0 + (y1 - y0) * i / (n - 1); w, h = (19, 30) if i % 2 == 0 else (10, 30)
        if abs(x1 - x0) > abs(y1 - y0): w, h = h, w
        d.ellipse([x - w, y - h, x + w, y + h], outline=(20, 14, 22), width=15); d.ellipse([x - w, y - h, x + w, y + h], outline=(150, 140, 165), width=7)
chain(150, 260, 150, 760, 12); chain(812, 260, 812, 760, 12)
def coin(x, y, r):
    d.ellipse([x - r - 6, y - r - 6, x + r + 6, y + r + 6], fill=(40, 16, 10)); d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 190, 40))
    d.ellipse([x - r * .66, y - r * .66, x + r * .66, y + r * .66], outline=(160, 96, 10), width=7); d.line([(x, y - r * .4), (x, y + r * .4)], fill=(160, 96, 10), width=10)
for x, y, r in [(205, 850, 56), (290, 876, 44), (135, 800, 40), (755, 850, 56), (670, 876, 44), (825, 800, 40)]: coin(x, y, r)
def flame(x, y, h):
    for k, col in ((1.0, (200, 40, 20)), (.72, (255, 120, 25)), (.45, (255, 215, 80))):
        hh = h * k; d.polygon([(x - hh * .36, y), (x - hh * .42, y - hh * .38), (x - hh * .12, y - hh * .55), (x, y - hh), (x + hh * .2, y - hh * .56), (x + hh * .44, y - hh * .42), (x + hh * .34, y)], fill=col)
        d.ellipse([x - hh * .37, y - hh * .26, x + hh * .37, y + hh * .2], fill=col)
for x in (150, 812): flame(x, 215, 190)
for x in (300, 662): flame(x, 160, 110)
# calavera con corona
ink, bone = (30, 14, 30), (238, 228, 208)
d.ellipse([381, 52, 581, 232], fill=ink); d.rounded_rectangle([421, 180, 541, 268], 26, fill=ink)
d.ellipse([391, 62, 571, 222], fill=bone); d.rounded_rectangle([431, 185, 531, 258], 20, fill=bone)
for x in (440, 522): d.ellipse([x - 30, 128, x + 30, 182], fill=ink); d.ellipse([x - 13, 142, x + 13, 168], fill=(190, 90, 255))
d.polygon([(481, 176), (466, 202), (496, 202)], fill=ink)
for x in (456, 481, 506): d.line([(x, 222), (x, 256)], fill=ink, width=7)
d.polygon([(410, 92), (396, 14), (446, 52), (481, 6), (516, 52), (566, 14), (552, 92)], fill=ink); d.polygon([(420, 82), (412, 36), (450, 68), (481, 26), (512, 68), (550, 36), (542, 82)], fill=(255, 196, 46))
m.resize((320, 320), Image.LANCZOS).save(A + 'marcos/trio_condenados.webp', quality=92)
print('ok')
