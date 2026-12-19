# Esqueleto de la skin «Dollix Helado» (mismas animaciones que Dollix: dollix_anim.py). Pose en T con los brazos algo más bajos.
# Medidas (altura 1): hombros (±0,16, 0,44), manos hasta x 0,366 (y 0,35-0,50), cuello 0,51 (cabeza-helado 0,52-1 con la cereza),
# falda 0,2-0,33 (x ±0,18), piernas x ±0,1, cadera 0,2, zapatos grandes (x ±0,22).
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from humanoide import make
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES, weights = make(sh_x=0.16, sh_y=0.44, hand_x=0.366, hand_y=0.42, fist=(0.29, 0.33, 0.52), neck_y=0.51, head_y=0.52,
                      leg_x=0.1, hip_y=0.2, torso_w=0.13, sigma=0.04)
BONES['arm.R'] = ((-0.16, 0.44, 0.0), (-0.25, 0.43, 0.0), 'chest'); BONES['hand.R'] = ((-0.25, 0.43, 0.0), (-0.366, 0.42, 0.0), 'arm.R')
BONES['arm.L'] = ((0.16, 0.44, 0.0), (0.25, 0.43, 0.0), 'chest'); BONES['hand.L'] = ((0.25, 0.43, 0.0), (0.366, 0.42, 0.0), 'arm.L')
_w = weights
def weights(P):
    # la falda y el pelo-helado no siguen a los brazos
    names, W = _w(P); I = names.index
    keep = ((P[:, 1] < 0.34) & (np.abs(P[:, 0]) < 0.2)) | (P[:, 1] > 0.51)
    for n in ('arm.R', 'hand.R', 'arm.L', 'hand.L'): W[keep, I(n)] = 0
    W[keep] += 1e-9; W /= W.sum(1, keepdims=True)
    return names, W
