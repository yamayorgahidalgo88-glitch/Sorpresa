# Dibujos de «Los celestiales» sacados de las poses del juego: Egis, Serafo y Nimbo de pequeños, y la mamá de Nimbo (el mismo dragón en morado).   python3.11 tools/celestiales_fotos.py
import colorsys, numpy as np
from PIL import Image
P, H = 'bestiario/assets/', 'bestiario/assets/historia/'
def pose(n): im = Image.open(P + n + '_pose.webp').convert('RGBA'); return im.crop(im.getbbox())
def peque(n, out, k, alto=640):   # el mismo dibujo, más bajo, sobre un lienzo de tamaño normal
    im = pose(n); h = round(alto * k); im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS); W = max(im.width, round(alto * .47)); o = Image.new('RGBA', (W, alto)); o.alpha_composite(im, ((W - im.width) // 2, alto - h)); o.save(H + out + '.webp', quality=88)
def matiz(im, g, sat=1, val=1): a = np.asarray(im).astype(float) / 255; c0 = np.asarray(Image.fromarray((a[..., :3] * 255).astype('uint8')).convert('HSV')).astype(float); c = c0.copy(); c[..., 0] = (c[..., 0] + g * 256) % 256; c[..., 1] = np.clip(c[..., 1] * sat, 0, 255); c[..., 2] = np.clip(c[..., 2] * val, 0, 255); q = np.asarray(Image.fromarray(c.astype('uint8'), 'HSV').convert('RGB')); w = ((c0[..., 0] < 46) & (c0[..., 1] > 90))[..., None]; q = np.where(w, q, np.asarray(im)[..., :3]); return Image.fromarray(np.dstack([q, np.asarray(im)[..., 3]]), 'RGBA')
peque('egis', 'egisin', .60); peque('serafo', 'serafin', .52); peque('nimbo', 'nimbin', .46)
d = matiz(pose('nimbo'), -.38, .8, .96); h = 700; d.resize((round(d.width * h / d.height), h), Image.LANCZOS).save(H + 'dragona.webp', quality=88)
