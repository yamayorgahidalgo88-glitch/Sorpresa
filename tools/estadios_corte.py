# Parches de «mitad y mitad» (online): quita de los lados de cada estadio los objetos que la línea del centro cortaría por la mitad (árboles, banderas, setas…) y rellena el hueco con el propio suelo.
# Sale assets/estadios/corte/<clave>.webp: solo lo cambiado (lo demás, transparente). El juego lo pinta encima únicamente en las partidas a mitad y mitad (mezclaArena).
# x = caja que no se puede copiar como relleno (otros objetos) · espejo: ese lado (I/D) se rellena con el otro en espejo · acera: con la acera lisa de la ciudad
# Uso (necesita opencv-contrib): python3 tools/estadios_corte.py [nombre…]
# e = elipse (cx, cy, rx, ry) · b = caja (x0, y0, x1, y1). «y» va desde la línea del centro; todo a la escala de 1050 px (los 4 tableros de siempre, a la suya: 962 px)
import os, sys, numpy as np, cv2
from PIL import Image
A = 'bestiario/assets/'
M = {
 'cementerio': 'e98,3,42,40 e942,33,38,40', 'cielo': 'b72,-36,222,72 b812,-62,1015,46', 'circo': 'b20,-34,146,30', 'cuevas': 'e145,3,30,38 e52,3,40,38 e860,-10,27,27 e928,-10,34,32',
 'desierto': 'e224,-8,24,32 e120,-8,26,38 b818,-100,960,20 b806,-14,818,20', 'dulce': 'b30,-8,206,56 b145,-40,206,0 b846,-40,1050,78', 'ecos': 'b105,-48,166,48', 'espacio': 'e942,14,58,46',
 'heroes': 'b40,-100,186,26 b850,-108,1050,122', 'loto': 'e98,-14,58,34 e922,8,56,42', 'musica': 'b40,-40,208,96 b838,-108,1050,34 x836,34,1050,130 x836,-262,1050,-112', 'olimpo': 'b0,-130,238,54 b826,-130,1050,48',
 'piedra': 'e128,8,48,54', 'fogon': 'b896,-38,968,64',
 'zombi': 'b0,-22,176,58', 'nieve': 'b84,-126,194,46',
 'board': 'b74,-14,204,84 x40,-160,216,-14 x20,95,212,400 b756,-66,930,108 x712,-215,870,-140 x712,150,962,262', 'board2': 'b0,-46,212,56 x0,-225,245,-120 x0,150,245,400 b760,-52,935,50 x712,-225,962,-128 x712,120,962,225', 'board3': '', 'board4': 'e40,-3,34,30 e184,-3,34,30'}
ESPEJO = {'board': 'I', 'desierto': 'D', 'nieve': 'I', 'musica': 'I-66', 'cielo': 'D', 'dulce': 'I'}
FIC = {'board': 'tablero', 'board2': 'tablero2m', 'board3': 'tablero3m', 'board4': 'tablero4m'}
def hazlo(n):
    tab = n in FIC; f = A + (FIC[n] + '.webp' if tab else f'estadios/{n}_m.webp'); f = f if os.path.exists(f) else A + f'estadios/{n}.webp'
    im = Image.open(f).convert('RGBA'); k = 1; y0 = 495 if tab else 831; W, H = im.size; a = np.asarray(im).copy()
    m = np.zeros((H, W), np.uint8)
    for t in M[n].split():
        v = [float(x) * k for x in t[1:].split(',')]
        if t[0] == 'e': cv2.ellipse(m, (int(v[0]), int(y0 + v[1])), (int(v[2]), int(v[3])), 0, 0, 360, 255, -1)
        elif t[0] == 'b': cv2.rectangle(m, (int(v[0]), int(y0 + v[1])), (int(v[2]), int(y0 + v[3])), 255, -1)
    ex = m * 0
    for t in M[n].split():
        if t[0] == 'x': v = [float(x) * k for x in t[1:].split(',')]; cv2.rectangle(ex, (int(v[0]), int(y0 + v[1])), (int(v[2]), int(y0 + v[3])), 255, -1)
    if n == 'board3':   # banderas fuera: acera lisa (la de las rejillas, a la derecha), que va y vuelve
        fu = a[684:766, :, :3].copy(); N = len(fu)
        for x0, x1, ya, yb in ((4, 208, 340, 509), (752, 942, 404, 588)):
            for y in range(ya, yb):
                t = (y - ya) % (2 * N - 2); t = t if t < N else 2 * N - 2 - t; X = np.arange(x0, x1); c = 105 if x0 < 400 else 862; q = np.clip(np.where(X < c, 862 - (c - X) * .74, 862 + (X - c) * .74), 790, 934) if x0 < 400 else X; a[y, x0:x1, :3] = fu[t][q.astype(int)]
            m[ya:yb, x0:x1] = 255
    m[a[..., 3] < 60] = 0; R = int(260 * k); t0 = y0 - R; rec = a[t0:y0 + R, :, :3][..., ::-1].copy(); mr = m[t0:y0 + R]; out = rec.copy(); er = ex[t0:y0 + R]
    mitad = W // 2
    for x0, x1 in ((0, int((262 if not tab else 240) * (1 if not tab else 1))), (int(800 if not tab else 712), W)):   # cada lado por separado: que no copie casillas del tablero
        q, mq = rec[:, x0:x1], mr[:, x0:x1]
        if n == 'board3' or not mq.any(): continue
        # fuera de la franja (marco y casillas) no vale como fuente: se tapa con el inverso
        lab = cv2.cvtColor(q, cv2.COLOR_BGR2Lab); r = np.zeros_like(lab); cv2.xphoto.inpaint(lab, 255 - np.maximum(mq, er[:, x0:x1]), r, cv2.xphoto.INPAINT_SHIFTMAP); out[:, x0:x1] = cv2.cvtColor(r, cv2.COLOR_Lab2BGR)
    if n in ESPEJO:
        izq = ESPEJO[n][0] == 'I'; dy = int(ESPEJO[n][1:] or 0); X = np.arange(0, 214 if tab else 262) if izq else np.arange(800, W); q = (971 if tab else 1056) - X; ok = (q >= 0) & (q < W); d = mr[:, X[ok]] > 0; c = out[:, X[ok]]; c[d] = np.roll(out, -dy, 0)[:, q[ok]][d]; out[:, X[ok]] = c
    al = cv2.GaussianBlur(cv2.dilate(mr, np.ones((9, 9), np.uint8)), (0, 0), 3.5)
    h = int(155 * k) if not tab else 160; c = R - h; o = np.dstack([out[..., ::-1], al])[c:R + h]; os.makedirs(A + 'estadios/corte', exist_ok=True)
    o = o.copy(); o[o[..., 3] == 0] = 0; nom = n if tab else 'est_' + n; Image.fromarray(o).save(f'{A}estadios/corte/{nom}.webp', quality=84, method=6)
if __name__ == '__main__':
    for n in sys.argv[1:] or M: hazlo(n)
