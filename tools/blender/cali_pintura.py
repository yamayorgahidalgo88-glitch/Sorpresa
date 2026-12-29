# Repara la pintura de Cali: ojos (mella negra y trozo rosa junto al flequillo) y manchas marrones de la pierna izquierda encima de la sandalia. Último paso, tras soldar_glb.py. Uso: python3 cali_pintura.py entrada.glb salida.glb
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glb_io import *
from PIL import ImageFilter
j, B, A, I, im, nom = leer(sys.argv[1]); P = A['POSITION'].astype(float); uv = A['TEXCOORD_0'].astype(float); W, H = im.size
n = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12; c = P[I].mean(1)
def texels(caras):      # (u, v, x, y, z, distancia) de cada píxel de esas caras
    O = []
    for t in caras:
        q = uv[I[t]] * [W, H] - .5; lo = np.maximum(np.floor(q.min(0) - 3), 0).astype(int); hi = np.minimum(np.ceil(q.max(0) + 3), [W - 1, H - 1]).astype(int)
        X, Y = (v.ravel() for v in np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1))); M = np.array([q[0] - q[2], q[1] - q[2]]).T
        if abs(np.linalg.det(M)) < 1e-9: continue
        b = np.linalg.solve(M, np.stack([X - q[2][0], Y - q[2][1]])); b = np.vstack([b, 1 - b.sum(0)]); p = np.maximum(b, 0); p /= p.sum(0); d = ((p.T @ q - np.column_stack([X, Y])) ** 2).sum(1); ok = d < 7
        O.append(np.column_stack([X[ok], Y[ok], p[:, ok].T @ P[I[t]], d[ok]]))
    q = np.vstack(O); return q[np.argsort(-q[:, 5])]
q = texels(np.where((abs(c[:, 0]) < .17) & (c[:, 1] > .5) & (c[:, 1] < .67) & (c[:, 2] > .08) & (n[:, 2] > .1))[0]); T = np.asarray(im).astype(float); u, v = q[:, 0].astype(int), q[:, 1].astype(int); C = T[v, u]; r, g, b = C.T
px, py = (q[:, 2] + .17) / .34 * 1000, (.7 - q[:, 3]) / .34 * 1000; pelo = (r > 190) & (g - b > 14) & (g > 165) | (q[:, 4] > .206)
pelo &= ~((px > 165) & (px < 260) & (py > 250) & (py < 430) | (px > 325) & (px < 365) & (py > 362))      # los bordes mezclados del ojo no son pelo
OSC, BLA = np.array([60., 36, 18]), np.array([254., 253, 253])
e = (abs((px - 266) / 82) ** 2.3 + abs((py - 379) / 128) ** 2.3) ** (1 / 2.3); k = np.clip((1.03 - e) / .06, 0, 1)[:, None]
arriba = (px > 100) & (px < 372) & (py < 430) & ~pelo
borde = 176 + np.clip(px - 262, 0, None) ** 1.5 * .1; dentro = arriba & (py > borde) & ((e < 1.02) | (r < 160) | (g - b < 14) & (g > 185) | (px < 250) & (py > 230) | (px > 255) & (px < 372) & (py < 330)); N = C.copy()
N[dentro] = (BLA * k + OSC * (1 - k))[dentro]
ojoL = (px > 800) & (px < 935) & (py > 200) & (py < 400) & (r < 165) & (b > 36) & ~pelo; N[ojoL] = OSC
T[v, u] = N
wl = np.zeros(len(P)); [np.add.at(wl, np.arange(len(P)), A['WEIGHTS_0'][:, k] * (A['JOINTS_0'][:, k] == nom.index('leg.L'))) for k in range(4)]
for dentro_, borde_ in ((True, ((.015, .05, .07, .09, .1), (.133, .1185, .1085, .0935, .086))), (False, ((.01, .03, .05, .07, .1), (.129, .1135, .1035, .0945, .0855)))):      # borde de arriba de la sandalia (z, y)
    q = texels(np.where((wl[I].mean(1) > .3) & (c[:, 1] > .08) & (c[:, 1] < .15) & ((n[:, 0] < 0) == dentro_))[0]); u, v = q[:, 0].astype(int), q[:, 1].astype(int); C = T[v, u]
    m = (q[:, 4] > .026) & (q[:, 4] < .1) & (q[:, 3] > np.interp(q[:, 4], *borde_) + .0012) & (q[:, 3] < .127) & ((C[:, 0] < 236) | (C[:, 2] < 145)); T[v[m], u[m]] = (246, 175, 172); print('mancha', m.sum())
escribir(j, B, A, I, Image.fromarray(np.clip(T, 0, 255).astype('u1')), sys.argv[2]); print('texels', dentro.sum(), ojoL.sum())
