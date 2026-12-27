# Estadios nuevos: recorta cada uno de las dos imágenes del usuario (est_a, est_b ampliada ×4 con Real-ESRGAN) y lo agranda para que
# sus casillas caigan justo en la rejilla 5×8 del juego (BOARD.corners). Los de 4 columnas ganan una. Los adornos casi no se deforman.
#   python3 -I estadios.py carpeta_imagenes salida [nombres…]    necesita est_a/o.png, est_b/o.png y up/b1.png + up/b2.png
import numpy as np, cv2, sys, json
from scipy.optimize import minimize
S, OUT = sys.argv[1:3]; K, SS = 1.25, 2   # píxeles por unidad del juego, sobremuestreo
X0, Y0, X1, Y1 = 63, -170, 903, 1090       # trozo que se guarda (unidades del juego; la rejilla va de 225,267 a 742,781)
DST = np.float32([[280, 267], [694, 266], [742, 780], [225, 781]]); U = np.float32([[0, 0], [1, 0], [1, 1], [0, 1]])
PG = [(0, 340), (130, 345), (330, 354), (420, 354), (530, 360), (600, 360), (680, 350), (780, 342), (941, 338)]
GD = [(0, 690), (110, 690), (200, 684), (330, 683), (560, 680), (700, 686), (800, 686), (941, 680)]
DI = [(0, 985), (170, 1000), (300, 1001), (420, 1000), (780, 1000), (941, 1000)]
IC = [(0, 1330), (150, 1322), (250, 1317), (330, 1326), (520, 1326), (560, 1328), (620, 1340), (700, 1343), (941, 1350)]
c_ = lambda x: [(0, x), (1100, x)]
# imagen, columnas, esquinas, borde izq., borde der., centro x, escalas: lados, arriba x/y, abajo x/y, difuminado del borde
A = {'nieve': ('a', 5, [(149, 225), (621, 227), (669, 881), (97, 881)], c_(0), c_(764), 384, .95, .95, 1.05, .93, 1.05, 30), 'casino': ('a', 5, [(920, 226), (1384, 226), (1444, 881), (864, 881)], c_(772), c_(1536), 1153, .95, .95, 1.05, .93, 1.05, 30),
     'cuevas': ('b', 4, [(94, 312), (305, 312), (305, 701), (66, 701)], c_(0), PG, 186, 1.5, 1.6, 1.32, 1.95, 1.6, 6), 'minuto': ('b', 5, [(401, 311), (646, 311), (657, 703), (377, 703)], PG, GD, 520, 1.5, 1.72, 1.4, 1.95, 1.6, 6),
     'desierto': ('b', 4, [(728, 311), (946, 311), (954, 699), (722, 699)], GD, DI, 840, 1.5, 1.7, 1.36, 1.95, 1.6, 6), 'infierno': ('b', 4, [(1044, 311), (1270, 311), (1285, 699), (1041, 699)], DI, IC, 1163, 1.5, 1.7, 1.36, 1.95, 1.6, 6),
     'cielo': ('b', 4, [(1380, 310), (1587, 310), (1622, 698), (1392, 698)], [(y, x + 6) for y, x in IC], c_(1672), 1492, 1.5, 1.62, 1.4, 1.85, 1.6, 6),
     # lote del 27-12: est_c/<nombre>.png y, los pequeños, est_c/<nombre>_x4.png
     'circo': ('c', 5, [(170, 284), (823, 284), (914, 1330), (80, 1330)], c_(0), c_(992), 497, 1.0, .84, 1.0, .84, 1.22, 24), 'cementerio': ('c', 5, [(103, 305), (420, 305), (464, 785), (48, 785)], c_(0), c_(512), 256, 1.55, 1.64, 1.45, 1.64, 1.32, 10),
     'loto': ('c', 5, [(101, 305), (428, 305), (461, 785), (53, 785)], c_(0), c_(512), 256, 1.55, 1.64, 1.45, 1.64, 1.32, 10), 'espacio': ('c', 5, [(102, 305), (413, 305), (464, 787), (56, 787)], c_(0), c_(512), 256, 1.55, 1.64, 1.45, 1.64, 1.32, 10)}
