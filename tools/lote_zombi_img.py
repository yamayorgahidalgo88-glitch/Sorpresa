# Imágenes del usuario (27-12): iconos de temporada, marcos de colección, marcos MVP y 100 %, y pantalla de carga zombi.
# Uso: python3.11 -I tools/lote_zombi_img.py <carpeta con 11.webp … 16.webp>
import sys, os, re, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
D = sys.argv[1]; A = 'bestiario/assets/'; L = Image.LANCZOS
src = open('tools/marcos_nuevos.py').read(); exec(src[src.index('def corta'):src.index('for i, k in enumerate')])   # misma función de recorte
corta('13.webp', (190, 5, 760, 508), 'marcos2/k-zombi.webp'); corta('13.webp', (780, 5, 1365, 508), 'marcos2/k-cueva.webp'); corta('13.webp', (400, 505, 1070, 1012), 'marcos2/k-heroes.webp')
corta('14.webp', (0, 0, 1254, 1254), 'marcos2/mvp.webp'); corta('15.webp', (0, 0, 1254, 1254), 'marcos2/calendario.webp')
os.makedirs(A + 'temporada', exist_ok=True)
for f, k, (x0, y0, x1, y1, r) in (('11.webp', 'zombi', (11, 10, 1243, 1244, 158)), ('12.webp', 'cueva', (15, 12, 1239, 1240, 100))):
    im = Image.open(f'{D}/{f}').convert('RGB'); m = Image.new('L', (im.width * 4,) * 2, 0); ImageDraw.Draw(m).rounded_rectangle([v * 4 for v in (x0, y0, x1, y1)], r * 4, fill=255); m = m.resize(im.size, L)
    o = im.copy(); o.putalpha(m); o = o.crop((x0, y0, x1, y1))                       # esquinas transparentes
    d, idx = nd.distance_transform_edt(np.asarray(m) < 250, return_indices=True); a = np.asarray(im)[idx[0], idx[1]].astype(float); bl = nd.gaussian_filter(a, (9, 9, 0)); w = np.clip(d / 6, 0, 1)[..., None]
    ll = Image.fromarray((a * (1 - w) + bl * w).astype('uint8')).crop((x0, y0, x1, y1))   # esquinas rellenas con su propio color (iPhone y Android recortan ellos)
    for n in (192, 512): o.resize((n, n), L).save(f'{A}temporada/{k}_{n}.png', optimize=True)
    o.resize((32, 32), L).save(f'{A}temporada/{k}_32.png'); ll.resize((180, 180), L).save(f'{A}temporada/{k}_180.png')
    p = np.asarray(ll).astype(float); e = np.pad(p, ((150, 150), (150, 150), (0, 0)), 'edge'); e = Image.fromarray(np.where((np.pad(np.zeros(p.shape[:2]), 150, constant_values=1) > 0)[..., None], nd.gaussian_filter(e, (25, 25, 0)), e).astype('uint8'))
    e.resize((512, 512), L).save(f'{A}temporada/{k}_mask.png', optimize=True)
# pantalla de carga
im = Image.open(f"{D}/16.webp").convert("RGB"); os.makedirs(A + "temporada", exist_ok=True); im.save(A + "temporada/carga_zombi.webp", quality=88, method=6)   # y después tools/carga_zombi.py la alarga
