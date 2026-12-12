# Esqueleto de Cromwan (rey de piedra de los Guardianes de Piedra: corona, capa y espada alzada en la mano derecha).
# Brazo derecho levantado (puño en -0,227/0,638, espada hacia arriba); brazo izquierdo abajo (puño en 0,236/0,258).
# Dos muñecos humanoides, uno por lado. Se exporta con OX=0.02 (cuerpo algo descentrado).
# La capa (detrás, z < -0,03, y por los lados) va con la cadera para que no se rompa al andar.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
_kw = dict(neck_y=0.52, leg_x=0.07, hip_y=0.30, torso_w=0.12, sigma=0.05)
_BR, _wR = make(sh_x=0.14, sh_y=0.50, hand_x=0.22, hand_y=0.63, fist=(0.227, 0.638, 0.08), head_y=0.80, **_kw)
_BL, _wL = make(sh_x=0.14, sh_y=0.48, hand_x=0.25, hand_y=0.27, fist=(0.236, 0.258, 0.08), head_y=0.53, **_kw)
BONES = dict(_BR)
for n in ('arm.L', 'hand.L'): BONES[n] = _BL[n]
BONES['head'] = _BL['head']
def weights(P):
    names, WR = _wR(P); _, WL = _wL(P); x, y, z = P[:, 0], P[:, 1], P[:, 2]
    W = np.where((x < 0)[:, None], WR, WL); I = names.index
    fR = np.sqrt((x + 0.227) ** 2 + (y - 0.638) ** 2 + (z * 0.8) ** 2) < 0.08
    fL = np.sqrt((x - 0.236) ** 2 + (y - 0.258) ** 2 + (z * 0.8) ** 2) < 0.08
    sword = ((x < -0.11) & (y > 0.6)) | (y > 0.76)
    head = (y > 0.53) & (x > -0.11) & ~(y > 0.76)
    W[head] = 0; W[head, I('head')] = 1
    cape = ((z < -0.03) & (y < 0.47) & (y > 0.08)) | ((np.abs(x) > 0.17) & (y < 0.4) & (y > 0.08))
    cape &= ~fL & ~fR
    W[cape] = 0; W[cape, I('hips')] = 1
    W[sword | fR] = 0; W[sword | fR, I('hand.R')] = 1
    W[fL] = 0; W[fL, I('hand.L')] = 1
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    return names, W
