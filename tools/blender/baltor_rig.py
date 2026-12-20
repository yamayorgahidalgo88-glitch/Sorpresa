# Esqueleto de Báltor (rey demonio gordo en un trono de calaveras que llevan 4 esqueletos, uno en cada esquina; cetro en la mano derecha, -x).
# glTF: y arriba, frente +z, altura 1. Esqueletos: x ±0,3, z +0,23 (delante) / -0,27 (detrás), y < 0,3. Trono: asiento a y 0,22-0,3.
# Los huesos sk.* llevan a cada porteador: en partida se esconden (escala 0) cuando sueltan el trono (★2) y salen como invocaciones.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'throne': ((0.0, 0.25, -0.05), (0.0, 0.6, -0.25), None),
 'king':   ((0.0, 0.33, 0.03), (0.0, 0.62, 0.03), 'throne'),
 'head':   ((0.0, 0.62, 0.03), (0.0, 0.86, 0.03), 'king'),
 'arm.L':  ((0.2, 0.58, 0.04), (0.42, 0.56, 0.12), 'king'),
 'arm.R':  ((-0.2, 0.58, 0.04), (-0.34, 0.5, 0.1), 'king'),
}
CORN = {'sk.FL': (0.3, 0.23), 'sk.FR': (-0.3, 0.23), 'sk.BL': (0.3, -0.27), 'sk.BR': (-0.3, -0.27)}
for n, (cx, cz) in CORN.items(): BONES[n] = ((cx, 0.02, cz), (cx, 0.28, cz), None)
def _r(v, a, b): return np.clip((v - a) / (b - a), 0, 1)
def sk_mask(P, cx, cz):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    return (y < 0.305) & (np.hypot(x - cx, (z - cz) * 1.1) < 0.155)
def weights(P):
    names = list(BONES); I = names.index; x, y, z = P[:, 0], P[:, 1], P[:, 2]
    W = np.zeros((len(P), len(names)))
    sk = np.zeros(len(P))
    for n, (cx, cz) in CORN.items(): m = sk_mask(P, cx, cz); W[m, I(n)] = 1; sk = np.maximum(sk, m)
    free = 1 - sk
    front = _r(z, -0.16, -0.1)
    rr = np.hypot(x + 0.33, z - 0.095)
    scep = ((y > 0.31) & (rr < np.where(y > 0.76, 0.17, 0.065)) & (x < -0.17) & (z > -0.01)).astype(float)   # cetro: eje x -0,33, z 0,095
    armR = np.maximum(scep, _r(-x, 0.17, 0.23) * (y > 0.44) * (y < 0.68) * front)
    armL = _r(x, 0.17, 0.23) * (y > 0.44) * (y < 0.7) * front
    head = _r(y, 0.6, 0.66) * _r(z, -0.08, -0.03) * (y < 0.81) * (np.abs(x) < 0.2) * (1 - armR) * (1 - armL)
    king = _r(y, 0.3, 0.36) * front * (np.abs(x) < 0.3) * (1 - head) * (1 - armR) * (1 - armL)
    W[:, I('arm.R')] = armR * free; W[:, I('arm.L')] = armL * free * (1 - armR); W[:, I('head')] = head * free; W[:, I('king')] = king * free
    W[:, I('throne')] = np.clip(1 - W.sum(1), 0, 1)
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    return names, W
