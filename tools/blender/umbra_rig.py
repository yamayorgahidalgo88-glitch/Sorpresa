# Esqueleto de Umbra (sombra flotante: cabeza puntiaguda, dos brazos con garras, cola de humo y virutas de sombra sueltas).
# glTF: y arriba, frente +z, altura 1. Cola = cadena de 3 huesos; cada viruta (pieza suelta de la malla) cuelga de un hueso de "sector"
# que gira alrededor del pecho, así las virutas flotan y orbitan. Necesita animar.py con detección de islas (weights_i).
import numpy as np
ROOT = (0.0, 0.0, 0.0)
NSH = 10                                   # huesos de virutas (sectores alrededor del pecho)
CX, CY = 0.0, 0.50
def _sh(k):
    a = (k + .5) / NSH * 2 * np.pi
    return ((CX, CY, 0.0), (CX + .2 * np.cos(a), CY + .2 * np.sin(a), 0.0), 'chest')
BONES = {
 'hips':   ((0.0, 0.28, 0.0), (0.0, 0.34, 0.0), None),
 'chest':  ((0.0, 0.34, 0.0), (0.0, 0.50, 0.0), 'hips'),
 'head':   ((0.0, 0.50, 0.0), (0.0, 1.00, 0.0), 'chest'),
 'arm.R':  ((-0.12, 0.42, 0.0), (-0.27, 0.33, 0.02), 'chest'),
 'hand.R': ((-0.27, 0.33, 0.02), (-0.38, 0.14, 0.04), 'arm.R'),
 'arm.L':  ((0.12, 0.42, 0.0), (0.27, 0.33, 0.02), 'chest'),
 'hand.L': ((0.27, 0.33, 0.02), (0.38, 0.14, 0.04), 'arm.L'),
 'tail1':  ((0.0, 0.32, 0.0), (0.0, 0.20, 0.0), 'hips'),
 'tail2':  ((0.0, 0.20, 0.0), (0.0, 0.10, 0.0), 'tail1'),
 'tail3':  ((0.0, 0.10, 0.0), (0.0, 0.00, 0.0), 'tail2'),
}
for _k in range(NSH): BONES['shard%d' % _k] = _sh(_k)
def sig(x): return 1 / (1 + np.exp(-x))
def weights_i(G, lab):
    names = list(BONES); x, y, z = G[:, 0], G[:, 1], G[:, 2]; I = names.index
    W = np.zeros((len(G), len(names))) + 1e-9
    ax = np.abs(x)
    arm = sig((ax - 0.13) / 0.015) * sig((0.49 - y) / 0.015)          # brazos: fuera del tronco y por debajo de la cabeza
    hand = arm * sig((ax - 0.26) / 0.02)
    up = arm - hand
    R = sig(-x / 0.01); L = 1 - R
    W[:, I('hand.R')] += hand * R; W[:, I('hand.L')] += hand * L
    W[:, I('arm.R')] += up * R; W[:, I('arm.L')] += up * L
    rest = 1 - arm
    head = sig((y - 0.50) / 0.02); tail = sig((0.32 - y) / 0.03)
    t = rest * (1 - head) * tail
    s1 = sig((0.20 - y) / 0.02); s2 = sig((0.10 - y) / 0.02)           # cola: tres tramos suaves
    W[:, I('tail1')] += t * (1 - s1); W[:, I('tail2')] += t * s1 * (1 - s2); W[:, I('tail3')] += t * s1 * s2
    W[:, I('chest')] += rest * (1 - head) * (1 - tail)
    W[:, I('head')] += rest * head
    # piezas sueltas: la isla más grande es el cuerpo; las demás son virutas (salvo los ojos, que están delante)
    ids, inv, cnt = np.unique(lab, return_inverse=True, return_counts=True)
    body = np.argmax(cnt)
    for k in range(len(ids)):
        if k == body: continue
        m = inv == k; c = G[m].mean(0)
        if c[2] > 0.08: continue                                       # ojos: se quedan con la cabeza
        W[m] = 0
        if abs(c[0]) < 0.16 and c[1] < 0.32:                           # hilos de humo de la cola: siguen su tramo
            W[m, I('tail1' if c[1] > 0.20 else 'tail2' if c[1] > 0.10 else 'tail3')] = 1
        else:
            a = np.arctan2(c[1] - CY, c[0] - CX) % (2 * np.pi)
            W[m, I('shard%d' % (int(a / (2 * np.pi) * NSH) % NSH))] = 1
    W /= W.sum(1, keepdims=True)
    return names, W
