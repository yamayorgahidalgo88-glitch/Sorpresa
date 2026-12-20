# Esqueleto de Artur (caballero fantasma: armadura vacía sobre llamas azules, levita; guantelete derecho (-X) y hacha en la mano izquierda (+X)).
# Sin piernas: las llamas de abajo van con la cadera. El hacha (x>0,17, y 0,15-0,68) va entera con la mano izquierda.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, _w = make(sh_x=0.18, sh_y=0.57, hand_x=0.24, hand_y=0.33, fist=(0.25, 0.3, 0.09),
                 neck_y=0.62, head_y=0.64, leg_x=0.1, hip_y=0.12, torso_w=0.16, sigma=0.07)
BONES['tail.a'] = ((0.0, 0.26, 0.0), (0.0, 0.14, 0.0), 'hips')
BONES['tail.b'] = ((0.0, 0.14, 0.0), (0.0, 0.0, 0.0), 'tail.a')
def weights(P):
    names, W = _w(P); x, y = P[:, 0], P[:, 1]; I = names.index
    axe = (x > 0.155) & (y > 0.06) & (y < 0.68)
    W[axe] = 0; W[axe, I('hand.L')] = 1
    # las llamas de abajo (sin piernas): cola de humo con 2 huesos que ondulan (arriba con la cadera, la punta libre)
    low = (y < 0.3) & ~axe
    wa = np.clip((0.3 - y) / 0.12, 0, 1); wb = np.clip((0.16 - y) / 0.12, 0, 1)
    W[low] = 0
    W[low, I('hips')] = 1 - wa[low]; W[low, I('tail.a')] = wa[low] * (1 - wb[low]); W[low, I('tail.b')] = wb[low]
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    return names, W
