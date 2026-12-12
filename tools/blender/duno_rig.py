# Esqueleto de Duno (encapuchado de Los Engranajes con poncho, guantelete y dos chispas rojas).
# La chispa de su mano izquierda (Zip) va aparte (duno_zip.glb, se lanza en el básico). La otra chispa, junto a su hombro
# derecho, se corta de la malla y va con su propio hueso 'spark' (flota arriba y abajo).
# Brazo derecho colgando (guantelete), brazo izquierdo doblado hacia delante con la palma arriba: se usan dos muñecos
# humanoides (uno por lado) con sus medidas y cada lado toma los pesos del suyo.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
_kw = dict(sh_y=0.56, neck_y=0.62, head_y=0.63, leg_x=0.15, hip_y=0.30, torso_w=0.13, sigma=0.06)
_BR, _wR = make(sh_x=0.15, hand_x=0.30, hand_y=0.37, fist=(0.29, 0.38, 0.075), **_kw)
_BL, _wL = make(sh_x=0.13, hand_x=0.37, hand_y=0.54, fist=(0.37, 0.54, 0.07), **_kw)
BONES = dict(_BR)
for n in ('arm.L', 'hand.L'): BONES[n] = _BL[n]
BONES['spark'] = ((-0.10, 0.55, 0.0), (-0.24, 0.81, 0.03), 'chest')
def _spark(cen, lum, rgb):
    r, g, b = rgb[:, 0], rgb[:, 1], rgb[:, 2]
    near = np.linalg.norm(cen - [-0.24, 0.81, 0.03], axis=1) < 0.15
    col = ((r > 150) & (g < 110)) | (np.minimum(np.minimum(r, g), b) > 180) | (np.maximum(np.maximum(r, g), b) < 45)
    return near & col & (cen[:, 0] < -0.09) & (cen[:, 1] > 0.6)
_spark.rgb = True
SPLITS = [('spark', 'chest', _spark)]
def weights(P):
    names, WR = _wR(P); _, WL = _wL(P)
    W = np.zeros((len(P), len(BONES))); I = list(BONES).index
    for k, n in enumerate(names): W[:, I(n)] = np.where(P[:, 0] < 0, WR[:, k], WL[:, k])
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    return list(BONES), W
