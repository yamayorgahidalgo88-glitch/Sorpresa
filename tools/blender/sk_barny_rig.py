# Skin "Barny Guardagrifos": mismo esqueleto que barny_rig.py (la mascota no va en el modelo: sus huesos quedan sin peso).
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
_B, _w = make(sh_x=0.14, sh_y=0.48, hand_x=0.33, hand_y=0.48, fist=(0.315, 0.48, 0.075), neck_y=0.52, head_y=0.55, leg_x=0.11, hip_y=0.22, torso_w=0.13, sigma=0.055)
BONES = dict(_B)
BONES.update({
 'ear.R':     ((-0.11, 0.85, 0.0), (-0.21, 1.0, 0.0), 'head'),
 'ear.L':     ((0.11, 0.85, 0.0), (0.21, 1.0, 0.0), 'head'),
 'pet':       ((0.10, 0.52, 0.0), (0.33, 0.70, 0.0), 'chest'),
 'petbody':   ((0.33, 0.70, 0.0), (0.33, 0.84, 0.0), 'pet'),
 'petwing.R': ((0.28, 0.72, 0.0), (0.15, 0.63, 0.0), 'petbody'),
 'petwing.L': ((0.39, 0.73, 0.0), (0.55, 0.63, 0.0), 'petbody'),
})
def sig(x): return 1 / (1 + np.exp(-x))
def weights(P):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    names0, W0 = _w(P); names = list(BONES); W = np.zeros((len(P), len(names))); I = names.index
    for k, n in enumerate(names0): W[:, I(n)] = W0[:, k]
    cape = (z < -0.075) & (y < 0.50) & (y > 0.12)
    W[cape] = 0; W[cape, I('chest')] = sig((y[cape] - 0.33) / 0.04); W[cape, I('hips')] = 1 - W[cape, I('chest')]
    for side, h in ((-1, 'hand.R'), (1, 'hand.L')):   # antebrazo y brazaletes, rígidos
        m = (side * x > 0.195) & (y > 0.38) & (y < 0.555); W[m] = 0; W[m, I(h)] = 1
    for side, e in ((-1, 'ear.R'), (1, 'ear.L')):
        m = (side * x > 0.08) & (y > 0.87); W[m] = 0; W[m, I(e)] = 1
    W /= W.sum(1, keepdims=True)
    return names, W
