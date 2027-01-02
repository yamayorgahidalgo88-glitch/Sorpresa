# Fotos de trío: los tres renders (assets/<tipo>_front.webp) sobre el fondo que sale en la ficha de esos personajes (assets/fondos). Grandes (30-12: antes se
# veían pequeñas en el marco): el del centro detrás y los de los lados delante, sin taparse las caras. Uso: python3 tools/fotos_trio.py [trío…]
import sys
from PIL import Image, ImageFilter
A = 'bestiario/assets/'; W = 512; L = Image.LANCZOS
# clave: (fondo, [izquierda, centro (detrás), derecha])
T = {'circuito': ('circuito', 'maxer ogul dollix'), 'manada': ('manada', 'denton tanko rix'), 'loto': ('loto', 'kairo nelu bushi'), 'piedra': ('piedra', 'rogue cromwan pomona'), 'selva': ('selva', 'sevora mauna bolab'), 'visitantes': ('visitantes', 'gloop sise eiv'),
     'celestiales': ('celestiales', 'serafo egis nimbo'), 'juguetes': ('juguetes', 'joki plumbo gabriel'), 'juegos': ('juegos', 'treason syle carl'), 'sindescanso': ('sindescanso', 'osko artur jess'), 'circo': ('circo', 'clomny barwinn dirk'), 'condenados': ('condenados', 'caros baltor cerbi'),
     'ecos': ('ecos', 'orion umbra glop'), 'engranajes': ('engranajes', 'fix duno kogi'), 'fogon': ('fogon', 'peipo feiron willson'), 'minuto': ('estadio', 'paira istian ayew'), 'nieves': ('nieves', 'yuki glacius cryo'), 'profundidades': ('profundidades', 'jaspe barny batisko'), 'silvestre': ('rocio', 'cali datura dionea'), 'orilla': ('../historia/fondos/dplaya', 'torvo ankor lumo')}
CHICO = {'nimbo': .8, 'gabriel': .72, 'plumbo': .5, 'cerbi': .72, 'glop': .85, 'fix': .9, 'tanko': 1.05, 'glacius': 1.08}   # alto de cada uno respecto a los demás (los pequeños, un poco más pequeños)
def fondo(n):
    im = Image.open(A + f'fondos/{n}.webp').convert('RGBA'); q = min(im.size); x = (im.width - q) // 2
    return im.crop((x, im.height - q, x + q, im.height)).resize((W, W), L).filter(ImageFilter.GaussianBlur(1.5))
def rec(t):
    im = Image.open(f'{A}{t}_front.webp').convert('RGBA'); return im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
# Alto (respecto a la foto) y centro x de [izquierda, centro, derecha]: grandes, se tapan un poco los cuerpos pero no las caras; los pies se salen por abajo
ALTO = (.84, .90, .84); CX = (.235, .5, .765)
AJ = {('piedra', 'cromwan'): (1.32, .02, -.17), ('piedra', 'rogue'): (.84, -.05, .03), ('piedra', 'pomona'): (.84, .06, .03), ('sindescanso', 'artur'): (1.15, 0, -.1), ('sindescanso', 'osko'): (.86, -.05, .02), ('sindescanso', 'jess'): (.84, .05, .02),
      ('fogon', 'peipo'): (.8, -.06, .02), ('fogon', 'willson'): (.76, .06, .02), ('fogon', 'feiron'): (1.12, 0, -.04), ('circuito', 'maxer'): (.84, -.05, .02), ('circuito', 'dollix'): (.8, .06, .02), ('circuito', 'ogul'): (1.1, 0, -.04), ('engranajes', 'fix'): (.88, -.04, .02), ('engranajes', 'kogi'): (.84, .05, .02), ('engranajes', 'duno'): (1.12, 0, -.03),
      ('minuto', 'paira'): (.9, -.04, .02), ('minuto', 'ayew'): (.86, .05, .02), ('juguetes', 'joki'): (.95, -.02, .03), ('juguetes', 'gabriel'): (.85, .03, .03), ('juegos', 'treason'): (.94, -.03, .02), ('juegos', 'carl'): (.86, .04, .02),
      ('silvestre', 'datura'): (1.02, 0, -.09), ('silvestre', 'cali'): (.84, -.04, -.02), ('silvestre', 'dionea'): (.84, .03, -.02),
      ('orilla', 'ankor'): (1.0, .02, -.03), ('orilla', 'torvo'): (.98, -.02, -.03), ('orilla', 'lumo'): (.86, .05, .02)}   # retoques: tipo → (alto ×, mover x, mover y) en partes de la foto
def foto(key):
    n, g = T[key]; g = g.split(); o = fondo(n); P = []
    for i, t in enumerate(g):
        k, dx, dy = AJ.get((key, t), AJ.get(t, (1, 0, 0))); im = rec(t); c = CHICO.get(t, 1); a = ALTO[i] * (c + (1 - c) * .35 if c < 1 else c) * k * W; w = im.width * a / im.height
        if w > W * .66 * k: a *= W * .66 * k / w; w = W * .66 * k
        base = (1.10 if i != 1 else .94) * W; y = base - a   # los de los lados, delante y más abajo; el del centro, detrás y arriba
        if i == 1: y = min(y, W * .05)
        elif a < W * .55: y = W * 1.02 - a
        P.append((im.resize((round(w), round(a)), L), round((CX[i] + dx) * W - w / 2), round(y + dy * W), i))
    for im, x, y, i in sorted(P, key=lambda p: p[3] != 1):   # el del centro primero (detrás), con un halo oscuro suave para que se separen
        G = Image.new('RGBA', (W, W)); G.paste((12, 6, 34, 150), (x, y), im.getchannel('A')); o.alpha_composite(G.filter(ImageFilter.GaussianBlur(7)))
        C = Image.new('RGBA', (W, W)); C.paste(im, (x, y)); o.alpha_composite(C)
    o.convert('RGB').resize((256, 256), L).save(A + f'ava/trio_{key}.webp', quality=92); print(key, end=' ')
if __name__ == '__main__': [foto(k) for k in (sys.argv[1:] or T)]