# lote del 28-12: est_d/<nombre>.png, <nombre>_x4.png y cruces.json (tools/estadios_rejilla.py). Los de 9 filas pierden la primera; los lados la van recuperando poco a poco
CV = [(0, 517), (75, 517), (130, 512), (170, 515), (190, 511), (260, 512), (295, 520), (345, 511), (370, 516), (480, 516), (500, 526), (607, 527), (619, 522), (655, 522), (690, 517), (732, 516), (772, 514), (800, 518), (832, 519), (900, 519), (915, 511), (937, 507), (952, 514), (1023, 515)]
HV = [(0, 1018), (85, 1018), (105, 1022), (145, 1020), (340, 1020), (360, 1015), (460, 1015), (515, 1013), (620, 1015), (700, 1011), (775, 1011), (800, 1022), (830, 1023), (850, 1020), (1023, 1019)]
m_ = lambda l, d: [(y, x - d) for y, x in l]
D7 = (1.5, 1.64, 1.55, 1.64, 2.2); D9 = (1.5, 1.64, 1.8, 1.64, 2.2); D8 = (1.5, 1.64, 1.45, 1.64, 1.35)
A.update({n: ('d', 5, None, l, r, cx, *e, 10) for n, l, r, cx, e in (('ecos', c_(0), c_(513), 258, D8), ('juguetes', c_(1), c_(509), 256, D8), ('navidad', c_(1), c_(511), 257, D8), ('olimpo', c_(0), m_(CV, 0), 262, D9), ('cueva', m_(CV, 503), m_(HV, 506), 266, D9), ('heroes', m_(HV, 1006), c_(527), 276, D9), ('lava', c_(0), c_(512), 262, D7), ('musica', c_(1), c_(510), 256, D7), ('dulce', c_(1), c_(511), 257, D7), ('historia', c_(1), c_(766), 367, (1.3, 1.3, 1.6, 1.3, 1.87)), ('zombi', c_(0), c_(768), 410, (1.3, 1.3, 1.6, 1.3, 1.87)))})
# lote de los guardianes (27-12): una imagen con tres (512 de ancho cada uno) y el taller, que ya venía en grande
A.update({n: ('d', 5, None, c_(0), c_(w), cx, *e, 10) for n, w, cx, e in (('piedra', 511, 255, D8), ('fogon', 510, 255, D8), ('robots', 511, 256, D8), ('taller', 683, 342, (1.65, 1.3, 1.5, 1.3, 1.7)))})
def lineas(g, C, q):   # cada línea interior se ajusta por separado a la junta oscura entre casillas; devuelve los cruces
    H = cv2.getPerspectiveTransform(U, np.float32(q)); P = lambda u, v: cv2.perspectiveTransform(np.float32([[[u, v]]]), H)[0, 0].astype(float); t = np.linspace(.06, .94, 200)
    def aj(a, b, n, w):
        def f(p):
            x = a + (b - a) * t[:, None] + n * (p[0] * (1 - t) + p[1] * t)[:, None]; s = lambda k: cv2.remap(g, *(x + n * k).astype(np.float32).T[:, :, None], 1)[:, 0]; return float(np.clip(s(0) - (s(w) + s(-w)) / 2, -50, 20).mean()) + .02 * float(np.abs(p).sum())
        b0 = min(((f((i, j)), i, j) for i in np.arange(-9, 9.1, 1.5) for j in np.arange(-9, 9.1, 1.5))); r = minimize(f, b0[1:], method='Nelder-Mead'); return a + n * r.x[0], b + n * r.x[1]
    V = [(P(0, 0), P(0, 1))] + [aj(P(c / C, 0), P(c / C, 1), np.array([1., 0]), 9) for c in range(1, C)] + [(P(1, 0), P(1, 1))]; F = [(P(0, 0), P(1, 0))] + [aj(P(0, r / 8), P(1, r / 8), np.array([0, 1.]), 8) for r in range(1, 8)] + [(P(0, 1), P(1, 1))]
    def cr(l, m): d, e = l[1] - l[0], m[1] - m[0]; k = np.linalg.solve(np.array([d, -e]).T, m[0] - l[0]); return l[0] + d * k[0]
    return np.array([[cr(f, v) for v in V] for f in F])
