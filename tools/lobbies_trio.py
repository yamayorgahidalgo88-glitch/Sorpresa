# Adapta la cuadrícula de lobbies de trío (4x3) al formato vertical 992x1946 de las lobbies del juego.
# La foto se amplía sin deformar y se coloca arriba; el hueco de abajo se rellena con una plaza de adoquines pintada
# (colores sacados de la propia lobby) y el de arriba con el borde de la foto estirado y oscurecido (queda bajo el HUD).
# Uso: python3 tools/lobbies_trio.py <cuadricula.webp> [--debug]
import sys, random, statistics
from PIL import Image, ImageFilter, ImageDraw, ImageEnhance
src = Image.open(sys.argv[1]).convert('RGB'); DEBUG = '--debug' in sys.argv
W, H = 992, 1946; INS = 2; S = 3.0; TOP = 300
NAMES = ['salvaje', 't_sindescanso', 't_loto', 't_piedra', 't_visitantes', 't_selva', 't_circo', 't_profundidades', 't_ecos', 't_fogon', 't_engranajes', 't_circuito']
tw, th = src.width / 4, src.height / 3
PED = [(191, 129), (108, 186), (274, 186), (191, 240), (95, 284), (288, 284)]
def shade(c, k): return tuple(max(0, min(255, int(v * k))) for v in c)
def plaza(base, w, h, seed):
    rnd = random.Random(seed); im = Image.new('RGB', (w, h), shade(base, .45)); d = ImageDraw.Draw(im)
    y = 0; row = 0
    while y < h:
        rh = int(70 + y / h * 90); x = -rnd.randint(0, 120) if row % 2 else 0
        while x < w:
            sw = int(rnd.randint(150, 250) * (.8 + y / h * .5)); k = rnd.uniform(.82, 1.12); c = shade(base, k * (1 - .35 * y / h))
            d.rounded_rectangle((x + 4, y + 4, x + sw - 4, y + rh - 4), radius=16, fill=c, outline=shade(base, .38), width=4)
            d.rounded_rectangle((x + 10, y + 8, x + sw - 10, y + 16), radius=5, fill=shade(c, 1.22))   # brillo superior
            d.rounded_rectangle((x + 8, y + rh - 14, x + sw - 8, y + rh - 7), radius=4, fill=shade(c, .8))
            x += sw
        y += rh; row += 1
    return im.filter(ImageFilter.GaussianBlur(.8))
rocks = None
for i, n in enumerate(NAMES):
    c, r = i % 4, i // 4
    t = src.crop((round(c * tw) + INS, round(r * th) + INS, round((c + 1) * tw) - INS, round((r + 1) * th) - INS))
    ww, hh = round(t.width * S), round(t.height * S)
    t = t.resize((ww, hh), Image.LANCZOS); ox = (ww - W) // 2; t = t.crop((ox, 0, ox + W, hh))
    t = ImageEnhance.Sharpness(t).enhance(1.5)
    cv = Image.new('RGB', (W, H)); cv.paste(t, (0, TOP))
    # arriba: borde estirado, desenfocado y oscurecido hacia el borde (queda debajo del HUD)
    strip = t.crop((0, 0, W, 10)).resize((W, TOP + 70), Image.BILINEAR).filter(ImageFilter.GaussianBlur(14)).filter(ImageFilter.GaussianBlur(40))
    vig = Image.linear_gradient('L').transpose(Image.FLIP_TOP_BOTTOM).resize((W, TOP + 70)).point(lambda v: int(v * .85))
    strip = Image.composite(Image.new('RGB', (W, TOP + 70), (8, 6, 18)), strip, vig); cv.paste(strip.crop((0, 0, W, TOP)), (0, 0))
    for k in range(70): cv.paste(Image.blend(strip.crop((0, TOP + k, W, TOP + k + 1)), t.crop((0, k, W, k + 1)), min(1, k / 55)), (0, TOP + k))
    # abajo: plaza de adoquines con el color del suelo de la foto
    g = t.crop((0, hh - 14, W, hh)).resize((1, 1), Image.BOX).getpixel((0, 0)); g = tuple(int(v) for v in g)
    base = tuple(int(.75 * v + .25 * 140) for v in g); bh = H - TOP - hh
    pl = plaza(base, W, bh + 40, 7 + i); cv.paste(pl, (0, TOP + hh - 40))
    # costuras: degradado de la foto a los extremos
    for y0, up in ((TOP + hh - 40, True),):
        for k in range(40):
            a = k / 39; row = Image.blend(t.crop((0, hh - 40 + k, W, hh - 39 + k)), pl.crop((0, k, W, k + 1)), a); cv.paste(row, (0, y0 + k))
    seam = TOP; 
    for k in range(30):
        a = k / 29; row = Image.blend(strip.crop((0, TOP - 30 + k, W, TOP - 29 + k)), t.crop((0, k, W, k + 1)), a); cv.paste(row, (0, TOP - 30 + k)) if False else None
    pts = [[round((x - INS) * S - ox), round((y - INS) * S) + TOP] for x, y in PED]
    if rocks is None: rocks = pts; print('rocks =', pts)
    if DEBUG:
        d = ImageDraw.Draw(cv)
        for x, y in pts: d.ellipse((x - 14, y - 14, x + 14, y + 14), outline=(255, 0, 0), width=5)
        cv.save(f'/tmp/lobby_{n}.png')
    else: cv.save(f'bestiario/assets/lobby_{n}.webp', quality=84)
if DEBUG:
    m = Image.new('RGB', (6 * 250, 2 * 487))
    for i, n in enumerate(NAMES): m.paste(Image.open(f'/tmp/lobby_{n}.png').resize((250, 487)), ((i % 6) * 250, (i // 6) * 487))
    m.save('/tmp/lobbies_debug.png')
