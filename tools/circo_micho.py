# Recorta los retratos de Micho y les deja aire encima para que en los diálogos se vea a su tamaño: gatito pequeño, tigre grande.   python3 tools/circo_micho.py gato.png tigre.png
import sys
from PIL import Image
for f, n, k in ((sys.argv[1], 'gato', .42), (sys.argv[2], 'micho', .74)):
    im = Image.open(f).convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()); H = 640; h = int(H * k); im = im.resize((int(im.width * h / im.height), h), Image.LANCZOS); W = max(im.width, 300); o = Image.new('RGBA', (W, H)); o.paste(im, ((W - im.width) // 2, H - h)); o.save(f'bestiario/assets/historia/{n}.webp', quality=90, method=6); print(n, o.size)
