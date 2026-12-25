# Fondos de la zona social a partir de las imágenes del usuario:  python3 -I tools/plaza_imagenes.py <carpeta con clan.png, amigos.png> <salida>
# amigos: solo la mitad «Amigos», panel de un solo gris, alargada para móvil (se repiten en espejo las filas de los pilares), carteles sin texto (el texto lo pone el juego: es/en)
import sys, numpy as np, cv2
D, O = sys.argv[1:3]
def lee(n): return cv2.imread(f'{D}/{n}.png').astype(np.float32)
def tapa(a, x0, y0, x1, y1, n=14):   # quita el texto: cada fila va del color de su izquierda al de su derecha (zonas lisas), con un poco de veta
    iz, de = np.median(a[y0:y1, x0 - n:x0], 1), np.median(a[y0:y1, x1:x1 + n], 1); t = np.linspace(0, 1, x1 - x0)[None, :, None]; z = iz[:, None] * (1 - t) + de[:, None] * t
    z = cv2.GaussianBlur(z.astype(np.float32), (0, 0), 1.2); m = np.zeros(a.shape[:2], np.float32); m[y0:y1, x0:x1] = 1; m = cv2.GaussianBlur(m, (0, 0), 2)[..., None]; b = a.copy(); b[y0:y1, x0:x1] = z; a[:] = a * (1 - m) + b * m
a = lee('amigos')[:, :735]
tapa(a, 230, 94, 508, 162); tapa(a, 236, 757, 520, 824)
# panel liso
x0, x1, y0, y1 = 178, 556, 196, 640; tono = np.median(a[300:560, 180:193].reshape(-1, 3), 0); m = np.zeros(a.shape[:2], np.float32); m[y0:y1, x0:x1] = 1; m = cv2.GaussianBlur(m, (0, 0), 5)[..., None]; a = a * (1 - m) + tono * m; print('tono panel (rgb)', tono[::-1])
u, v = 418, 508; z = a[u:v]; a = np.concatenate([a[:v], z[::-1], z, z[::-1], z, a[v:]])
f0, f1 = 432, v + 4 * (v - u) - 6; e = 104; m = np.zeros(a.shape[:2], np.float32); m[f0:f1, :e] = 1; m = cv2.GaussianBlur(m, (0, 0), 5)[..., None]; m[:, e + 3:] = 0; q = a.copy(); q[:, :e + 3] = a[:, ::-1][:, :e + 3]; a = a * (1 - m) + q * m   # a la izquierda se repetía un barril: los árboles de la derecha, en espejo
cv2.imwrite(f'{O}/amigos.png', a.clip(0, 255).astype(np.uint8)); print('amigos', a.shape)
c = lee('clan'); cv2.imwrite(f'{O}/clan.png', c.astype(np.uint8))
