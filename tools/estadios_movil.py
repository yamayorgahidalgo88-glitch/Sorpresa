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
for n in 'cuevas minuto desierto infierno cielo'.split():
    q = np.asarray(Image.open(D + n + '.webp').convert('RGBA')).astype(float) / 255; r, h = relleno(q[..., :3], q[..., 3], 0)
    if h.min() < 1: r, _ = relleno(r, h, 1)
    Image.fromarray((np.clip(r, 0, 1) * 255).round().astype(np.uint8)).save(D + n + '_m.webp', quality=82, method=6)
