# Esqueleto de Barwinn (domador de circo: chistera, casaca roja, látigo en la mano derecha y aro dorado en la izquierda).
# Brazos casi horizontales. El cuerpo está descentrado por el látigo: se exporta con OX=0.045.
# Látigo y aro van rígidos con su mano (caja: |x| > 0,26 entre y 0,05 y 0,712).
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, weights = make(sh_x=0.14, sh_y=0.45, hand_x=0.30, hand_y=0.41, fist=(0.26, 0.05, 0.712), neck_y=0.50, head_y=0.52, leg_x=0.085, hip_y=0.27, torso_w=0.12, sigma=0.05)
_w = weights
def weights(P):   # el ala de la chistera (y > 0,64, x > -0,35) va siempre con la cabeza; el látigo a esa altura está más fuera
    names, W = _w(P); m = (P[:, 1] > 0.64) & (P[:, 0] > -0.35)
    W[m] = 0; W[m, names.index('head')] = 1
    return names, W
