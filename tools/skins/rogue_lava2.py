# Skin "Rogue de lava" v2 (según la lámina del usuario): cuerpo/ropa/pelo/puño en roca oscura con POCAS grietas de lava GRUESAS
# y continuas (dibujadas en 3D sobre la superficie, no en la textura troceada), máscara de piedra beige con alguna grieta fina,
# ojos amarillos encendidos, adornos dorados intactos.
# uso: python3 rogue_lava2.py rogue_anim.glb salida.jpg
import sys, numpy as np, trimesh
from PIL import Image
from scipy import ndimage
from scipy.spatial import cKDTree
src, dst = sys.argv[1], sys.argv[2]
g = list(trimesh.load(src, force='scene').geometry.values())[0]
V, F, UV = np.asarray(g.vertices), g.faces, np.asarray(g.visual.uv)
im = g.visual.material.baseColorTexture.convert('RGB'); A = np.asarray(im).astype(np.float32); H, W = A.shape[:2]
# 1) posición 3D de cada texel (rasterizando los triángulos en el espacio UV)
P = np.zeros((H, W, 3), np.float32); M = np.zeros((H, W), bool)
uvp = np.c_[UV[:, 0] * (W - 1), (1 - UV[:, 1]) * (H - 1)]
for tri in F:
    a, b, c = uvp[tri]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int)
    xs, ys = np.meshgrid(np.arange(max(x0 - 1, 0), min(x1 + 2, W)), np.arange(max(y0 - 1, 0), min(y1 + 2, H)))
    den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
    if abs(den) < 1e-9: continue
    w0 = ((b[1] - c[1]) * (xs - c[0]) + (c[0] - b[0]) * (ys - c[1])) / den; w1 = ((c[1] - a[1]) * (xs - c[0]) + (a[0] - c[0]) * (ys - c[1])) / den; w2 = 1 - w0 - w1
    ins = (w0 >= -.03) & (w1 >= -.03) & (w2 >= -.03)
    if ins.any(): P[ys[ins], xs[ins]] = np.stack([w0[ins], w1[ins], w2[ins]], 1) @ V[tri]; M[ys[ins], xs[ins]] = True
# 2) zonas por color (de la textura original)
hsv = np.asarray(im.convert('HSV')).astype(np.float32); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
lum = A.mean(2, keepdims=True) / 255
blue = (h > 105) & (h < 185) & (s > 55)
glow = (h > 105) & (h < 145) & (v > 175) & (s > 90)
grey = (s < 38) & (v > 45) & (v < 170)
hair = ((h < 14) | (h > 240)) & (v < 105) & (s > 60)
eyes = (s < 9) & (v > 243)
face = (s < 60) & (v > 170) & ((h < 30) | (h > 235)) & ~eyes & (P[..., 1] > .55)   # máscara (solo en la cabeza)
dark = (blue | grey | hair | glow) & ~face
out = A.copy()
out[dark] = np.array([44, 30, 32], np.float32) * (0.65 + 0.8 * lum[dark])
out[hair & ~face] = np.array([62, 36, 26], np.float32) * (0.65 + 0.8 * lum[hair & ~face])
out[face] = np.array([222, 196, 160], np.float32) * (0.62 + 0.45 * lum[face])
out[eyes] = np.array([255, 222, 110], np.float32)
# 3) grietas de lava en 3D: pocas celdas grandes -> líneas gruesas y continuas
def cracks3d(n, width, seed, wob):
    r = np.random.default_rng(seed); lo, hi = V.min(0), V.max(0); S = r.uniform(lo, hi, (n, 3))
    pts = P[M]; d, _ = cKDTree(S).query(pts, k=2); e = d[:, 1] - d[:, 0]
    out_ = np.zeros((H, W), np.float32); out_[M] = e
    noise = ndimage.gaussian_filter(r.standard_normal((H, W)), 6) * wob
    return np.clip(1 - (out_ + noise) / width, 0, 1) * M
lava = cracks3d(70, .022, 5, .006) * dark
lava = np.clip((lava - .15) / .85, 0, 1)
core = np.clip((lava - .55) / .45, 0, 1)
halo = np.clip(ndimage.gaussian_filter(lava, 4) * 1.8, 0, .8) * dark
out = out * (1 - halo[..., None]) + np.array([205, 55, 15], np.float32) * halo[..., None]
out = out * (1 - lava[..., None]) + np.array([255, 120, 20], np.float32) * lava[..., None]
out = out * (1 - core[..., None]) + np.array([255, 205, 70], np.float32) * core[..., None]
# máscara: unas pocas grietas finas oscuras
fc = cracks3d(28, .006, 11, .002) * face
out = out * (1 - .7 * fc[..., None]) + np.array([90, 70, 58], np.float32) * (.7 * fc[..., None])
# ojos con halo amarillo
eg = np.clip(ndimage.gaussian_filter(eyes.astype(np.float32), 3) * 2.5, 0, 1) * ~eyes
out = out * (1 - eg[..., None] * .6) + np.array([255, 190, 60], np.float32) * (eg[..., None] * .6)
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(dst, quality=90)
print('ok', 'lava %', round((lava > .3).mean() * 100, 2), 'cara %', round(face.mean() * 100, 2), 'ojos %', round(eyes.mean() * 100, 3))
