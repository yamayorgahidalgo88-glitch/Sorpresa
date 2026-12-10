# Adapta la cuadrícula de lobbies de trío (4x3) al formato vertical 992x1946 de las lobbies del juego.
# Uso: python3 tools/lobbies_trio.py <cuadricula.webp> [--debug]
import sys
from PIL import Image, ImageFilter, ImageDraw
src = Image.open(sys.argv[1]).convert('RGB'); DEBUG = '--debug' in sys.argv
W, H = 992, 1946; INS = 2; KY = 3.4; TOP = 230
NAMES = ['salvaje', 't_sindescanso', 't_loto', 't_piedra', 't_visitantes', 't_selva', 't_circo', 't_ecos', 't_profundidades', 't_fogon', 't_engranajes', 't_circuito']
tw, th = src.width / 4, src.height / 3
# centros de las 6 plataformas en la foto original (384x341 por casilla) -> (x, y) del suelo donde pisan los personajes
PED = [(191, 129), (108, 186), (274, 186), (191, 240), (95, 284), (288, 284)]
def band(im, y0, y1, h):   # franja estirada y desenfocada para alargar el fondo
    b = im.crop((0, y0, im.width, y1)).resize((im.width, h), Image.BILINEAR); return b.filter(ImageFilter.GaussianBlur(14))
rocks = None
for i, n in enumerate(NAMES):
    c, r = i % 4, i // 4
    t = src.crop((round(c * tw) + INS, round(r * th) + INS, round((c + 1) * tw) - INS, round((r + 1) * th) - INS))
    sx = W / t.width; hh = round(t.height * KY)
    t = t.resize((W, hh), Image.LANCZOS)
    cv = Image.new('RGB', (W, H)); cv.paste(t, (0, TOP))
    # arriba y abajo: reflejo difuminado del propio fondo (abajo, además, se oscurece hacia el borde)
    top = t.crop((0, 0, W, TOP)).transpose(Image.FLIP_TOP_BOTTOM).filter(ImageFilter.GaussianBlur(7)); cv.paste(top, (0, 0))
    bh = H - TOP - hh; bot = t.crop((0, max(0, hh - bh), W, hh)).transpose(Image.FLIP_TOP_BOTTOM)
    if bot.height < bh: bot = bot.resize((W, bh))
    bot = bot.filter(ImageFilter.GaussianBlur(30)); shade = Image.linear_gradient('L').resize((W, bh)).point(lambda v: int(v * .8))
    bot = Image.composite(Image.new('RGB', (W, bh), (6, 6, 16)), bot, shade); cv.paste(bot, (0, TOP + hh))
    # costura suave entre la foto y sus extensiones
    for y0 in (TOP, TOP + hh):
        ya = y0 - 24; seg = cv.crop((0, ya, W, ya + 48)); cv.paste(seg.filter(ImageFilter.GaussianBlur(5)), (0, ya))
    pts = [[round((x - INS) * sx), round((y - INS) * KY * 1) + TOP] for x, y in PED]
    if rocks is None: rocks = pts; print('rocks =', pts)
    if DEBUG:
        d = ImageDraw.Draw(cv)
        for x, y in pts: d.ellipse((x - 14, y - 14, x + 14, y + 14), outline=(255, 0, 0), width=5)
    cv.save(f'/tmp/lobby_{n}.png' if DEBUG else f'bestiario/assets/lobby_{n}.webp', quality=82) if not DEBUG else cv.save(f'/tmp/lobby_{n}.png')
if DEBUG:
    m = Image.new('RGB', (6 * 250, 2 * 487))
    for i, n in enumerate(NAMES): m.paste(Image.open(f'/tmp/lobby_{n}.png').resize((250, 487)), ((i % 6) * 250, (i // 6) * 487))
    m.save('/tmp/lobbies_debug.png')
