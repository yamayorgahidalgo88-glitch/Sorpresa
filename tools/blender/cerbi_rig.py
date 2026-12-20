# Cerbi: cachorro de Cerbero de 3 cabezas (Meshy). Altura 1, largo ~1,65, mira a +z. Cabezas: central (|x|<.3) y laterales (L: x>0).
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'body':   ((0.0, 0.4, -0.1), (0.0, 0.5, 0.2), None),
 'head.C': ((0.0, 0.5, 0.3), (0.0, 0.58, 0.72), 'body'),
 'head.L': ((0.3, 0.5, 0.3), (0.55, 0.55, 0.5), 'body'),
 'head.R': ((-0.3, 0.5, 0.3), (-0.55, 0.55, 0.5), 'body'),
 'tail1':  ((0.0, 0.4, -0.5), (0.0, 0.42, -0.68), 'body'),
 'tail2':  ((0.0, 0.42, -0.68), (0.0, 0.45, -0.85), 'tail1'),
 'leg.FL': ((0.28, 0.3, 0.38), (0.28, 0.0, 0.4), 'body'),
 'leg.FR': ((-0.28, 0.3, 0.38), (-0.28, 0.0, 0.4), 'body'),
 'leg.BL': ((0.3, 0.3, -0.3), (0.3, 0.0, -0.3), 'body'),
 'leg.BR': ((-0.3, 0.3, -0.3), (-0.3, 0.0, -0.3), 'body'),
}
def _r(v, a, b): return np.clip((v - a) / (b - a), 0, 1)
def weights(P):
    names = list(BONES); I = names.index; x, y, z = P[:, 0], P[:, 1], P[:, 2]; ax = np.abs(x)
    W = np.zeros((len(P), len(names)))
    # cabezas: por delante del pecho y por encima de y .36; las laterales a |x|>.3
    front = _r(z, 0.22, 0.34) * _r(y, 0.34, 0.42)
    side = _r(ax, 0.30, 0.38)
    W[:, I('head.C')] = front * (1 - side)
    W[:, I('head.L')] = front * side * (x > 0)
    W[:, I('head.R')] = front * side * (x <= 0)
    # cola: por detrás de z -.5 (las púas del lomo van con el cuerpo)
    tl = _r(-z, 0.5, 0.58) * _r(0.62, y, y + 1e-9)
    W[:, I('tail1')] = tl * (1 - _r(-z, 0.68, 0.74)); W[:, I('tail2')] = tl * _r(-z, 0.68, 0.74)
    # patas: y < .3
    lg = _r(-y, -0.3, -0.2) * (1 - W.sum(1))
    fr = _r(z, 0.05, 0.15)
    W[:, I('leg.FL')] = lg * fr * (x > 0); W[:, I('leg.FR')] = lg * fr * (x <= 0)
    W[:, I('leg.BL')] = lg * (1 - fr) * (x > 0); W[:, I('leg.BR')] = lg * (1 - fr) * (x <= 0)
    W[:, I('body')] = np.clip(1 - W.sum(1), 0, 1)
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    return names, W
