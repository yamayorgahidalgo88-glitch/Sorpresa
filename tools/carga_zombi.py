# Alarga la pantalla de carga zombi (1024x1536) para que en móviles altos quepan los dos personajes: cielo por arriba y suelo oscuro por abajo.
# uso: python3 tools/carga_zombi.py original.webp salida.webp
import sys
import numpy as np
from PIL import Image, ImageFilter
im = Image.open(sys.argv[1]).convert('RGB'); W, H = im.size; UP, DN = 230, 260
out = Image.new('RGB', (W, H + UP + DN))
def franja(src, alto, arriba):   # espejo cada vez más borroso, que se funde con el color medio del borde
    r = src.transpose(Image.FLIP_TOP_BOTTOM); a = np.asarray(r.filter(ImageFilter.GaussianBlur(6)), float); b = np.asarray(r.filter(ImageFilter.GaussianBlur(46)), float)
    k = np.linspace(1, 0, alto) if arriba else np.linspace(0, 1, alto); k = np.clip(k * 1.8, 0, 1)[:, None, None]; m = np.asarray(src.crop((0, 0, W, 40) if arriba else (0, alto - 40, W, alto)), float).mean((0, 1)) * (.72 if arriba else .45)
    x = a * (1 - k) + b * k; q = (np.linspace(1, 0, alto) if arriba else np.linspace(0, 1, alto))[:, None, None] ** 1.2 * .75; return Image.fromarray(np.clip(x * (1 - q) + m * q, 0, 255).astype('uint8'))
# por arriba, la luna queda cerca del borde: en vez de espejo se estira la primera franja del cielo
out.paste(franja(im.crop((0, 0, W, 26)).resize((W, UP), Image.BICUBIC).transpose(Image.FLIP_TOP_BOTTOM), UP, True), (0, 0)); out.paste(franja(im.crop((0, H - DN, W, H)), DN, False), (0, UP + H)); out.paste(im, (0, UP))
# costuras: fundido corto
for y in (UP, UP + H):
    z = out.crop((0, y - 24, W, y + 24)); b = z.filter(ImageFilter.GaussianBlur(7)); g = 1 - np.abs(np.linspace(-1, 1, 48)); out.paste(b, (0, y - 24), Image.fromarray((np.repeat(g[:, None], W, 1) * 255).astype('uint8')))
out.save(sys.argv[2], quality=84, method=6)
