# Adapta la cuadrícula 2x2 de lobbies de trío (ya en vertical) al formato 992x1946 de las lobbies del juego.
# Ampliación 1,94 en x y 2,2 en y (apenas se nota), cielo estirado y difuminado arriba y suelo reflejado abajo.
# Uso: python3 tools/lobbies_trio.py <cuadricula.png> [--debug]
import sys
from PIL import Image, ImageFilter, ImageDraw, ImageEnhance
src = Image.open(sys.argv[1]).convert('RGB'); DEBUG = '--debug' in sys.argv
W, H = 992, 1946; TOP = 110; TH = H - TOP - 150
NAMES = ['salvaje', 't_sindescanso', 't_loto', 't_visitantes']
tw, th = src.width / 2, src.height / 2
# plataformas (x, y) vistas en la miniatura 330x648 de cada lobby: arriba, par 2, centro, par 4 (6 sitios; las demás quedan de decoración)
DBG = {'salvaje': [(172, 285), (97, 352), (247, 352), (172, 410), (82, 462), (258, 462)],
       't_sindescanso': [(170, 288), (98, 370), (243, 368), (170, 422), (88, 470), (253, 468)],
       't_loto': [(173, 218), (102, 285), (242, 285), (173, 340), (90, 395), (258, 395)],
       't_visitantes': [(167, 250), (97, 335), (247, 335), (167, 392), (83, 447), (250, 447)]}
for i, n in enumerate(NAMES):
    c, r = i % 2, i // 2
    G = 4; t = src.crop((round(c * tw) + G, round(r * th) + G, round((c + 1) * tw) - G, round((r + 1) * th) - G)).resize((W, TH), Image.LANCZOS)
    t = ImageEnhance.Sharpness(t).enhance(1.4); cv = Image.new('RGB', (W, H)); cv.paste(t, (0, TOP))
    top = t.crop((0, 0, W, 8)).resize((W, TOP + 60), Image.BILINEAR).filter(ImageFilter.GaussianBlur(24))
    cv.paste(top.crop((0, 0, W, TOP)), (0, 0))
    for k in range(60): cv.paste(Image.blend(top.crop((0, TOP + k, W, TOP + k + 1)), t.crop((0, k, W, k + 1)), k / 59), (0, TOP + k))
    bh = H - TOP - TH; bot = t.crop((0, TH - bh, W, TH)).transpose(Image.FLIP_TOP_BOTTOM).filter(ImageFilter.GaussianBlur(1.2))
    sh = Image.linear_gradient('L').resize((W, bh)).point(lambda v: int(v * .55)); bot = Image.composite(Image.new('RGB', (W, bh), (6, 6, 14)), bot, sh)
    cv.paste(bot, (0, TOP + TH))
    pts = [[round(x * 3.006), round(y * 3.003)] for x, y in DBG[n]]; print(n, pts)
    if DEBUG:
        d = ImageDraw.Draw(cv)
        for x, y in pts: d.ellipse((x - 14, y - 14, x + 14, y + 14), outline=(255, 0, 0), width=5)
        cv.save(f'/tmp/lobby_{n}.png')
    else: cv.save(f'bestiario/assets/lobby_{n}.webp', quality=86)
if DEBUG:
    m = Image.new('RGB', (4 * 330, 648))
    for i, n in enumerate(NAMES): m.paste(Image.open(f'/tmp/lobby_{n}.png').resize((330, 648)), (i * 330, 0))
    m.save('/tmp/lobbies_debug.png')
