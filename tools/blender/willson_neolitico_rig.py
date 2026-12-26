# Willson, mayordomo del Neolítico (bandeja de piedra con taza en la mano DERECHA). Normalizado con OX=0.09 (la bandeja lo descentra).
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, _w = make(sh_x=.115, sh_y=.485, hand_x=.24, hand_y=.27, fist=(.2, .18, .3), neck_y=.53, head_y=2, leg_x=.085, hip_y=.24, torso_w=.12, sigma=.045)
BONES['arm.R'] = ((-.115, .48, 0), (-.18, .42, .02), 'chest'); BONES['hand.R'] = ((-.18, .42, .02), (-.29, .4, .08), 'arm.R')
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights(P):
    n, W = _w(P); x, y, z = P.T; I = n.index
    def pon(k, b): W[:] = W * (1 - k)[:, None]; W[:, I(b)] += k
    pon(s(.527, .545, y) * (1 - s(.205, .22, -x) * (y < .62)), 'head')                                            # la cabeza es rígida; la taza no es cabeza
    pon(s(.165, .205, -x) * (y > .3) * (1 - s(.6, .64, y)), 'hand.R')                                                # bandeja, taza y mano
    falda = s(.13, .17, y) * (1 - s(.3, .34, y)) * (np.abs(x) < .2); pon(falda * .8, 'hips')                          # la piel de la cintura no se abre con las piernas
    capa = s(-.08, -.11, z) * (y > .22) * (y < .53) * (x > -.15) * (x < .17); pon(np.clip(capa, 0, 1), 'chest')
    return n, W / W.sum(1, keepdims=True)
