# ENDEREZA la cuadrícula de los tableros: mide las 6 líneas verticales y las 9 horizontales de las casillas en cada dibujo y deforma la imagen (unos pocos píxeles) para que caigan EXACTAS en la cuadrícula del juego.
# Así, al juntar dos mitades (mezclaArena), todas las líneas de arriba siguen en las de abajo. Estadio nuevo: pasarlo por aquí después de tools/estadios.py y estadios_movil.py, y antes de estadios_corte.py.
# Uso: python3.11 tools/estadios_cuadricula.py medir|hacer <carpeta de comprobación> [nombre…]   (hacer: reescribe los .webp de bestiario/assets; el parche corte/ del mismo estadio se deforma igual)
import sys, os, glob, numpy as np, cv2
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
A = 'bestiario/assets/'; C0 = np.float32([[280, 267], [694, 266], [742, 780], [225, 781]]); K = 2; Y0 = 170
FIC = {'board': 'tablero', 'board2': 'tablero2', 'board3': 'tablero3', 'board4': 'tablero4'}
U = np.float32([[0, 0], [5, 0], [5, 8], [0, 8]]); HG = cv2.getPerspectiveTransform(U, C0)
def fichs(n): b = A + (FIC[n] if n in FIC else 'estadios/' + n[4:]); return [f for f in (b + '.webp', b + ('m' if n in FIC else '_m') + '.webp') if os.path.exists(f)]
def aTablero(n, w): return (1, 0, 0) if n in FIC else (840 / w, 63, -170)   # escala y origen: píxel de la imagen → medidas del tablero
def P(H, p): return cv2.perspectiveTransform(np.float32(p).reshape(-1, 1, 2), H).reshape(-1, 2)
def lienzo(n):
    im = cv2.imread(fichs(n)[-1]); e, x, y = aTablero(n, im.shape[1]); return cv2.warpAffine(im, np.float32([[e * K, 0, x * K], [0, e * K, (y + Y0) * K]]), (962 * K, 1300 * K), flags=cv2.INTER_CUBIC)
def recta(im, q0, q1, H, L=160, R=.2, N=121):   # endereza la franja de ±R casillas alrededor de un trozo de línea: filas = a lo largo, columnas = de lado a lado
    a = np.array(q1, float) - q0; pe = np.array([1, 0]) if abs(a[0]) < abs(a[1]) else np.array([0, 1]); t = np.linspace(0, 1, L)[:, None, None]; s = np.linspace(-R, R, N)[None, :, None]
    M = P(H, (np.array(q0) + t * a + s * pe).reshape(-1, 2)); return cv2.remap(im, (M[:, 0] * K).reshape(L, N).astype(np.float32), ((M[:, 1] + Y0) * K).reshape(L, N).astype(np.float32), cv2.INTER_LINEAR), s.ravel()
def sitio(im, q0, q1, H, borde):   # dónde está la junta en esa franja: centro de la zona de cambio entre las dos casillas
    Z, s = recta(im, q0, q1, H); p = np.median(cv2.cvtColor(Z, cv2.COLOR_BGR2LAB).astype(np.float32), 0); p = cv2.GaussianBlur(p[None], (0, 0), 1.6)[0]; g = np.linalg.norm(np.gradient(p, axis=0), axis=1); w = np.exp(-(s / .085) ** 2) * g
    if w.max() < .12: return None
    # la junta va de la primera a la última subida fuerte (los dos bordes redondeados de las casillas)
    m = g * (np.abs(s) < .13); k = np.where(m > .4 * m.max())[0]; k = k[np.abs(s[k] - s[int(w.argmax())]) < .09]
    if not len(k): return None
    c = (s[k[0]] + s[k[-1]]) / 2
    if borde: c = s[k[0]] if borde > 0 else s[k[-1]]   # líneas de fuera: el borde de la casilla
    return c, m.max()
def rectas(im, H):   # 6 verticales y 9 horizontales, cada una como recta (posición según lo largo)
    out = []
    for vert, n, m in ((1, 6, 8), (0, 9, 5)):
        for i in range(n):
            X, Yy = [], []; borde = (-1 if i == 0 else 1 if i == n - 1 else 0)
            for j in range(m):
                q = [(i, j + .22), (i, j + .78)] if vert else [(j + .22, i), (j + .78, i)]; r = sitio(im, *q, H, borde)
                if r: X.append(j + .5); Yy.append(r[0])
            if len(X) < 3: out.append((0., float(np.median(Yy)) if Yy else 0.)); continue
            X, Yy = np.array(X), np.array(Yy)
            if borde and np.median(np.abs(Yy - np.median(Yy))) > .03: out.append((0., 0.)); continue   # orilla tapada por adornos: manda el resto de la cuadrícula
            a = np.median([(Yy[p] - Yy[q]) / (X[p] - X[q]) for p in range(len(X)) for q in range(p)]); a = float(np.clip(a, -.02, .02)); out.append((a, float(np.median(Yy - a * X))))
    return out[:6], out[6:]
