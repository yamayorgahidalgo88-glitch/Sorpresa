# Skin "Barwinn Hercúleo" (laurel, capa roja y mazo en la derecha). El mazo descentra la caja: cuerpo en x = CX.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
CX = 0.08
_B, _w = make(sh_x=0.14, sh_y=0.44, hand_x=0.25, hand_y=0.29, fist=(0.21, 0.27, 0.075), neck_y=0.50, head_y=0.53, leg_x=0.11, hip_y=0.23, torso_w=0.13, sigma=0.05)
_B['arm.R'] = ((-0.14, 0.44, 0.0), (-0.24, 0.36, 0.02), 'chest'); _B['hand.R'] = ((-0.24, 0.36, 0.02), (-0.33, 0.33, 0.06), 'arm.R')
sh = lambda p: (p[0] + CX, p[1], p[2])
BONES = {n: (sh(h), sh(t), par) for n, (h, t, par) in _B.items()}
def weights(P):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    Q = P.copy(); Q[:, 0] -= CX
    names, W = _w(Q); I = names.index
    cape = (z < -0.09) & (y < 0.50) & (y > 0.08)
    W[cape] = 0; W[cape, I('chest')] = 0.6; W[cape, I('hips')] = 0.4
    sk = (np.abs(x - CX) < 0.215) & (y > 0.14) & (y < 0.37)   # faldón: con la cadera, nunca con los brazos
    W[sk] = 0; W[sk, I('hips')] = 1
    mace = ((x < -0.205) & (y > 0.33) & (y < 0.66)) | ((x < -0.15) & (y > 0.14) & (y < 0.42) & (z > -0.09))   # mazo, puño y mango
    W[mace] = 0; W[mace, I('hand.R')] = 1
    fl = (np.hypot(x - 0.29, y - 0.275) < 0.072) & (z > -0.12)   # puño izquierdo
    W[fl] = 0; W[fl, I('hand.L')] = 1
    W /= W.sum(1, keepdims=True)
    return names, W
