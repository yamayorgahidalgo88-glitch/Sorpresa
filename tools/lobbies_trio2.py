# Segunda tanda: cuadrículas 2x2 de lobbies verticales -> 992x1946 (mismo método que lobbies_trio.py).
# Uso: python3 tools/lobbies_trio2.py [--debug]  (rutas de las cuadrículas dentro del script)
import sys
from PIL import Image, ImageFilter, ImageDraw, ImageEnhance
DEBUG = '--debug' in sys.argv
U = '/root/.claude/uploads/7b46ee4b-5a96-5c33-9673-34c34d3f4f5f/'
W, H = 992, 1946; TOP = 10; TH = H - TOP - 250   # escena más arriba: las plataformas de abajo no quedan bajo el botón Luchar
# (archivo, posición en la cuadrícula, nombre, plataformas en la celda de 470x835: arriba, par 2, centro, par 4)
ONLY = {'t_piedra', 't_selva', 't_circo', 't_circuito'}   # solo las nuevas (las otras ya están generadas)
L = [(U + 'ece9c022-image.png', 2, 't_fogon', [(237,350),(110,475),(355,475),(237,565),(110,685),(355,685)]),
     (U + 'ece9c022-image.png', 3, 't_profundidades', [(230,350),(120,470),(355,470),(230,570),(120,680),(360,680)]),
     (U + 'bd77ae82-image.png', 0, 't_ecos', [(237,335),(118,470),(355,470),(237,570),(110,675),(360,675)]),
     (U + 'bd77ae82-image.png', 2, 't_engranajes', [(237,320),(118,460),(355,460),(237,560),(110,675),(360,675)]),
     (U + 'bd77ae82-image.png', 3, 't_piedra', [(230,320),(120,460),(360,460),(230,560),(120,675),(360,675)]),
     (U + '6dd633ab-image.png', 0, 't_selva', [(237,350),(122,475),(355,475),(237,575),(110,685),(365,685)]),
     (U + '6dd633ab-image.png', 1, 't_circo', [(240,365),(120,478),(355,478),(240,575),(110,685),(360,685)]),
     (U + '6dd633ab-image.png', 2, 't_circuito', [(237,345),(118,450),(355,450),(237,550),(110,665),(360,665)])]
for f, i, n, P in L:
    if n not in ONLY: continue
    src = Image.open(f).convert('RGB'); tw, th = src.width / 2, src.height / 2; c, r = i % 2, i // 2
    G = 4; t = src.crop((round(c * tw) + G, round(r * th) + G, round((c + 1) * tw) - G, round((r + 1) * th) - G)).resize((W, TH), Image.LANCZOS)
    t = ImageEnhance.Sharpness(t).enhance(1.4); cv = Image.new('RGB', (W, H)); cv.paste(t, (0, TOP))
    top = t.crop((0, 0, W, 8)).resize((W, TOP + 60), Image.BILINEAR).filter(ImageFilter.GaussianBlur(24))
    cv.paste(top.crop((0, 0, W, TOP)), (0, 0))
    for k in range(60): cv.paste(Image.blend(top.crop((0, TOP + k, W, TOP + k + 1)), t.crop((0, k, W, k + 1)), k / 59), (0, TOP + k))
    bh = H - TOP - TH; bot = t.crop((0, TH - bh, W, TH)).transpose(Image.FLIP_TOP_BOTTOM).filter(ImageFilter.GaussianBlur(1.2))
    sh = Image.linear_gradient('L').resize((W, bh)).point(lambda v: int(v * .55)); bot = Image.composite(Image.new('RGB', (W, bh), (6, 6, 14)), bot, sh)
    cv.paste(bot, (0, TOP + TH))
    pts = [[round(x / 470 * W), round(TOP + y / 835 * TH)] for x, y in P]; print(n, pts)
    if DEBUG:
        d = ImageDraw.Draw(cv)
        for x, y in pts: d.ellipse((x - 14, y - 14, x + 14, y + 14), outline=(255, 0, 0), width=5)
        cv.resize((330, 648)).save(f'/tmp/lobby_{n}.png')
    else: cv.save(f'bestiario/assets/lobby_{n}_3.webp', quality=76)
