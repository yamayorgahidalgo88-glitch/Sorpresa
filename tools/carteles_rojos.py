# Carteles de la plaza en rojo (hay un aviso de amigos o del clan): recorta el cartel de la imagen y pinta de rojo la tabla.   python3 tools/carteles_rojos.py
import numpy as np, colorsys
from PIL import Image, ImageFilter
A = 'bestiario/assets/social/'; P = Image.open(A + 'plaza.webp').convert('RGB'); k = P.width / 941
def rojo(im, h0, h1, s0, n, techo=None):
    a = np.asarray(im.convert('RGB')).astype(float) / 255; mx, mn = a.max(2), a.min(2); d = mx - mn + 1e-9; h = np.where(mx == a[..., 0], ((a[..., 1] - a[..., 2]) / d) % 6, np.where(mx == a[..., 1], (a[..., 2] - a[..., 0]) / d + 2, (a[..., 0] - a[..., 1]) / d + 4)) / 6
    m = (h > h0) & (h < h1) & (d / (mx + 1e-9) > s0) & (mx > .3); H, W = m.shape; m &= techo is None or np.mgrid[:H, :W][0] / H > .0 + (np.mgrid[:H, :W][1] / W - .16) * .5
    m = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)); m = np.asarray(m)[..., None] / 255.
    L = (a @ [.3, .59, .11])[..., None]; L = L / np.percentile(L[m[..., 0] > .5], 75); r = np.clip(np.stack([L[..., 0] * .93, L[..., 0] ** 1.5 * .13, L[..., 0] ** 1.5 * .19], 2), 0, 1); o = a * (1 - m) + r * m
    # borde difuminado, para que no se note el recorte
    H, W = m.shape[:2]; y, x = np.mgrid[:H, :W]; al = np.clip(np.minimum(np.minimum(x, W - 1 - x), np.minimum(y, H - 1 - y)) / 6, 0, 1); al = al * (np.asarray(im.getchannel('A')) / 255. if im.mode == 'RGBA' else 1)
    Image.fromarray((np.dstack([o, al]) * 255).round().astype(np.uint8)).save(A + n + '.webp', quality=90, method=6); print(n, W, H)
c = lambda b: P.crop([round(v * k) for v in b])
rojo(c((340, 470, 545, 580)), .66, .86, .3, 'clan_rojo'); rojo(c((560, 1155, 760, 1300)), .03, .165, .5, 'amigos_rojo', 1); rojo(Image.open(A + 'amigos_en.webp').convert('RGBA'), .03, .165, .5, 'amigos_en_rojo', 1)
