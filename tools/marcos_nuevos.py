# Recorta marcos de una lámina (fondo liso) → webp 320×320 transparentes y saca el hueco de la foto (para el CSS).
# Uso: python3 tools/marcos_nuevos.py <carpeta con las láminas>  (llaves.webp, trios.webp, musica.webp, cielo_infierno.webp, juguetes_juegos.webp)
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
D = sys.argv[1]; A = 'bestiario/assets/'
def corta(f, caja, sal):
    im = np.asarray(Image.open(f'{D}/{f}').convert('RGB').crop(caja)).astype(float); H, W = im.shape[:2]
    bg = np.median(np.concatenate([im[:4].reshape(-1, 3), im[-4:].reshape(-1, 3), im[:, :4].reshape(-1, 3), im[:, -4:].reshape(-1, 3)]), 0); d = np.abs(im - bg).max(-1); claro = bg.mean() > 128
    liso = d < (40 if claro else 22)
    if 'condenados' in sal: yy, xx = np.mgrid[:H, :W]; liso |= (im[..., 1] < 27) & (im[..., 0] < 110) & (yy > 125) & (yy < 425) & (xx > 255) & (xx < 565)   # resplandor del fuego sobre el fondo: también es fondo
    L, n = nd.label(liso); ids = {L[0, 0], L[0, -1], L[-1, 0], L[-1, -1], L[H // 2, W // 2]} - {0}; fuera = np.isin(L, list(ids)); hueco = L == L[H // 2, W // 2]
    # piezas sueltas (chispas) fuera; solo el marco
    P, n = nd.label(~fuera); t = nd.sum(~fuera, P, range(1, n + 1)); fuera |= P != 1 + int(np.argmax(t))
    borde = nd.binary_dilation(fuera, iterations=2) & ~fuera; a = np.where(fuera, 0., 1.); a[borde] = np.clip(d[borde] / (150 if claro else 60), 0, 1)
    c = np.where(a[..., None] > .05, (im - (1 - a[..., None]) * bg) / np.maximum(a[..., None], .05), im); c = np.clip(c, 0, 255); c[fuera] = 0
    ys, xs = np.where(~fuera); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; s = max(y1 - y0, x1 - x0) + 4; ox, oy = (x0 + x1 - s) // 2, (y0 + y1 - s) // 2
    o = np.zeros((s, s, 4)); yy, xx = np.mgrid[y0:y1, x0:x1]; pm = c * a[..., None]; o[yy - oy, xx - ox] = np.dstack([pm, a * 255])[yy, xx]
    r = np.dstack([np.asarray(Image.fromarray(o[..., k].astype('f')).resize((320, 320), Image.LANCZOS)) for k in range(4)]); al = np.clip(r[..., 3:], 0, 255); rgb = np.clip(r[..., :3] / np.maximum(al / 255, 1e-3), 0, 255)
    Image.fromarray(np.dstack([rgb, al]).round().astype('uint8')).save(A + sal, quality=92, method=6)
    # hueco: hasta donde llega en horizontal/vertical por el centro, con un pelín de margen para que la foto quede metida por debajo
    fr = lambda v, k: np.percentile(v, k); hy, hx = np.where(hueco); l, r_, t_, b = hx.min(), hx.max() + 1, hy.min(), hy.max() + 1; m = s * .012
    print(sal, 'inset:%.1f%% %.1f%% %.1f%% %.1f%%' % tuple(100 * v / s for v in (t_ - oy - m, s - (r_ - ox) - m, s - (b - oy) - m, l - ox - m)))
for i, k in enumerate(('olimpo', 'vaquero', 'dulce', 'lava', 'historia', 'navidad')):
    x = [0, 525, 1030, 1536]; y = [0, 497, 1024]; corta('llaves.webp', (x[i % 3], y[i // 3], x[i % 3 + 1], y[i // 3 + 1]), f'marcos2/k-{k}.webp')
for k, b in (('condenados', (0, 0, 765, 508)), ('celestiales', (765, 0, 1536, 508)), ('juegos', (0, 508, 765, 1024)), ('juguetes', (765, 508, 1536, 1024))): corta('trios.webp', b, f'marcos/trio_{k}.webp')
corta('musica.webp', (705, 0, 1774, 887), 'marcos2/k-musica.webp')
for f, b, k in (('cielo_infierno.webp', (0, 0, 1086, 722), 'celestiales'), ('cielo_infierno.webp', (0, 725, 1086, 1448), 'condenados'), ('juguetes_juegos.webp', (0, 0, 881, 887), 'juguetes'), ('juguetes_juegos.webp', (893, 0, 1774, 887), 'juegos')):
    im = Image.open(f'{D}/{f}').convert('RGB').crop(b); im.save(f'{A}fondos/{k}.webp', quality=88, method=6); c = np.asarray(im)[-12:, im.width // 4:im.width * 3 // 4].reshape(-1, 3).mean(0).astype(int); print(k, im.size, '#%02x%02x%02x' % tuple(c))
