# Skin "Lodon mítico" (tiburón con corona de laurel en una ánfora con ruedas): mismo esqueleto que lodon_rig.py, otras medidas.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'hips':  ((0.0, 0.12, 0.0), (0.0, 0.40, 0.0), None),
 'tail':  ((0.0, 0.30, -0.28), (0.0, 0.32, -0.42), 'hips'),
 'chest': ((0.0, 0.44, -0.04), (0.0, 0.66, -0.04), 'hips'),
 'head':  ((0.0, 0.66, 0.0), (0.0, 0.95, -0.05), 'chest'),
 'arm.R': ((-0.19, 0.55, 0.0), (-0.33, 0.52, 0.03), 'chest'),
 'arm.L': ((0.19, 0.55, 0.0), (0.33, 0.52, 0.03), 'chest'),
}
def sig(x): return 1 / (1 + np.exp(-x))
def weights(P):
    names = list(BONES); x, y, z = P[:, 0], P[:, 1], P[:, 2]; I = names.index
    W = np.zeros((len(P), len(names))) + 1e-9
    up = sig((y - 0.445) / 0.008)                     # por encima del borde del ánfora
    W[:, I('hips')] += 1 - up
    armR = up * sig((-x - 0.205) / 0.025) * sig((0.68 - y) / 0.02)
    armL = up * sig((x - 0.205) / 0.025) * sig((0.68 - y) / 0.02)
    W[:, I('arm.R')] += armR; W[:, I('arm.L')] += armL
    rest = up * (1 - armR) * (1 - armL)
    head = sig((y - 0.64) / 0.025)
    W[:, I('head')] += rest * head
    W[:, I('chest')] += rest * (1 - head)
    W /= W.sum(1, keepdims=True)
    return names, W
