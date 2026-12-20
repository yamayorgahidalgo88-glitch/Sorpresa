# Esqueleto porteador de Báltor (sacado del modelo con baltor_esqueleto.py). Altura 1: piernas y < 0,3; manos (con el palo del trono) a y 0,4-0,62 junto a la cara.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'body':  ((0.0, 0.28, 0.0), (0.0, 0.6, 0.0), None),
 'head':  ((0.0, 0.6, 0.0), (0.0, 1.0, 0.0), 'body'),
 'arm.L': ((0.12, 0.6, 0.0), (0.26, 0.5, 0.06), 'body'),
 'arm.R': ((-0.12, 0.6, 0.0), (-0.26, 0.5, 0.06), 'body'),
 'leg.L': ((0.1, 0.3, 0.0), (0.1, 0.0, 0.0), 'body'),
 'leg.R': ((-0.1, 0.3, 0.0), (-0.1, 0.0, 0.0), 'body'),
}
def _r(v, a, b): return np.clip((v - a) / (b - a), 0, 1)
def weights(P):
    names = list(BONES); I = names.index; x, y, z = P[:, 0], P[:, 1], P[:, 2]
    W = np.zeros((len(P), len(names)))
    arm = (y > 0.34) & (y < 0.66) & (np.abs(x) > 0.12) | ((y > 0.34) & (y < 0.66) & (z > 0.12) & (np.abs(x) > 0.04))
    aL = arm * _r(x, -0.02, 0.02); aR = arm * _r(-x, -0.02, 0.02)
    leg = _r(0.3, y, y + 1e-6) * 0 + _r(-y, -0.31, -0.25)
    head = _r(y, 0.6, 0.66) * (1 - arm)
    W[:, I('arm.L')] = aL; W[:, I('arm.R')] = aR * (1 - aL); W[:, I('head')] = head
    W[:, I('leg.L')] = leg * (x >= 0); W[:, I('leg.R')] = leg * (x < 0)
    W[:, I('body')] = np.clip(1 - W.sum(1), 0, 1)
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    return names, W