def haz(n):
    I, C, q, L, R_, cx, ks, tx, ty, bx, by, fu = A[n]; k4 = 4 if I in 'bd' or (I == 'c' and n != 'circo') else 1; o = cv2.imread(f'{S}/est_{I}/{n if I in "cd" else "o"}.png'); M = np.array(json.load(open(f'{S}/cruces.json'))[n]) if I == 'd' else lineas(cv2.GaussianBlur(cv2.cvtColor(o, 6), (0, 0), 1).astype(np.float32), C, q)
    big = o if k4 == 1 else cv2.imread(f'{S}/est_{I}/{n}_x4.png') if I in 'cd' else np.hstack([cv2.imread(f'{S}/up/b{i}.png') for i in (1, 2)]); W, H = int((X1 - X0) * K * SS), int((Y1 - Y0) * K * SS); gx, gy = np.meshgrid((np.arange(W) + .5) / K / SS + X0, (np.arange(H) + .5) / K / SS + Y0)
    HI = cv2.getPerspectiveTransform(DST, U); D = cv2.getPerspectiveTransform(U, DST); uv = cv2.perspectiveTransform(np.dstack([gx, gy]).reshape(1, -1, 2).astype(np.float64), HI).reshape(H, W, 2); v = uv[..., 1]
    borde = lambda t, u: cv2.perspectiveTransform(np.stack([np.full_like(t, u), t], 1)[None].astype(np.float64), D)[0]
    ts = np.linspace(0, 1, 400); el, er = borde(ts, 0), borde(ts, 1); yl = np.interp(gy[:, 0], el[:, 1], ts), np.interp(gy[:, 0], er[:, 1], ts); t = ((yl[0] + yl[1]) / 2)[:, None] + 0 * gx   # fila (0-1) de cada altura
    dl, dr = np.interp(t, ts, el[:, 0]), np.interp(t, ts, er[:, 0]); X9 = len(M) - 9; ri = np.array([0, .75, 1.5, 2.25, 3, 4, 5, 6, 7, 8] if X9 else range(9)) / 8; sl = [np.interp(t, ri, M[:, 0, i]) for i in (0, 1)]; sr = [np.interp(t, ri, M[:, -1, i]) for i in (0, 1)]
    f = np.clip((gx - dl) / (dr - dl), 0, 1); sx = np.where(gx < dl, sl[0] - (dl - gx) / ks, np.where(gx > dr, sr[0] + (gx - dr) / ks, sl[0] + (sr[0] - sl[0]) * f)); sy = sl[1] * (1 - f) + sr[1] * f
    ym0, ym1 = 266.5, 780.5; up, dn = np.maximum(0, ym0 - gy), np.maximum(0, gy - ym1); s = lambda x: x * x * (3 - 2 * x)
    l1, l2 = ((300, 260) if n == 'circo' else (230, 200)) if I in 'cd' else (55, 45); a, b = s(np.clip(up / ty / l1, 0, 1)), s(np.clip(dn / by / l2, 0, 1)); sx = sx * (1 - a) + (cx + (gx - 485) / tx) * a; sx = sx * (1 - b) + (cx + (gx - 484) / bx) * b; su = np.where(up < 96, up / .95, 101 + (up - 96) / ty) if n == 'minuto' else up / ty; su = np.where(up < 262, up / 1.05, 249.5 + (up - 262) / 5.2) if n == 'circo' else su; sy = sy - su + dn / by   # último minuto: la grada más baja, para que el marcador no lo tape la barra de arriba
    # casillas: cada una de su sitio exacto (con 4 columnas, la 4.ª repite la 2.ª y la 5.ª es la 1.ª en espejo)
    de = (uv[..., 0] >= 0) & (uv[..., 0] < 1) & (v >= 0) & (v < 1); c5 = np.clip((uv[..., 0] * 5).astype(int), 0, 4); r8 = np.clip((v * 8).astype(int), 0, 7); fx, fy = uv[..., 0] * 5 - c5, v * 8 - r8
    cs = np.array([0, 1, 2, 3, 4] if C == 5 else [0, 1, 2, 1, 0])[c5]; fx = np.where((C == 4) & (c5 == 4), 1 - fx, fx); m = lambda i, j: M[r8 + i + X9, cs + j]; w = lambda z: z[..., None]
    T = (m(0, 0) * w(1 - fx) + m(0, 1) * w(fx)) * w(1 - fy) + (m(1, 0) * w(1 - fx) + m(1, 1) * w(fx)) * w(fy); sx, sy = np.where(de, T[..., 0], sx), np.where(de, T[..., 1], sy)
    HH = o.shape[0]; img = cv2.remap(big, ((sx + .5) * k4 - .5).astype(np.float32), ((sy + .5) * k4 - .5).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)
    if n == 'minuto':   # marcador: se borra el texto; HOME, VISITOR y los puntos los escribe el juego (drawMarcador)
        for x0, x1, c in ((445, 513, (78, 42, 46)), (522, 592, (80, 42, 50))): img[(sx > x0) & (sx < x1) & (sy > 161) & (sy < 201)] = c
    li = np.interp(sy, *zip(*L)), np.interp(sy, *zip(*R_)); al = np.clip(np.minimum(sx - li[0], li[1] - sx) / fu, 0, 1) * np.clip((sy + (0 if I == 'b' else 8)) / 40, 0, 1) * np.clip((HH - sy) / 40, 0, 1); al = np.where(de, 1, s(al)) if I not in 'cd' else ((sx > li[0] + 3) & (sx < li[1] - 3) & (sy > 0) & (sy < HH - 1)).astype(float)
    for d in () if I in 'cd' else (gx - X0, X1 - gx, gy - Y0, Y1 - gy): al = al * s(np.clip(d / 30, 0, 1))
    r = cv2.resize(np.dstack([img, (al * 255).astype(np.uint8)]), (W // SS, H // SS), interpolation=cv2.INTER_AREA); cv2.imwrite(f'{OUT}/{n}.png', r); print(n, r.shape, 'bordes', [o[int(y), int(x)][::-1].tolist() for x, y in ((cx - 100, 12), (cx, HH - 12))], flush=True)
if __name__ == '__main__': [haz(n) for n in (sys.argv[3:] or A)]
