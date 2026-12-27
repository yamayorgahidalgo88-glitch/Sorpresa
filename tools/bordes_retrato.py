# Quita las esquirlas de los bordes de los retratos de figuras que venían pegadas a otras (lote l1).   python3 tools/bordes_retrato.py <carpeta> nombre…    (antes de pelo_historia.py)
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
for n in sys.argv[2:]:
    f = f'{sys.argv[1]}/{n}.webp'; im = np.array(Image.open(f).convert('RGBA')); a = im[..., 3] > 90; y, x = np.mgrid[-5:6, -5:6]; a = np.pad(a, 12)
    b = nd.binary_opening(a, x * x + y * y <= 27); l, k = nd.label(b); b = l == 1 + np.argmax(nd.sum(b, l, range(1, k + 1))); g = nd.gaussian_filter(b.astype(float), 1.1)[12:-12, 12:-12]
    im[..., 3] = np.minimum(im[..., 3], np.clip(g * 1.5 * 255, 0, 255)).astype(np.uint8); m = Image.fromarray(im); m = m.crop(m.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()); m.save(f, quality=90, method=6); print(n, m.size)
