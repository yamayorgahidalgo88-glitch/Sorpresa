# Esqueleto de Umbra (sombra flotante: cabeza puntiaguda, dos brazos con garras y cola de humo). glTF: y arriba, frente +z, altura 1.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'hips':   ((0.0, 0.05, 0.0), (0.0, 0.32, 0.0), None),       # cola de humo
 'chest':  ((0.0, 0.32, 0.0), (0.0, 0.50, 0.0), 'hips'),
 'head':   ((0.0, 0.50, 0.0), (0.0, 1.00, 0.0), 'chest'),
 'arm.R':  ((-0.12, 0.42, 0.0), (-0.27, 0.33, 0.02), 'chest'),
 'hand.R': ((-0.27, 0.33, 0.02), (-0.38, 0.14, 0.04), 'arm.R'),
 'arm.L':  ((0.12, 0.42, 0.0), (0.27, 0.33, 0.02), 'chest'),
 'hand.L': ((0.27, 0.33, 0.02), (0.38, 0.14, 0.04), 'arm.L'),
}
def sig(x): return 1 / (1 + np.exp(-x))
def weights(P):
    names = list(BONES); x, y, z = P[:, 0], P[:, 1], P[:, 2]; I = names.index
    W = np.zeros((len(P), len(names))) + 1e-9
    ax = np.abs(x)
    arm = sig((ax - 0.13) / 0.015) * sig((0.49 - y) / 0.015)          # brazos: fuera del tronco y por debajo de la cabeza
    hand = arm * sig((ax - 0.26) / 0.02)
    up = arm - hand
    R = sig(-x / 0.01); L = 1 - R
    W[:, I('hand.R')] += hand * R; W[:, I('hand.L')] += hand * L
    W[:, I('arm.R')] += up * R; W[:, I('arm.L')] += up * L
    rest = 1 - arm
    head = sig((y - 0.50) / 0.02); tail = sig((0.32 - y) / 0.03)
    W[:, I('head')] += rest * head
    W[:, I('hips')] += rest * (1 - head) * tail
    W[:, I('chest')] += rest * (1 - head) * (1 - tail)
    W /= W.sum(1, keepdims=True)
    return names, W
