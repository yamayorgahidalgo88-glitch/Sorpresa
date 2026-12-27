# Fotos de trío: los tres renders (assets/<tipo>_front.webp) sobre el fondo que sale en la ficha de esos personajes (assets/fondos). Se busca el tamaño
# más grande con el que caben los tres enteros SIN taparse entre ellos ni salirse. Uso: python3 tools/fotos_trio.py [trío…]
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
A = 'bestiario/assets/'; W = 512; Q = 128; L = Image.LANCZOS   # Q: tamaño al que se comprueban los choques
# clave: (fondo, [izquierda, centro (detrás), derecha])
T = {'circuito': ('circuito', 'maxer ogul dollix'), 'manada': ('manada', 'denton tanko rix'), 'loto': ('loto', 'kairo nelu bushi'), 'piedra': ('piedra', 'rogue cromwan pomona'), 'selva': ('selva', 'sevora mauna bolab'), 'visitantes': ('visitantes', 'gloop sise eiv'),
     'celestiales': ('celestiales', 'serafo egis nimbo'), 'juguetes': ('juguetes', 'joki plumbo gabriel'), 'juegos': ('juegos', 'treason syle carl'), 'sindescanso': ('sindescanso', 'osko artur jess'), 'circo': ('circo', 'clomny barwinn dirk'), 'condenados': ('condenados', 'caros baltor cerbi'),
     'ecos': ('ecos', 'orion umbra glop'), 'engranajes': ('engranajes', 'fix duno kogi'), 'fogon': ('fogon', 'peipo feiron willson'), 'minuto': ('estadio', 'paira istian ayew'), 'nieves': ('nieves', 'yuki glacius cryo'), 'profundidades': ('profundidades', 'jaspe barny batisko')}
CHICO = {'nimbo': .8, 'gabriel': .72, 'plumbo': .5, 'cerbi': .72, 'glop': .85, 'fix': .9, 'tanko': 1.05, 'glacius': 1.08}   # alto de cada uno respecto a los demás (los pequeños, un poco más pequeños)
def fondo(n):
    im = Image.open(A + ('historia/fondos/copasnieve.webp' if n == 'nieves' else f'fondos/{n}.webp')).convert('RGBA'); q = min(im.size); x = (im.width - q) // 2
    return im.crop((x, im.height - q, x + q, im.height)).resize((W, W), L).filter(ImageFilter.GaussianBlur(1.5))
def rec(t):
    im = Image.open(f'{A}{t}_front.webp').convert('RGBA'); return im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
def prueba(R, h, B):   # ¿caben con este alto? B = base de cada uno. De fuera hacia dentro: los lados pegados al borde y el del centro donde no toque a nadie
    m = 3; M = []
    for (t, im), b in zip(R, B):
        a = h * CHICO.get(t, 1); w = im.width * a / im.height
        if w > Q * .5: a *= Q * .5 / w; w = Q * .5
        w, a = max(2, round(w)), max(2, round(a)); k = np.asarray(im.getchannel('A').resize((w, a), L)) > 60; y = round(b) - a
        if y < m or w > Q - 2 * m: return None
        M.append((k, w, a, y))
    def pon(i, x): g = np.zeros((Q, Q), bool); k, w, a, y = M[i]; g[y:y + a, x:x + w] = k; return g
    gor = lambda g: g | np.roll(g, 1, 0) | np.roll(g, -1, 0) | np.roll(g, 1, 1) | np.roll(g, -1, 1)
    xi, xd = m, Q - m - M[-1][1]; G = gor(pon(0, xi)); D = gor(pon(len(M) - 1, xd))
    if (G & D).any(): return None
    if len(M) == 2: return [xi, xd], M
    O = G | D; ok = [x for x in range(m, Q - m - M[1][1]) if not (pon(1, x) & O).any()]
    return ([xi, sorted(ok, key=lambda x: abs(x + M[1][1] / 2 - Q / 2))[0], xd], M) if ok else None
def foto(key):
    n, g = T[key]; R = [(t, rec(t)) for t in g.split()]; best = None
    for up in ([0] if len(R) == 2 else range(0, 34, 3)):   # cuánto más arriba (más lejos) pisa el del centro
        for B in ([[Q - 9] * len(R)] if len(R) == 2 else [[Q - 11, Q - 11 - up, Q - 11]]):
            h = Q * .9
            while h > 30:
                if best and h - up * .6 <= best[0]: break   # prefiere que pisen casi a la misma altura
                r = prueba(R, h, B)
                if r: best = (h - up * .6, h, up, B, r); break
                h -= 1
    _, h, up, B, (X, M) = best; o = fondo(n); s = W / Q; sh = Image.new('RGBA', (W, W)); d = ImageDraw.Draw(sh)
    for x, (k, w, a, y), b in zip(X, M, B): d.ellipse(((x + w * .12) * s, (b - 3.4) * s, (x + w * .88) * s, (b + 2.2) * s), fill=(10, 5, 30, 130))
    o.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)))
    for i in sorted(range(len(R)), key=lambda i: B[i]): k, w, a, y = M[i]; o.alpha_composite(R[i][1].resize((round(w * s), round(a * s)), L), (round(X[i] * s), round(y * s)))
    o.convert('RGB').resize((256, 256), L).save(A + f'ava/trio_{key}.webp', quality=92); print(key, 'alto', round(h / Q * 100), '%', 'desnivel', up)
if __name__ == '__main__': [foto(k) for k in (sys.argv[1:] or T)]
