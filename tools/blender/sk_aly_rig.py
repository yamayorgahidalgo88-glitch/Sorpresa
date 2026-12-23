# Skin «Aly Monstruo de chuches» (golem de helado con galletas por puños): mismo esqueleto y animaciones que Aly (aly_rig.py / aly_anim.py).
# Medidas (altura 1, ancho 1,2): hombro (±0,30, 0,62), codo (±0,42, 0,52), puño-galleta (±0,49, 0,26), nata y cara por encima de 0,5, piernas x ±0,19 por debajo de 0,28.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'hips':    ((0.0, 0.2, 0.0), (0.0, 0.40, 0.0), None),
 'chest':   ((0.0, 0.40, 0.0), (0.0, 0.62, 0.0), 'hips'),
 'head':    ((0.0, 0.62, 0.0), (0.0, 1.0, 0.02), 'chest'),
 'arm.R':   ((-0.30, 0.62, 0.0), (-0.42, 0.50, 0.02), 'chest'),
 'hand.R':  ((-0.42, 0.50, 0.02), (-0.50, 0.22, 0.10), 'arm.R'),
 'arm.L':   ((0.30, 0.62, 0.0), (0.42, 0.50, 0.02), 'chest'),
 'hand.L':  ((0.42, 0.50, 0.02), (0.50, 0.22, 0.10), 'arm.L'),
 'leg.R':   ((-0.19, 0.28, 0.0), (-0.21, 0.14, 0.02), 'hips'),
 'shin.R':  ((-0.21, 0.14, 0.02), (-0.23, 0.0, 0.06), 'leg.R'),
 'leg.L':   ((0.19, 0.28, 0.0), (0.21, 0.14, 0.02), 'hips'),
 'shin.L':  ((0.21, 0.14, 0.02), (0.23, 0.0, 0.06), 'leg.L'),
}
def _r(v, a, b): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights(P):
    names = list(BONES); I = names.index; x, y, z = P[:, 0], P[:, 1], P[:, 2]; ax = np.abs(x); R = x < 0
    W = np.zeros((len(P), len(names)))
    # brazo: hombrera en la junta, antebrazo de nata + galleta enteros con la mano. La frontera con la pierna es una línea inclinada
    arm = _r(ax, .235, .33) * (y >= .42) + (y < .42) * (ax > np.where(y > .25, .262, .42 - .62 * y))
    hand = arm * _r(.56 - y, 0, .10) * np.where(y < .42, 1, _r(ax, .27, .36)); hand = np.where(y < .42, arm, hand)
    up = arm - hand
    leg = (1 - arm) * _r(.30 - y, 0, .06) * (ax > .02); shin = leg * _r(.18 - y, 0, .08); leg = leg - shin
    trunk = 1 - arm - leg - shin
    h = _r(y, .44, .64) * _r(.27 - ax, 0, .06) * trunk          # cara y nata
    c = _r(y, .36, .46) * (trunk - h)
    W[:, I('hips')] = trunk - h - c; W[:, I('chest')] = c; W[:, I('head')] = h
    for s, m in (('R', R), ('L', ~R)):
        for n, w in (('arm.', up), ('hand.', hand), ('leg.', leg), ('shin.', shin)): W[m, I(n + s)] = w[m]
    W = np.clip(W, 0, None); W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    return names, W
