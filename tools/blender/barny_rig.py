# Esqueleto de Barny (explorador chibi con casco de orejas de murciélago, linterna, capa y un murciélago mascota a su izquierda).
# El modelo de Meshy viene en pose T y la mascota ensancha la caja, así que el cuerpo queda desplazado: CX = centro del cuerpo.
# Humanoide (humanoide.make, desplazado CX) + orejas del casco (ear.R / ear.L) + mascota: 'pet' (del pecho a la mascota,
# para que flote), 'petbody' y dos alas (petwing.R / petwing.L). La capa (detrás, z < -0.085) no sigue a los brazos.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
CX = -0.135
_B, _w = make(sh_x=0.13, sh_y=0.41, hand_x=0.41, hand_y=0.40, fist=(0.365, 0.40, 0.075), neck_y=0.50, head_y=0.52, leg_x=0.095, hip_y=0.22, torso_w=0.13, sigma=0.06)
sh = lambda p: (p[0] + CX, p[1], p[2])
BONES = {n: (sh(h), sh(t), par) for n, (h, t, par) in _B.items()}
BONES.update({
 'ear.R':     ((-0.30, 0.80, 0.0), (-0.42, 0.98, 0.0), 'head'),
 'ear.L':     ((0.02, 0.82, 0.0), (0.08, 0.99, 0.0), 'head'),
 'pet':       ((CX + 0.10, 0.52, 0.0), (0.33, 0.70, 0.0), 'chest'),
 'petbody':   ((0.33, 0.70, 0.0), (0.33, 0.84, 0.0), 'pet'),
 'petwing.R': ((0.28, 0.72, 0.0), (0.15, 0.63, 0.0), 'petbody'),
 'petwing.L': ((0.39, 0.73, 0.0), (0.55, 0.63, 0.0), 'petbody'),
})
def sig(x): return 1 / (1 + np.exp(-x))
def weights(P):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    Q = P.copy(); Q[:, 0] -= CX
    names0, W0 = _w(Q)
    names = list(BONES); W = np.zeros((len(P), len(names))); I = names.index
    for k, n in enumerate(names0): W[:, I(n)] = W0[:, k]
    cape = (z < -0.085) & (y < 0.48) & (y > 0.15)                       # capa: con el pecho y la cadera, no con los brazos
    if cape.any():
        W[cape] = 0; W[cape, I('chest')] = sig((y[cape] - 0.33) / 0.04); W[cape, I('hips')] = 1 - W[cape, I('chest')]
    pet = ((x > 0.16) | ((x > 0.12) & (y < 0.72))) & (y > 0.57) & (y < 0.88)
    earR = (x < -0.29) & (y > 0.78); earL = (x > -0.01) & (y > 0.80) & ~pet
    W[earR] = 0; W[earR, I('ear.R')] = 1; W[earL] = 0; W[earL, I('ear.L')] = 1
    W[pet] = 0
    wr = sig((0.275 - x[pet]) / 0.012); wl = sig((x[pet] - 0.395) / 0.012)
    W[pet, I('petwing.R')] = wr; W[pet, I('petwing.L')] = wl; W[pet, I('petbody')] = np.clip(1 - wr - wl, 0, 1) + 1e-6
    W /= W.sum(1, keepdims=True)
    return names, W
