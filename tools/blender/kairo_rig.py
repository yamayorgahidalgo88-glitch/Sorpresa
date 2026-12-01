# Esqueleto de Kairo (monje sentado con las piernas cruzadas y las manos juntas, levita). glTF: y arriba, frente +z, altura 1.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'hips':   ((0.0, 0.10, 0.0), (0.0, 0.27, 0.0), None),
 'chest':  ((0.0, 0.27, 0.0), (0.0, 0.53, 0.0), 'hips'),
 'head':   ((0.0, 0.56, -0.02), (0.0, 0.96, -0.02), 'chest'),
 'arm.R':  ((-0.21, 0.50, -0.02), (-0.27, 0.34, 0.03), 'chest'),
 'hand.R': ((-0.27, 0.34, 0.03), (-0.02, 0.45, 0.17), 'arm.R'),
 'arm.L':  ((0.21, 0.50, -0.02), (0.27, 0.34, 0.03), 'chest'),
 'hand.L': ((0.27, 0.34, 0.03), (0.02, 0.45, 0.17), 'arm.L'),
}
def sig(x): return 1 / (1 + np.exp(-x))
def weights(P):
    names = list(BONES); x, y, z = P[:, 0], P[:, 1], P[:, 2]; I = names.index
    W = np.zeros((len(P), len(names))) + 1e-9
    band = sig((y - 0.31) / 0.008) * sig((0.56 - y) / 0.015)   # empieza por encima de las rodillas (las piernas no se mueven)               # altura de los brazos
    fore = band * sig((z - 0.10) / 0.015) * sig((0.53 - y) / 0.02)       # antebrazos y manos juntas, delante del pecho
    upper = band * sig((np.abs(x) - 0.19) / 0.015) * (1 - fore)          # brazo pegado al costado
    R = sig(-x / 0.01); L = 1 - R
    W[:, I('hand.R')] += fore * R; W[:, I('hand.L')] += fore * L
    W[:, I('arm.R')] += upper * R; W[:, I('arm.L')] += upper * L
    rest = 1 - fore - upper
    head = sig((y - 0.56) / 0.02); legs = sig((0.26 - y) / 0.025)
    W[:, I('head')] += rest * head
    W[:, I('hips')] += rest * (1 - head) * legs
    W[:, I('chest')] += rest * (1 - head) * (1 - legs)
    W /= W.sum(1, keepdims=True)
    return names, W
