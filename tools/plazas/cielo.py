# Cielo de noche de las plazas con cielo: una capa negra con la forma del cielo (assets/social/temas/cielo_<tema>.webp) que js/plaza_mas.js va poniendo al anochecer.
# Uso: python3.11 tools/plazas/cielo.py [tema…]
import sys, numpy as np, cv2
from PIL import Image
D = 'bestiario/assets/social/temas/'
# por dónde llega el cielo (fracción del alto), y zonas azules que NO son cielo (rectángulos en fracción: x0, y0, x1, y1)
T = {'olimpo': (.16, [(.14, .118, .69, 1), (0, .135, .1, 1)]), 'heroes': (.15, [(.64, .1075, .736, 1), (.748, .1, 1, 1)]), 'historia': (.2, []), 'vaquero': (.05, [])}
for k in sys.argv[1:] or T:
    alto, no = T[k]; im = Image.open(D + f'plaza_{k}.webp').convert('RGB'); W, H = im.size; a = np.asarray(im).astype(np.float32) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx = a.max(2); mn = a.min(2); s = (mx - mn) / np.maximum(mx, .01); hue = cv2.cvtColor(a, cv2.COLOR_RGB2HSV)[..., 0]
    azul = (hue > 188) & (hue < 232) & (mx > .55) & (s > .1); azul[int(H * alto):] = False
    if k == 'heroes':   # los edificios también son azules: solo vale el color que tiene el cielo a esa altura (o su mezcla con las nubes)
        ys = np.arange(H); m = azul & (s > .55) & (mx > .8); col = []
        for c in range(3): q = [(y, np.median(a[y, m[y], c])) for y in range(int(H * alto)) if m[y].sum() > 150 and y < H * .11]; col.append(cv2.GaussianBlur(np.interp(ys, *zip(*q)).astype(np.float32)[None], (0, 0), 9, borderType=cv2.BORDER_REPLICATE)[0])
        C = np.stack(col, 1)[:, None, :]; d = 1 - C; f = np.clip(((a - C) * d).sum(2) / (d * d).sum(2), 0, 1)[..., None]; azul &= np.abs(a - (C + d * f)).max(2) < .1
    for x0, y0, x1, y1 in no: azul[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)] = False
    # solo lo que está unido al borde de arriba (por el azul claro o el fuerte): así no entran cúpulas, estandartes ni ventanas
    n, L, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(azul.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), connectivity=4)
    ok = np.isin(L, [i for i in range(1, n) if st[i, 1] <= 3 or (k == 'olimpo' and st[i, 4] > 1500 and st[i, 1] < H * .2)])
    al = np.clip((s - .12) / .38, 0, 1) * (cv2.dilate(ok.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0); al = cv2.GaussianBlur(al, (0, 0), 1.1)
    al *= np.clip((alto * H - np.arange(H)) / (.03 * H), 0, 1)[:, None]   # se desvanece hacia abajo, sin corte
    o = np.zeros((H, W, 4), np.uint8); o[..., :3] = (4, 5, 14); o[..., 3] = al * 255
    Image.fromarray(o).save(D + f'cielo_{k}.webp', quality=80, method=6); print(k, round(float(ok.mean()), 3))
