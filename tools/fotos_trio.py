# Fotos de trío rehechas con los renders de los modelos (assets/<tipo>_front.webp). Uso: python3 tools/fotos_trio.py
import random
from PIL import Image, ImageDraw, ImageFilter
A = 'bestiario/assets/'; W = 512

def grad(a, b):
    o = Image.new('RGBA', (W, W))
    d = ImageDraw.Draw(o)
    for y in range(W): d.line([(0, y), (W, y)], fill=tuple(int(a[i] + (b[i] - a[i]) * y / W) for i in range(3)) + (255,))
    return o

def adornos(o, col, hojas=False):
    d = ImageDraw.Draw(o); R = random.Random(7)
    for _ in range(14):
        x, y, r = R.randrange(20, W - 20), R.randrange(20, 290), R.randrange(7, 22)
        if hojas: d.ellipse([x - r, y - r // 2, x + r, y + r // 2], fill=col)
        else: d.polygon([(x, y - r), (x + r // 4, y - r // 4), (x + r, y), (x + r // 4, y + r // 4), (x, y + r), (x - r // 4, y + r // 4), (x - r, y), (x - r // 4, y - r // 4)], fill=col)
    return o

def escena(key):   # fondo de la lobby del trío, desenfocado un poco
    im = Image.open(f'{A}lobby_t_{key}.webp').convert('RGBA'); w = im.width
    return im.crop((0, int(w * .22), w, int(w * 1.22))).resize((W, W), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2))

def fondo_historia(n):   # fondo del modo historia, desenfocado un poco
    im = Image.open(f'{A}historia/fondos/{n}.webp').convert('RGBA'); w = im.width
    return im.crop((0, int(w * .30), w, int(w * 1.30))).resize((W, W), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2))

def ficha(n):   # fondo de la ficha del trío (assets/fondos), desenfocado un poco
    im = Image.open(f'{A}fondos/{n}.webp').convert('RGBA'); q = min(im.size); x = (im.width - q) // 2
    return im.crop((x, im.height - q, x + q, im.height)).resize((W, W), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2))

def put(o, t, h, cx, by):
    im = Image.open(f'{A}{t}_front.webp').convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
    k = min(h / im.height, W * .56 / im.width); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    o.alpha_composite(im, (max(-60, round(cx - im.width / 2)), by - im.height))

# trío: (fondo, [(personaje, alto, centro x, base y)] de atrás a delante)
T = {
 'circuito': (lambda: escena('circuito_3'), [('maxer', 330, 140, 490), ('ogul', 320, 380, 500), ('dollix', 330, 258, 520)]),
 'manada': (lambda: adornos(grad((190, 135, 20), (235, 185, 55)), (255, 240, 180, 255)), [('tanko', 340, 260, 430), ('denton', 300, 120, 520), ('rix', 320, 395, 520)]),
 'loto': (lambda: escena('loto'), [('kairo', 300, 130, 505), ('bushi', 330, 385, 505), ('nelu', 370, 256, 500)]),
 'piedra': (lambda: adornos(grad((120, 116, 128), (168, 162, 165)), (255, 236, 160, 255)), [('rogue', 320, 130, 505), ('pomona', 310, 385, 505), ('cromwan', 390, 256, 525)]),
 'selva': (lambda: adornos(grad((70, 140, 62), (135, 200, 105)), (50, 110, 45, 255), True), [('sevora', 310, 128, 505), ('bolab', 280, 390, 510), ('mauna', 350, 256, 500)]),
 'visitantes': (lambda: escena('visitantes'), [('gloop', 320, 125, 505), ('eiv', 330, 390, 500), ('sise', 350, 256, 520)]),
 'celestiales': (lambda: ficha('celestiales'), [('serafo', 330, 128, 505), ('egis', 350, 388, 505), ('nimbo', 230, 256, 518)]),
 'juguetes': (lambda: ficha('juguetes'), [('joki', 350, 160, 508), ('gabriel', 340, 355, 515)]),
 'juegos': (lambda: fondo_historia('casino'), [('treason', 350, 125, 508), ('carl', 320, 392, 508), ('syle', 350, 256, 520)]),
 'sindescanso': (lambda: adornos(grad((24, 72, 72), (46, 122, 112)), (150, 255, 225, 90)), [('osko', 330, 130, 505), ('jess', 320, 385, 505), ('artur', 380, 256, 520)]),
}
import sys
for key, (fondo, gente) in T.items():
    if sys.argv[1:] and key not in sys.argv[1:]: continue   # solo los que se pidan
    o = fondo()
    for p in gente: put(o, *p)
    o.convert('RGB').resize((256, 256), Image.LANCZOS).save(A + f'ava/trio_{key}.webp', quality=92)

if __name__ == '__main__':
    print('ok', len(T))
