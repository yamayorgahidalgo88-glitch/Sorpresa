# Esqueleto de Nelu (dragón chino rosa del Clan del Loto: cuerpo de serpiente que acaba en una cola enroscada; flor de loto sobre la mano izquierda (+X)).
# Sin piernas útiles: de la cadera para abajo, cola con 2 huesos que ondula. La flor (x>0,14, y 0,40-0,62, delante) va entera con la mano izquierda.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, _w = make(sh_x=0.13, sh_y=0.47, hand_x=0.29, hand_y=0.44, fist=(0.28, 0.43, 0.09),
                 neck_y=0.6, head_y=0.62, leg_x=0.1, hip_y=0.3, torso_w=0.14, sigma=0.07)
BONES['tail.a'] = ((0.0, 0.32, 0.0), (0.0, 0.16, 0.0), 'hips')
BONES['tail.b'] = ((0.0, 0.16, 0.0), (0.0, 0.0, 0.0), 'tail.a')
def weights(P):
    names, W = _w(P); x, y, z = P[:, 0], P[:, 1], P[:, 2]; I = names.index
    lotus = (x > 0.21) & (y > 0.465) & (y < 0.645) & ((y < 0.6) | (z > -0.01))   # arriba, los pétalos van delante y el bigote detrás
    whisk = (np.abs(x) > 0.2) & (y >= 0.56) & ~lotus & ~((x > 0) & (y < 0.6))   # bigotes rizados a los lados de la cara: con la cabeza
    W[whisk] = 0; W[whisk, I('head')] = 1
    fist = np.sqrt((np.abs(x) - 0.28) ** 2 + (y - 0.43) ** 2 + (z * 0.8) ** 2) < 0.09
    mane = (y > 0.49) & (z < 0.03) & ~lotus & ~fist & ~whisk   # melena de pétalos: no la arrastran los brazos
    for n in ('arm.R', 'hand.R', 'arm.L', 'hand.L'): W[mane, I(n)] = 0
    W[mane, I('chest')] += 1e-6
    W[lotus] = 0; W[lotus, I('hand.L')] = 1
    low = (y < 0.36) & ~lotus
    wa = np.clip((0.36 - y) / 0.14, 0, 1); wb = np.clip((0.18 - y) / 0.14, 0, 1)
    W[low] = 0
    W[low, I('hips')] = 1 - wa[low]; W[low, I('tail.a')] = wa[low] * (1 - wb[low]); W[low, I('tail.b')] = wb[low]
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    return names, W
