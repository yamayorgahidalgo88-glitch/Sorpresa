# Skin Coggy Lunar: mismos huesos que kogi_rig.py (vale kogi_anim.py). Traje de astronauta; las pinzas van bajas, detrás de los hombros.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
ARGS = dict(sh_x=0.12, sh_y=0.52, hand_x=0.22, hand_y=0.29, fist=(0.22, 0.29, 0.065), neck_y=0.62, head_y=0.625, leg_x=0.09, hip_y=0.27, torso_w=0.125, sigma=0.055)
BONES, _base = make(**ARGS)
for s, sg in (('R', -1), ('L', 1)):
    BONES['mech.' + s] = ((sg * 0.09, 0.54, -0.09), (sg * 0.19, 0.62, -0.09), 'chest')
    BONES['claw.' + s] = ((sg * 0.19, 0.62, -0.09), (sg * 0.25, 0.50, -0.07), 'mech.' + s)
def mech_mask(P):   # detrás del cuerpo (los brazos normales van en z ≈ 0) o muy por fuera
    x, y, z = P[:, 0], P[:, 1], P[:, 2]; ax = np.abs(x)
    return (y > 0.45) & (y < 0.69) & (((z < -0.062) & (ax > 0.105)) | ((ax > 0.222) & (z < 0.05)))
def seg(P, a, b):
    a = np.array(a); b = np.array(b); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - (a + t[:, None] * d), axis=1)
def weights(P):
    names = list(BONES); I = names.index
    bn, Wb = _base(P); W = np.zeros((len(P), len(names)))
    for k, n in enumerate(bn): W[:, I(n)] = Wb[:, k]
    x, y, z = P[:, 0], P[:, 1], P[:, 2]; ax = np.abs(x)
    armz = (ax > 0.128) & (y > 0.2) & (y < 0.57) & (z > -0.062)   # mangas del traje: a trozos rígidos (hombro, codo), sin estirarse
    for s, side in (('R', armz & (x < 0)), ('L', armz & (x >= 0))):
        h = np.clip((0.43 - y[side]) / 0.05, 0, 1); k = np.clip((ax[side] - 0.128) / 0.035, 0, 1); k = np.where(y[side] < 0.42, 1.0, k)
        W[side] = 0; W[side, I('arm.' + s)] = (1 - h) * k; W[side, I('hand.' + s)] = h * k; W[side, I('chest')] = 1 - k
    M = mech_mask(P)
    for s in 'RL':
        side = M & ((P[:, 0] < 0) if s == 'R' else (P[:, 0] >= 0))
        ax = np.abs(P[side, 0]); c = np.clip((ax - 0.175) / 0.03, 0, 1); k = np.clip((ax - 0.105) / 0.05, 0, 1)   # la raíz se queda con el pecho
        W[side] = 0
        W[side, I('claw.' + s)] = c * k; W[side, I('mech.' + s)] = (1 - c) * k; W[side, I('chest')] = 1 - k
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    return names, W
# los brazos se cortan como piezas rígidas: la malla va soldada a la cadera y si no, se estira al celebrar
def _arm(sg, y0, y1, x0):
    return lambda c, lum: (c[:, 0] * sg > x0) & (c[:, 1] > y0) & (c[:, 1] <= y1) & (c[:, 2] > -0.062)
SPLITS = [('arm.R', 'chest', _arm(-1, 0.42, 0.565, 0.14)), ('arm.L', 'chest', _arm(1, 0.42, 0.565, 0.14)),
          ('hand.R', 'arm.R', _arm(-1, 0.2, 0.42, 0.13)), ('hand.L', 'arm.L', _arm(1, 0.2, 0.42, 0.13))]
