# Cartas de Treason. Uso: python3 treason_fx.py bestiario/assets/models → fx/fx_treason_{roja,negra,oro}.glb (de pie en XY, alto 1, centradas en el origen, cara a +Z y reverso igual).
import sys, math, numpy as np
sys.argv, OUT = [sys.argv[0], sys.argv[1]], sys.argv[1]
src = open(__file__.replace('treason_fx', 'egis_fx')).read().split('def ancho')[0]; exec(src)   # clase M (mallas con color por vértice)
def corazon(x, y):   # dos círculos y una punta; mide ~0,7 de ancho
    ax = np.abs(x); return (np.hypot(ax - .16, y - .13) < .185) | ((y < .13) & (y > -.36) & (ax < .345 * np.clip((y + .36) / .43, 0, 1) ** .85) & (ax + (y - .13) * -0 < .33))
def pica(x, y): return corazon(x, -(y - .02)) | (np.abs(x) < .03 + np.clip(-(y + .2), 0, .3) * .7) & (y < -.05) & (y > -.4)
def estrella(x, y): a = np.arctan2(x, y); r = np.hypot(x, y); k = (a / (2 * math.pi) * 5) % 1; k = np.abs(k - .5) * 2; return r < .17 + .19 * k ** 1.3
def carta(nom, fondo, borde, dib, tinta, brillo=0):
    m = M(); W, H, R = .34, .5, .07; ny, nx = 64, 44; Y, X = np.meshgrid(np.linspace(-H, H, ny), np.linspace(-1, 1, nx), indexing='ij')
    esq = np.clip(np.abs(Y) - (H - R), 0, R); w = W - R + np.sqrt(np.clip(R * R - esq ** 2, 0, None)); X = X * w; d = np.minimum(w - np.abs(X), H - np.abs(Y))
    C = np.broadcast_to(np.array(fondo, float), (ny, nx, 3)).copy(); C[d < .035] = borde
    if brillo: C = np.clip(C * (.86 + .28 * (Y + .5) + .16 * np.exp(-((X * .9 + Y - .12) / .07) ** 2))[..., None], 0, 1)
    C[dib(X / .62, Y / .62)] = tinta
    for s in (-1, 1): C[dib(-s * (X - s * .225) / .3, -s * (Y + s * .37) / .3)] = tinta   # esquinas
    for s in (1, -1):
        P = np.stack([X * s, Y, np.full_like(X, s * .022)], -1); m.malla(P, np.concatenate([C, np.ones((ny, nx, 1))], -1))
    # canto
    k = np.r_[[(-w[i, 0], Y[i, 0]) for i in range(ny)], [(w[i, 0], Y[i, 0]) for i in range(ny - 1, -1, -1)]]; n = len(k); P = np.stack([np.c_[k, np.full(n, z)] for z in (-.022, .022)]); m.malla(P, np.concatenate([np.broadcast_to(np.array(borde) * .85, (2, n, 3)), np.ones((2, n, 1))], -1), True)
    m.export(f'fx/fx_treason_{nom}.glb')
carta('roja', (.99, .97, .95), (.86, .12, .16), corazon, (.88, .06, .10)); carta('negra', (.95, .95, .98), (.12, .11, .18), pica, (.06, .05, .10)); carta('oro', (1., .78, .22), (1., .95, .62), estrella, (.62, .30, .02), 1)
