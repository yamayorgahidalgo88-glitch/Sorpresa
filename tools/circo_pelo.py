# Historia de El Gran Circo: solo cambia el color del pelo de dos figuras del usuario (retratos). Abuela = figura «verde» con el pelo cano; Barwinn de pequeño = figura «rojo» con el pelo negro.
#   python3.11 tools/circo_pelo.py      (después de: historia_usuario.py <lote> <salida> foto abuela | barwinin)
import numpy as np, sys
from PIL import Image
from scipy import ndimage as nd
D = 'bestiario/assets/historia/'
def pelo(n, alto, f):
    im = Image.open(D + n + '.webp').convert('RGBA'); a = np.asarray(im).astype(float) / 255; C = a[..., :3]; H = C.shape[0]; mx = C.max(2); mn = C.min(2); s = (mx - mn) / np.maximum(mx, .01)
    y = np.arange(H)[:, None] / H; r, g, b = C[..., 0], C[..., 1], C[..., 2]
    m = (y < alto) & (r > g) & (g >= b * .85) & (s > .30) & (mx > .10) & (mx < .62) & (a[..., 3] > .1)
    d = nd.distance_transform_edt(m) > 6; e, q = nd.label(d); t = np.bincount(e.ravel()); t[0] = 0; d = t[e] > 900; m = nd.distance_transform_edt(~d) < 8; k = np.clip((.66 - mx) / .10, 0, 1) * (m & (r >= g * .95) & (mx < .66)); L = (r * .4 + g * .4 + b * .2)
    N = f(L)[..., None] * np.ones(3) if f(L).ndim == 2 else f(L); a[..., :3] = C * (1 - k[..., None]) + N * k[..., None]; Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).save(D + n + '.webp', quality=90, method=6)
pelo('abuela', .48, lambda L: np.stack([np.clip(.50 + L * 1.15, 0, .96), np.clip(.50 + L * 1.13, 0, .95), np.clip(.54 + L * 1.13, 0, .98)], 2)); pelo('barwinin', .47, lambda L: np.stack([L * .42 + .03, L * .38 + .025, L * .42 + .04], 2))
