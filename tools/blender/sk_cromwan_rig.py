# Skin "Crowan Rey del Trueno": mismo esqueleto que cromwan_rig.py, con la espada-rayo sujeta abajo (puño derecho en -0,27/0,34).
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
CX = 0.015
_B, _w = make(sh_x=0.17, sh_y=0.50, hand_x=0.28, hand_y=0.33, fist=(0.29, 0.32, 0.085), neck_y=0.56, head_y=0.60, leg_x=0.12, hip_y=0.22, torso_w=0.14, sigma=0.05)
sh = lambda p: (p[0] + CX, p[1], p[2])
BONES = {n: (sh(h), sh(t), par) for n, (h, t, par) in _B.items()}
def weights(P):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    Q = P.copy(); Q[:, 0] -= CX
    names, W = _w(Q); I = names.index
    head = (y > 0.63) & (x > -0.17); W[head] = 0; W[head, I('head')] = 1
    fL = np.sqrt((x - 0.33) ** 2 + (y - 0.29) ** 2 + (z * 0.7) ** 2) < 0.11
    skirt = (np.abs(x - CX) < 0.19) & (y > 0.10) & (y < 0.33); W[skirt] = 0; W[skirt, I('hips')] = 1
    cape = (((z < -0.07) & (y < 0.48)) | ((np.abs(x - CX) > 0.19) & (y < 0.22))) & (y > 0.07) & ~fL
    W[cape] = 0; W[cape, I('hips')] = 1
    W[fL] = 0; W[fL, I('hand.L')] = 1
    fur = (x > -0.225) & (y > 0.46) & (y < 0.63); W[fur] = 0; W[fur, I('chest')] = 1
    sword = ((x < -0.205) & (y > 0.40) & ~fur) | ((x < -0.14) & (y > 0.66)) | ((x < -0.19) & (y > 0.24) & (y <= 0.47) & (z > -0.08))
    W[sword] = 0; W[sword, I('hand.R')] = 1
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    return names, W
