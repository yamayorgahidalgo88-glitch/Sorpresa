# Esqueleto de Yuki (ninja de la nieve, «Soldados de las Nieves»): capucha, bufanda y un shuriken de hielo en cada mano; brazos casi en T.
# Medidas (altura 1): hombros ±0,2 a y 0,46, manos hasta x 0,52; shurikens (|x| > 0,38, y 0,28-0,62) van con la mano; cabeza/capucha desde y 0,64; piernas x ±0,11, cadera 0,25.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, weights = make(sh_x=0.2, sh_y=0.46, hand_x=0.5, hand_y=0.45, fist=(0.38, 0.28, 0.62), neck_y=0.62, head_y=0.64,
                      leg_x=0.11, hip_y=0.25, torso_w=0.2, sigma=0.05)
