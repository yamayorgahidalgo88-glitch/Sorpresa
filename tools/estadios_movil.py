# Versión de móvil de los estadios del lote de noche (nieve y casino ya iban bien): el borde transparente (se veía morado) se rellena continuando el propio dibujo.   python3 tools/estadios_movil.py
import numpy as np
from PIL import Image
from scipy import ndimage as nd
D = 'bestiario/assets/estadios/'
def relleno(im, al, eje):   # cada fila sigue en espejo desde su borde bueno
    if eje: im, al = im.transpose(1, 0, 2), al.T
    H, W = al.shape; ok = al > .985; o = im.copy(); hay = ok.any(1); a = np.where(hay, ok.argmax(1), 0).astype(float); b = np.where(hay, W - 1 - ok[:, ::-1].argmax(1), W - 1).astype(float)
    y = np.arange(H); a, b = [np.interp(y, y[hay], v[hay]) for v in (a, b)]; a, b = nd.gaussian_filter1d(nd.maximum_filter1d(a, 41), 14) + 3, nd.gaussian_filter1d(nd.minimum_filter1d(b, 41), 14) - 3
    X = np.arange(W)[None] + 0. * y[:, None]; A, B = a[:, None], b[:, None]; q = np.where(X < A, 2 * A - X, np.where(X > B, 2 * B - X, X)); fuera = np.maximum(A - X, X - B)
    r = np.stack([nd.map_coordinates(im[..., i], [y[:, None] + 0 * X, np.clip(q, 0, W - 1)], order=1) for i in range(3)], 2); s = np.stack([nd.gaussian_filter(r[..., i], 5) for i in range(3)], 2); k = np.clip(fuera / 26, 0, 1)[..., None]
    r = r * (1 - k) + s * k; r *= 1 - .22 * np.clip(fuera / 110, 0, 1)[..., None]; h2 = np.where(hay[:, None], 1., 0.) * np.ones_like(al); return (r.transpose(1, 0, 2), h2.T) if eje else (r, h2)
def hueco(im, al, auto=0):   # lote del 27-12: a los lados que faltan se les continúa SOLO la tira de suelo que hay fuera del marco (va y vuelve), para que no salga un segundo marco en espejo
    H, W = al.shape; ok = al > .9; y = np.arange(H); X = np.arange(W)[None] + 0. * y[:, None]; hay = ok.any(1)
    a = np.interp(y, y[hay], ok.argmax(1)[hay].astype(float)); b = np.interp(y, y[hay], (W - 1 - ok[:, ::-1].argmax(1))[hay].astype(float)); a, b = [nd.gaussian_filter1d(v, 5) for v in (a, b)]; a, b = np.where(a > 1, a + 3, a), np.where(b < W - 2, b - 3, b)
    d = np.interp(y, [510, 1230, 1290, 1400], [130, 17, 34, 90])[:, None]
    if auto:   # lote del 28-12: el ancho de esa tira se mide en cada fila (hasta el marco, que ocupa unos 66 px), para que nunca se cuele el marco
        gy = np.clip(y, 546, 1190); gl = 271 - (gy - 546) * 68 / 644; gr = 789 + (gy - 546) * 60 / 644; m = np.clip(np.minimum(gl - a, b - gr) - auto, 9, 130); d = np.where((y > 505) & (y < 1275), m, d[:, 0]); d = nd.gaussian_filter1d(d, 8)[:, None]
    A, B = a[:, None], b[:, None]; f = np.maximum(0, np.maximum(A - X, X - B)); t = f % (2 * d); t = np.where(t > d, 2 * d - t, t); q = np.where(X < A, A + t, np.where(X > B, B - t, X)); yy = y[:, None] + 0 * X
    r = np.stack([nd.map_coordinates(im[..., i], [yy, np.clip(q, 0, W - 1)], order=1, mode='nearest') for i in range(3)], 2); s1, s2 = [np.stack([nd.gaussian_filter(r[..., i], z) for i in range(3)], 2) for z in (4, 13)]
    k1, k2 = np.clip(f / 8, 0, 1)[..., None], np.clip((f - 6) / 30, 0, 1)[..., None]; r = r * (1 - k1) + s1 * k1; r = r * (1 - k2) + s2 * k2; return r * (1 - .18 * np.clip(f / 110, 0, 1)[..., None])
import sys; NUEVOS = 'circo cementerio loto espacio ecos juguetes navidad olimpo cueva heroes lava musica dulce historia zombi piedra fogon robots taller'.split()   # lote del 27-12: se parte del PNG de estadios.py (carpeta = 1.er argumento) y la versión de PC también va rellena, solo se funde el borde de fuera
for n in (sys.argv[2:] or NUEVOS) if len(sys.argv) > 1 else 'cuevas minuto desierto infierno cielo'.split():
    q = np.asarray(Image.open(f'{sys.argv[1]}/{n}.png' if n in NUEVOS else D + n + '.webp').convert('RGBA')).astype(float) / 255; r, h = (hueco(q[..., :3], q[..., 3], 66 if NUEVOS.index(n) > 3 else 0), np.ones(1)) if n in NUEVOS else relleno(q[..., :3], q[..., 3], 0)
    if h.min() < 1: r, _ = relleno(r, h, 1)
    Image.fromarray((np.clip(r, 0, 1) * 255).round().astype(np.uint8)).save(D + n + '_m.webp', quality=82, method=6)
    if n in NUEVOS:
        H, W = r.shape[:2]; y, x = np.mgrid[:H, :W]; a = np.clip(np.minimum(np.minimum(x, W - 1 - x), np.minimum(y, H - 1 - y)) / 90, 0, 1); a = a * a * (3 - 2 * a)
        Image.fromarray((np.dstack([np.clip(r, 0, 1), a]) * 255).round().astype(np.uint8)).save(D + n + '.webp', quality=84, method=6)
