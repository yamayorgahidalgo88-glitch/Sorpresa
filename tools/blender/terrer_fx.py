# Enredaderas de Terrer. Uso: python3.11 terrer_fx.py -- bestiario/assets/models → fx/fx_terrer_enredadera.glb
# Cinco tallos que salen del suelo alrededor de la casilla (radio ~.42) y suben enroscándose hacia dentro, con pinchos y hojas. Alto ~.8; crecen con la escala Y.
import sys, os, math, numpy as np
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cali_fx.py')).read().split('# semilla\n')[0])
VER, VERD, HOJ, CRE = C(.46, .58, .13), C(.27, .37, .08), C(.5, .74, .16), C(.96, .88, .68)
def tubo(m, P, R, c0, c1, k=7):
    n = len(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; U = np.cross(T, [0, 1, .001]); U /= np.linalg.norm(U, axis=1)[:, None]; V = np.cross(T, U)
    a = np.append(np.linspace(0, 2 * math.pi, k, endpoint=False), 0); q = np.linspace(0, 1, n)[:, None, None]
    m.malla(P[:, None] + R[:, None, None] * (np.cos(a)[None, :, None] * U[:, None] + np.sin(a)[None, :, None] * V[:, None]), (c0 * (1 - q) + c1 * q) * np.ones((1, len(a), 1)) * np.concatenate([np.repeat((.86 + .2 * np.sin(a))[None, :, None], 3, -1), np.ones((1, len(a), 1))], -1)); return T
m = M(); N = 5
for i in range(N):
    g = i * 2 * math.pi / N; t = np.linspace(0, 1, 26); alto = .78 if i % 2 else .66; s = 1 if i % 2 else -1
    a = g + s * 2.5 * t; r = .43 - .13 * np.sin(t * math.pi * .5) + .02 * np.sin(t * 9 + i); P = np.stack([r * np.sin(a), alto * t ** 1.15 - .01, r * np.cos(a)], -1); R = .05 * (1 - t) ** .7 + .009
    T = tubo(m, P, R, VERD, VER)
    for j in (4, 8, 12, 16, 20):   # pinchos hacia fuera
        o = P[j]; d = np.array([math.sin(a[j]), .35, math.cos(a[j])]); d /= np.linalg.norm(d); L = np.linspace(0, 1, 4); tubo(m, o + d * (R[j] * .7 + L[:, None] * .085), .024 * (1 - L) + .001, CRE, CRE, 5)
    for j in (6, 14, 22): hoja(m, .16, .1, VERD, HOJ, lambda P0, j=j: rot(rot(P0, 'x', .9), 'y', a[j] + s * .7) + P[j])
m.export('fx/fx_terrer_enredadera.glb')
