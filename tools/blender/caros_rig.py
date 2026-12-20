# Esqueleto de Caros (parca flotante con capucha, túnica rota y guadaña de cristal en la mano derecha, -x).
# glTF: y arriba, frente +z, altura 1. La malla es una sola pieza: la guadaña se separa por geometría
# (eje del mango ≈ x -0,18…-0,21, z 0; hoja x < -0,3 a partir de y 0,45; cabeza del mango arriba, y > 0,78).
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'body':  ((0.0, 0.15, 0.0), (0.0, 0.50, 0.0), None),
 'hem':   ((0.0, 0.22, 0.0), (0.0, 0.00, 0.0), 'body'),
 'head':  ((0.0, 0.50, 0.0), (0.0, 0.90, 0.0), 'body'),
 'arm.L': ((0.13, 0.43, 0.0), (0.42, 0.40, 0.0), 'body'),
 'arm.R': ((-0.12, 0.43, 0.0), (-0.22, 0.42, 0.0), 'body'),
}
def _r(v, a, b): return np.clip((v - a) / (b - a), 0, 1)
def scythe_mask(P):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    ax = -0.175 - 0.055 * np.clip((y - 0.2) / 0.45, 0, 1)          # eje del mango (se inclina un poco)
    shaft = (np.hypot(x - ax, z) < np.where(y > 0.5, 0.065, 0.05)) & (y > 0.17)
    blade = (x < -0.26) & (y > 0.45)
    top = (y > 0.78) & (x < -0.14) & (np.abs(z) < 0.085)
    return shaft | blade | top
def weights(P):
    names = list(BONES); I = names.index; x, y, z = P[:, 0], P[:, 1], P[:, 2]
    W = np.zeros((len(P), len(names)))
    sc = scythe_mask(P).astype(float)
    armR = np.maximum(sc, _r(-x, 0.12, 0.17) * (y > 0.27) * (y < 0.52))
    armL = _r(x, 0.15, 0.21) * (y > 0.25) * (y < 0.52)
    head = _r(y, 0.47, 0.55) * (1 - armR) * (1 - armL)
    hem = _r(0.24, y, 0.24 + 1e-6) * 0 + _r(-y, -0.24, -0.12) * (1 - armR)   # bajo de la túnica (y < 0,24 → 0,12)
    W[:, I('arm.R')] = armR; W[:, I('arm.L')] = armL * (1 - armR)
    W[:, I('head')] = head; W[:, I('hem')] = hem * (1 - head)
    W[:, I('body')] = np.clip(1 - W.sum(1), 0, 1)
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    return names, W
