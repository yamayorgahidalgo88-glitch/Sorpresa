# Mauna musical (chupa con pinchos, muñequeras y cascos): esqueleto de Mauna con sus medidas; los cascos van con la cabeza y el cuello de la chupa con el pecho.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, _w = make(sh_x=0.28, sh_y=0.54, hand_x=0.37, hand_y=0.26, fist=(0.23, 0.14, 0.385), neck_y=0.57, head_y=2, leg_x=0.17, hip_y=0.2, torso_w=0.23, sigma=0.07)
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights(P):
    n, W = _w(P); x, y, z = P.T; I = n.index; ax = np.abs(x)
    def mezcla(k, b): W[:] = W * (1 - k)[:, None]; W[:, I(b)] += k
    fuera = s(.255, .275, ax) * (y < .4) + s(.225, .29, ax) * (y >= .4)             # brazos: solo lo que queda por fuera de la chupa, el cinturón y la falda
    for b in ('arm.R', 'arm.L', 'hand.R', 'hand.L'): q = W[:, I(b)] * (1 - fuera); W[:, I(b)] -= q; W[:, I('chest')] += q * (y > .3); W[:, I('hips')] += q * (y <= .3)
    alto = s(.55, .61, y) * (ax > .2); mezcla(alto, 'chest')                                     # hombreras y pinchos: con la chupa
    cab = np.maximum.reduce([s(.55, .585, y) * (ax < .17) * s(-.13, -.08, z), s(.64, .67, y) * (ax < .27) * s(-.17, -.13, z), s(.7, .72, y) * (ax < .3)]); mezcla(cab, 'head')
    W /= W.sum(1, keepdims=True); return n, W
