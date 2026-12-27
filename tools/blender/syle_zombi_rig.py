# Syle infectado: misma postura que Syle (sirven sus animaciones, syle_anim.py). Brazos separados del cuerpo por debajo de y 0,40; caja luminosa rígida con hand.L; cabeza desde y 0,50. Altura 1.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, _w = make(sh_x=0.17, sh_y=0.44, hand_x=0.29, hand_y=0.22, fist=(0.2, 0.2, 0.3), neck_y=0.49, head_y=0.5, leg_x=0.1, hip_y=0.25, torso_w=0.13, sigma=0.05)
BONES['arm.R'] = ((-0.185, 0.435, -0.05), (-0.27, 0.32, -0.045), 'chest'); BONES['hand.R'] = ((-0.27, 0.32, -0.045), (-0.3, 0.2, -0.03), 'arm.R')
BONES['arm.L'] = ((0.17, 0.435, -0.06), (0.21, 0.32, -0.09), 'chest'); BONES['hand.L'] = ((0.21, 0.32, -0.09), (0.25, 0.3, 0.12), 'arm.L')
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
LR = [.14, .18, .22, .26, .30, .34, .38, .40], [-.245, -.24, -.212, -.196, -.193, -.176, -.164, -.158]
def _brazo(c, lum, rgb):   # brazo derecho: piel verde y brazalete que asoman de la manga rota (la manga se queda con el pecho)
    x, y = c[:, 0], c[:, 1]; r, g, b = rgb.T; tela = (r > g + 6) & (r > 95)
    return (x < np.interp(y, *LR)) & (y > .1) & (y < .435) & ~((y > .36) & tela)
_brazo.rgb = True
SPLITS = [('arm.R', 'chest', _brazo)]; KEEP_LARGEST = True
def weights(P):
    x, y, z = P.T; n = list(BONES); W = np.zeros((len(P), len(n))); I = n.index
    ch = s(.32, .4, y); W[:, I('chest')] = ch; W[:, I('hips')] = 1 - ch
    def mezcla(k, b): W[:] = W * (1 - k)[:, None]; W[:, I(b)] += k
    for sg, b in ((-1, 'leg.R'), (1, 'leg.L')): mezcla((1 - s(.15, .27, y)) * ((x + .017) * sg > 0), b)
    ll = np.interp(y, [.24, .26, .30, .34, .38], [.17, .167, .149, .133, .14])
    caja = (z > .028) & (x > .125) & (y > .24) & (y < .6) & ((x > .14) | (z > .1)); bl = (x > ll) & (y > .235) & (y < .40) | caja
    h = lambda sg: np.where((y >= .40) & (y < .52) & (x * sg > 0), s(.13, .2, np.abs(x)) * (1 - s(.43, .485, y)), 0)
    l = np.maximum(bl * 1., h(1) * ~caja); mezcla(l, 'arm.L'); mezcla(np.maximum(caja * 1., bl * s(-.06, .02, z) * (y < .40)), 'hand.L')
    mezcla(s(.49, .508, y) * ~caja, 'head')
    W /= W.sum(1, keepdims=True); return n, W
