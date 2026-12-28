# Mide dónde caen de verdad las esquinas de la cuadrícula de 5 × 8 casillas en cada estadio (en las medidas del tablero, 962 × 1024) para que al juntar dos mitades las casillas casen.
# Uso: python3.11 tools/estadios_cuadricula.py <carpeta para las vistas de comprobación> [nombre…]   → imprime la tabla CUAD de game.js (arriba izq., arriba dcha., abajo dcha., abajo izq.)
import sys, os, glob, numpy as np, cv2
from scipy.optimize import minimize
from concurrent.futures import ProcessPoolExecutor
A = 'bestiario/assets/'; OUT = sys.argv[1]; C0 = np.float32([[280, 267], [694, 266], [742, 780], [225, 781]]); K = 2; Y0 = 170
FIC = {'board': 'tablero', 'board2': 'tablero2m', 'board3': 'tablero3m', 'board4': 'tablero4m'}
def lienzo(n):
    if n in FIC: im = cv2.imread(A + FIC[n] + '.webp'); M = np.float32([[K, 0, 0], [0, K, Y0 * K]])
    else:
        f = A + f'estadios/{n[4:]}_m.webp'; im = cv2.imread(f if os.path.exists(f) else A + f'estadios/{n[4:]}.webp'); e = 840 / im.shape[1] * K; M = np.float32([[e, 0, 63 * K], [0, e, 0]])
    return cv2.warpAffine(im, M, (962 * K, 1300 * K))
U = np.float32([[0, 0], [5, 0], [5, 8], [0, 8]])
def puntos(c, lin):
    H = cv2.getPerspectiveTransform(U, np.float32(c)); p = cv2.perspectiveTransform(np.float32(lin).reshape(-1, 1, 2), H).reshape(-1, 2); return p[:, 0] * K, (p[:, 1] + Y0) * K
VL = np.array([(x, y) for x in range(6) for y in np.linspace(.12, 7.88, 120)]); HL = np.array([(x, y) for y in range(9) for x in np.linspace(.12, 4.88, 80)])
def mide(n):
    im = lienzo(n); g = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32); c = C0.astype(float).copy()
    for s, rango in ((9, 14), (5, 8), (3, 5)):
        b = cv2.GaussianBlur(g, (0, 0), s); ex = np.abs(cv2.Sobel(b, cv2.CV_32F, 2, 0)).sum(2) + .5 * np.abs(cv2.Sobel(b, cv2.CV_32F, 1, 0)).sum(2); ey = np.abs(cv2.Sobel(b, cv2.CV_32F, 0, 2)).sum(2) + .5 * np.abs(cv2.Sobel(b, cv2.CV_32F, 0, 1)).sum(2)
        ex, ey = [np.sqrt(np.minimum(e / np.percentile(e[600:1900, 500:1450], 99), 1)).astype(np.float32) for e in (ex, ey)]
        def coste(v):
            t = 0
            for L, e, k in ((VL, ex, 120), (HL, ey, 80)):
                x, y = puntos(v.reshape(4, 2), L); r = cv2.remap(e, x.astype(np.float32), y.astype(np.float32), cv2.INTER_LINEAR).ravel().reshape(-1, k).mean(1); t += r.mean()
            return -t + .0008 * np.square(v - C0.ravel()).mean() ** .5
        for _ in range(2):
            ini = np.vstack([c.ravel()] + [c.ravel() + rango * np.eye(8)[i] * (1 if i % 2 else -1) for i in range(8)]); r = minimize(coste, c.ravel(), method='Nelder-Mead', options=dict(initial_simplex=ini, maxiter=700, xatol=.05, fatol=1e-5)); c = r.x.reshape(4, 2)
    for q, col in ((C0, (0, 0, 255)), (c, (255, 0, 255))):
        for L in ([((i, 0), (i, 8)) for i in range(6)] + [((0, j), (5, j)) for j in range(9)]): x, y = puntos(q, np.array(L)); cv2.line(im, (int(x[0]), int(y[0])), (int(x[1]), int(y[1])), col, 2)
    cv2.imwrite(f'{OUT}/{n}.jpg', cv2.resize(im[380:2000, 380:1560], None, fx=.5, fy=.5)); return n, np.round(c, 1).tolist(), -r.fun
if __name__ == '__main__':
    N = sys.argv[2:] or [*FIC, *sorted('est_' + os.path.basename(f)[:-5].replace('_m', '') for f in glob.glob(A + 'estadios/*.webp') if not os.path.basename(f)[:-5].endswith('_m'))]
    cv2.setNumThreads(1)
    with ProcessPoolExecutor(4) as ex:
        for n, c, q in ex.map(mide, N): print(f"{n}: {str(c).replace(' ', '')},", f'// {q:.2f} desv. {np.abs(np.array(c) - C0).max():.1f}', flush=True)
