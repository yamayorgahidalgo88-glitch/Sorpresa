# Esqueleto de Kogi (chica de Los Engranajes: monóculo cian, chaqueta morada y dos brazos mecánicos con pinzas a la espalda).
# Malla de una sola pieza: los brazos mecánicos se separan por posición (arriba y por fuera / detrás) y color (gris-lila y cian, no el pelo castaño).
# Cada brazo mecánico tiene 2 huesos: 'mech' (desde la espalda) y 'claw' (la pinza).
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, _w = make(sh_x=0.15, sh_y=0.52, hand_x=0.24, hand_y=0.31, fist=(0.24, 0.31, 0.065),
                 neck_y=0.62, head_y=0.64, leg_x=0.1, hip_y=0.30, torso_w=0.15, sigma=0.06)
MECH = {'R': (-1, 0.70, 0.84), 'L': (1, 0.68, 0.80)}
for s, (sg, ey, ty) in MECH.items():
    BONES['mech.' + s] = ((sg * 0.13, 0.56, -0.10), (sg * 0.27, ey, -0.11), 'chest')
    BONES['claw.' + s] = ((sg * 0.27, ey, -0.11), (sg * 0.32, ty, -0.12), 'mech.' + s)
def mech_mask(P, C):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]; r, g, b = C[:, 0], C[:, 1], C[:, 2]
    hair = (r - b > 35) & (r > 70) & (r - g > 15)        # castaño
    skin = (r > 170) & (r - b > 40)                     # piel / bufanda clara
    out = (np.abs(x) > 0.2) & (y > 0.58)
    back = (z < -0.075) & (np.abs(x) > 0.09) & (y > 0.55) & (y < 0.8)
    far = (np.abs(x) > 0.235) & (y > 0.6)               # tan por fuera solo hay brazo mecánico (sin mirar el color: la textura falla en las costuras)
    near = np.zeros(len(P), bool)                        # pegado a los huesos del brazo mecánico (fuera de la cara): también es brazo
    for sg in (-1, 1):
        for n in ('mech', 'claw'):
            a, b_ = BONES[n + ('.R' if sg < 0 else '.L')][:2]; near |= (seg(P, a, b_) < 0.04) & (np.abs(x) > 0.2) & ~hair
    return far | near | ((out | back) & ~hair & ~skin)
def seg(P, a, b):
    a = np.array(a); b = np.array(b); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - (a + t[:, None] * d), axis=1)
def weights_c(P, C):
    names = list(BONES); I = names.index
    base = make(sh_x=0.15, sh_y=0.52, hand_x=0.24, hand_y=0.31, fist=(0.24, 0.31, 0.065), neck_y=0.62, head_y=0.64, leg_x=0.1, hip_y=0.30, torso_w=0.15, sigma=0.06)[1]
    bn, Wb = base(P); W = np.zeros((len(P), len(names)))
    for k, n in enumerate(bn): W[:, I(n)] = Wb[:, k]
    M = mech_mask(P, C)
    for s in 'RL':
        side = M & ((P[:, 0] < 0) if s == 'R' else (P[:, 0] >= 0))
        dm = seg(P[side], *BONES['mech.' + s][:2]); dc = seg(P[side], *BONES['claw.' + s][:2])
        wm = np.exp(-(dm / 0.05) ** 2) + 1e-9; wc = np.exp(-(dc / 0.05) ** 2) + 1e-9
        # la pinza (y la luz) entera con su hueso; la base del brazo, mezclada con el pecho
        wch = np.where(P[side, 1] < 0.6, 0.6, 0.0)
        W[side] = 0; W[side, I('mech.' + s)] = wm; W[side, I('claw.' + s)] = wc * 2; W[side, I('chest')] = wch * wm
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    return names, W
# La pinza toca el pelo en el modelo (malla soldada): se corta como pieza aparte para que no tire de él al moverse.
def _claw(sg):
    def fn(cen, lum, rgb):
        return mech_mask(cen, rgb) & (cen[:, 1] > 0.71) & ((cen[:, 0] < 0) if sg < 0 else (cen[:, 0] >= 0))
    fn.rgb = True
    return fn
SPLITS = [('claw.R', 'mech.R', _claw(-1)), ('claw.L', 'mech.L', _claw(1))]
