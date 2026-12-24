# Segundo color de pelo para la gente de «El control de la puerta»: g_<nombre>.webp → g_<nombre>2.webp    python3 tools/pelo_historia.py
import numpy as np, colorsys
from PIL import Image
from scipy import ndimage as nd
A = 'bestiario/assets/historia/'
# nombre: (tono mín, tono máx, saturación mín, valor máx, y máx (0-1), tono nuevo, sat nueva, valor ×)
L = {'mochila': (0, .11, .3, .66, .47, .115, .78, 1.75), 'voley': (0, .11, .3, .66, .47, .97, .75, 1.6), 'rojo': (0, .11, .3, .66, .47, .58, .75, 1.7), 'coleta': (0, .11, .3, .66, .5, .115, .75, 1.75), 'tenis': (0, .11, .3, .66, .55, .03, .85, 1.7), 'reina': (0, .11, .3, .62, .55, .89, .6, 1.8), 'animadora': (.08, .17, .42, 1.1, .6, .06, .62, .5), 'bruja': (.08, .17, .42, 1.1, .72, .9, .6, .95), 'monos': (.62, .82, .3, 1.1, .5, .42, .75, 1.3)}
# (voley y reina se retocaron después a mano: trocitos del vecino en el borde)
for n, (h0, h1, s0, v1, y1, h2, s2, kv) in L.items():
    im = np.array(Image.open(A + f'g_{n}.webp').convert('RGBA')).astype(float) / 255; R, G, B = im[..., 0], im[..., 1], im[..., 2]; mx = im[..., :3].max(2); mn = im[..., :3].min(2); d = mx - mn + 1e-9
    h = np.where(mx == R, ((G - B) / d) % 6, np.where(mx == G, (B - R) / d + 2, (R - G) / d + 4)) / 6; s = d / (mx + 1e-9); Y = np.linspace(0, 1, im.shape[0])[:, None]
    m = (((h >= h0) & (h <= h1)) | (h > .965) * (h0 == 0)) & (s > s0) & (mx < v1) & (im[..., 3] > .1) & (Y < y1); m = nd.binary_opening(m, iterations=1); m = nd.binary_closing(m, iterations=2); m = nd.gaussian_filter(m.astype(float), .9)[..., None]
    v = np.clip(mx * kv, 0, 1); k = lambda q: v * (1 - s2 * np.clip(np.abs((h2 * 6 + q) % 6 - 3) - 1, 0, 1) * 0 - s2 * (1 - np.clip(np.abs((h2 * 6 + q) % 6 - 3) - 1, 0, 1)))
    o = im.copy(); o[..., :3] = im[..., :3] * (1 - m) + np.stack([k(0), k(4), k(2)], 2) * m; Image.fromarray((np.clip(o, 0, 1) * 255).round().astype(np.uint8)).save(A + f'g_{n}2.webp', quality=88, method=6)