def nudos(im):
    H = HG.copy(); Q = np.array([[(x, y) for x in range(6)] for y in range(9)], float); N = P(H, Q.reshape(-1, 2))
    for _ in range(3):   # se repite: cada vuelta parte de la cuadrícula ya corregida
        V, O = rectas(im, H); q = np.array([(x + V[x][0] * y + V[x][1], y + O[y][0] * x + O[y][1]) for y in range(9) for x in range(6)]); N = P(H, q); H2, _m = cv2.findHomography(Q.reshape(-1, 2).astype(np.float32), N, cv2.RANSAC, 3.); H = H2
    return N.reshape(9, 6, 2)
IDEAL = P(HG, [(x, y) for y in range(9) for x in range(6)]).reshape(9, 6, 2)
def despl(D, T):   # cuánto se mueve cada punto T (medidas del tablero): entero en las casillas y cada vez menos hacia fuera
    h, w = T.shape[:2]; u = P(np.linalg.inv(HG), T.reshape(-1, 2)).reshape(h, w, 2)
    a, b = np.clip(u[..., 0], 0, 5), np.clip(u[..., 1], 0, 8); f = np.clip(1 - np.hypot(u[..., 0] - a, u[..., 1] - b) / 1.6, 0, 1); f = f * f * (3 - 2 * f)
    return [cv2.remap(D[..., k].astype(np.float32), a, b, cv2.INTER_LINEAR) * f for k in (0, 1)]
def mapa(D, n, w, h):   # de dónde sale cada píxel de la imagen final
    e, ox, oy = aTablero(n, w); y, x = np.mgrid[0:h, 0:w].astype(np.float32); d = despl(D, np.stack([x * e + ox, y * e + oy], -1)); return x + d[0] / e, y + d[1] / e
def hazlo(t):
    n, modo, out = t; cv2.setNumThreads(1); im = lienzo(n); N = nudos(im); D = N - IDEAL; h0, w0 = im.shape[:2]; yy, xx = np.mgrid[0:h0, 0:w0].astype(np.float32); T = np.stack([xx / K, yy / K - Y0], -1)
    for _ in range(4 if modo == 'hacer' else 0):   # endereza en memoria, vuelve a medir y corrige lo que quede (siempre desde el dibujo original: no pierde nitidez)
        d = despl(D, T); v = cv2.remap(im, xx + d[0] * K, yy + d[1] * K, cv2.INTER_CUBIC); D = D + .8 * (nudos(v) - IDEAL)
    N = IDEAL + D; txt = f'{n}: desvío máx. {np.abs(D).max():.1f} · en la línea del centro {np.abs(D[4, :, 0]).max():.1f}'
    v = im.copy()
    for k in range(6): cv2.polylines(v, [np.int32((N[:, k] + [0, Y0]) * K)], False, (255, 0, 255), 1)
    for k in range(9): cv2.polylines(v, [np.int32((N[k] + [0, Y0]) * K)], False, (255, 0, 255), 1)
    cv2.imwrite(f'{out}/{n}.png', v[840:1960, 400:1560])
    if modo == 'hacer':
        c = A + f'estadios/corte/{n}.webp'
        for f in fichs(n) + ([c] if os.path.exists(c) else []):
            q = Image.open(f); a = np.asarray(q.convert('RGBA')).astype(np.float32); h, w = a.shape[:2]; base = Image.open(fichs(n)[-1]).size
            if f == c: s = base[0] / w; yc = base[1] * (495 / 1024 if n in FIC else 831 / 1575) - h * s / 2; X, Y = mapa(D, n, *base); y0 = int(round(yc)); X, Y = [cv2.resize(m[y0:y0 + int(round(h * s))], (w, h)) / s for m in (X, Y - y0)]
            else: X, Y = mapa(D, n, w, h)
            al = a[..., 3:] / 255; r = cv2.remap(np.dstack([a[..., :3] * al, a[..., 3]]), X.astype(np.float32), Y.astype(np.float32), cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT); al = np.clip(r[..., 3:], 0, 255); r = np.dstack([np.clip(r[..., :3] / np.maximum(al / 255, 1e-3), 0, 255), al]); o = Image.fromarray(np.round(r).astype(np.uint8))
            if q.mode == 'RGB' or a[..., 3].min() > 254: o = o.convert('RGB')
            o.save(f, quality=88, method=6)
    return txt
if __name__ == '__main__':
    modo, out = sys.argv[1:3]; L = sys.argv[3:] or [*FIC, *sorted('est_' + os.path.basename(f)[:-5] for f in glob.glob(A + 'estadios/*.webp') if not f.endswith('_m.webp'))]
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(hazlo, [(n, modo, out) for n in L]): print(r, flush=True)
