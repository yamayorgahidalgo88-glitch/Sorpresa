# Esqueleto de Glacius (rey pingüino, bazuca al hombro derecho). Altura 1.
# El bazuca y el brazo derecho que lo sujeta van RÍGIDOS con el hueso arm.R (no se deforman).
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, _w = make(sh_x=0.24, sh_y=0.52, hand_x=0.34, hand_y=0.36, fist=(0.27, 0.22, 0.46), neck_y=0.62, head_y=0.64,
                 leg_x=0.12, hip_y=0.16, torso_w=0.25, sigma=0.05)
def weights(P):
    names, W = _w(P); x, y, z = P[:, 0], P[:, 1], P[:, 2]; I = names.index
    bz = ((x < -0.19) & (y > 0.45)) | ((x < -0.11) & (y > 0.6) & (abs(z) > 0.2))
    W[bz] = 0; W[bz, I('arm.R')] = 1
    W[~bz & (y > 0.64), :] = 0; W[~bz & (y > 0.64), I('head')] = 1
    return names, W
